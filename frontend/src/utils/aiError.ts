/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AppLanguage } from '../i18n/types';
import type { SpeechSummaryMetrics } from './speechAnalyzer';

export type AiErrorCode =
  | 'SILENT_AUDIO'
  | 'BILLING_DEPLETED'
  | 'RATE_LIMITED'
  | 'API_KEY_INVALID'
  | 'SERVICE_BUSY'
  | 'NETWORK_ERROR'
  | 'UPSTREAM_ERROR';

export interface AiUserError {
  code: AiErrorCode;
  title: string;
  message: string;
  hint?: string;
  tone: 'warning' | 'error';
  retryable: boolean;
}

export class AiApiError extends Error {
  public readonly aiError: AiUserError;

  constructor(aiError: AiUserError) {
    super(aiError.message);
    this.name = 'AiApiError';
    this.aiError = aiError;
  }
}

interface AiErrorCopy {
  silentTitle: string;
  silentMessage: string;
  silentHint: string;
  billingTitle: string;
  billingMessage: string;
  billingHint: string;
  rateTitle: string;
  rateMessage: string;
  rateHint: string;
  keyTitle: string;
  keyMessage: string;
  keyHint: string;
  busyTitle: string;
  busyMessage: string;
  busyHint: string;
  networkTitle: string;
  networkMessage: string;
  networkHint: string;
  genericTitle: string;
  genericMessage: string;
  genericHint: string;
  listenModelBtn: string;
  listenSelfBtn: string;
  retryBtn: string;
  recordAgainBtn: string;
}

