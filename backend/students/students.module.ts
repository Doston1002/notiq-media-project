/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.ts';
import { ChatMediaModule } from '../chat-media/chat-media.module.ts';
import { StudentsController } from './students.controller.ts';
import { StudentsService } from './students.service.ts';

@Module({
  imports: [AuthModule, ChatMediaModule],
  controllers: [StudentsController],
  providers: [StudentsService],
  exports: [StudentsService],
})
export class StudentsModule {}
