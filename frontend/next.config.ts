import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { NextConfig } from 'next';

const configDir = path.dirname(fileURLToPath(import.meta.url));

const backendInternalUrl = (
  process.env.BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:4000'
).replace(/\/+$/, '');

function extractHostname(value?: string): string | null {
  if (!value) return null;
  try {
    return new URL(value).hostname;
  } catch {
    return value.replace(/^https?:\/\//, '').split('/')[0]?.split(':')[0] || null;
  }
}

const allowedDevOrigins = Array.from(
  new Set(
    [
      '*.run.app',
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      extractHostname(process.env.APP_URL),
      extractHostname(process.env.NEXT_PUBLIC_SITE_URL),
    ].filter((origin): origin is string => Boolean(origin))
  )
);

const hasLocalNodeModules = fs.existsSync(path.join(configDir, 'node_modules'));
const turbopackRoot = hasLocalNodeModules
  ? configDir
  : path.resolve(configDir, '..');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  allowedDevOrigins,
  turbopack: {
    root: turbopackRoot,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    proxyTimeout: 120_000,
  },
  async headers() {
    return [
      {
        source: '/((?!_next/static|_next/image|api|favicon.ico|assets).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendInternalUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
