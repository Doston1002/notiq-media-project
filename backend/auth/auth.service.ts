/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import crypto from 'crypto';
import { DatabaseService } from '../database/database.service.ts';
import {
  BackendUserRole,
  PublicUserRecord,
  StoredUserRecord,
  getDefaultAvatarForRole,
  normalizeBackendLanguage,
  parseBackendLanguage,
  sanitizeUser,
} from '../database/user.schema.ts';
import { AuthCodePurpose, StoredAuthCodeRecord } from '../database/auth-code.schema.ts';
import { hashPassword, verifyPassword } from './password.util.ts';
import { EmailService } from './email.service.ts';
import {
  AuthTokenPayload,
  revokeAccessToken,
  signAccessToken,
} from './jwt.util.ts';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SIX_DIGIT_CODE_PATTERN = /^\d{6}$/;
const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const CODE_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_CODE_ATTEMPTS = 5;

function normalizePhoneDigits(phone: string): string {
  return String(phone || '').replace(/\D/g, '');
}

function validateAndNormalizeOptionalPhone(rawInput: unknown): string {
  if (rawInput === undefined || rawInput === null) return '';
  if (typeof rawInput !== 'string') {
    throw new BadRequestException('Telefon raqami matn ko‘rinishida bo‘lishi kerak');
  }
  const trimmed = rawInput.trim().slice(0, 40);
  if (!trimmed) return '';

  const digits = normalizePhoneDigits(trimmed);
  if (digits.length < 8 || digits.length > 15) {
    throw new BadRequestException(
      'Telefon raqamini davlat kodi bilan to‘g‘ri kiriting (masalan: +998 90 123 45 67)'
    );
  }
  // Ensure international prefix '+' when digits are present
  return trimmed.startsWith('+') ? trimmed.replace(/\s+/g, ' ') : `+${digits}`;
}

function maskEmailAddress(email: string): string {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return '***';

  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);

  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }
  if (local.length <= 4) {
    return `${local.slice(0, 1)}***${local.slice(-1)}@${domain}`;
  }
  return `${local.slice(0, 2)}***${local.slice(-2)}@${domain}`;
}

function maskDisplayName(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '***';
  return parts
    .map((part) => (part.length <= 1 ? `${part}***` : `${part[0]}***`))
    .join(' ');
}

export interface AuthCodeRequestResponse {
  success: boolean;
  deliveryMode: 'smtp' | 'preview';
  smtpConfigured: boolean;
  expiresInSeconds: number;
  cooldownSeconds: number;
  maskedEmail: string;
  previewCode?: string;
}

export interface RecoverEmailAccountHint {
  maskedEmail: string;
  role: BackendUserRole;
  maskedName: string;
}

