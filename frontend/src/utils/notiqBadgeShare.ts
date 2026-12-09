/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { MasteryBadgeRecord } from '../types';
import type { AppLanguage } from '../i18n/types';

export type BadgeShareAudience = 'parent' | 'teacher';

export interface BadgePngParams {
  studentName: string;
  grade: string;
  sound: string;
  soundTitle: string;
  badgeRecord: MasteryBadgeRecord;
  masteredCount: number;
  totalSoundsCount?: number;
  lang?: AppLanguage;
}

export interface BadgeSharePayload {
  audience: BadgeShareAudience;
  lang: AppLanguage;
  studentName: string;
  grade: string;
  sound: string;
  soundTitle: string;
  accuracy: number;
  totalStars: number;
  maxStars: number;
  completedLevels: number;
  totalLevels: number;
  badgeCode: string;
  dateIso?: string;
  masteredCount: number;
  totalSoundsCount: number;
  greetingSnippet?: string | null;
}

export type SharePngResultMode = 'native' | 'download_and_copy' | 'cancelled';

const MONTHS_BY_LANG: Record<AppLanguage, string[]> = {
  uz: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ],
  ru: [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
  en: [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ],
  kaa: [
    'январь',
    'февраль',
    'март',
    'апрель',
    'май',
    'июнь',
    'июль',
    'август',
    'сентябрь',
    'октябрь',
    'ноябрь',
    'декабрь',
  ],
};

const CANVAS_COPY: Record<
  AppLanguage,
  {
    header: string;
    ribbon: string;
    awardedTo: string;
    soundLine: (sound: string, soundTitle: string) => string;
    stageLabel: string;
    starsLabel: string;
    accuracyLabel: string;
    badgeIdLabel: string;
    soundsWord: string;
  }
> = {
  uz: {
    header: 'NOTIQ-KIDS · RAQAMLI NISHON',
    ribbon: 'NOTIQ USTASI',
    awardedTo: 'Ushbu oliy unvon va raqamli nishon taqdim etiladi:',
    soundLine: (sound, soundTitle) => `«${sound}» tovushi · ${soundTitle} · 8/8 bosqich yakunlandi`,
    stageLabel: 'Bosqich',
    starsLabel: 'Yulduz',
    accuracyLabel: 'Aniqlik',
    badgeIdLabel: 'Nishon ID',
    soundsWord: 'tovush',
  },
  ru: {
    header: 'NOTIQ-KIDS · ЦИФРОВОЙ ЗНАЧОК',
    ribbon: 'МАСТЕР РЕЧИ',
    awardedTo: 'Настоящее почётное звание и цифровой значок вручается:',
    soundLine: (sound, soundTitle) => `Звук «${sound}» · ${soundTitle} · 8/8 этапов пройдено`,
    stageLabel: 'Этапы',
    starsLabel: 'Звёзды',
    accuracyLabel: 'Точность',
    badgeIdLabel: 'ID значка',
    soundsWord: 'звук.',
  },
  en: {
    header: 'NOTIQ-KIDS · DIGITAL BADGE',
    ribbon: 'SPEECH MASTER',
    awardedTo: 'This official mastery title and digital badge is awarded to:',
    soundLine: (sound, soundTitle) => `Sound "${sound}" · ${soundTitle} · 8/8 stages completed`,
    stageLabel: 'Stages',
    starsLabel: 'Stars',
    accuracyLabel: 'Accuracy',
    badgeIdLabel: 'Badge ID',
    soundsWord: 'sounds',
  },
  kaa: {
    header: 'NOTIQ-KIDS · САНЛЫ БЕЛГИ',
    ribbon: 'НОТЫҚ УСТАСЫ',
    awardedTo: 'Бул жоқары атақ ҳәм санлы белги тапсырылады:',
    soundLine: (sound, soundTitle) => `«${sound}» сеси · ${soundTitle} · 8/8 басқыш жуўмақланды`,
    stageLabel: 'Басқыш',
    starsLabel: 'Жулдыз',
    accuracyLabel: 'Анықлық',
    badgeIdLabel: 'Белги ID',
    soundsWord: 'сес',
  },
};

