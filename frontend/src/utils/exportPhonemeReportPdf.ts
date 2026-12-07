'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PronunciationSoundProgress, UserProgress } from '../types';
import { AppLanguage } from '../i18n/types';
import { getTargetSoundsMeta } from '../data/contentRegistry';
import {
  PhonemeCategoryFilter,
  classifyPhonemeCategory,
  getPhonemeCategoryLabel,
  matchesPhonemeCategory,
} from './phonemeCategories';
import {
  computePhonemeLevelProgress,
  computePhonemeSessionTrend,
  findPhonemeStat,
  resolvePhonemeMasteryTip,
} from '../components/PhonemeCoachingPrimitives';

export interface ExportPhonemeReportOptions {
  progress: UserProgress;
  lang: AppLanguage;
  selectedCategory: PhonemeCategoryFilter;
  rechartsContainerId?: string;
  d3ContainerId?: string;
}

interface ReportPhonemeRow {
  sound: string;
  title: string;
  categoryLabel: string;
  accuracy: number;
  attempts: number;
  correctAttempts: number;
  trendDelta: number | null;
  levelsCompleted: number;
  completionPct: number;
  tierLabel: string;
  tier: 'starter' | 'developing' | 'mastered';
  hint: string;
  currentLevel: number;
}

const PDF_COPY: Record<
  AppLanguage,
  {
    brandSubtitle: string;
    reportTitle: string;
    studentLabel: string;
    gradeLabel: string;
    dateLabel: string;
    filterLabel: string;
    kpiAccuracy: string;
    kpiExercises: string;
    kpiPhonemes: string;
    kpiStreak: string;
    rechartsSectionTitle: string;
    d3SectionTitle: string;
    tableSectionTitle: string;
    colPhoneme: string;
    colCategory: string;
    colAccuracy: string;
    colTrend: string;
    colAttempts: string;
    colLevels: string;
    colStatus: string;
    focusTitle: string;
    noFocusNeeded: string;
    footerNote: string;
    daysSuffix: string;
    noHistoryNote: string;
    accuracyLegend: string;
    attemptsLegend: string;
  }
