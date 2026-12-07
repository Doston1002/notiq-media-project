'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { BarChart3, Play, Radar as RadarIcon } from 'lucide-react';
import { PronunciationSoundProgress, UserProgress, ViewMode } from '../types';
import { getTargetSoundsMeta } from '../data/contentRegistry';
import { AppLanguage, useAppLanguage } from '../i18n';
import {
  ChartAggregateLevelProgressBar,
  PhonemeAudioGuideButton,
  PhonemeLevelProgressBar,
  PhonemeSessionTrend,
  PhonemeTipPopover,
  PhonemeTrendArrow,
  computePhonemeSessionTrend,
  findPhonemeStat,
} from './PhonemeCoachingPrimitives';

import {
  PhonemeCategoryFilter,
  getPhonemeCategoryLabel,
  matchesPhonemeCategory,
} from '../utils/phonemeCategories';

interface PhonemeStatsRechartsPanelProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
  onStartLevel?: (sound: string, level: number) => void;
  selectedCategory?: PhonemeCategoryFilter;
  onResetCategory?: () => void;
}

type ChartVariant = 'bar' | 'radar';
type ScopeFilter = 'all' | 'practiced';

interface PhonemeChartRow {
  sound: string;
  title: string;
  accuracy: number;
  attempts: number;
  correctAttempts: number;
  frequencyIndex: number;
  currentLevel: number;
  completedLevelsCount: number;
  lastPracticed: string | null;
  sessionTrend: PhonemeSessionTrend;
}

const MASTERY_BENCHMARK = 80;

const COPY_BY_LANG: Record<
  AppLanguage,
  {
    heading: string;
    subtitle: string;
    barLabel: string;
    radarLabel: string;
    allLabel: string;
    practicedLabel: string;
    accuracySeries: string;
    frequencySeries: string;
    frequencyRadarSeries: string;
    masteryTarget: string;
    practicedSummary: (practiced: number, total: number) => string;
    avgAccuracySummary: (pct: number) => string;
    totalAttemptsSummary: (n: number) => string;
    focusSummary: (sound: string, pct: number) => string;
    tooltipAccuracy: string;
    tooltipAttempts: string;
    tooltipCorrect: (correct: number, total: number) => string;
    tooltipLevel: (lvl: number) => string;
    tooltipLastPracticed: string;
    tooltipNever: string;
    tooltipClickHint: string;
    radarScaleNote: string;
    quickPracticeLabel: string;
    attemptsShort: (n: number) => string;
    emptyTitle: string;
    emptyDescription: string;
    emptyAction: string;
    radarMinNote: string;
    radarFewItemsNote: string;
    categoryEmptyTitle: (catLabel: string) => string;
    categoryEmptyDescription: string;
    resetCategoryAction: string;
  }
