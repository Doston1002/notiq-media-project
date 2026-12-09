/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HttpException, HttpStatus } from '@nestjs/common';
import { type AppLanguage, resolveAppLanguage } from './multilang-speech.util.ts';

export type GeminiErrorCode =
  | 'BILLING_DEPLETED'
  | 'RATE_LIMITED'
  | 'API_KEY_INVALID'
  | 'SERVICE_BUSY'
  | 'UPSTREAM_ERROR';

export interface NormalizedGeminiError {
  httpStatus: number;
  code: GeminiErrorCode;
  error: string;
  retryable: boolean;
}

const ERROR_MESSAGES: Record<AppLanguage, Record<GeminiErrorCode, string>> = {
  uz: {
    BILLING_DEPLETED:
      'AI kredit balansi tugagan. Gemini AI qayta ishlashi uchun AI Studio hisobingizda kredit balansini to‘ldiring yoki Settings > Secrets bo‘limida faol API kalitni tanlang.',
    RATE_LIMITED:
      'AI so‘rovlar limiti vaqtincha to‘ldi. 10–15 soniyadan so‘ng qayta urinib ko‘ring.',
    API_KEY_INVALID:
      'Gemini AI ulanish kaliti yaroqsiz yoki ruxsat etilmagan. AI Studio’dagi Settings > Secrets bo‘limini tekshiring.',
    SERVICE_BUSY:
      'AI xizmati hozir biroz band. Bir necha soniyadan so‘ng qayta urinib ko‘ring.',
    UPSTREAM_ERROR:
      'AI tahlil xizmati bilan ulanishda vaqtinchalik xatolik yuz berdi. Qayta urinib ko‘ring.',
  },
  ru: {
    BILLING_DEPLETED:
      'Кредитный баланс AI исчерпан. Чтобы Gemini AI снова заработал, пополните баланс в AI Studio или выберите активный API-ключ в Settings > Secrets.',
    RATE_LIMITED:
      'Лимит запросов к AI временно исчерпан. Повторите попытку через 10–15 секунд.',
    API_KEY_INVALID:
      'API-ключ Gemini AI недействителен или не имеет доступа. Проверьте Settings > Secrets в AI Studio.',
    SERVICE_BUSY:
      'Сервис AI сейчас временно перегружен. Повторите попытку через несколько секунд.',
    UPSTREAM_ERROR:
      'Произошла временная ошибка при обращении к AI. Попробуйте ещё раз.',
  },
  en: {
    BILLING_DEPLETED:
      'AI prepayment credits are depleted. Add credits in AI Studio or select a billing-enabled API key in Settings > Secrets to resume Gemini AI.',
    RATE_LIMITED:
      'AI request quota is temporarily full. Please try again in 10–15 seconds.',
    API_KEY_INVALID:
      'Gemini API key is invalid or lacks permission. Please verify your key in AI Studio Settings > Secrets.',
    SERVICE_BUSY:
      'The AI service is temporarily busy. Please try again in a few seconds.',
    UPSTREAM_ERROR:
      'A temporary error occurred while contacting Gemini AI. Please try again.',
  },
  kaa: {
    BILLING_DEPLETED:
      'AI кредит балансы таўсылған. Gemini AI қайта ислеўи ушын AI Studio есабыңызда кредит балансын толтырың яки Settings > Secrets бөлиминде белсенди API гилтин таңлаң.',
    RATE_LIMITED:
      'AI сораўлар лимити ўақытша толды. 10–15 секундтан соң қайта урынып көриң.',
    API_KEY_INVALID:
      'Gemini AI жалғаныў гилти жарамсыз яки руқсат берилмеген. AI Studio’дағы Settings > Secrets бөлимин тексериң.',
    SERVICE_BUSY:
      'AI хызмети ҳәзир бираз бәнт. Бир неше секундтан соң қайта урынып көриң.',
    UPSTREAM_ERROR:
      'AI таллаў хызмети менен байланыста ўақытша қәтелик жүз берди. Қайта урынып көриң.',
  },
};

