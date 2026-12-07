/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

function getConfiguredApiBase(): string {
  const raw = (process.env.NEXT_PUBLIC_DIRECT_API_URL || '').trim();
  return raw.replace(/\/+$/, '');
}

/**
 * Resolves REST API URLs cleanly in Next.js:
 * - Default: relative `/api/*`, transparently proxied by Next.js `rewrites`
 *   to the standalone NestJS backend on port 4000 (`http://127.0.0.1:4000/api/*`).
 * - Optional override via `NEXT_PUBLIC_DIRECT_API_URL` for cross-origin deployments.
 */
export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getConfiguredApiBase();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

/**
 * Resolves WebSocket URLs (`/ws/realtime`, `/ws/live`) to the NestJS WebSocket Gateway:
 * - Default: same-origin `/ws/*` on port 3000 (upgraded & forwarded cleanly to NestJS port 4000).
 * - Optional override via `NEXT_PUBLIC_WS_URL` or `NEXT_PUBLIC_DIRECT_API_URL`.
 */
export function resolveWsUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const explicitWs = (process.env.NEXT_PUBLIC_WS_URL || '').trim().replace(/\/+$/, '');
  if (explicitWs) {
    return `${explicitWs}${normalizedPath}`;
  }

  const base = getConfiguredApiBase();
  if (base) {
    const wsBase = base.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');
    return `${wsBase}${normalizedPath}`;
  }

  if (typeof window === 'undefined') {
    return `ws://127.0.0.1:4000${normalizedPath}`;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}${normalizedPath}`;
}