> = {
  uz: {
    heading: 'Tovushlar bo‘yicha aniqlik va mashq chastotasi',
    subtitle: 'Har bir tovushning talaffuz aniqligi (%) va bajarilgan urinishlar sonini taqqoslang',
    barLabel: 'Ustunli grafik',
    radarLabel: 'Radar grafik',
    allLabel: 'Barchasi',
    practicedLabel: 'Mashq qilingan',
    accuracySeries: 'Aniqlik (%)',
    frequencySeries: 'Mashq chastotasi (urinish)',
    frequencyRadarSeries: 'Chastota indeksi (nisbiy %)',
    masteryTarget: '80% maqsad',
    practicedSummary: (p, tot) => `${p}/${tot} tovush mashq qilingan`,
    avgAccuracySummary: (pct) => `O‘rtacha aniqlik: ${pct}%`,
    totalAttemptsSummary: (n) => `Jami urinishlar: ${n}`,
    focusSummary: (sound, pct) => `E’tibor kerak: ${sound} (${pct}%)`,
    tooltipAccuracy: 'Talaffuz aniqligi',
    tooltipAttempts: 'Mashq chastotasi',
    tooltipCorrect: (c, tot) => `${c}/${tot} to‘g‘ri`,
    tooltipLevel: (lvl) => `${lvl}/8-bosqich`,
    tooltipLastPracticed: 'Oxirgi mashq',
    tooltipNever: 'Hali boshlanmagan',
    tooltipClickHint: 'Mashqni boshlash uchun ustiga bosing',
    radarScaleNote: 'Radar rejimida chastota eng ko‘p mashq qilingan tovushga nisbatan 0–100 shkalada ko‘rsatiladi; aniq son ko‘rsatkichda ko‘rinadi.',
    quickPracticeLabel: 'Tovushni tanlab mashqqa o‘tish:',
    attemptsShort: (n) => `${n} urinish`,
    emptyTitle: 'Hali tovushlar bo‘yicha mashq natijalari yo‘q',
    emptyDescription: 'Birinchi talaffuz mashqini bajarganingizdan so‘ng har bir tovushning aniqligi va mashq chastotasi bu yerda aks etadi.',
    emptyAction: 'Talaffuz mashqini boshlash',
    radarMinNote: 'Radar shakli uchun kamida 3 ta tovush ko‘rsatilmoqda.',
    radarFewItemsNote: 'Ushbu toifada 3 tadan kam tovush bo‘lgani uchun aniq ustunli ko‘rinish ko‘rsatilmoqda.',
    categoryEmptyTitle: (catLabel) => `“${catLabel}” toifasida joriy tilda tovushlar yo‘q`,
    categoryEmptyDescription: 'Boshqa fonetik toifani tanlang yoki barcha kuzatilayotgan tovushlarni ko‘rish uchun filtrni tozalang.',
    resetCategoryAction: 'Barcha tovushlarni ko‘rsatish',
  },
  ru: {
    heading: 'Точность и частота практики по звукам',
    subtitle: 'Сравните точность произношения (%) и количество попыток по каждому отслеживаемому звуку',
    barLabel: 'Столбцы',
    radarLabel: 'Радар',
    allLabel: 'Все звуки',
    practicedLabel: 'С практикой',
    accuracySeries: 'Точность (%)',
    frequencySeries: 'Частота практики (попытки)',
    frequencyRadarSeries: 'Индекс частоты (отн. %)',
    masteryTarget: 'Цель 80%',
    practicedSummary: (p, tot) => `Отработано звуков: ${p}/${tot}`,
    avgAccuracySummary: (pct) => `Средняя точность: ${pct}%`,
    totalAttemptsSummary: (n) => `Всего попыток: ${n}`,
    focusSummary: (sound, pct) => `В фокусе: ${sound} (${pct}%)`,
    tooltipAccuracy: 'Точность произношения',
    tooltipAttempts: 'Частота практики',
    tooltipCorrect: (c, tot) => `${c}/${tot} верно`,
    tooltipLevel: (lvl) => `Уровень ${lvl}/8`,
    tooltipLastPracticed: 'Последняя практика',
    tooltipNever: 'Ещё не тренировали',
    tooltipClickHint: 'Нажмите, чтобы перейти к тренировке звука',
    radarScaleNote: 'На радар-графике частота масштабирована от 0 до 100 относительно самого частого звука; точное число указано в подсказке.',
    quickPracticeLabel: 'Перейти к тренировке звука:',
    attemptsShort: (n) => `${n} поп.`,
    emptyTitle: 'Пока нет данных по звукам',
    emptyDescription: 'После первого упражнения на произношение здесь появятся точность и частота практики по каждому звуку.',
    emptyAction: 'Начать тренировку произношения',
    radarMinNote: 'Для построения радара отображаются все отслеживаемые звуки.',
    radarFewItemsNote: 'В выбранной категории меньше 3 звуков, поэтому показаны столбцы для лучшей читаемости.',
    categoryEmptyTitle: (catLabel) => `В категории «${catLabel}» нет звуков для этого языка`,
    categoryEmptyDescription: 'Выберите другую фонетическую категорию или сбросьте фильтр, чтобы увидеть все отслеживаемые звуки.',
    resetCategoryAction: 'Показать все звуки',
  },
  en: {
    heading: 'Phoneme Accuracy & Practice Frequency',
    subtitle: 'Compare pronunciation accuracy (%) and practice attempt counts across every tracked phoneme',
    barLabel: 'Bar chart',
    radarLabel: 'Radar chart',
    allLabel: 'All phonemes',
    practicedLabel: 'Practiced only',
    accuracySeries: 'Accuracy (%)',
    frequencySeries: 'Practice frequency (attempts)',
    frequencyRadarSeries: 'Frequency index (relative %)',
    masteryTarget: '80% mastery',
    practicedSummary: (p, tot) => `${p}/${tot} phonemes practiced`,
    avgAccuracySummary: (pct) => `Avg accuracy: ${pct}%`,
    totalAttemptsSummary: (n) => `Total attempts: ${n}`,
    focusSummary: (sound, pct) => `Needs focus: ${sound} (${pct}%)`,
    tooltipAccuracy: 'Pronunciation accuracy',
    tooltipAttempts: 'Practice frequency',
    tooltipCorrect: (c, tot) => `${c}/${tot} correct`,
    tooltipLevel: (lvl) => `Level ${lvl}/8`,
    tooltipLastPracticed: 'Last practiced',
    tooltipNever: 'Not practiced yet',
    tooltipClickHint: 'Click to jump straight into practice',
    radarScaleNote: 'Radar frequency is normalized 0–100 against the most-practiced phoneme; hover any point for exact attempt counts.',
    quickPracticeLabel: 'Jump straight into phoneme practice:',
    attemptsShort: (n) => (n === 1 ? '1 try' : `${n} tries`),
    emptyTitle: 'No phoneme practice stats yet',
    emptyDescription: 'Complete your first pronunciation exercise to see accuracy and practice frequency charted for each tracked phoneme.',
    emptyAction: 'Start pronunciation practice',
    radarMinNote: 'Showing all tracked phonemes so the radar polygon has at least 3 axes.',
    radarFewItemsNote: 'Showing bar chart because this category has fewer than 3 phonemes for a radar polygon.',
    categoryEmptyTitle: (catLabel) => `No tracked phonemes in "${catLabel}" for this language`,
    categoryEmptyDescription: 'Pick another phonetic category or reset the filter to view all tracked phonemes.',
    resetCategoryAction: 'Show all phonemes',
  },
  kaa: {
    heading: 'Сеслер бойынша анықлық ҳәм шынығыў жийилиги',
    subtitle: 'Ҳәр бир сестиң айтылыў анықлығын (%) ҳәм орынланған урыныслар санын салыстырың',
    barLabel: 'Бағаналы',
    radarLabel: 'Радар',
    allLabel: 'Барлығы',
    practicedLabel: 'Шыныққанлар',
    accuracySeries: 'Анықлық (%)',
    frequencySeries: 'Шынығыў жийилиги (урыныс)',
    frequencyRadarSeries: 'Жийилик индекси (салыстырмалы %)',
    masteryTarget: '80% мақсет',
    practicedSummary: (p, tot) => `${p}/${tot} сес шынығылған`,
    avgAccuracySummary: (pct) => `Орташа анықлық: ${pct}%`,
    totalAttemptsSummary: (n) => `Жәми урыныслар: ${n}`,
    focusSummary: (sound, pct) => `Итибар керек: ${sound} (${pct}%)`,
    tooltipAccuracy: 'Айтылыў анықлығы',
    tooltipAttempts: 'Шынығыў жийилиги',
    tooltipCorrect: (c, tot) => `${c}/${tot} дурыс`,
    tooltipLevel: (lvl) => `${lvl}/8-басқыш`,
    tooltipLastPracticed: 'Соңғы шынығыў',
    tooltipNever: 'Еле басланбаған',
    tooltipClickHint: 'Шынығыўды баслаў ушын үстине басың',
    radarScaleNote: 'Радар режиминде жийилик ең көп шынығылған сеске салыстырмалы 0–100 шкаласында көрсетиледи.',
    quickPracticeLabel: 'Сести таңлап шынығыўға өтиў:',
    attemptsShort: (n) => `${n} урыныс`,
    emptyTitle: 'Еле сеслер бойынша нәтийжелер жоқ',
    emptyDescription: 'Биринши талаффуз шынығыўын орынлағаннан соң ҳәр бир сестиң анықлығы ҳәм жийилиги усы жерде көрсетиледи.',
    emptyAction: 'Талаффуз шынығыўын баслаў',
    radarMinNote: 'Радар графиги ушын барлық сеслер көрсетилмекте.',
    radarFewItemsNote: 'Бул топарда 3 тен аз сес болғаны ушын анық бағаналы көринис көрсетилмекте.',
    categoryEmptyTitle: (catLabel) => `«${catLabel}» топарында усы тилде сеслер жоқ`,
    categoryEmptyDescription: 'Басқа фонетикалық топарды таңлаң ямаса барлық сеслерди көриў ушын фильтрди тазалаң.',
    resetCategoryAction: 'Барлық сеслерди көрсетиў',
  },
};

