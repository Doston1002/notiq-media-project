/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.ts';
import { GeminiModule } from '../gemini/gemini.module.ts';
import { RealtimeGateway } from './realtime.gateway.ts';
import { GeminiLiveGateway } from './gemini-live.gateway.ts';

@Module({
  imports: [DatabaseModule, GeminiModule],
  providers: [RealtimeGateway, GeminiLiveGateway],
  exports: [RealtimeGateway, GeminiLiveGateway],
})
export class RealtimeModule {}