function extractRawErrorInfo(err: unknown): { numericCode?: number; statusText: string; rawText: string } {
  const anyErr = err as any;
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : String(err || '');
  let numericCode: number | undefined =
    typeof anyErr?.status === 'number'
      ? anyErr.status
      : typeof anyErr?.code === 'number'
        ? anyErr.code
        : undefined;
  let statusText = typeof anyErr?.status === 'string' ? anyErr.status : '';
  let combinedText = rawMessage;

  // @google/genai often embeds raw JSON inside err.message: {"error":{"code":402,"message":"...","status":"RESOURCE_EXHAUSTED"}}
  const jsonStart = rawMessage.indexOf('{');
  const jsonEnd = rawMessage.lastIndexOf('}');
  if (jsonStart >= 0 && jsonEnd > jsonStart) {
    try {
      const parsed = JSON.parse(rawMessage.slice(jsonStart, jsonEnd + 1));
      const inner = parsed?.error || parsed;
      if (typeof inner?.code === 'number') numericCode = inner.code;
      if (typeof inner?.status === 'string') statusText = inner.status;
      if (typeof inner?.message === 'string') {
        combinedText = `${inner.message} ${statusText} ${rawMessage}`;
      }
    } catch {
      // Ignore non-JSON braces
    }
  }

  return { numericCode, statusText, rawText: combinedText };
}

export function detectGeminiErrorCode(err: unknown): GeminiErrorCode {
  const { numericCode, statusText, rawText } = extractRawErrorInfo(err);
  const haystack = `${statusText} ${rawText}`;

  if (
    numericCode === 402 ||
    /prepayment\s+credits|credits\s+are\s+depleted|billing#prepay|payment\s+required|\b402\b/i.test(haystack)
  ) {
    return 'BILLING_DEPLETED';
  }

  if (
    numericCode === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|invalid\s+api\s+key|GEMINI_API_KEY\s+is\s+not\s+configured/i.test(
      haystack
    )
  ) {
    return 'API_KEY_INVALID';
  }

  if (
    numericCode === 429 ||
    /429|RESOURCE_EXHAUSTED|quota|rate\s*limit|too\s+many\s+requests/i.test(haystack)
  ) {
    return 'RATE_LIMITED';
  }

  if (
    numericCode === 503 ||
    numericCode === 504 ||
    /503|504|UNAVAILABLE|overloaded|deadline\s+exceeded|timeout/i.test(haystack)
  ) {
    return 'SERVICE_BUSY';
  }

  return 'UPSTREAM_ERROR';
}

export function isNonRetryableGeminiError(err: unknown): boolean {
  const code = detectGeminiErrorCode(err);
  return code === 'BILLING_DEPLETED' || code === 'API_KEY_INVALID';
}

export function classifyGeminiError(
  err: unknown,
  lang?: unknown,
  locale?: unknown
): NormalizedGeminiError {
  const resolvedLang = resolveAppLanguage(lang, locale);
  const code = detectGeminiErrorCode(err);
  const localized = ERROR_MESSAGES[resolvedLang] || ERROR_MESSAGES.uz;

  switch (code) {
    case 'BILLING_DEPLETED':
      return {
        httpStatus: HttpStatus.PAYMENT_REQUIRED,
        code,
        error: localized.BILLING_DEPLETED,
        retryable: false,
      };
    case 'API_KEY_INVALID':
      return {
        httpStatus: HttpStatus.FORBIDDEN,
        code,
        error: localized.API_KEY_INVALID,
        retryable: false,
      };
    case 'RATE_LIMITED':
      return {
        httpStatus: HttpStatus.TOO_MANY_REQUESTS,
        code,
        error: localized.RATE_LIMITED,
        retryable: true,
      };
    case 'SERVICE_BUSY':
      return {
        httpStatus: HttpStatus.SERVICE_UNAVAILABLE,
        code,
        error: localized.SERVICE_BUSY,
        retryable: true,
      };
    default:
      return {
        httpStatus: HttpStatus.BAD_GATEWAY,
        code: 'UPSTREAM_ERROR',
        error: localized.UPSTREAM_ERROR,
        retryable: true,
      };
  }
}

export function toGeminiHttpException(
  err: unknown,
  lang?: unknown,
  locale?: unknown
): HttpException {
  if (err instanceof HttpException) {
    const resp = err.getResponse();
    // Preserve intentional 4xx client validation exceptions (e.g. BadRequestException)
    const status = err.getStatus();
    if (status === HttpStatus.BAD_REQUEST) {
      return err;
    }
    if (typeof resp === 'object' && resp && 'code' in resp && 'error' in resp) {
      return err;
    }
  }

  const normalized = classifyGeminiError(err, lang, locale);
  return new HttpException(
    {
      code: normalized.code,
      error: normalized.error,
      retryable: normalized.retryable,
    },
    normalized.httpStatus
  );
}
