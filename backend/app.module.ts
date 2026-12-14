/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module.ts';
import { AuthModule } from './auth/auth.module.ts';
import { UsersModule } from './users/users.module.ts';
import { StudentsModule } from './students/students.module.ts';
import { GeminiModule } from './gemini/gemini.module.ts';
import { RealtimeModule } from './realtime/realtime.module.ts';
import { GroupsModule } from './groups/groups.module.ts';
import { SeoAuditModule } from './seo/seo-audit.module.ts';
import { CoursesModule } from './courses/courses.module.ts';
import { ChatMediaModule } from './chat-media/chat-media.module.ts';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    StudentsModule,
    GeminiModule,
    RealtimeModule,
    GroupsModule,
    SeoAuditModule,
    CoursesModule,
    ChatMediaModule,
  ],
})
export class AppModule {}
