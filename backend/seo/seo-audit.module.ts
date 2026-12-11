/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.ts';
import { SeoAuditController } from './seo-audit.controller.ts';
import { SeoAuditService } from './seo-audit.service.ts';

@Module({
  imports: [AuthModule],
  controllers: [SeoAuditController],
  providers: [SeoAuditService],
})
export class SeoAuditModule {}