export const AI_ERROR_UI_COPY: Record<AppLanguage, AiErrorCopy> = {
  uz: {
    silentTitle: 'Ovoz eshitilmadi',
    silentMessage: 'Yozuvda ovoz qayd etilmadi (0%). Mikrofonga yaqinroq turib, so‘zni balandroq va aniqroq aytib ko‘ring.',
    silentHint: 'Sukunat yozuvlari uchun AI krediti sarflanmadi.',
    billingTitle: 'AI tahlil vaqtincha mavjud emas',
    billingMessage: 'AI Studio loyihasidagi oldindan to‘langan kredit balansi tugagan. Gemini AI qayta ishlashi uchun AI Studio’da (Settings > Secrets) balansni to‘ldiring yoki faol API kalitni tanlang.',
    billingHint: 'Hozircha namuna ovozni va o‘z yozuvingizni tinglab mashqni davom ettirishingiz mumkin.',
    rateTitle: 'AI limiti vaqtincha to‘ldi',
    rateMessage: 'Qisqa vaqt ichida ko‘p so‘rov yuborildi. 10–15 soniya kutib qayta urinib ko‘ring.',
    rateHint: 'Kutish vaqtida namuna ovozni tinglab mashq qilishingiz mumkin.',
    keyTitle: 'AI ulanish kalitini tekshiring',
    keyMessage: 'Gemini API kaliti yaroqsiz yoki ruxsat etilmagan. AI Studio’dagi Settings > Secrets bo‘limini tekshiring.',
    keyHint: 'Kalit yangilangach, AI tahlil avtomatik tiklanadi.',
    busyTitle: 'AI xizmati hozir band',
    busyMessage: 'Serverga vaqtincha yuklama oshgan. Bir necha soniyadan so‘ng qayta urinib ko‘ring.',
    busyHint: 'O‘z yozuvingizni tinglab taqqoslashingiz mumkin.',
    networkTitle: 'Internet aloqasi uzildi',
    networkMessage: 'Server bilan bog‘lanib bo‘lmadi. Internet aloqasini tekshirib qayta urinib ko‘ring.',
    networkHint: 'Namuna va yozib olingan ovozni oflayn tinglash mumkin.',
    genericTitle: 'AI tahlilda vaqtinchalik xatolik',
    genericMessage: 'Ovozni AI orqali tahlil qilishda kutilmagan xatolik yuz berdi. Qayta urinib ko‘ring.',
    genericHint: 'Namuna ovozni tinglab qayta yozib ko‘ring.',
    listenModelBtn: 'Namuna ovoz',
    listenSelfBtn: 'O‘z ovozim',
    retryBtn: 'Qayta urinish',
    recordAgainBtn: 'Qayta yozish',
  },
  ru: {
    silentTitle: 'Голос не был слышен',
    silentMessage: 'В записи не зафиксирован голос (0%). Подойдите ближе к микрофону и произнесите слово громче и чётче.',
    silentHint: 'Кредиты AI на пустую запись не расходовались.',
    billingTitle: 'AI-анализ временно недоступен',
    billingMessage: 'Кредитный баланс в AI Studio исчерпан. Чтобы Gemini AI снова заработал, пополните баланс или выберите активный ключ в Settings > Secrets.',
    billingHint: 'Вы можете продолжить тренировку, прослушивая образец и свою запись.',
    rateTitle: 'Лимит запросов AI временно заполнен',
    rateMessage: 'Отправлено слишком много запросов подряд. Подождите 10–15 секунд и попробуйте снова.',
    rateHint: 'Пока можно прослушать образец и сравнить со своей записью.',
    keyTitle: 'Проверьте ключ подключения AI',
    keyMessage: 'API-ключ Gemini недействителен или не имеет доступа. Проверьте Settings > Secrets в AI Studio.',
    keyHint: 'После обновления ключа AI-анализ восстановится автоматически.',
    busyTitle: 'Сервис AI сейчас занят',
    busyMessage: 'Временная нагрузка на сервер AI. Повторите попытку через несколько секунд.',
    busyHint: 'Можно сравнить свою запись с образцом.',
    networkTitle: 'Нет связи с сервером',
    networkMessage: 'Не удалось подключиться к серверу. Проверьте интернет и попробуйте снова.',
    networkHint: 'Образец и вашу запись можно прослушать без сети.',
    genericTitle: 'Временная ошибка AI-анализа',
    genericMessage: 'Не удалось завершить AI-анализ. Пожалуйста, попробуйте ещё раз.',
    genericHint: 'Прослушайте образец и запишите попытку снова.',
    listenModelBtn: 'Образец',
    listenSelfBtn: 'Моя запись',
    retryBtn: 'Повторить',
    recordAgainBtn: 'Записать снова',
  },
  en: {
    silentTitle: 'No voice detected',
    silentMessage: 'Your recording was silent (0%). Move closer to the microphone and say the word clearly.',
    silentHint: 'No AI credits were used for this silent recording.',
    billingTitle: 'AI analysis temporarily unavailable',
    billingMessage: 'Prepayment credits for this AI Studio project are depleted. Add credits or select a billing-enabled API key in Settings > Secrets to resume Gemini AI.',
    billingHint: 'You can keep practicing now by listening to the sample voice and your own recording.',
    rateTitle: 'AI quota temporarily full',
    rateMessage: 'Too many requests were sent in a short time. Please wait 10–15 seconds and try again.',
    rateHint: 'Meanwhile, listen to the sample voice and compare with your recording.',
    keyTitle: 'Check AI API key',
    keyMessage: 'The Gemini API key is invalid or lacks permission. Please verify Settings > Secrets in AI Studio.',
    keyHint: 'AI analysis resumes automatically once an active key is selected.',
    busyTitle: 'AI service is busy',
    busyMessage: 'The AI service is experiencing temporary load. Please try again in a few seconds.',
    busyHint: 'You can still listen to your recording and the sample pronunciation.',
    networkTitle: 'Connection interrupted',
    networkMessage: 'Could not reach the server. Check your internet connection and try again.',
    networkHint: 'You can replay your recording and sample voice anytime.',
    genericTitle: 'Temporary AI analysis error',
    genericMessage: 'Something went wrong during AI analysis. Please try again.',
    genericHint: 'Try listening to the sample and recording once more.',
    listenModelBtn: 'Sample voice',
    listenSelfBtn: 'My recording',
    retryBtn: 'Try again',
    recordAgainBtn: 'Record again',
  },
  kaa: {
    silentTitle: 'Даўыс естилмеди',
    silentMessage: 'Жазыўда даўыс анықланбады (0%). Микрофонға жақынырақ турып, сөзди бәлентирек ҳәм анығырақ айтып көриң.',
    silentHint: 'Бос жазыў ушын AI кредити сарпланбады.',
    billingTitle: 'AI таллаў ўақытша қолжетпейди',
    billingMessage: 'AI Studio жойбарындағы алдын ала төленген кредит балансы таўсылған. Gemini AI қайта ислеўи ушын Settings > Secrets бөлиминде белсенди API гилтин таңлаң яки балансты толтырың.',
    billingHint: 'Ҳәзирше үлги даўысты ҳәм өз жазыўыңызды тыңлап шынығыўды даўам еттире аласыз.',
    rateTitle: 'AI сораўлар лимити ўақытша толды',
    rateMessage: 'Қысқа ўақыт ишинде көп сораў жиберилди. 10–15 секунд күтип қайта урынып көриң.',
    rateHint: 'Күтиў ўақтында үлги даўысты тыңлап шынығыўға болады.',
    keyTitle: 'AI жалғаныў гилтин тексериң',
    keyMessage: 'Gemini API гилти жарамсыз яки руқсат берилмеген. AI Studio’дағы Settings > Secrets бөлимин тексериң.',
    keyHint: 'Гилт жаңаланғаннан соң AI таллаў автомат түрде тикленеди.',
    busyTitle: 'AI хызмети ҳәзир бәнт',
    busyMessage: 'Серверге ўақытша жүклеме артты. Бир неше секундтан соң қайта урынып көриң.',
    busyHint: 'Өз жазыўыңызды тыңлап салыстыра аласыз.',
    networkTitle: 'Интернет байланысы үзилди',
    networkMessage: 'Сервер менен байланысыў мүмкин болмады. Интернетти тексерип қайта урынып көриң.',
    networkHint: 'Үлги ҳәм жазылған даўысты тыңлаў мүмкин.',
    genericTitle: 'AI таллаўда ўақытша қәтелик',
    genericMessage: 'Даўысты AI арқалы таллаўда қәтелик жүз берди. Қайта урынып көриң.',
    genericHint: 'Үлги даўысты тыңлап қайта жазып көриң.',
    listenModelBtn: 'Үлги даўыс',
    listenSelfBtn: 'Өз даўысым',
    retryBtn: 'Қайта урыныў',
    recordAgainBtn: 'Қайта жазыў',
  },
};