> = {
  uz: {
    brandSubtitle: 'Bolalar nutqini rivojlantirish va talaffuz analitikasi',
    reportTitle: 'Tovushlarni o‘zlashtirish va mashq dinamikasi hisoboti',
    studentLabel: 'O‘quvchi',
    gradeLabel: 'Sinf / Guruh',
    dateLabel: 'Sana',
    filterLabel: 'Kategoriya filtri',
    kpiAccuracy: 'O‘rtacha aniqlik',
    kpiExercises: 'Jami mashqlar',
    kpiPhonemes: 'Mashq qilingan tovushlar',
    kpiStreak: 'Kunlik seriya',
    rechartsSectionTitle: '1. Tovushlar bo‘yicha aniqlik (%) va mashq chastotasi',
    d3SectionTitle: '2. Vaqt bo‘yicha o‘zlashtirish dinamikasi',
    tableSectionTitle: '3. Tovushlar kesimida batafsil natijalar va trend',
    colPhoneme: 'Tovush',
    colCategory: 'Kategoriya',
    colAccuracy: 'Aniqlik',
    colTrend: 'Trend',
    colAttempts: 'Urinish',
    colLevels: '8 bosqich',
    colStatus: 'Daraja',
    focusTitle: '4. Asosiy e’tibor va mashq tavsiyalari',
    noFocusNeeded: 'Barcha tanlangan tovushlarda barqaror o‘sish kuzatilmoqda. Muntazam takrorlashni davom ettiring.',
    footerNote: 'Notiq-Kids — Avtomatik shakllantirilgan logopedik progress hisoboti',
    daysSuffix: 'kun',
    noHistoryNote: 'Vaqt bo‘yicha trend bir necha kunlik mashqlardan so‘ng shakllanadi.',
    accuracyLegend: 'Aniqlik (%)',
    attemptsLegend: 'Urinishlar',
  },
  ru: {
    brandSubtitle: 'Платформа развития речи и аналитики произношения',
    reportTitle: 'Отчёт по освоению звуков и динамике практики',
    studentLabel: 'Ученик',
    gradeLabel: 'Класс / Группа',
    dateLabel: 'Дата',
    filterLabel: 'Фильтр категории',
    kpiAccuracy: 'Средняя точность',
    kpiExercises: 'Всего упражнений',
    kpiPhonemes: 'Отработано звуков',
    kpiStreak: 'Серия дней',
    rechartsSectionTitle: '1. Точность (%) и частота практики по звукам',
    d3SectionTitle: '2. Динамика освоения во времени',
    tableSectionTitle: '3. Детальная таблица по звукам и тренды сессий',
    colPhoneme: 'Звук',
    colCategory: 'Категория',
    colAccuracy: 'Точность',
    colTrend: 'Тренд',
    colAttempts: 'Попытки',
    colLevels: '8 этапов',
    colStatus: 'Уровень',
    focusTitle: '4. Приоритетные звуки и рекомендации',
    noFocusNeeded: 'По всем выбранным звукам наблюдается уверенный прогресс. Продолжайте регулярные тренировки.',
    footerNote: 'Notiq-Kids — Автоматический отчёт прогресса произношения',
    daysSuffix: 'дн.',
    noHistoryNote: 'График динамики формируется после нескольких тренировочных сессий.',
    accuracyLegend: 'Точность (%)',
    attemptsLegend: 'Попытки',
  },
  en: {
    brandSubtitle: 'Children Speech Therapy & Pronunciation Analytics',
    reportTitle: 'Phoneme Mastery & Practice Trends Report',
    studentLabel: 'Student',
    gradeLabel: 'Grade / Group',
    dateLabel: 'Report Date',
    filterLabel: 'Category Filter',
    kpiAccuracy: 'Avg Accuracy',
    kpiExercises: 'Total Exercises',
    kpiPhonemes: 'Phonemes Practiced',
    kpiStreak: 'Daily Streak',
    rechartsSectionTitle: '1. Phoneme Accuracy (%) & Practice Frequency',
    d3SectionTitle: '2. Mastery Trend Over Time',
    tableSectionTitle: '3. Detailed Phoneme Breakdown & Session Trends',
    colPhoneme: 'Phoneme',
    colCategory: 'Category',
    colAccuracy: 'Accuracy',
    colTrend: 'Trend',
    colAttempts: 'Tries',
    colLevels: '8 Levels',
    colStatus: 'Mastery Tier',
    focusTitle: '4. Priority Focus Phonemes & Practice Tips',
    noFocusNeeded: 'All selected phonemes are progressing steadily. Maintain short daily review sessions.',
    footerNote: 'Notiq-Kids — Generated Phoneme Mastery Summary Report',
    daysSuffix: 'days',
    noHistoryNote: 'Session-by-session timeline trends will expand as more practice days are recorded.',
    accuracyLegend: 'Accuracy (%)',
    attemptsLegend: 'Attempts',
  },
  kaa: {
    brandSubtitle: 'Балалар сөйлеўин раўажландырыў ҳәм талаффуз аналитикасы',
    reportTitle: 'Сеслерди өзлестириў ҳәм шынығыў динамикасы есабаты',
    studentLabel: 'Оқыўшы',
    gradeLabel: 'Класс / Топар',
    dateLabel: 'Сәне',
    filterLabel: 'Категория фильтри',
    kpiAccuracy: 'Орташа анықлық',
    kpiExercises: 'Жәми шынығыўлар',
    kpiPhonemes: 'Шыныққан сеслер',
    kpiStreak: 'Күнлик серия',
    rechartsSectionTitle: '1. Сеслер бойынша анықлық (%) ҳәм шынығыў жийилиги',
    d3SectionTitle: '2. Ўақыт бойынша өзлестириў динамикасы',
    tableSectionTitle: '3. Сеслер кесиминде нәтийжелер ҳәм тренд',
    colPhoneme: 'Сес',
    colCategory: 'Категория',
    colAccuracy: 'Анықлық',
    colTrend: 'Тренд',
    colAttempts: 'Урыныс',
    colLevels: '8 басқыш',
    colStatus: 'Дәреже',
    focusTitle: '4. Тийкарғы итибар ҳәм усыныслар',
    noFocusNeeded: 'Барлық таңланған сеслерде турақлы өсиў бар. Күнлик шынығыўларды даўам етиң.',
    footerNote: 'Notiq-Kids — Автомат таярланған талаффуз есабаты',
    daysSuffix: 'күн',
    noHistoryNote: 'Ўақыт бойынша график бир неше күнлик шынығыўлардан соң пайда болады.',
    accuracyLegend: 'Анықлық (%)',
    attemptsLegend: 'Урыныслар',
  },
};

