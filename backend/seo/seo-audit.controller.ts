/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.ts';
import { RolesGuard } from '../auth/roles.guard.ts';
import { Roles } from '../auth/roles.decorator.ts';
import { SeoAuditService } from './seo-audit.service.ts';

@Controller('seo')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('superadmin')
export class SeoAuditController {
  constructor(
    @Inject(SeoAuditService) private readonly seoAuditService: SeoAuditService
  ) {}

  @Get('audit')
  async getLiveAudit() {
    return this.seoAuditService.runLiveAudit();
  }

  @Post('verify-batch')
  async verifySitemapBatch(@Body() body: { paths?: unknown }) {
    return this.seoAuditService.verifySitemapBatch(body?.paths);
  }
}
