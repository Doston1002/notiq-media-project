/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.ts';
import { AuthService } from './auth.service.ts';
import { EmailService } from './email.service.ts';
import { JwtAuthGuard } from './jwt-auth.guard.ts';
import { RolesGuard } from './roles.guard.ts';

@Module({
  controllers: [AuthController],
  providers: [AuthService, EmailService, JwtAuthGuard, RolesGuard],
  exports: [AuthService, EmailService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