export function formatLocalizedBadgeDate(isoString?: string, lang: AppLanguage = 'uz'): string {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) {
    return lang === 'ru' ? 'Сегодня' : lang === 'en' ? 'Today' : lang === 'kaa' ? 'Бүгин' : 'Bugun';
  }
  const months = MONTHS_BY_LANG[lang] || MONTHS_BY_LANG.uz;
  if (lang === 'en') {
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }
  if (lang === 'ru') {
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }
  return `${date.getDate()}-${months[date.getMonth()]}, ${date.getFullYear()}`;
}

function getSafeShareFileName(sound: string): string {
  const cleanSound = sound.trim().toUpperCase().replace(/[^A-ZА-ЯЁ0-9]/gi, '') || 'R';
  return `Notiq-Ustasi-${cleanSound}-nishon.png`;
}

/**
 * Renders the 1080x1080 Notiq Ustasi digital certificate badge on an offscreen canvas.
 */
export function renderDigitalBadgeCanvas(params: BadgePngParams): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;

  const {
    studentName,
    grade,
    sound,
    soundTitle,
    badgeRecord,
    masteredCount,
    totalSoundsCount = 6,
    lang = 'uz',
  } = params;
  const c = CANVAS_COPY[lang] || CANVAS_COPY.uz;
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep royal navy backdrop with subtle warm radial highlight
  const bgGrad = ctx.createRadialGradient(size / 2, size * 0.36, 40, size / 2, size / 2, size * 0.72);
  bgGrad.addColorStop(0, '#1e293b');
  bgGrad.addColorStop(0.55, '#0f172a');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Outer double gold frame
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, size - 84, size - 84);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, size - 116, size - 116);

  // Radiating subtle rays behind crest
  const cx = size / 2;
  const cy = 370;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 24; i++) {
    ctx.rotate((Math.PI * 2) / 24);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-16, -240);
    ctx.lineTo(16, -240);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.08)' : 'rgba(251, 191, 36, 0.02)';
    ctx.fill();
  }
  ctx.restore();

  // Brand top header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fcd34d';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.header, cx, 118);

  // Golden scalloped medallion outer ring
  const outerRingGrad = ctx.createLinearGradient(cx - 170, cy - 170, cx + 170, cy + 170);
  outerRingGrad.addColorStop(0, '#fef08a');
  outerRingGrad.addColorStop(0.4, '#f59e0b');
  outerRingGrad.addColorStop(0.8, '#d97706');
  outerRingGrad.addColorStop(1, '#fde047');

  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0, Math.PI * 2);
  ctx.fillStyle = outerRingGrad;
  ctx.fill();

  // Inner royal indigo enamel circle
  const innerGrad = ctx.createRadialGradient(cx, cy - 40, 20, cx, cy, 154);
  innerGrad.addColorStop(0, '#312e81');
  innerGrad.addColorStop(1, '#1e1b4b');
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.fillStyle = innerGrad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 138, 0, Math.PI * 2);
  ctx.stroke();

  // 8 golden stars around upper arc (representing 8/8 stages)
  for (let i = 0; i < 8; i++) {
    const angle = -Math.PI * 0.84 + (i * (Math.PI * 0.68)) / 7;
    const sx = cx + Math.cos(angle) * 116;
    const sy = cy + Math.sin(angle) * 116;
    ctx.fillStyle = '#fde047';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('★', sx, sy + 8);
  }

  // Embossed target sound letter
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${sound.length > 1 ? 104 : 128}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(sound, cx, cy + 44);

  // Curved ribbon banner below medallion
  const ribbonGrad = ctx.createLinearGradient(cx - 210, cy + 130, cx + 210, cy + 190);
  ribbonGrad.addColorStop(0, '#d97706');
  ribbonGrad.addColorStop(0.5, '#fbbf24');
  ribbonGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = ribbonGrad;
  ctx.beginPath();
  ctx.roundRect(cx - 210, cy + 128, 420, 64, 16);
  ctx.fill();
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#451a03';
  ctx.font = '900 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.ribbon, cx, cy + 172);

  // Recipient & Title text
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.awardedTo, cx, 628);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(studentName, cx, 702);

  ctx.fillStyle = '#fcd34d';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(c.soundLine(sound, soundTitle), cx, 758);

  // Clean hairline divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 804);
  ctx.lineTo(size - 150, 804);
  ctx.stroke();

  // 3 Metrics Row
  const metrics = [
    { value: '8 / 8', label: c.stageLabel },
    { value: '24 / 24', label: c.starsLabel },
    { value: `${badgeRecord.accuracy}%`, label: c.accuracyLabel },
  ];
  metrics.forEach((m, i) => {
    const mx = 270 + i * 270;
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 38px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.value, mx, 868);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.label, mx, 904);
  });

  // Verification Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${grade} · ${c.badgeIdLabel}: ${badgeRecord.badgeCode} · ${formatLocalizedBadgeDate(badgeRecord.awardedAt, lang)} · ${masteredCount}/${totalSoundsCount} ${c.soundsWord}`,
    cx,
    982
  );

  return canvas;
}

