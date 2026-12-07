/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import type { AuthCodePurpose } from '../database/auth-code.schema.ts';

export type EmailLang = 'uz' | 'ru' | 'en' | 'kaa';

export interface SendAuthCodeEmailParams {
  to: string;
  recipientName: string;
  code: string;
  purpose: AuthCodePurpose;
  lang?: string;
  expiresInMinutes?: number;
}

export interface SendAuthCodeEmailResult {
  deliveryMode: 'smtp' | 'preview';
  smtpConfigured: boolean;
  previewCode?: string;
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveLang(lang?: string): EmailLang {
  if (lang === 'ru' || lang === 'en' || lang === 'kaa' || lang === 'uz') {
    return lang;
  }
  return 'uz';
}

function buildLocalizedEmailCopy(
  lang: EmailLang,
  purpose: AuthCodePurpose,
  recipientName: string,
  code: string,
  expiresInMinutes: number
): { subject: string; heading: string; intro: string; expiryNote: string; ignoreNote: string } {
  const safeName = recipientName || 'Notiq-Kids';

  if (lang === 'ru') {
    if (purpose === 'password_reset') {
      return {
        subject: `Notiq-Kids: код восстановления пароля — ${code}`,
        heading: 'Восстановление пароля',
        intro: `Здравствуйте, ${safeName}! Введите этот 6-значный код, чтобы задать новый пароль для вашего аккаунта Notiq-Kids:`,
        expiryNote: `Код действителен в течение ${expiresInMinutes} минут и используется один раз.`,
        ignoreNote: 'Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.',
      };
    }
    return {
      subject: `Notiq-Kids: код для входа — ${code}`,
      heading: 'Вход по коду на Email',
      intro: `Здравствуйте, ${safeName}! Используйте этот 6-значный код для входа в систему Notiq-Kids:`,
      expiryNote: `Код действителен в течение ${expiresInMinutes} минут и используется один раз.`,
      ignoreNote: 'Если вы не пытались войти в аккаунт, проигнорируйте это письмо.',
    };
  }

  if (lang === 'en') {
    if (purpose === 'password_reset') {
      return {
        subject: `Notiq-Kids: Password reset code — ${code}`,
        heading: 'Reset your password',
        intro: `Hello, ${safeName}! Enter this 6-digit code to set a new password for your Notiq-Kids account:`,
        expiryNote: `This code expires in ${expiresInMinutes} minutes and can only be used once.`,
        ignoreNote: 'If you did not request a password reset, you can safely ignore this email.',
      };
    }
    return {
      subject: `Notiq-Kids: Your sign-in code — ${code}`,
      heading: 'Sign in with Email Code',
      intro: `Hello, ${safeName}! Use this 6-digit verification code to sign in to Notiq-Kids:`,
      expiryNote: `This code expires in ${expiresInMinutes} minutes and can only be used once.`,
      ignoreNote: 'If you did not try to sign in, you can safely ignore this email.',
    };
  }

  if (lang === 'kaa') {
    if (purpose === 'password_reset') {
      return {
        subject: `Notiq-Kids: паролды тиклеў коды — ${code}`,
        heading: 'Паролды тиклеў',
        intro: `Сәлем, ${safeName}! Notiq-Kids аккаунтыңыз ушын жаңа парол орнатыў ушын усы 6 санлы кодты киритиң:`,
        expiryNote: `Код ${expiresInMinutes} минут даўамында әмел қылады ҳәм тек бир мәрте пайдаланылады.`,
        ignoreNote: 'Егер сиз паролды тиклеўди сорамаған болсаңыз, бул хатты итибарсыз қалдырың.',
      };
    }
    return {
      subject: `Notiq-Kids: кириў коды — ${code}`,
      heading: 'Email коды арқалы кириў',
      intro: `Сәлем, ${safeName}! Notiq-Kids системасына кириў ушын усы 6 санлы кодты киритиң:`,
      expiryNote: `Код ${expiresInMinutes} минут даўамында әмел қылады ҳәм тек бир мәрте пайдаланылады.`,
      ignoreNote: 'Егер сиз кириўге урынбаған болсаңыз, бул хатты итибарсыз қалдырың.',
    };
  }

  // Default: Uzbek ('uz')
  if (purpose === 'password_reset') {
    return {
      subject: `Notiq-Kids: parolni tiklash kodi — ${code}`,
      heading: 'Parolni tiklash',
      intro: `Assalomu alaykum, ${safeName}! Notiq-Kids hisobingiz uchun yangi parol o‘rnatish uchun ushbu 6 xonali kodni kiriting:`,
      expiryNote: `Kod ${expiresInMinutes} daqiqa davomida amal qiladi va faqat bir marta ishlatiladi.`,
      ignoreNote: 'Agar parolni tiklashni siz so‘ramagan bo‘lsangiz, ushbu xabarga e’tibor bermang.',
    };
  }

  return {
    subject: `Notiq-Kids: tizimga kirish kodi — ${code}`,
    heading: 'Email kodi orqali kirish',
    intro: `Assalomu alaykum, ${safeName}! Notiq-Kids platformasiga kirish uchun ushbu 6 xonali tasdiqlash kodini kiriting:`,
    expiryNote: `Kod ${expiresInMinutes} daqiqa davomida amal qiladi va faqat bir marta ishlatiladi.`,
    ignoreNote: 'Agar tizimga kirishni siz so‘ramagan bo‘lsangiz, ushbu xabarga e’tibor bermang.',
  };
}

@Injectable()
export class EmailService {
  isSmtpConfigured(): boolean {
    return Boolean(
      process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() &&
        process.env.SMTP_PASS?.trim()
    );
  }

