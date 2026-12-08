/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const RELOAD_GUARD_KEY = 'notiq_kids_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;

export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const name =
    typeof error === 'object' && 'name' in error && typeof (error as { name?: unknown }).name === 'string'
      ? (error as { name: string }).name
      : '';
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' &&
          'message' in error &&
          typeof (error as { message?: unknown }).message === 'string'
        ? (error as { message: string }).message
        : String(error);

  const combined = `${name} ${message}`.toLowerCase();
  return (
    combined.includes('chunkloaderror') ||
    combined.includes('failed to load chunk') ||
    combined.includes('loading chunk') ||
    combined.includes('loading css chunk') ||
    combined.includes('failed to fetch dynamically imported module') ||
    combined.includes('importing a module script failed') ||
    combined.includes('error loading dynamically imported module')
  );
}

/**
 * Triggers a single guarded full page reload when a stale or dropped chunk is detected.
 * Uses a 15-second sessionStorage cooldown to guarantee no infinite reload loops.
 */
export function attemptChunkRecoveryReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const now = Date.now();
    const lastRaw = window.sessionStorage.getItem(RELOAD_GUARD_KEY);
    const lastTs = lastRaw ? Number(lastRaw) : 0;
    if (Number.isFinite(lastTs) && lastTs > 0 && now - lastTs < RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function clearChunkRecoveryGuard(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(RELOAD_GUARD_KEY);
  } catch {
    // ignore storage restrictions
  }
}

/**
 * Retries a dynamic `import()` on transient network / chunk load failures.
 * If retries still fail with a ChunkLoadError (e.g. stale build hashes after redeploy),
 * performs a guarded page reload so the browser loads the current chunk manifest.
 */
export async function retryDynamicImport<T>(
  importer: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await importer();
    } catch (err) {
      lastError = err;
      if (!isChunkLoadError(err) || typeof window === 'undefined') {
        throw err;
      }
      if (attempt < maxRetries) {
        const delayMs = 350 * (attempt + 1);
        await new Promise((resolve) => window.setTimeout(resolve, delayMs));
      }
    }
  }

  if (attemptChunkRecoveryReload()) {
    // Keep the suspense/loading state while the browser reloads cleanly
    return new Promise<T>(() => {});
  }

  throw lastError;
}
