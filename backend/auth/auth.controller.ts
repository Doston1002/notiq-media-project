/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.ts';
import { JwtAuthGuard } from './jwt-auth.guard.ts';
import type { AuthenticatedRequest } from './jwt-auth.guard.ts';
import { verifyAccessToken } from './jwt.util.ts';
import {
  clearSessionCookie,
  extractSessionCookie,
  setSessionCookie,
  verifyCookieMutationOrigin,
} from './session-cookie.util.ts';

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Get('status')
  async getStatus() {
    return this.authService.getAuthStatus();
  }

  @Post('bootstrap-superadmin')
  async bootstrapSuperAdmin(
    @Body()
    body: {
      name?: unknown;
      email?: unknown;
      password?: unknown;
      phone?: unknown;
      preferredLang?: unknown;
    },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.bootstrapSuperAdmin(body || {});
    setSessionCookie(req, res, result.accessToken);
    return result;
  }

  @Post('login')
  async login(
    @Body() body: { email?: unknown; password?: unknown; preferredLang?: unknown },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(body || {});
    setSessionCookie(req, res, result.accessToken);
    return result;
  }

  @Post('register')
  async registerParent(
    @Body()
    body: {
      name?: unknown;
      email?: unknown;
      password?: unknown;
      phone?: unknown;
      preferredLang?: unknown;
    },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.registerParent(body || {});
    setSessionCookie(req, res, result.accessToken);
    return result;
  }

  @Post('email-code/request')
  async requestEmailLoginCode(@Body() body: { email?: unknown; lang?: unknown }) {
    return this.authService.requestEmailLoginCode(body || {});
  }

  @Post('email-code/verify')
  async verifyEmailLoginCode(
    @Body() body: { email?: unknown; code?: unknown; preferredLang?: unknown },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.verifyEmailLoginCode(body || {});
    setSessionCookie(req, res, result.accessToken);
    return result;
  }

  @Post('password-reset/request')
  async requestPasswordReset(@Body() body: { email?: unknown; lang?: unknown }) {
    return this.authService.requestPasswordReset(body || {});
  }

  @Post('password-reset/confirm')
  async confirmPasswordReset(
    @Body() body: { email?: unknown; code?: unknown; newPassword?: unknown }
  ) {
    return this.authService.confirmPasswordReset(body || {});
  }

  @Post('recover-email')
  async recoverEmailByPhone(@Body() body: { phone?: unknown }) {
    return this.authService.recoverEmailByPhone(body || {});
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@Req() req: AuthenticatedRequest) {
    return {
      user: req.user,
      accessToken: req.authToken,
    };
  }

  @Post('logout')
  logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const rawHeader = req.headers?.authorization;
    const headerStr = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const bearerToken =
      headerStr && headerStr.startsWith('Bearer ') ? headerStr.slice(7).trim() : '';
    const cookieToken = extractSessionCookie(req.headers);

    if (!bearerToken && cookieToken && !verifyCookieMutationOrigin(req)) {
      return { success: false };
    }

    const tokenToRevoke = bearerToken || cookieToken || '';
    const payload = tokenToRevoke ? verifyAccessToken(tokenToRevoke) : null;
    clearSessionCookie(req, res);
    return this.authService.logout(payload || undefined);
  }
}