  async sendAuthCodeEmail(params: SendAuthCodeEmailParams): Promise<SendAuthCodeEmailResult> {
    const lang = resolveLang(params.lang);
    const expiresInMinutes = params.expiresInMinutes ?? 10;
    const copy = buildLocalizedEmailCopy(
      lang,
      params.purpose,
      params.recipientName,
      params.code,
      expiresInMinutes
    );

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpSecure =
      process.env.SMTP_SECURE === 'true' || smtpPort === 465;
    const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'Notiq-Kids <no-reply@notiq-kids.local>';

    if (!smtpHost || !smtpUser || !smtpPass) {
      return {
        deliveryMode: 'preview',
        smtpConfigured: false,
        previewCode: params.code,
      };
    }

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #fff9f2; border-radius: 16px; border: 1px solid #fde6c4; color: #1e293b;">
        <div style="font-weight: 800; font-size: 20px; color: #ea580c; margin-bottom: 12px;">Notiq-Kids</div>
        <h2 style="margin: 0 0 12px; font-size: 20px; color: #0f172a;">${escapeHtml(copy.heading)}</h2>
        <p style="margin: 0 0 18px; font-size: 15px; line-height: 1.5; color: #334155;">${escapeHtml(copy.intro)}</p>
        <div style="background: #ffffff; border: 2px dashed #fb923c; border-radius: 14px; padding: 18px; text-align: center; margin-bottom: 18px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #c2410c; font-variant-numeric: tabular-nums;">${escapeHtml(params.code)}</span>
        </div>
        <p style="margin: 0 0 8px; font-size: 13px; color: #475569;">${escapeHtml(copy.expiryNote)}</p>
        <p style="margin: 0; font-size: 12px; color: #64748b;">${escapeHtml(copy.ignoreNote)}</p>
      </div>
    `.trim();

    const text = [
      copy.heading,
      '',
      copy.intro,
      '',
      params.code,
      '',
      copy.expiryNote,
      copy.ignoreNote,
    ].join('\n');

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 587,
        secure: smtpSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });

      await transporter.sendMail({
        from: smtpFrom,
        to: params.to,
        subject: copy.subject,
        text,
        html,
      });

      return {
        deliveryMode: 'smtp',
        smtpConfigured: true,
      };
    } catch (err: any) {
      console.error('[NestJS Email] SMTP delivery failed:', err?.message || 'Unknown SMTP error');
      throw new ServiceUnavailableException(
        'Email yuborish xizmatida xatolik yuz berdi. SMTP sozlamalarini tekshiring yoki birozdan so‘ng qayta urinib ko‘ring.'
      );
    }
  }
}
