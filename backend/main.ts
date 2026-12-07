/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'reflect-metadata';
import express from 'express';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { WsAdapter } from '@nestjs/platform-ws';
import { loadBackendEnv } from './env.util.ts';
import { createCorsMiddleware } from './cors.util.ts';
import { AppModule } from './app.module.ts';
import { DatabaseService } from './database/database.service.ts';

loadBackendEnv();

async function bootstrap(): Promise<void> {
  const port = Number(process.env.BACKEND_PORT || process.env.PORT) || 4000;

  const nestApp = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    logger: ['error', 'warn', 'log'],
  });

  nestApp.use(express.json({ limit: '50mb' }));
  nestApp.use(express.urlencoded({ extended: true, limit: '50mb' }));
  nestApp.use('/api', createCorsMiddleware());

  nestApp.setGlobalPrefix('api');
  nestApp.useWebSocketAdapter(new WsAdapter(nestApp));

  await nestApp.listen(port, '0.0.0.0');

  const httpServer = nestApp.getHttpServer();
  if (httpServer) {
    httpServer.keepAliveTimeout = 65_000;
    httpServer.headersTimeout = 66_000;
    httpServer.requestTimeout = 120_000;
  }

  const databaseService = nestApp.get(DatabaseService);
  console.log(
    `[Notiq-Kids NestJS Backend] Running on http://localhost:${port} (REST: /api/*, WS Gateways: /ws/realtime & /ws/live, DB: ${databaseService.getMode()})`
  );
}

bootstrap().catch((err) => {
  console.error('[Notiq-Kids NestJS Backend] Failed to start:', err);
  process.exit(1);
});