export function downloadDigitalBadgePng(params: BadgePngParams): boolean {
  const canvas = renderDigitalBadgeCanvas(params);
  if (!canvas) return false;
  const link = document.createElement('a');
  link.download = getSafeShareFileName(params.sound);
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export async function createDigitalBadgePngFile(params: BadgePngParams): Promise<File | null> {
  const canvas = renderDigitalBadgeCanvas(params);
  if (!canvas) return null;

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), 'image/png', 1);
  });
  if (!blob) return null;

  return new File([blob], getSafeShareFileName(params.sound), { type: 'image/png' });
}

/**
 * Builds an audience-tailored, 4-language share message for WhatsApp / Telegram / Web Share.
 */
export function buildNotiqUstasiShareMessage(payload: BadgeSharePayload): string {
  const {
    audience,
    lang,
    studentName,
    grade,
    sound,
    soundTitle,
    accuracy,
    totalStars,
    maxStars,
    completedLevels,
    totalLevels,
    badgeCode,
    dateIso,
    masteredCount,
    totalSoundsCount,
    greetingSnippet,
  } = payload;

  const formattedDate = formatLocalizedBadgeDate(dateIso, lang);
  const cleanQuote = greetingSnippet ? greetingSnippet.trim().replace(/\s+/g, ' ').slice(0, 180) : '';

  if (lang === 'ru') {
    const header =
      audience === 'teacher'
        ? `👩‍🏫 Здравствуйте, логопед / учитель!\nСпешим поделиться новым достижением ученика на платформе Notiq-Kids:`
        : `🎉 Ура! Новый значок «Мастер речи» (Notiq Ustasi)!`;
    const quoteLine = cleanQuote ? `\n💬 Поздравление: «${cleanQuote}»` : '';
    const footer =
      audience === 'teacher'
        ? `\nБудем рады вашей оценке и рекомендациям по следующему звуку!`
        : `\nГордимся регулярными занятиями и чистой речью!`;

    return `${header}

👤 Ученик: ${studentName} (${grade})
🏅 Звук: «${sound}» (${soundTitle})
✅ Этапы: ${completedLevels}/${totalLevels}
⭐ Звёзды: ${totalStars}/${maxStars}
🎯 Точность: ${accuracy}%
📈 Освоено звуков: ${masteredCount}/${totalSoundsCount}
🔖 ID значка: ${badgeCode} · ${formattedDate}${quoteLine}${footer}`;
  }

  if (lang === 'en') {
    const header =
      audience === 'teacher'
        ? `👩‍🏫 Hello Teacher / Speech Therapist!\nSharing a new Notiq-Kids pronunciation mastery milestone:`
        : `🎉 New "Notiq Ustasi" (Speech Master) Badge Unlocked!`;
    const quoteLine = cleanQuote ? `\n💬 Celebration note: "${cleanQuote}"` : '';
    const footer =
      audience === 'teacher'
        ? `\nThank you for your guidance — ready for the next target sound!`
        : `\nSo proud of this speech practice achievement!`;

    return `${header}

👤 Student: ${studentName} (${grade})
🏅 Target sound: "${sound}" (${soundTitle})
✅ Stages completed: ${completedLevels}/${totalLevels}
⭐ Stars earned: ${totalStars}/${maxStars}
🎯 Accuracy: ${accuracy}%
📈 Mastered sounds: ${masteredCount}/${totalSoundsCount}
🔖 Badge ID: ${badgeCode} · ${formattedDate}${quoteLine}${footer}`;
  }

  if (lang === 'kaa') {
    const header =
      audience === 'teacher'
        ? `👩‍🏫 Ассалаўма алейкум, устаз!\nNotiq-Kids платформасындағы жаңа «Нотық Устасы» жетискенлиги менен бөлисемиз:`
        : `🎉 Сүйинши! Жаңа «Нотық Устасы» (Notiq Ustasi) санлы белгиси ашылды!`;
    const quoteLine = cleanQuote ? `\n💬 Табрик: «${cleanQuote}»` : '';
    const footer =
      audience === 'teacher'
        ? `\nКейинги сес бойынша усынысларыңызды күтип қаламыз!`
        : `\nКүнлик шынығыўлар ҳәм анық сөйлеў жетискенлиги қутлы болсын!`;

    return `${header}

👤 Оқыўшы: ${studentName} (${grade})
🏅 Сес: «${sound}» (${soundTitle})
✅ Басқышлар: ${completedLevels}/${totalLevels}
⭐ Жулдызлар: ${totalStars}/${maxStars}
🎯 Анықлық: ${accuracy}%
📈 Ийеленген сеслер: ${masteredCount}/${totalSoundsCount}
🔖 Белги ID: ${badgeCode} · ${formattedDate}${quoteLine}${footer}`;
  }

  // Default: Uzbek ('uz')
  const header =
    audience === 'teacher'
      ? `👩‍🏫 Assalomu alaykum, ustoz!\nNotiq-Kids platformasida yangi «Notiq Ustasi» yutug‘i bilan bo‘lishamiz:`
      : `🎉 Suyunchi! Yangi «Notiq Ustasi» raqamli nishoni qo‘lga kiritildi!`;
  const quoteLine = cleanQuote ? `\n💬 Tabrik: «${cleanQuote}»` : '';
  const footer =
    audience === 'teacher'
      ? `\nKeyingi tovush bo‘yicha tavsiyalaringizni kutib qolamiz!`
      : `\nMuntazam mashqlar va ravon nutq sari ajoyib qadam muborak bo‘lsin!`;

  return `${header}

👤 O‘quvchi: ${studentName} (${grade})
🏅 Tovush: «${sound}» (${soundTitle})
✅ Bosqichlar: ${completedLevels}/${totalLevels}
⭐ Yulduzlar: ${totalStars}/${maxStars}
🎯 Aniqlik: ${accuracy}%
📈 Egallangan tovushlar: ${masteredCount}/${totalSoundsCount}
🔖 Nishon ID: ${badgeCode} · ${formattedDate}${quoteLine}${footer}`;
}