export function getAiErrorCopy(lang: AppLanguage): AiErrorCopy {
  return AI_ERROR_UI_COPY[lang] || AI_ERROR_UI_COPY.uz;
}

/**
 * Checks whether a recorded audio clip is effectively silent / empty so we don't spend Gemini credits.
 */
export function isSilentRecording(
  blob: Blob | null | undefined,
  summary: SpeechSummaryMetrics | null | undefined
): boolean {
  if (!blob || blob.size < 800) {
    return true;
  }
  if (!summary) {
    return false;
  }
  // If Web Audio analyser captured real frames and saw virtually zero sound throughout:
  return summary.peakVolume < 8 && summary.spokenDurationMs < 150 && summary.averageVolume < 5;
}

export function createSilentRecordingError(lang: AppLanguage): AiUserError {
  const copy = getAiErrorCopy(lang);
  return {
    code: 'SILENT_AUDIO',
    title: copy.silentTitle,
    message: copy.silentMessage,
    hint: copy.silentHint,
    tone: 'warning',
    retryable: false,
  };
}

function detectCodeFromTextAndStatus(rawText: string, httpStatus?: number, explicitCode?: string): AiErrorCode {
  if (
    explicitCode === 'BILLING_DEPLETED' ||
    explicitCode === 'RATE_LIMITED' ||
    explicitCode === 'API_KEY_INVALID' ||
    explicitCode === 'SERVICE_BUSY' ||
    explicitCode === 'UPSTREAM_ERROR' ||
    explicitCode === 'SILENT_AUDIO' ||
    explicitCode === 'NETWORK_ERROR'
  ) {
    return explicitCode;
  }

  if (
    httpStatus === 402 ||
    /prepayment\s+credits|credits\s+are\s+depleted|billing#prepay|payment\s+required|\b402\b/i.test(rawText)
  ) {
    return 'BILLING_DEPLETED';
  }

  if (
    httpStatus === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|invalid\s+api\s+key|GEMINI_API_KEY/i.test(rawText)
  ) {
    return 'API_KEY_INVALID';
  }

  if (
    httpStatus === 429 ||
    /429|RESOURCE_EXHAUSTED|quota|rate\s*limit|too\s+many\s+requests/i.test(rawText)
  ) {
    return 'RATE_LIMITED';
  }

  if (
    httpStatus === 503 ||
    httpStatus === 504 ||
    /503|504|UNAVAILABLE|overloaded|timeout|deadline/i.test(rawText)
  ) {
    return 'SERVICE_BUSY';
  }

  if (/Failed to fetch|NetworkError|Load failed|ERR_NETWORK/i.test(rawText)) {
    return 'NETWORK_ERROR';
  }

  return 'UPSTREAM_ERROR';
}