const PAGE_W = 1240; // High-DPI A4 portrait canvas (~150dpi)
const PAGE_H = 1754;
const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

function createPageCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable for PDF generation');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return { canvas, ctx };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(truncateText(ctx, current, maxWidth));
  }
  return lines;
}

async function captureSvgFromContainer(containerId?: string): Promise<HTMLImageElement | null> {
  if (!containerId || typeof document === 'undefined') return null;
  const host = document.getElementById(containerId);
  if (!host) return null;

  const svgs = Array.from(host.querySelectorAll('svg'));
  // Pick the largest visible chart SVG inside the container (ignores tiny 16px Lucide icons)
  let bestSvg: SVGSVGElement | null = null;
  let bestArea = 0;

  for (const svg of svgs) {
    const rect = svg.getBoundingClientRect();
    const area = rect.width * rect.height;
    if (rect.width >= 180 && rect.height >= 120 && area > bestArea) {
      bestArea = area;
      bestSvg = svg;
    }
  }
  if (!bestSvg) return null;

  const rect = bestSvg.getBoundingClientRect();
  const clone = bestSvg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(Math.round(rect.width)));
  clone.setAttribute('height', String(Math.round(rect.height)));
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', `0 0 ${Math.round(rect.width)} ${Math.round(rect.height)}`);
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function drawFallbackBarChart(
  ctx: CanvasRenderingContext2D,
  rows: ReportPhonemeRow[],
  x: number,
  y: number,
  w: number,
  h: number,
  copy: (typeof PDF_COPY)[AppLanguage]
) {
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (rows.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(copy.noHistoryNote, x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    return;
  }

  const padL = 62;
  const padR = 32;
  const padT = 38;
  const padB = 46;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const maxAttempts = Math.max(5, ...rows.map((r) => r.attempts));

  // Legend
  ctx.font = `600 14px ${FONT_SANS}`;
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(x + padL, y + 12, 14, 14);
  ctx.fillStyle = '#334155';
  ctx.fillText(copy.accuracyLegend, x + padL + 22, y + 24);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + padL + 165, y + 12, 14, 14);
  ctx.fillStyle = '#334155';
  ctx.fillText(copy.attemptsLegend, x + padL + 187, y + 24);

  // Grid lines 0..100
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.fillStyle = '#64748b';
  for (const pct of [0, 25, 50, 75, 100]) {
    const py = y + padT + innerH - (pct / 100) * innerH;
    ctx.beginPath();
    ctx.moveTo(x + padL, py);
    ctx.lineTo(x + padL + innerW, py);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(`${pct}%`, x + padL - 10, py + 4);
  }
  ctx.textAlign = 'left';

  // 80% benchmark line
  const benchY = y + padT + innerH - 0.8 * innerH;
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + padL, benchY);
  ctx.lineTo(x + padL + innerW, benchY);
  ctx.stroke();
  ctx.restore();

  const sliceW = innerW / rows.length;
  const barW = Math.min(26, Math.max(10, sliceW * 0.3));

  rows.forEach((row, i) => {
    const cx = x + padL + i * sliceW + sliceW / 2;
    const accH = (row.accuracy / 100) * innerH;
    const attH = (row.attempts / maxAttempts) * innerH;

    ctx.fillStyle = '#0d9488';
    ctx.fillRect(cx - barW - 2, y + padT + innerH - accH, barW, accH);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx + 2, y + padT + innerH - attH, barW, attH);

    ctx.fillStyle = '#1e293b';
    ctx.font = `700 14px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(row.sound, cx, y + padT + innerH + 24);
  });
  ctx.textAlign = 'left';
}

function drawFallbackTimelineChart(
  ctx: CanvasRenderingContext2D,
  progress: UserProgress,
  allowedSounds: Set<string>,
  x: number,
  y: number,
  w: number,
  h: number,
  copy: (typeof PDF_COPY)[AppLanguage]
) {
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const byDate = new Map<string, number[]>();
  for (const snap of progress.starPathHistory || []) {
    if (!snap?.sound || !snap?.date) continue;
    if (!allowedSounds.has(snap.sound.toUpperCase())) continue;
    const dateKey = snap.date.slice(0, 10);
    const list = byDate.get(dateKey) || [];
    list.push(Math.max(0, Math.min(100, Math.round(snap.accuracy ?? 0))));
    byDate.set(dateKey, list);
  }

  const dates = Array.from(byDate.keys()).sort((a, b) => a.localeCompare(b));
  const series = dates.map((d) => {
    const vals = byDate.get(d) || [0];
    return {
      date: d.slice(5),
      avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
    };
  });

  if (series.length < 2) {
    ctx.fillStyle = '#64748b';
    ctx.font = `600 17px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(copy.noHistoryNote, x + w / 2, y + h / 2);
    ctx.textAlign = 'left';
    return;
  }

  const padL = 62;
  const padR = 32;
  const padT = 26;
  const padB = 42;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.fillStyle = '#64748b';
  for (const pct of [0, 50, 100]) {
    const py = y + padT + innerH - (pct / 100) * innerH;
    ctx.beginPath();
    ctx.moveTo(x + padL, py);
    ctx.lineTo(x + padL + innerW, py);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(`${pct}%`, x + padL - 10, py + 4);
  }

  ctx.strokeStyle = '#0d9488';
  ctx.lineWidth = 3;
  ctx.beginPath();
  series.forEach((pt, idx) => {
    const px = x + padL + (idx / (series.length - 1)) * innerW;
    const py = y + padT + innerH - (pt.avg / 100) * innerH;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  series.forEach((pt, idx) => {
    const px = x + padL + (idx / (series.length - 1)) * innerW;
    const py = y + padT + innerH - (pt.avg / 100) * innerH;
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    if (series.length <= 10 || idx === 0 || idx === series.length - 1 || idx % 2 === 0) {
      ctx.fillStyle = '#475569';
      ctx.font = `600 12px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(pt.date, px, y + padT + innerH + 22);
    }
  });
  ctx.textAlign = 'left';
}

function drawFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const pad = 14;
  const availW = boxW - pad * 2;
  const availH = boxH - pad * 2;
  const scale = Math.min(availW / img.width, availH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const dx = boxX + (boxW - drawW) / 2;
  const dy = boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawFooter(ctx: CanvasRenderingContext2D, note: string, pageNum: number, totalPages: number) {
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(64, PAGE_H - 64);
  ctx.lineTo(PAGE_W - 64, PAGE_H - 64);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = `500 14px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(note, 64, PAGE_H - 36);
  ctx.textAlign = 'right';
  ctx.fillText(`${pageNum} / ${totalPages}`, PAGE_W - 64, PAGE_H - 36);
  ctx.textAlign = 'left';
}

export async function exportPhonemeMasteryReportPdf({
  progress,
  lang,
  selectedCategory,
  rechartsContainerId = 'phoneme-recharts-svg-host',
  d3ContainerId = 'pronunciation-analytics-chart-wrapper',
}: ExportPhonemeReportOptions): Promise<string> {
  const copy = PDF_COPY[lang] || PDF_COPY.uz;
  const targetMeta = getTargetSoundsMeta(lang);
  const statsMap: Record<string, PronunciationSoundProgress> = progress.pronunciationStats || {};

  const orderedSounds: Array<{ sound: string; title: string }> = targetMeta.map((m) => ({
    sound: m.sound,
    title: m.title,
  }));
  const seen = new Set(orderedSounds.map((s) => s.sound.toUpperCase()));
  for (const key of Object.keys(statsMap)) {
    if (!seen.has(key.toUpperCase())) {
      orderedSounds.push({ sound: key, title: key });
      seen.add(key.toUpperCase());
    }
  }

  const filteredSounds = orderedSounds.filter((item) =>
    matchesPhonemeCategory(item.sound, selectedCategory)
  );
  const rowsToReport = filteredSounds.length > 0 ? filteredSounds : orderedSounds;

  const rows: ReportPhonemeRow[] = rowsToReport.map(({ sound, title }) => {
    const stat = findPhonemeStat(statsMap, sound);
    const tip = resolvePhonemeMasteryTip(lang, sound, stat);
    const levelProg = computePhonemeLevelProgress(stat);
    const trend = computePhonemeSessionTrend(sound, tip.accuracy, progress.starPathHistory, stat);
    const cat = classifyPhonemeCategory(sound);

    return {
      sound,
      title,
      categoryLabel: getPhonemeCategoryLabel(cat, lang),
      accuracy: tip.accuracy,
      attempts: tip.attempts,
      correctAttempts: Math.max(0, Math.round(stat?.correctAttempts ?? 0)),
      trendDelta: trend.delta,
      levelsCompleted: levelProg.completedCount,
      completionPct: levelProg.completionPct,
      tierLabel: tip.tierLabel,
      tier: tip.tier,
      hint: tip.anatomicalHint,
      currentLevel: levelProg.currentLevel,
    };
  });

  const practicedRows = rows.filter((r) => r.attempts > 0);
  const avgAccuracy =
    practicedRows.length > 0
      ? Math.round(practicedRows.reduce((s, r) => s + r.accuracy, 0) / practicedRows.length)
      : progress.totalExercisesDone > 0
        ? Math.round((progress.correctAnswersCount / progress.totalExercisesDone) * 100)
        : 0;

  const [rechartsImg, d3Img] = await Promise.all([
    captureSvgFromContainer(rechartsContainerId),
    captureSvgFromContainer(d3ContainerId),
  ]);

  const dateIso = new Date().toISOString().slice(0, 10);
  const categoryName = getPhonemeCategoryLabel(selectedCategory, lang);

  // =========================================================================
  // PAGE 1: Header, Student Summary, KPI Strip, Embedded Live Charts
  // =========================================================================
  const page1 = createPageCanvas();
  const ctx1 = page1.ctx;
  const marginX = 64;
  const contentW = PAGE_W - marginX * 2;

  // Top accent strip
  ctx1.fillStyle = '#0d9488';
  ctx1.fillRect(0, 0, PAGE_W, 14);

  // Brand + Title
  ctx1.fillStyle = '#0d9488';
  ctx1.font = `800 22px ${FONT_SANS}`;
  ctx1.fillText('Notiq-Kids', marginX, 66);

  ctx1.fillStyle = '#64748b';
  ctx1.font = `500 15px ${FONT_SANS}`;
  ctx1.fillText(copy.brandSubtitle, marginX + 130, 66);

  ctx1.fillStyle = '#0f172a';
  ctx1.font = `800 30px ${FONT_SANS}`;
  ctx1.fillText(truncateText(ctx1, copy.reportTitle, contentW), marginX, 114);

  // Student Metadata Grid
  const metaY = 140;
  drawRoundedRect(ctx1, marginX, metaY, contentW, 88, 14);
  ctx1.fillStyle = '#f8fafc';
  ctx1.fill();
  ctx1.strokeStyle = '#e2e8f0';
  ctx1.lineWidth = 1.5;
  ctx1.stroke();

  const metaCols = [
    { label: copy.studentLabel, value: progress.studentName || '—' },
    { label: copy.gradeLabel, value: progress.grade || '—' },
    { label: copy.filterLabel, value: categoryName },
    { label: copy.dateLabel, value: dateIso },
  ];
  const metaColW = contentW / metaCols.length;
  metaCols.forEach((col, i) => {
    const cx = marginX + i * metaColW + 20;
    ctx1.fillStyle = '#64748b';
    ctx1.font = `600 13px ${FONT_SANS}`;
    ctx1.fillText(col.label, cx, metaY + 32);
    ctx1.fillStyle = '#0f172a';
    ctx1.font = `700 17px ${FONT_SANS}`;
    ctx1.fillText(truncateText(ctx1, col.value, metaColW - 32), cx, metaY + 62);
  });

  // 4-KPI Summary Row
  const kpiY = 250;
  const kpiGap = 18;
  const kpiW = (contentW - kpiGap * 3) / 4;
  const kpis = [
    { label: copy.kpiAccuracy, value: `${avgAccuracy}%`, color: '#0d9488' },
    { label: copy.kpiExercises, value: String(progress.totalExercisesDone || 0), color: '#0284c7' },
    { label: copy.kpiPhonemes, value: `${practicedRows.length}/${rows.length}`, color: '#d97706' },
    {
      label: copy.kpiStreak,
      value: `${progress.streakDays || 0} ${copy.daysSuffix}`,
      color: '#e11d48',
    },
  ];
  kpis.forEach((kpi, i) => {
    const kx = marginX + i * (kpiW + kpiGap);
    drawRoundedRect(ctx1, kx, kpiY, kpiW, 96, 14);
    ctx1.fillStyle = '#ffffff';
    ctx1.fill();
    ctx1.strokeStyle = '#e2e8f0';
    ctx1.lineWidth = 1.5;
    ctx1.stroke();

    ctx1.fillStyle = '#64748b';
    ctx1.font = `600 14px ${FONT_SANS}`;
    ctx1.fillText(truncateText(ctx1, kpi.label, kpiW - 28), kx + 18, kpiY + 32);
    ctx1.fillStyle = kpi.color;
    ctx1.font = `800 30px ${FONT_SANS}`;
    ctx1.fillText(kpi.value, kx + 18, kpiY + 74);
  });

  // Chart 1: Recharts Phoneme Accuracy & Practice Frequency
  const chart1TitleY = 392;
  ctx1.fillStyle = '#0f172a';
  ctx1.font = `700 20px ${FONT_SANS}`;
  ctx1.fillText(copy.rechartsSectionTitle, marginX, chart1TitleY);

  const chart1Y = chart1TitleY + 18;
  const chart1H = 540;
  if (rechartsImg) {
    drawFittedImage(ctx1, rechartsImg, marginX, chart1Y, contentW, chart1H);
  } else {
    drawFallbackBarChart(ctx1, rows, marginX, chart1Y, contentW, chart1H, copy);
  }

  // Chart 2: D3 Mastery Timeline
  const chart2TitleY = chart1Y + chart1H + 46;
  ctx1.fillStyle = '#0f172a';
  ctx1.font = `700 20px ${FONT_SANS}`;
  ctx1.fillText(copy.d3SectionTitle, marginX, chart2TitleY);

  const chart2Y = chart2TitleY + 18;
  const chart2H = 540;
  if (d3Img) {
    drawFittedImage(ctx1, d3Img, marginX, chart2Y, contentW, chart2H);
  } else {
    const allowedSet = new Set(rows.map((r) => r.sound.toUpperCase()));
    drawFallbackTimelineChart(ctx1, progress, allowedSet, marginX, chart2Y, contentW, chart2H, copy);
  }

  drawFooter(ctx1, copy.footerNote, 1, 2);

  // =========================================================================
  // PAGE 2: Detailed Phoneme Table & Priority Practice Recommendations
  // =========================================================================
  const page2 = createPageCanvas();
  const ctx2 = page2.ctx;

  ctx2.fillStyle = '#0d9488';
  ctx2.fillRect(0, 0, PAGE_W, 14);

  ctx2.fillStyle = '#0f172a';
  ctx2.font = `800 24px ${FONT_SANS}`;
  ctx2.fillText(copy.tableSectionTitle, marginX, 74);

  ctx2.fillStyle = '#64748b';
  ctx2.font = `500 15px ${FONT_SANS}`;
  ctx2.fillText(
    `${progress.studentName || ''} · ${categoryName} · ${dateIso}`,
    marginX,
    102
  );

  // Table header
  const tableY = 126;
  const rowH = 54;
  const cols = [
    { label: copy.colPhoneme, x: marginX + 16, w: 230, align: 'left' as const },
    { label: copy.colCategory, x: marginX + 252, w: 210, align: 'left' as const },
    { label: copy.colAccuracy, x: marginX + 472, w: 96, align: 'right' as const },
    { label: copy.colTrend, x: marginX + 580, w: 96, align: 'right' as const },
    { label: copy.colAttempts, x: marginX + 686, w: 86, align: 'right' as const },
    { label: copy.colLevels, x: marginX + 784, w: 140, align: 'right' as const },
    { label: copy.colStatus, x: marginX + 942, w: 162, align: 'left' as const },
  ];

  drawRoundedRect(ctx2, marginX, tableY, contentW, 44, 10);
  ctx2.fillStyle = '#f1f5f9';
  ctx2.fill();

  ctx2.fillStyle = '#475569';
  ctx2.font = `700 14px ${FONT_SANS}`;
  cols.forEach((c) => {
    ctx2.textAlign = c.align;
    const drawX = c.align === 'right' ? c.x + c.w : c.x;
    ctx2.fillText(c.label, drawX, tableY + 28);
  });
  ctx2.textAlign = 'left';

  const maxVisibleRows = Math.min(rows.length, 18);
  let curY = tableY + 52;

  for (let i = 0; i < maxVisibleRows; i++) {
    const r = rows[i];
    if (i % 2 === 1) {
      ctx2.fillStyle = '#f8fafc';
      ctx2.fillRect(marginX, curY, contentW, rowH);
    }

    ctx2.strokeStyle = '#e2e8f0';
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(marginX, curY + rowH);
    ctx2.lineTo(marginX + contentW, curY + rowH);
    ctx2.stroke();

    const textY = curY + 33;

    // Phoneme
    ctx2.fillStyle = '#0f172a';
    ctx2.font = `700 15px ${FONT_SANS}`;
    ctx2.textAlign = 'left';
    ctx2.fillText(truncateText(ctx2, r.title, cols[0].w), cols[0].x, textY);

    // Category
    ctx2.fillStyle = '#475569';
    ctx2.font = `500 14px ${FONT_SANS}`;
    ctx2.fillText(truncateText(ctx2, r.categoryLabel, cols[1].w), cols[1].x, textY);

    // Accuracy
    ctx2.textAlign = 'right';
    ctx2.fillStyle = r.accuracy >= 80 ? '#059669' : r.accuracy >= 55 ? '#d97706' : '#0f172a';
    ctx2.font = `800 15px ${FONT_SANS}`;
    ctx2.fillText(`${r.accuracy}%`, cols[2].x + cols[2].w, textY);

    // Trend
    if (r.trendDelta !== null && r.trendDelta !== 0) {
      ctx2.fillStyle = r.trendDelta > 0 ? '#059669' : '#e11d48';
      ctx2.font = `700 14px ${FONT_SANS}`;
      ctx2.fillText(
        r.trendDelta > 0 ? `↑ +${r.trendDelta}%` : `↓ ${r.trendDelta}%`,
        cols[3].x + cols[3].w,
        textY
      );
    } else {
      ctx2.fillStyle = '#94a3b8';
      ctx2.font = `500 14px ${FONT_SANS}`;
      ctx2.fillText('—', cols[3].x + cols[3].w, textY);
    }

    // Attempts
    ctx2.fillStyle = '#334155';
    ctx2.font = `600 15px ${FONT_SANS}`;
    ctx2.fillText(String(r.attempts), cols[4].x + cols[4].w, textY);

    // 8-Level Completion
    ctx2.fillStyle = '#0f766e';
    ctx2.font = `700 14px ${FONT_SANS}`;
    ctx2.fillText(`${r.levelsCompleted}/8 · ${r.completionPct}%`, cols[5].x + cols[5].w, textY);

    // Mastery Tier
    ctx2.textAlign = 'left';
    ctx2.fillStyle =
      r.tier === 'mastered' ? '#059669' : r.tier === 'developing' ? '#b45309' : '#be123c';
    ctx2.font = `700 14px ${FONT_SANS}`;
    ctx2.fillText(truncateText(ctx2, r.tierLabel, cols[6].w), cols[6].x, textY);

    curY += rowH;
  }

  // Section 4: Priority Focus Recommendations
  const focusY = Math.min(curY + 48, PAGE_H - 420);
  ctx2.fillStyle = '#0f172a';
  ctx2.font = `800 20px ${FONT_SANS}`;
  ctx2.fillText(copy.focusTitle, marginX, focusY);

  const focusCandidates = [...rows]
    .filter((r) => r.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, 3);

  if (focusCandidates.length === 0) {
    drawRoundedRect(ctx2, marginX, focusY + 18, contentW, 82, 14);
    ctx2.fillStyle = '#ecfdf5';
    ctx2.fill();
    ctx2.strokeStyle = '#a7f3d0';
    ctx2.lineWidth = 1.5;
    ctx2.stroke();

    ctx2.fillStyle = '#065f46';
    ctx2.font = `600 16px ${FONT_SANS}`;
    ctx2.fillText(truncateText(ctx2, copy.noFocusNeeded, contentW - 40), marginX + 22, focusY + 64);
  } else {
    let recY = focusY + 20;
    for (const item of focusCandidates) {
      if (recY + 96 > PAGE_H - 80) break;
      drawRoundedRect(ctx2, marginX, recY, contentW, 88, 12);
      ctx2.fillStyle = '#f8fafc';
      ctx2.fill();
      ctx2.strokeStyle = '#e2e8f0';
      ctx2.lineWidth = 1.5;
      ctx2.stroke();

      ctx2.fillStyle = '#0f172a';
      ctx2.font = `700 16px ${FONT_SANS}`;
      ctx2.fillText(
        `${item.title} · ${item.accuracy}% · ${item.levelsCompleted}/8 (${item.completionPct}%)`,
        marginX + 20,
        recY + 30
      );

      ctx2.fillStyle = '#475569';
      ctx2.font = `500 14px ${FONT_SANS}`;
      const hintLines = wrapLines(ctx2, item.hint, contentW - 40, 2);
      hintLines.forEach((line, idx) => {
        ctx2.fillText(line, marginX + 20, recY + 54 + idx * 20);
      });

      recY += 102;
    }
  }

  drawFooter(ctx2, copy.footerNote, 2, 2);

  // Assemble A4 PDF via jsPDF (lazy-loaded on export click)
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pdf.addImage(page1.canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  pdf.addPage();
  pdf.addImage(page2.canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const safeStudent = (progress.studentName || 'student')
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'student';
  const catSuffix = selectedCategory === 'all' ? '' : `-${selectedCategory}`;
  const fileName = `Notiq-Kids-Report-${safeStudent}${catSuffix}-${dateIso}.pdf`;

  pdf.save(fileName);
  return fileName;
}