export function getSafeAppShareUrl(): string {
  if (typeof window === 'undefined') return 'https://notiq-kids.uz';
  const origin = window.location?.origin;
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin;
  }
  return 'https://notiq-kids.uz';
}

export function buildTelegramShareUrl(text: string, url?: string): string {
  const safeUrl = url && /^https?:\/\//i.test(url) ? url : getSafeAppShareUrl();
  return `https://t.me/share/url?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyShareTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to textarea copy
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Shares the 1080x1080 PNG badge + formatted text natively via Web Share Level 2 (mobile WhatsApp/Telegram),
 * or smoothly downloads the PNG + copies the text on desktop browsers.
 */
export async function shareBadgeWithPngImage(
  payload: BadgeSharePayload,
  pngParams: BadgePngParams
): Promise<SharePngResultMode> {
  const message = buildNotiqUstasiShareMessage(payload);
  const shareTitle = `Notiq Ustasi — ${payload.sound}`;

  const pngFile = await createDigitalBadgePngFile(pngParams);

  if (
    pngFile &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [pngFile] })
  ) {
    try {
      await navigator.share({
        title: shareTitle,
        text: message,
        files: [pngFile],
      });
      return 'native';
    } catch (err: unknown) {
      const errName = (err as { name?: string })?.name;
      if (errName === 'AbortError') {
        return 'cancelled';
      }
      // Fall back to download + clipboard copy if native share fails
    }
  }

  downloadDigitalBadgePng(pngParams);
  await copyShareTextToClipboard(message);
  return 'download_and_copy';
}