@Injectable()
export class AuthService implements OnModuleInit {
  private bootstrapLock = false;

  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(EmailService) private readonly emailService: EmailService
  ) {}

  async onModuleInit(): Promise<void> {
    const envEmail = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.SUPERADMIN_PASSWORD?.trim();

    if (!envEmail || !envPassword) {
      return;
    }

    if (!EMAIL_PATTERN.test(envEmail) || envPassword.length < 6) {
      console.warn(
        '[NestJS Auth] SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD env values are invalid; skipping env seed.'
      );
      return;
    }

    const passwordHash = await hashPassword(envPassword);
    const existing = await this.db.findByEmail(envEmail);

    if (existing) {
      await this.db.updateById(existing.id, {
        role: 'superadmin',
        status: 'active',
        passwordHash,
      });
      console.log('[NestJS Auth] Synced SuperAdmin account from server environment.');
      return;
    }

    const record: StoredUserRecord = {
      id: `user-sa-${crypto.randomBytes(6).toString('hex')}`,
      email: envEmail,
      name: 'SuperAdmin',
      passwordHash,
      role: 'superadmin',
      avatar: getDefaultAvatarForRole('superadmin'),
      status: 'active',
      phone: '',
      organization: 'Notiq-Kids',
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: 'env',
      parentIds: [],
      childrenIds: [],
      assignedStudentIds: [],
    };

    await this.db.create(record);
    console.log('[NestJS Auth] Seeded SuperAdmin account from server environment.');
  }

  async getAuthStatus(): Promise<{
    needsSuperAdminSetup: boolean;
    dbMode: string;
    hasEnvSuperAdmin: boolean;
    smtpConfigured: boolean;
  }> {
    const hasEnvSuperAdmin = Boolean(
      process.env.SUPERADMIN_EMAIL?.trim() && process.env.SUPERADMIN_PASSWORD?.trim()
    );
    const superAdminCount = await this.db.countByRole('superadmin');
    return {
      needsSuperAdminSetup: !hasEnvSuperAdmin && superAdminCount === 0,
      dbMode: this.db.getMode(),
      hasEnvSuperAdmin,
      smtpConfigured: this.emailService.isSmtpConfigured(),
    };
  }

  async bootstrapSuperAdmin(input: {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    phone?: unknown;
    preferredLang?: unknown;
  }): Promise<{ accessToken: string; user: PublicUserRecord }> {
    const hasEnvSuperAdmin = Boolean(
      process.env.SUPERADMIN_EMAIL?.trim() && process.env.SUPERADMIN_PASSWORD?.trim()
    );
    if (hasEnvSuperAdmin) {
      throw new ForbiddenException(
        'SuperAdmin server sozlamalari orqali belgilangan. Kirish sahifasidan foydalaning.'
      );
    }

    if (this.bootstrapLock) {
      throw new ConflictException('SuperAdmin sozlash jarayoni bajarilmoqda');
    }

    this.bootstrapLock = true;
    try {
      const existingAdmins = await this.db.countByRole('superadmin');
      if (existingAdmins > 0) {
        throw new ForbiddenException(
          'SuperAdmin hisobi allaqachon yaratilgan. Email va parol bilan kiring.'
        );
      }

      const rawName = typeof input?.name === 'string' ? input.name.trim() : '';
      const rawEmail = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
      const rawPassword = typeof input?.password === 'string' ? input.password : '';
      const normalizedPhone = validateAndNormalizeOptionalPhone(input?.phone);
      const preferredLang = normalizeBackendLanguage(input?.preferredLang, 'uz');

      if (!rawName || rawName.length < 2 || rawName.length > 100) {
        throw new BadRequestException('To‘liq ism kamida 2 ta belgidan iborat bo‘lishi kerak');
      }
      if (!rawEmail || !EMAIL_PATTERN.test(rawEmail) || rawEmail.length > 120) {
        throw new BadRequestException('To‘g‘ri email manzilini kiriting');
      }
      if (!rawPassword || rawPassword.length < 6 || rawPassword.length > 128) {
        throw new BadRequestException('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      }

      const duplicate = await this.db.findByEmail(rawEmail);
      if (duplicate) {
        throw new ConflictException('Bu email manzili band');
      }

      const passwordHash = await hashPassword(rawPassword);
      const record: StoredUserRecord = {
        id: `user-sa-${crypto.randomBytes(6).toString('hex')}`,
        email: rawEmail,
        name: rawName,
        passwordHash,
        role: 'superadmin',
        avatar: getDefaultAvatarForRole('superadmin'),
        status: 'active',
        preferredLang,
        phone: normalizedPhone,
        organization: 'Notiq-Kids',
        createdAt: new Date().toISOString().slice(0, 10),
        createdBy: 'bootstrap',
        parentIds: [],
        childrenIds: [],
        assignedStudentIds: [],
      };

      const saved = await this.db.create(record);
      const publicUser = sanitizeUser(saved);
      const accessToken = signAccessToken({
        sub: publicUser.id,
        email: publicUser.email,
        role: publicUser.role,
      });

      return { accessToken, user: publicUser };
    } finally {
      this.bootstrapLock = false;
    }
  }

  async login(input: {
    email?: unknown;
    password?: unknown;
    preferredLang?: unknown;
  }): Promise<{ accessToken: string; user: PublicUserRecord }> {
    const rawEmail = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const rawPassword = typeof input?.password === 'string' ? input.password : '';

    if (!rawEmail || !rawPassword || !EMAIL_PATTERN.test(rawEmail)) {
      throw new BadRequestException('Email va parolni to‘g‘ri kiriting');
    }

    let userRecord = await this.db.findByEmail(rawEmail);
    if (!userRecord) {
      throw new UnauthorizedException('Email yoki parol noto‘g‘ri');
    }

    if (userRecord.status !== 'active') {
      throw new ForbiddenException('Ushbu hisob vaqtincha bloklangan');
    }

    const isValid = await verifyPassword(rawPassword, userRecord.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Email yoki parol noto‘g‘ri');
    }

    // Bind legacy accounts without preferredLang on first sign-in using the language chosen at login
    if (!parseBackendLanguage(userRecord.preferredLang)) {
      const boundLang = normalizeBackendLanguage(input?.preferredLang, 'uz');
      const updated = await this.db.updateById(userRecord.id, { preferredLang: boundLang });
      if (updated) {
        userRecord = updated;
      } else {
        userRecord = { ...userRecord, preferredLang: boundLang };
      }
    }

    const publicUser = sanitizeUser(userRecord);
    const accessToken = signAccessToken({
      sub: publicUser.id,
      email: publicUser.email,
      role: publicUser.role,
    });

    return { accessToken, user: publicUser };
  }

  async registerParent(input: {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    phone?: unknown;
    preferredLang?: unknown;
  }): Promise<{ accessToken: string; user: PublicUserRecord }> {
    const rawName = typeof input?.name === 'string' ? input.name.trim() : '';
    const rawEmail = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
    const rawPassword = typeof input?.password === 'string' ? input.password : '';
    const normalizedPhone = validateAndNormalizeOptionalPhone(input?.phone);
    if (
      input?.preferredLang !== undefined &&
      input?.preferredLang !== null &&
      input?.preferredLang !== '' &&
      !parseBackendLanguage(input.preferredLang)
    ) {
      throw new BadRequestException('Qo‘llab-quvvatlanadigan tilni tanlang (uz, ru, en, kaa)');
    }
    const preferredLang = normalizeBackendLanguage(input?.preferredLang, 'uz');

    if (!rawName || rawName.length < 2 || rawName.length > 100) {
      throw new BadRequestException('To‘liq ism kamida 2 ta belgidan iborat bo‘lishi kerak');
    }
    if (!rawEmail || !EMAIL_PATTERN.test(rawEmail) || rawEmail.length > 120) {
      throw new BadRequestException('To‘g‘ri email manzilini kiriting');
    }
    if (!rawPassword || rawPassword.length < 6 || rawPassword.length > 128) {
      throw new BadRequestException('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
    }

    const duplicate = await this.db.findByEmail(rawEmail);
    if (duplicate) {
      throw new ConflictException(
        'Bu email manzili allaqachon ro‘yxatdan o‘tgan. Kirish bo‘limidan foydalaning.'
      );
    }

    const passwordHash = await hashPassword(rawPassword);

    // Role is strictly locked to 'parent' on the server regardless of request payload
    const record: StoredUserRecord = {
      id: `user-par-${crypto.randomBytes(6).toString('hex')}`,
      email: rawEmail,
      name: rawName,
      passwordHash,
      role: 'parent',
      avatar: getDefaultAvatarForRole('parent'),
      status: 'active',
      preferredLang,
      phone: normalizedPhone,
      organization: '',
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: 'self-register',
      parentIds: [],
      childrenIds: [],
      assignedStudentIds: [],
    };

    const saved = await this.db.create(record);
    const publicUser = sanitizeUser(saved);
    const accessToken = signAccessToken({
      sub: publicUser.id,
      email: publicUser.email,
      role: 'parent',
    });

    return { accessToken, user: publicUser };
  }

  private async issueAuthCode(
    emailInput: unknown,
    purpose: AuthCodePurpose,
    langInput?: unknown
  ): Promise<AuthCodeRequestResponse> {
    const rawEmail = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';
    const lang = typeof langInput === 'string' ? langInput.trim().toLowerCase() : 'uz';

    if (!rawEmail || !EMAIL_PATTERN.test(rawEmail) || rawEmail.length > 120) {
      throw new BadRequestException('To‘g‘ri email manzilini kiriting');
    }

    const userRecord = await this.db.findByEmail(rawEmail);
    if (!userRecord) {
      throw new NotFoundException('Ushbu email manzili bilan hisob topilmadi');
    }

    if (userRecord.status !== 'active') {
      throw new ForbiddenException('Ushbu hisob vaqtincha bloklangan');
    }

    // Enforce 60-second resend cooldown per email + purpose
    const recent = await this.db.findMostRecentAuthCode(rawEmail, purpose);
    if (recent) {
      const createdMs = Date.parse(recent.createdAt);
      if (Number.isFinite(createdMs)) {
        const elapsed = Date.now() - createdMs;
        if (elapsed < CODE_RESEND_COOLDOWN_MS) {
          const waitSec = Math.max(1, Math.ceil((CODE_RESEND_COOLDOWN_MS - elapsed) / 1000));
          throw new HttpException(
            `Yangi kod so‘rash uchun ${waitSec} soniya kuting`,
            HttpStatus.TOO_MANY_REQUESTS
          );
        }
      }
    }

    // Invalidate previous active codes for this email & purpose
    await this.db.invalidateAuthCodes(rawEmail, purpose);

    const plainCode = String(crypto.randomInt(100000, 1000000));
    const codeHash = await hashPassword(plainCode);
    const now = Date.now();

    const codeRecord: StoredAuthCodeRecord = {
      id: `code-${crypto.randomBytes(8).toString('hex')}`,
      userId: userRecord.id,
      email: rawEmail,
      purpose,
      codeHash,
      expiresAt: new Date(now + CODE_TTL_MS).toISOString(),
      attempts: 0,
      createdAt: new Date(now).toISOString(),
    };

    await this.db.createAuthCode(codeRecord);

    const delivery = await this.emailService.sendAuthCodeEmail({
      to: userRecord.email,
      recipientName: userRecord.name,
      code: plainCode,
      purpose,
      lang,
      expiresInMinutes: Math.round(CODE_TTL_MS / 60000),
    });

    return {
      success: true,
      deliveryMode: delivery.deliveryMode,
      smtpConfigured: delivery.smtpConfigured,
      expiresInSeconds: Math.round(CODE_TTL_MS / 1000),
      cooldownSeconds: Math.round(CODE_RESEND_COOLDOWN_MS / 1000),
      maskedEmail: maskEmailAddress(userRecord.email),
      ...(delivery.previewCode ? { previewCode: delivery.previewCode } : {}),
    };
  }

  private async verifyAndConsumeAuthCode(
    emailInput: unknown,
    codeInput: unknown,
    purpose: AuthCodePurpose
  ): Promise<StoredUserRecord> {
    const rawEmail = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';
    const rawCode = typeof codeInput === 'string' ? codeInput.trim() : '';

    if (!rawEmail || !EMAIL_PATTERN.test(rawEmail)) {
      throw new BadRequestException('To‘g‘ri email manzilini kiriting');
    }
    if (!SIX_DIGIT_CODE_PATTERN.test(rawCode)) {
      throw new BadRequestException('6 xonali raqamli tasdiqlash kodini kiriting');
    }

    const activeCode = await this.db.findLatestActiveAuthCode(rawEmail, purpose);
    if (!activeCode) {
      throw new UnauthorizedException('Faol tasdiqlash kodi topilmadi. Yangi kod so‘rang.');
    }

    const expiresMs = Date.parse(activeCode.expiresAt);
    if (!Number.isFinite(expiresMs) || Date.now() > expiresMs) {
      await this.db.updateAuthCode(activeCode.id, { consumedAt: new Date().toISOString() });
      throw new UnauthorizedException('Tasdiqlash kodi muddati tugagan. Yangi kod so‘rang.');
    }

    if (activeCode.attempts >= MAX_CODE_ATTEMPTS) {
      await this.db.updateAuthCode(activeCode.id, { consumedAt: new Date().toISOString() });
      throw new UnauthorizedException(
        'Urinishlar soni tugadi. Xavfsizlik uchun yangi kod so‘rang.'
      );
    }

    const isMatch = await verifyPassword(rawCode, activeCode.codeHash);
    if (!isMatch) {
      const nextAttempts = activeCode.attempts + 1;
      await this.db.updateAuthCode(activeCode.id, {
        attempts: nextAttempts,
        ...(nextAttempts >= MAX_CODE_ATTEMPTS ? { consumedAt: new Date().toISOString() } : {}),
      });
      throw new UnauthorizedException('Tasdiqlash kodi noto‘g‘ri');
    }

    const userRecord = await this.db.findByEmail(rawEmail);
    if (!userRecord) {
      throw new UnauthorizedException('Foydalanuvchi topilmadi');
    }
    if (userRecord.status !== 'active') {
      throw new ForbiddenException('Ushbu hisob vaqtincha bloklangan');
    }

    await this.db.updateAuthCode(activeCode.id, { consumedAt: new Date().toISOString() });
    await this.db.invalidateAuthCodes(rawEmail, purpose);

    return userRecord;
  }

  async requestEmailLoginCode(input: {
    email?: unknown;
    lang?: unknown;
  }): Promise<AuthCodeRequestResponse> {
    return this.issueAuthCode(input?.email, 'email_login', input?.lang);
  }

  async verifyEmailLoginCode(input: {
    email?: unknown;
    code?: unknown;
    preferredLang?: unknown;
  }): Promise<{ accessToken: string; user: PublicUserRecord }> {
    let userRecord = await this.verifyAndConsumeAuthCode(
      input?.email,
      input?.code,
      'email_login'
    );

    if (!parseBackendLanguage(userRecord.preferredLang)) {
      const boundLang = normalizeBackendLanguage(input?.preferredLang, 'uz');
      const updated = await this.db.updateById(userRecord.id, { preferredLang: boundLang });
      if (updated) {
        userRecord = updated;
      } else {
        userRecord = { ...userRecord, preferredLang: boundLang };
      }
    }

    const publicUser = sanitizeUser(userRecord);
    const accessToken = signAccessToken({
      sub: publicUser.id,
      email: publicUser.email,
      role: publicUser.role,
    });

    return { accessToken, user: publicUser };
  }

  async requestPasswordReset(input: {
    email?: unknown;
    lang?: unknown;
  }): Promise<AuthCodeRequestResponse> {
    return this.issueAuthCode(input?.email, 'password_reset', input?.lang);
  }

  async confirmPasswordReset(input: {
    email?: unknown;
    code?: unknown;
    newPassword?: unknown;
  }): Promise<{ success: boolean; email: string }> {
    const rawNewPassword = typeof input?.newPassword === 'string' ? input.newPassword : '';
    if (!rawNewPassword || rawNewPassword.length < 6 || rawNewPassword.length > 128) {
      throw new BadRequestException('Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak');
    }

    const userRecord = await this.verifyAndConsumeAuthCode(
      input?.email,
      input?.code,
      'password_reset'
    );

    const nextPasswordHash = await hashPassword(rawNewPassword);
    await this.db.updateById(userRecord.id, { passwordHash: nextPasswordHash });

    return {
      success: true,
      email: userRecord.email,
    };
  }

  async recoverEmailByPhone(input: {
    phone?: unknown;
  }): Promise<{ found: boolean; accounts: RecoverEmailAccountHint[] }> {
    const rawPhone = typeof input?.phone === 'string' ? input.phone.trim() : '';
    const digits = normalizePhoneDigits(rawPhone);

    if (digits.length < 8 || digits.length > 15) {
      throw new BadRequestException(
        'Telefon raqamini davlat kodi bilan to‘g‘ri kiriting (masalan: +998 90 123 45 67)'
      );
    }

    const matches = await this.db.findByNormalizedPhone(digits);
    const activeMatches = matches.filter((u) => u.status === 'active');

    return {
      found: activeMatches.length > 0,
      accounts: activeMatches.map((u) => ({
        maskedEmail: maskEmailAddress(u.email),
        role: u.role,
        maskedName: maskDisplayName(u.name),
      })),
    };
  }

  logout(payload?: AuthTokenPayload): { success: boolean } {
    if (payload) {
      revokeAccessToken(payload);
    }
    return { success: true };
  }
}