function formatShortIsoDate(iso: string | null): string | null {
  if (!iso) return null;
  const trimmed = iso.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}.${match[2]}.${match[1]}`;
  }
  return trimmed.slice(0, 10);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: PhonemeChartRow }>;
  copy: (typeof COPY_BY_LANG)[AppLanguage];
}

const PhonemeChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, copy }) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-3.5 min-w-[210px] max-w-[260px]">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <span className="font-display font-extrabold text-sm text-slate-900 truncate">
          {row.title}
        </span>
        <span className="text-xs font-bold text-slate-500 tabular-nums shrink-0">
          {copy.tooltipLevel(row.currentLevel)}
        </span>
      </div>

      <div className="py-2 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-xs bg-teal-600 shrink-0" aria-hidden="true" />
            {copy.tooltipAccuracy}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <span className="font-extrabold text-teal-700">{row.accuracy}%</span>
            <PhonemeTrendArrow trend={row.sessionTrend} />
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 shrink-0" aria-hidden="true" />
            {copy.tooltipAttempts}
          </span>
          <span className="font-extrabold text-amber-700 tabular-nums">
            {row.attempts}
          </span>
        </div>

        {row.attempts > 0 && (
          <div className="flex items-center justify-between gap-3 text-[11px] text-slate-500 pt-0.5">
            <span>{copy.tooltipLastPracticed}</span>
            <span className="font-semibold text-slate-700 tabular-nums">
              {copy.tooltipCorrect(row.correctAttempts, row.attempts)}
              {row.lastPracticed ? ` · ${row.lastPracticed}` : ''}
            </span>
          </div>
        )}

        {row.attempts === 0 && (
          <div className="text-[11px] text-slate-400 font-medium pt-0.5">
            {copy.tooltipNever}
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 text-[11px] font-bold text-teal-700 flex items-center gap-1.5">
        <Play className="w-3 h-3 fill-teal-600 shrink-0" />
        <span>{copy.tooltipClickHint}</span>
      </div>
    </div>
  );
};

export const PhonemeStatsRechartsPanel: React.FC<PhonemeStatsRechartsPanelProps> = ({
  progress,
  onNavigate,
  onStartLevel,
  selectedCategory = 'all',
  onResetCategory,
}) => {
  const { lang } = useAppLanguage();
  const copy = COPY_BY_LANG[lang] || COPY_BY_LANG.uz;

  const [chartVariant, setChartVariant] = useState<ChartVariant>('bar');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const allPhonemeRows = useMemo<PhonemeChartRow[]>(() => {
    const targetMeta = getTargetSoundsMeta(lang);
    const statsMap: Record<string, PronunciationSoundProgress> = progress.pronunciationStats || {};

    const orderedSounds: Array<{ sound: string; title: string }> = targetMeta.map((m) => ({
      sound: m.sound,
      title: m.title,
    }));

    const knownKeys = new Set(orderedSounds.map((item) => item.sound.toUpperCase()));
    for (const key of Object.keys(statsMap)) {
      if (!knownKeys.has(key.toUpperCase())) {
        orderedSounds.push({ sound: key, title: key });
        knownKeys.add(key.toUpperCase());
      }
    }

    const categoryFilteredSounds = orderedSounds.filter((item) =>
      matchesPhonemeCategory(item.sound, selectedCategory)
    );

    const rawRows = categoryFilteredSounds.map(({ sound, title }) => {
      const stat =
        statsMap[sound] ||
        statsMap[sound.toUpperCase()] ||
        statsMap[sound.toLowerCase()];

      const attempts = Math.max(0, Math.round(stat?.totalAttempts ?? 0));
      const correctAttempts = Math.max(
        0,
        Math.min(attempts, Math.round(stat?.correctAttempts ?? 0))
      );
      const computedAccuracy =
        typeof stat?.accuracy === 'number' && Number.isFinite(stat.accuracy)
          ? Math.round(stat.accuracy)
          : attempts > 0
            ? Math.round((correctAttempts / attempts) * 100)
            : 0;
      const accuracy = Math.max(0, Math.min(100, computedAccuracy));
      const currentLevel = Math.max(1, Math.min(8, Math.round(stat?.currentLevel ?? 1)));
      const completedLevelsCount = Array.isArray(stat?.completedLevels)
        ? stat.completedLevels.length
        : 0;

      const sessionTrend = computePhonemeSessionTrend(
        sound,
        accuracy,
        progress.starPathHistory,
        stat
      );

      return {
        sound,
        title,
        accuracy,
        attempts,
        correctAttempts,
        frequencyIndex: 0,
        currentLevel,
        completedLevelsCount,
        lastPracticed: formatShortIsoDate(stat?.lastPracticed || null),
        sessionTrend,
      };
    });

    const maxAttempts = rawRows.reduce((acc, item) => Math.max(acc, item.attempts), 0);

    return rawRows.map((row) => ({
      ...row,
      frequencyIndex: maxAttempts > 0 ? Math.round((row.attempts / maxAttempts) * 100) : 0,
    }));
  }, [lang, progress.pronunciationStats, progress.starPathHistory, selectedCategory]);

  const practicedRows = useMemo(
    () => allPhonemeRows.filter((row) => row.attempts > 0),
    [allPhonemeRows]
  );

  const hasAnyPractice = practicedRows.length > 0;
  const isEmptyCategory = selectedCategory !== 'all' && allPhonemeRows.length === 0;

  const usingRadarFallback =
    chartVariant === 'radar' &&
    scopeFilter === 'practiced' &&
    practicedRows.length < 3 &&
    allPhonemeRows.length >= 3;

  const displayedRows = useMemo(() => {
    if (scopeFilter === 'practiced' && practicedRows.length > 0) {
      if (chartVariant === 'radar' && practicedRows.length < 3 && allPhonemeRows.length >= 3) {
        return allPhonemeRows;
      }
      return practicedRows;
    }
    return allPhonemeRows;
  }, [allPhonemeRows, practicedRows, scopeFilter, chartVariant]);

  const forceBarForFewItems = chartVariant === 'radar' && displayedRows.length < 3;
  const effectiveChartVariant: ChartVariant = forceBarForFewItems ? 'bar' : chartVariant;

  const summary = useMemo(() => {
    const totalAttempts = allPhonemeRows.reduce((sum, r) => sum + r.attempts, 0);
    const avgAccuracy =
      practicedRows.length > 0
        ? Math.round(
            practicedRows.reduce((sum, r) => sum + r.accuracy, 0) / practicedRows.length
          )
        : 0;

    const focusRow =
      practicedRows.length > 0
        ? [...practicedRows].sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)[0]
        : null;

    return {
      practicedCount: practicedRows.length,
      totalCount: allPhonemeRows.length,
      totalAttempts,
      avgAccuracy,
      focusRow,
    };
  }, [allPhonemeRows, practicedRows]);

  const rowLookup = useMemo(() => {
    const map = new Map<string, PhonemeChartRow>();
    for (const row of allPhonemeRows) {
      map.set(row.sound, row);
      map.set(row.sound.toUpperCase(), row);
    }
    return map;
  }, [allPhonemeRows]);

  const handleLaunchPractice = (row?: PhonemeChartRow | null) => {
    if (!row) {
      onNavigate('talaffuz');
      return;
    }
    if (onStartLevel) {
      onStartLevel(row.sound, row.currentLevel);
    } else {
      onNavigate('talaffuz');
    }
  };

  const handleRechartsClick = (state: any) => {
    const label = state?.activeLabel;
    if (typeof label === 'string') {
      const matched = rowLookup.get(label) || rowLookup.get(label.toUpperCase());
      if (matched) {
        handleLaunchPractice(matched);
        return;
      }
    }
    const payloadRow = state?.activePayload?.[0]?.payload as PhonemeChartRow | undefined;
    if (payloadRow) {
      handleLaunchPractice(payloadRow);
    }
  };

  const maxDisplayedAttempts = useMemo(() => {
    const maxVal = displayedRows.reduce((acc, r) => Math.max(acc, r.attempts), 0);
    return Math.max(5, Math.ceil(maxVal * 1.15));
  }, [displayedRows]);

  return (
    <section
      id="phoneme-recharts-analytics-panel"
      aria-labelledby="phoneme-recharts-heading"
      className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5"
    >
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <h3
            id="phoneme-recharts-heading"
            className="font-display font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight text-balance"
          >
            {copy.heading}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed max-w-2xl">
            {copy.subtitle}
          </p>

          {/* Clean unboxed metadata summary strip */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs font-semibold text-slate-600 tabular-nums">
            <span>{copy.practicedSummary(summary.practicedCount, summary.totalCount)}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-teal-700 font-bold">
              {copy.avgAccuracySummary(summary.avgAccuracy)}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-amber-700 font-bold">
              {copy.totalAttemptsSummary(summary.totalAttempts)}
            </span>
            {summary.focusRow && summary.focusRow.accuracy < MASTERY_BENCHMARK && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => handleLaunchPractice(summary.focusRow)}
                  className="text-rose-700 hover:text-rose-800 underline decoration-rose-300 underline-offset-2 font-bold cursor-pointer"
                >
                  {copy.focusSummary(summary.focusRow.sound, summary.focusRow.accuracy)}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Segmented interactive controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasAnyPractice && (
            <div
              role="group"
              aria-label="Phoneme filter"
              className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70"
            >
              <button
                type="button"
                id="phoneme-scope-all-btn"
                aria-pressed={scopeFilter === 'all'}
                onClick={() => setScopeFilter('all')}
                className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  scopeFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {copy.allLabel}
              </button>
              <button
                type="button"
                id="phoneme-scope-practiced-btn"
                aria-pressed={scopeFilter === 'practiced'}
                onClick={() => setScopeFilter('practiced')}
                className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  scopeFilter === 'practiced'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {copy.practicedLabel}
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Chart type"
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70"
          >
            <button
              type="button"
              id="phoneme-chart-bar-btn"
              aria-pressed={chartVariant === 'bar'}
              onClick={() => setChartVariant('bar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                chartVariant === 'bar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>{copy.barLabel}</span>
            </button>
            <button
              type="button"
              id="phoneme-chart-radar-btn"
              aria-pressed={chartVariant === 'radar'}
              onClick={() => setChartVariant('radar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                chartVariant === 'radar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <RadarIcon className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{copy.radarLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline series legend */}
      {hasAnyPractice && !isEmptyCategory && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-teal-600 shrink-0" aria-hidden="true" />
              <span>{copy.accuracySeries}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500 shrink-0" aria-hidden="true" />
              <span>
                {effectiveChartVariant === 'radar'
                  ? copy.frequencyRadarSeries
                  : copy.frequencySeries}
              </span>
            </span>
            {effectiveChartVariant === 'bar' && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span
                  className="w-4 border-t-2 border-dashed border-emerald-500 shrink-0"
                  aria-hidden="true"
                />
                <span>{copy.masteryTarget}</span>
              </span>
            )}
          </div>
          {forceBarForFewItems ? (
            <span className="text-[11px] font-medium text-slate-500">
              {copy.radarFewItemsNote}
            </span>
          ) : usingRadarFallback ? (
            <span className="text-[11px] font-medium text-slate-500">{copy.radarMinNote}</span>
          ) : null}
        </div>
      )}

      {/* Chart Viewport or Empty State */}
      {isEmptyCategory ? (
        <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 px-5 py-10 text-center space-y-3">
          <h4 className="font-display font-bold text-base text-slate-900">
            {copy.categoryEmptyTitle(getPhonemeCategoryLabel(selectedCategory, lang))}
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {copy.categoryEmptyDescription}
          </p>
          {onResetCategory && (
            <div className="pt-2">
              <button
                type="button"
                id="phoneme-recharts-reset-category-btn"
                onClick={onResetCategory}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{copy.resetCategoryAction}</span>
              </button>
            </div>
          )}
        </div>
      ) : !hasAnyPractice ? (
        <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 px-5 py-10 text-center space-y-3">
          <h4 className="font-display font-bold text-base text-slate-900">{copy.emptyTitle}</h4>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {copy.emptyDescription}
          </p>
          <div className="pt-2">
            <button
              type="button"
              id="phoneme-empty-start-btn"
              onClick={() => handleLaunchPractice(allPhonemeRows[0] || null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white shrink-0" />
              <span>{copy.emptyAction}</span>
            </button>
          </div>
        </div>
      ) : !mounted ? (
        <div
          aria-hidden="true"
          className="w-full h-[340px] rounded-2xl bg-slate-50 border border-slate-100 animate-pulse"
        />
      ) : (
        <div id="phoneme-recharts-svg-host" className="w-full h-[340px] sm:h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            {effectiveChartVariant === 'bar' ? (
              <BarChart
                data={displayedRows}
                margin={{ top: 14, right: 12, left: -6, bottom: 8 }}
                barGap={4}
                onClick={handleRechartsClick}
                className="cursor-pointer"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="sound"
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="accuracy"
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                  tick={{ fill: '#0f766e', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <YAxis
                  yAxisId="frequency"
                  orientation="right"
                  domain={[0, maxDisplayedAttempts]}
                  allowDecimals={false}
                  tick={{ fill: '#b45309', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(241, 245, 249, 0.75)' }}
                  content={<PhonemeChartTooltip copy={copy} />}
                />
                <ReferenceLine
                  yAxisId="accuracy"
                  y={MASTERY_BENCHMARK}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
                <Bar
                  yAxisId="accuracy"
                  dataKey="accuracy"
                  name={copy.accuracySeries}
                  fill="#0d9488"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                  onClick={(barData: any) =>
                    handleLaunchPractice((barData?.payload || barData) as PhonemeChartRow)
                  }
                />
                <Bar
                  yAxisId="frequency"
                  dataKey="attempts"
                  name={copy.frequencySeries}
                  fill="#f59e0b"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={26}
                  onClick={(barData: any) =>
                    handleLaunchPractice((barData?.payload || barData) as PhonemeChartRow)
                  }
                />
              </BarChart>
            ) : (
              <RadarChart
                data={displayedRows}
                cx="50%"
                cy="50%"
                outerRadius="74%"
                onClick={handleRechartsClick}
                className="cursor-pointer"
              >
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="sound"
                  tick={{ fill: '#1e293b', fontSize: 12, fontWeight: 800 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tickCount={5}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                />
                <Tooltip content={<PhonemeChartTooltip copy={copy} />} />
                <Radar
                  name={copy.accuracySeries}
                  dataKey="accuracy"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  fill="#0d9488"
                  fillOpacity={0.24}
                  dot={{ r: 4, fill: '#0d9488', stroke: '#ffffff', strokeWidth: 1.5 }}
                  activeDot={{
                    r: 6,
                    fill: '#0f766e',
                    stroke: '#ffffff',
                    strokeWidth: 2,
                    onClick: (_e: any, dotProps: any) =>
                      handleLaunchPractice(dotProps?.payload as PhonemeChartRow),
                  }}
                />
                <Radar
                  name={copy.frequencyRadarSeries}
                  dataKey="frequencyIndex"
                  stroke="#f59e0b"
                  strokeWidth={2.2}
                  fill="#f59e0b"
                  fillOpacity={0.18}
                  dot={{ r: 3.5, fill: '#f59e0b', stroke: '#ffffff', strokeWidth: 1.5 }}
                  activeDot={{
                    r: 6,
                    fill: '#d97706',
                    stroke: '#ffffff',
                    strokeWidth: 2,
                    onClick: (_e: any, dotProps: any) =>
                      handleLaunchPractice(dotProps?.payload as PhonemeChartRow),
                  }}
                />
              </RadarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      {hasAnyPractice && !isEmptyCategory && effectiveChartVariant === 'radar' && (
        <p className="text-[11px] font-medium text-slate-500 leading-relaxed">
          {copy.radarScaleNote}
        </p>
      )}

      {/* Visual 8-Level Practice Completion Progress Bar beneath the chart */}
      {!isEmptyCategory && (
        <>
          <ChartAggregateLevelProgressBar
            sounds={displayedRows.map((row) => row.sound)}
            statsMap={progress.pronunciationStats}
          />

          {/* Per-Phoneme Practice Cards with Info Tip Popover & Segmented 8-Level Progress Bar */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="text-xs font-bold text-slate-500">{copy.quickPracticeLabel}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {displayedRows.map((row, idx) => {
            const soundStat = findPhonemeStat(progress.pronunciationStats, row.sound);
            const popoverAlign = idx % 3 === 2 ? 'right' : 'left';
            return (
              <div
                key={row.sound}
                className="rounded-2xl bg-slate-50/70 border border-slate-200/80 p-3.5 space-y-3 hover:border-teal-300/80 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="font-display font-black text-sm text-slate-900 truncate mr-0.5">
                      {row.title}
                    </span>
                    <PhonemeAudioGuideButton sound={row.sound} stat={soundStat} />
                    <PhonemeTipPopover
                      sound={row.sound}
                      stat={soundStat}
                      align={popoverAlign}
                      onPractice={(s, lvl) => {
                        if (onStartLevel) {
                          onStartLevel(s, lvl);
                        } else {
                          onNavigate('talaffuz');
                        }
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <PhonemeTrendArrow trend={row.sessionTrend} />
                    <button
                      type="button"
                      onClick={() => handleLaunchPractice(row)}
                      title={`${row.title} · ${row.accuracy}% · ${copy.attemptsShort(row.attempts)}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-xl bg-white hover:bg-teal-600 text-slate-800 hover:text-white border border-slate-200 hover:border-teal-600 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                      <span>{row.accuracy}%</span>
                      <span aria-hidden="true" className="opacity-40">
                        /
                      </span>
                      <span>{row.attempts}</span>
                      <Play className="w-3 h-3 fill-current shrink-0" />
                    </button>
                  </div>
                </div>

                <PhonemeLevelProgressBar
                  sound={row.sound}
                  stat={soundStat}
                  onSelectLevel={(s, lvl) => {
                    if (onStartLevel) {
                      onStartLevel(s, lvl);
                    } else {
                      onNavigate('talaffuz');
                    }
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
        </>
      )}
    </section>
  );
};
