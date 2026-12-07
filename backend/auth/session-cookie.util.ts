/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Request, Response } from 'express';

export const SESSION_COOKIE_NAME = 'notiq_session';
export const SESSION_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours (matches JWT TTL)

function getSingleHeader(
  headers: Record<string, string | string[] | undefined> | undefined,
  key: string
): string {
  const raw = headers?.[key];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  return typeof raw === 'string' ? raw.trim() : '';
}

export function isHttpsRequest(req: Pick<Request, 'headers'> & { secure?: boolean }): boolean {
  if (req.secure) return true;
  const forwardedProto = getSingleHeader(req.headers, 'x-forwarded-proto').toLowerCase();
  if (forwardedProto.split(',')[0]?.trim() === 'https') return true;
  const origin = getSingleHeader(req.headers, 'origin').toLowerCase();
  if (origin.startsWith('https://')) return true;
  const referer = getSingleHeader(req.headers, 'referer').toLowerCase();
  if (referer.startsWith('https://')) return true;
  return false;
}

export function extractSessionCookie(
  headers: Record<string, string | string[] | undefined> | undefined
): string | null {
  const rawCookie = getSingleHeader(headers, 'cookie');
  if (!rawCookie) return null;

  const pairs = rawCookie.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx <= 0) continue;
    const name = pair.slice(0, eqIdx).trim();
    if (name === SESSION_COOKIE_NAME) {
      const value = pair.slice(eqIdx + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }
  return null;
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_COOKIE_MAX_AGE_SECONDS}`,
    'HttpOnly',
    ...(https ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    'HttpOnly',
    ...(https ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

/**
 * Verifies CSRF protection on cookie-authenticated state-changing requests.
 * Requires either a custom X-Requested-With header or a same-origin Origin header
 * matching X-Forwarded-Host / Host.
 */
export function verifyCookieMutationOrigin(req: {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}): boolean {
  const method = String(req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = getSingleHeader(req.headers, 'origin');
  const forwardedHost = getSingleHeader(req.headers, 'x-forwarded-host')
    .split(',')[0]
    ?.trim()
    .toLowerCase();
  const host = getSingleHeader(req.headers, 'host').toLowerCase();
  const xRequestedWith = getSingleHeader(req.headers, 'x-requested-with');

  let originMatchesHost = false;
  if (origin) {
    try {
      const parsedOriginHost = new URL(origin).host.toLowerCase();
      originMatchesHost =
        (Boolean(forwardedHost) && parsedOriginHost === forwardedHost) ||
        (Boolean(host) && parsedOriginHost === host);
    } catch {
      return false;
    }
    if (!originMatchesHost && !xRequestedWith) {
      return false;
    }
  }

  return originMatchesHost || Boolean(xRequestedWith);
}
