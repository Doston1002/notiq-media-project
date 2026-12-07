/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { spawn, ChildProcess } from 'child_process';
import dotenv from 'dotenv';
import next from 'next';
import httpProxy from 'http-proxy';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

for (const envFile of [
  path.resolve(__dirname, '.env.local'),
  path.resolve(__dirname, '.env'),
  path.resolve(__dirname, 'backend', '.env.local'),
  path.resolve(__dirname, 'backend', '.env'),
]) {
  if (fs.existsSync(envFile)) {
    dotenv.config({ path: envFile, override: false });
  }
}

const FRONTEND_PORT = 3000;
const BACKEND_PORT = Number(process.env.BACKEND_PORT) || 4000;
const BACKEND_ORIGIN = `http://127.0.0.1:${BACKEND_PORT}`;
const FRONTEND_DIR = path.resolve(__dirname, 'frontend');

async function isBackendHealthy(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${BACKEND_ORIGIN}/api/health`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForBackendReady(timeoutMs = 20_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isBackendHealthy()) {
      return;
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  console.warn(
    `[Orchestrator] NestJS backend on ${BACKEND_ORIGIN} did not respond within ${timeoutMs}ms; continuing startup.`
  );
}

function spawnNestBackend(): ChildProcess {
  const localTsx = path.resolve(__dirname, 'node_modules/.bin/tsx');
  const backendTsconfig = path.resolve(__dirname, 'backend/tsconfig.json');
  const backendEntry = path.resolve(__dirname, 'backend/main.ts');
  const cmd = fs.existsSync(localTsx) ? localTsx : 'npx';
  const args = fs.existsSync(localTsx)
    ? ['--tsconfig', backendTsconfig, backendEntry]
    : ['tsx', '--tsconfig', backendTsconfig, backendEntry];

  const child = spawn(cmd, args, {
    cwd: __dirname,
    stdio: 'inherit',
    env: {
      ...process.env,
      PORT: String(BACKEND_PORT),
      BACKEND_PORT: String(BACKEND_PORT),
    },
  });

  child.on('exit', (code, signal) => {
    if (code !== 0 && signal !== 'SIGTERM' && signal !== 'SIGINT') {
      console.error(
        `[Orchestrator] Standalone NestJS backend exited unexpectedly (code=${code}, signal=${signal})`
      );
    }
  });

  return child;
}

async function bootstrap(): Promise<void> {
  let backendChild: ChildProcess | null = null;

  const alreadyRunning = await isBackendHealthy();
  if (alreadyRunning) {
    console.log(
      `[Orchestrator] Reusing running NestJS backend on ${BACKEND_ORIGIN}`
    );
  } else {
    console.log(
      `[Orchestrator] Starting separate NestJS backend on ${BACKEND_ORIGIN}...`
    );
    backendChild = spawnNestBackend();
    await waitForBackendReady();
  }

  const hasProductionBuild = fs.existsSync(
    path.join(FRONTEND_DIR, '.next', 'BUILD_ID')
  );
  const forceDev = process.env.NEXT_DEV === '1';
  const isDev = forceDev || !hasProductionBuild;

  // Ensure Next.js rewrites know the exact internal NestJS backend origin
  process.env.BACKEND_INTERNAL_URL = BACKEND_ORIGIN;

  const nextApp = next({
    dev: isDev,
    dir: FRONTEND_DIR,
    hostname: '0.0.0.0',
    port: FRONTEND_PORT,
    customServer: true,
  });

  await nextApp.prepare();
  const handleNextRequest = nextApp.getRequestHandler();
  const handleNextUpgrade =
    typeof nextApp.getUpgradeHandler === 'function'
      ? nextApp.getUpgradeHandler()
      : null;

  // Thin WebSocket upgrade forwarder ONLY for NestJS WebSocket Gateways (/ws/realtime & /ws/live).
  // All REST API traffic (/api/*) is proxied by Next.js `rewrites` in frontend/next.config.ts.
  const wsProxy = httpProxy.createProxyServer({
    target: BACKEND_ORIGIN,
    ws: true,
    changeOrigin: true,
  });

  wsProxy.on('error', (err, _req, socket) => {
    console.warn('[WS Proxy] Upstream connection warning:', err.message);
    if (socket && 'end' in socket && typeof socket.end === 'function') {
      try {
        socket.end();
      } catch {
        // ignore
      }
    }
  });

  const server = http.createServer((req, res) => {
    void handleNextRequest(req, res);
  });
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 125_000;
  server.requestTimeout = 120_000;

  const isBackendWsPath = (url: string | undefined): boolean => {
    const pathname = (url || '').split('?')[0];
    return pathname === '/ws/realtime' || pathname === '/ws/live';
  };

  server.on('upgrade', (req, socket, head) => {
    if (isBackendWsPath(req.url)) {
      wsProxy.ws(req, socket, head);
      return;
    }
    if (isDev && handleNextUpgrade) {
      void handleNextUpgrade(req, socket, head);
    }
  });

  // Next.js 16 lazily attaches its own `upgrade` listener on `req.socket.server`
  // during the first HTTP request, which otherwise closes non-Next WebSocket paths.
  const originalOn = server.on.bind(server) as (
    event: string | symbol,
    listener: (...args: any[]) => void
  ) => http.Server;
  const originalAddListener = server.addListener.bind(server) as (
    event: string | symbol,
    listener: (...args: any[]) => void
  ) => http.Server;
  const wrapUpgradeListener = (listener: (...args: any[]) => void) =>
    (req: http.IncomingMessage, socket: any, head: Buffer) => {
      if (isBackendWsPath(req?.url)) {
        return;
      }
      listener(req, socket, head);
    };

  server.on = ((event: string | symbol, listener: (...args: any[]) => void) => {
    if (event === 'upgrade') {
      return originalOn(event, wrapUpgradeListener(listener));
    }
    return originalOn(event, listener);
  }) as typeof server.on;

  server.addListener = ((event: string | symbol, listener: (...args: any[]) => void) => {
    if (event === 'upgrade') {
      return originalAddListener(event, wrapUpgradeListener(listener));
    }
    return originalAddListener(event, listener);
  }) as typeof server.addListener;

  const shutdown = () => {
    if (backendChild && !backendChild.killed) {
      backendChild.kill('SIGTERM');
    }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  server.listen(FRONTEND_PORT, '0.0.0.0', () => {
    console.log(
      `[Notiq-Kids Next.js Frontend] Running on http://0.0.0.0:${FRONTEND_PORT} (${isDev ? 'dev' : 'production'}) -> API & WS Gateways: ${BACKEND_ORIGIN}`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[Orchestrator] Failed to launch Notiq-Kids:', err);
  process.exit(1);
});
