/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service.ts';
import { PublicUserRecord, sanitizeUser } from '../database/user.schema.ts';
import { AuthTokenPayload, verifyAccessToken } from './jwt.util.ts';
import {
  extractSessionCookie,
  verifyCookieMutationOrigin,
} from './session-cookie.util.ts';

export interface AuthenticatedRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  user?: PublicUserRecord;
  authPayload?: AuthTokenPayload;
  authToken?: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const rawHeader = req.headers?.authorization;
    const headerStr = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    let token = '';
    let authenticatedViaCookie = false;

    if (headerStr && typeof headerStr === 'string' && headerStr.startsWith('Bearer ')) {
      token = headerStr.slice(7).trim();
    } else {
      const cookieToken = extractSessionCookie(req.headers);
      if (cookieToken) {
        if (!verifyCookieMutationOrigin(req)) {
          throw new UnauthorizedException('So‘rov manbasi tasdiqlanmadi');
        }
        token = cookieToken;
        authenticatedViaCookie = true;
      }
    }

    if (!token) {
      throw new UnauthorizedException('Tizimga kirish talab qilinadi');
    }

    const payload = verifyAccessToken(token);
    if (!payload) {
      throw new UnauthorizedException(
        authenticatedViaCookie
          ? 'Sessiya muddati tugagan, qayta kiring'
          : 'Sessiya muddati tugagan yoki token yaroqsiz'
      );
    }

    const userRecord = await this.db.findById(payload.sub);
    if (!userRecord || userRecord.status !== 'active') {
      throw new UnauthorizedException('Foydalanuvchi topilmadi yoki faol emas');
    }

    req.user = sanitizeUser(userRecord);
    req.authPayload = payload;
    req.authToken = token;
    return true;
  }
}
