/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.ts';
import { ChatMediaController } from './chat-media.controller.ts';
import { ChatMediaService } from './chat-media.service.ts';

@Module({
  imports: [DatabaseModule],
  controllers: [ChatMediaController],
  providers: [ChatMediaService],
  exports: [ChatMediaService],
})
export class ChatMediaModule {}