function looksLikeRawJsonOrTechnicalDump(text: string): boolean {
  const trimmed = text.trim();
  return (
    trimmed.startsWith('{') ||
    trimmed.includes('"error":') ||
    trimmed.includes('RESOURCE_EXHAUSTED') ||
    trimmed.includes('ai.google.dev') ||
    /Server error \(\d+\)/i.test(trimmed)
  );
}

/**
 * Converts any backend AI error response or thrown exception into a clean, localized 4-language AiUserError.
 * Guarantees raw JSON strings are never shown to users.
 */
export function parseAiErrorResponse(
  params: {
    httpStatus?: number;
    data?: Record<string, any> | null;
    rawError?: unknown;
  },
  lang: AppLanguage
): AiUserError {
  if (params.rawError instanceof AiApiError) {
    return params.rawError.aiError;
  }

  const copy = getAiErrorCopy(lang);
  const data = params.data || {};
  const rawMessage =
    typeof data?.error === 'string'
      ? data.error
      : typeof data?.message === 'string'
        ? data.message
        : params.rawError instanceof Error
          ? params.rawError.message
          : typeof params.rawError === 'string'
            ? params.rawError
            : '';

  const code = detectCodeFromTextAndStatus(
    rawMessage,
    params.httpStatus,
    typeof data?.code === 'string' ? data.code : undefined
  );

  const canUseServerText =
    Boolean(rawMessage.trim()) &&
    !looksLikeRawJsonOrTechnicalDump(rawMessage) &&
    typeof data?.code === 'string';

  switch (code) {
    case 'BILLING_DEPLETED':
      return {
        code,
        title: copy.billingTitle,
        message: canUseServerText ? rawMessage : copy.billingMessage,
        hint: copy.billingHint,
        tone: 'warning',
        retryable: false,
      };
    case 'RATE_LIMITED':
      return {
        code,
        title: copy.rateTitle,
        message: canUseServerText ? rawMessage : copy.rateMessage,
        hint: copy.rateHint,
        tone: 'warning',
        retryable: true,
      };
    case 'API_KEY_INVALID':
      return {
        code,
        title: copy.keyTitle,
        message: canUseServerText ? rawMessage : copy.keyMessage,
        hint: copy.keyHint,
        tone: 'warning',
        retryable: false,
      };
    case 'SERVICE_BUSY':
      return {
        code,
        title: copy.busyTitle,
        message: canUseServerText ? rawMessage : copy.busyMessage,
        hint: copy.busyHint,
        tone: 'warning',
        retryable: true,
      };
    case 'NETWORK_ERROR':
      return {
        code,
        title: copy.networkTitle,
        message: copy.networkMessage,
        hint: copy.networkHint,
        tone: 'error',
        retryable: true,
      };
    default:
      return {
        code: 'UPSTREAM_ERROR',
        title: copy.genericTitle,
        message: canUseServerText ? rawMessage : copy.genericMessage,
        hint: copy.genericHint,
        tone: 'error',
        retryable: true,
      };
  }
}
