'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Crown,
  Mic,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { PronunciationSoundProgress, StarPathDailySnapshot } from '../types';
import type { TargetSoundMeta } from '../data/localized/pronunciationMultilang';
import { TOTAL_PRONUNCIATION_LEVELS } from '../data/pronunciationData';
import { computeSoundProgression } from '../utils/storage';
import { getLocalDateKey } from '../utils/streakAndConfetti';
import i18n, { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';

type AnalyticsMetric = 'accuracy' | 'levels';
type SevenDayScope = 'all' | 'selected';
type SoundTier = 'mastered' | 'progress' | 'needs_practice' | 'unstarted';

interface SoundChartDatum {
  sound: string;
  title: string;
  icon: string;
  accuracy: number;
  completedLevels: number;
  totalAttempts: number;
  correctAttempts: number;
  earnedStars: number;
  isMastered: boolean;
  tier: SoundTier;
  chartValue: number;
}

interface SevenDayVoiceDatum {
  date: string;
  shortDate: string;
  dayLabel: string;
  fullDayLabel: string;
  attempts: number;
  accuracy: number | null;
  attemptsDeltaVsPrev: number | null;
  accuracyDeltaVsPrevActive: number | null;
  attemptsDeltaVsAvg: number;
  accuracyDeltaVsAvg: number | null;
  isToday: boolean;
  isPeakDay: boolean;
}

interface PronunciationAnalyticsPanelProps {
  soundsMeta: TargetSoundMeta[];
  soundProgress: Record<string, PronunciationSoundProgress>;
  starPathHistory?: StarPathDailySnapshot[];
  selectedSound: string;
  activeGroupTitle?: string | null;
  onSelectSound: (sound: string) => void;
  isMobile?: boolean;
}

interface AnalyticsCopy {
  heading: string;
  expandBtn: string;
  collapseBtn: string;
  avgAccuracyLabel: string;
  stagesLabel: string;
  masteredLabel: string;
  bestSoundLabel: string;
  metricAccuracy: string;
  metricStages: string;
  legendMastered: string;
  legendProgress: string;
  legendNeedsPractice: string;
  legendNotStarted: string;
  tooltipAccuracy: string;
  tooltipStages: string;
  tooltipAttempts: string;
  tooltipStars: string;
  clickHint: string;
  emptyHint: string;
  statusMastered: string;
  statusProgress: string;
  statusNeedsPractice: string;
  statusNotStarted: string;
  soundsUnit: string;
  sevenDayBadgeLabel: string;
  sevenDayHeading: string;
  scopeAll: string;
  scopeSelected: (sound: string) => string;
  voiceCountUnit: string;
  activeDaysUnit: string;
  legendVoiceAttempts: string;
  legendAvgAccuracyLine: string;
  legendWeeklyBaseline: string;
  tooltipVoiceAttempts: string;
  tooltipDailyAccuracy: string;
  tooltipVsPrevDay: string;
  tooltipVsWeeklyAvg: string;
  tooltipNoAttempts: string;
  todayVsAvgLabel: string;
  todayQuietLabel: string;
  bestDayLabel: string;
  sevenDayEmptyHint: string;
  peakTag: string;
}

const COPY: Record<AppLanguage, AnalyticsCopy> = {
  uz: {
    heading: 'Tovushlar bo‘yicha muvaffaqiyat tahlili',
    expandBtn: 'Grafikni ochish',
    collapseBtn: 'Yopish',
    avgAccuracyLabel: 'O‘rtacha aniqlik',
    stagesLabel: 'Bosqichlar',
    masteredLabel: 'Egallangan',
    bestSoundLabel: 'Eng yaxshi tovush',
    metricAccuracy: 'Aniqlik (%)',
    metricStages: 'Bosqichlar (/8)',
    legendMastered: 'Egallangan / A’lo',
    legendProgress: 'Jarayonda',
    legendNeedsPractice: 'Ko‘proq mashq',
    legendNotStarted: 'Boshlanmagan',
    tooltipAccuracy: 'Aniqlik',
    tooltipStages: 'Yakunlangan bosqichlar',
    tooltipAttempts: 'Urinishlar',
    tooltipStars: 'Yulduzlar',
    clickHint: 'Istalgan tovush ustunini bosib, darhol o‘sha tovush mashqiga o‘ting.',
    emptyHint: 'Hali talaffuz mashqlari bajarilmagan — birinchi tovushni yozib ko‘rishingiz bilan grafik jonlanadi.',
    statusMastered: 'Egallangan',
    statusProgress: 'Jarayonda',
    statusNeedsPractice: 'Mashq kerak',
    statusNotStarted: 'Boshlanmagan',
    soundsUnit: 'tovush',
    sevenDayBadgeLabel: '7 kun',
    sevenDayHeading: 'So‘nggi 7 kunlik ovozli tahlil',
    scopeAll: 'Barcha tovushlar',
    scopeSelected: (s) => `«${s}» tovushi`,
    voiceCountUnit: 'ta ovozli urinish',
    activeDaysUnit: 'faol kun',
    legendVoiceAttempts: 'Ovozli urinishlar',
    legendAvgAccuracyLine: 'O‘rtacha aniqlik (%)',
    legendWeeklyBaseline: '7 kunlik o‘rtacha',
    tooltipVoiceAttempts: 'Ovozli urinishlar',
    tooltipDailyAccuracy: 'Kunlik aniqlik',
    tooltipVsPrevDay: 'Avvalgi kunga nisbatan',
    tooltipVsWeeklyAvg: '7 kunlik o‘rtachaga nisbatan',
    tooltipNoAttempts: 'Bu kunda ovozli urinish qayd etilmagan',
    todayVsAvgLabel: 'Bugun vs 7k o‘rtacha',
    todayQuietLabel: 'Bugun hali ovoz yozilmagan',
    bestDayLabel: 'Eng yaxshi kun',
    sevenDayEmptyHint: 'So‘nggi 7 kunda ovozli yozuv yo‘q — mikrofon orqali ayting va kunlik taqqoslash jonlanadi.',
    peakTag: 'Eng yuqori',
  },
  ru: {
    heading: 'Аналитика успехов по звукам',
    expandBtn: 'Открыть график',
    collapseBtn: 'Свернуть',
    avgAccuracyLabel: 'Средняя точность',
    stagesLabel: 'Этапы',
    masteredLabel: 'Освоено',
    bestSoundLabel: 'Лучший звук',
    metricAccuracy: 'Точность (%)',
    metricStages: 'Этапы (/8)',
    legendMastered: 'Освоен / Отлично',
    legendProgress: 'В процессе',
    legendNeedsPractice: 'Нужна практика',
    legendNotStarted: 'Не начат',
    tooltipAccuracy: 'Точность',
    tooltipStages: 'Пройдено этапов',
    tooltipAttempts: 'Попыток',
    tooltipStars: 'Звёзды',
    clickHint: 'Нажмите на любой столбец звука, чтобы сразу перейти к его тренировке.',
    emptyHint: 'Пока нет выполненных упражнений — график обновится сразу после первой записи голоса.',
    statusMastered: 'Освоен',
    statusProgress: 'В процессе',
    statusNeedsPractice: 'Нужна практика',
    statusNotStarted: 'Не начат',
    soundsUnit: 'зв.',
    sevenDayBadgeLabel: '7 дн.',
    sevenDayHeading: 'Голосовая активность за 7 дней',
    scopeAll: 'Все звуки',
    scopeSelected: (s) => `Звук «${s}»`,
    voiceCountUnit: 'голос. попыток',
    activeDaysUnit: 'акт. дн.',
    legendVoiceAttempts: 'Голосовые попытки',
    legendAvgAccuracyLine: 'Средняя точность (%)',
    legendWeeklyBaseline: 'Среднее за 7 дн.',
    tooltipVoiceAttempts: 'Голосовые попытки',
    tooltipDailyAccuracy: 'Точность за день',
    tooltipVsPrevDay: 'К прошлому дню',
    tooltipVsWeeklyAvg: 'К среднему за 7 дн.',
    tooltipNoAttempts: 'В этот день голосовых попыток не было',
    todayVsAvgLabel: 'Сегодня vs среднее 7д',
    todayQuietLabel: 'Сегодня ещё нет записей',
    bestDayLabel: 'Лучший день',
    sevenDayEmptyHint: 'За последние 7 дней записей нет — запишите голос, чтобы увидеть сравнительную динамику.',
    peakTag: 'Пик',
  },
  en: {
    heading: 'Pronunciation progress by sound',
    expandBtn: 'View chart',
    collapseBtn: 'Collapse',
    avgAccuracyLabel: 'Avg. accuracy',
    stagesLabel: 'Stages',
    masteredLabel: 'Mastered',
    bestSoundLabel: 'Top sound',
    metricAccuracy: 'Accuracy (%)',
    metricStages: 'Stages (/8)',
    legendMastered: 'Mastered / Strong',
    legendProgress: 'In progress',
    legendNeedsPractice: 'Needs practice',
    legendNotStarted: 'Not started',
    tooltipAccuracy: 'Accuracy',
    tooltipStages: 'Completed stages',
    tooltipAttempts: 'Attempts',
    tooltipStars: 'Stars',
    clickHint: 'Click any sound bar to jump directly into practicing that sound.',
    emptyHint: 'No pronunciation attempts yet — your chart updates automatically after your first recording.',
    statusMastered: 'Mastered',
    statusProgress: 'In progress',
    statusNeedsPractice: 'Needs practice',
    statusNotStarted: 'Not started',
    soundsUnit: 'sounds',
    sevenDayBadgeLabel: '7d',
    sevenDayHeading: '7-day voice activity & accuracy',
    scopeAll: 'All sounds',
    scopeSelected: (s) => `Sound "${s}"`,
    voiceCountUnit: 'voice attempts',
    activeDaysUnit: 'active days',
    legendVoiceAttempts: 'Voice attempts',
    legendAvgAccuracyLine: 'Avg. accuracy (%)',
    legendWeeklyBaseline: '7-day avg',
    tooltipVoiceAttempts: 'Voice attempts',
    tooltipDailyAccuracy: 'Daily accuracy',
    tooltipVsPrevDay: 'Vs. previous day',
    tooltipVsWeeklyAvg: 'Vs. 7-day average',
    tooltipNoAttempts: 'No voice attempts recorded on this day',
    todayVsAvgLabel: 'Today vs 7d avg',
    todayQuietLabel: 'No voice recordings today yet',
    bestDayLabel: 'Best day',
    sevenDayEmptyHint: 'No voice attempts in the past 7 days — record a prompt to unlock daily comparison trends.',
    peakTag: 'Peak',
  },
  kaa: {
    heading: 'Сеслер бойынша нәтийже таллаўы',
    expandBtn: 'Графикти ашыў',
    collapseBtn: 'Жабыў',
    avgAccuracyLabel: 'Орташа анықлық',
    stagesLabel: 'Басқышлар',
    masteredLabel: 'Ийеленген',
    bestSoundLabel: 'Ең жақсы сес',
    metricAccuracy: 'Анықлық (%)',
    metricStages: 'Басқышлар (/8)',
    legendMastered: 'Ийеленген / Ала',
    legendProgress: 'Процессте',
    legendNeedsPractice: 'Көбирек шынығыў',
    legendNotStarted: 'Басланбаған',
    tooltipAccuracy: 'Анықлық',
    tooltipStages: 'Жуўмақланған басқышлар',
    tooltipAttempts: 'Урыныслар',
    tooltipStars: 'Жулдызлар',
    clickHint: 'Қәлеген сес бағанын басып, дәрҳал сол сес шынығыўына өтиң.',
    emptyHint: 'Ҳәли айтылыў шынығыўлары орынланбаған — биринши даўыс жазыўдан соң график жаңаланады.',
    statusMastered: 'Ийеленген',
    statusProgress: 'Процессте',
    statusNeedsPractice: 'Шынығыў керек',
    statusNotStarted: 'Басланбаған',
    soundsUnit: 'сес',
    sevenDayBadgeLabel: '7 күн',
    sevenDayHeading: 'Соңғы 7 күнлик даўыслы таллаў',
    scopeAll: 'Барлық сеслер',
    scopeSelected: (s) => `«${s}» сеси`,
    voiceCountUnit: 'даўыслы урыныс',
    activeDaysUnit: 'белсенди күн',
    legendVoiceAttempts: 'Даўыслы урыныслар',
    legendAvgAccuracyLine: 'Орташа анықлық (%)',
    legendWeeklyBaseline: '7 күнлик орташа',
    tooltipVoiceAttempts: 'Даўыслы урыныслар',
    tooltipDailyAccuracy: 'Күнлик анықлық',
    tooltipVsPrevDay: 'Алдынғы күнге салыстырмалы',
    tooltipVsWeeklyAvg: '7 күнлик орташаға салыстырмалы',
    tooltipNoAttempts: 'Бул күни даўыслы урыныс дизимге алынбаған',
    todayVsAvgLabel: 'Бүгин vs 7к орташа',
    todayQuietLabel: 'Бүгин ҳәли даўыс жазылмаған',
    bestDayLabel: 'Ең жақсы күн',
    sevenDayEmptyHint: 'Соңғы 7 күнде даўыс жазыў жоқ — микрофон арқалы айтың ҳәм күнлик салыстырыў жанланады.',
    peakTag: 'Ең жоқары',
  },
};

const TIER_COLORS: Record<SoundTier, string> = {
  mastered: '#059669',
  progress: '#d97706',
  needs_practice: '#ea580c',
  unstarted: '#cbd5e1',
};

function resolveSoundTier(
  metric: AnalyticsMetric,
  accuracy: number,
  completedLevels: number,
  totalAttempts: number,
  isMastered: boolean
): SoundTier {
  if (isMastered) return 'mastered';
  if (totalAttempts === 0 && completedLevels === 0) return 'unstarted';
  if (metric === 'accuracy') {
    if (accuracy >= 85) return 'mastered';
    if (accuracy >= 55) return 'progress';
    return 'needs_practice';
  }
  if (completedLevels >= TOTAL_PRONUNCIATION_LEVELS) return 'mastered';
  if (completedLevels >= 3) return 'progress';
  return 'needs_practice';
}

function getWeekdayLabels(lang: AppLanguage) {
  const daysShortArr = i18n.t('common.daysShort', { lng: lang, returnObjects: true }) as string[];
  const daysFullArr = i18n.t('common.daysFull', { lng: lang, returnObjects: true }) as string[];
  const todayLabel = String(i18n.t('common.today', { lng: lang }) || 'Bugun');
  // i18n arrays are Mon..Sun; JS Date.getDay() is Sun..Sat
  const shortByJsDay =
    Array.isArray(daysShortArr) && daysShortArr.length === 7
      ? [
          daysShortArr[6],
          daysShortArr[0],
          daysShortArr[1],
          daysShortArr[2],
          daysShortArr[3],
          daysShortArr[4],
          daysShortArr[5],
        ]
      : ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
  const fullByJsDay =
    Array.isArray(daysFullArr) && daysFullArr.length === 7
      ? [
          daysFullArr[6],
          daysFullArr[0],
          daysFullArr[1],
          daysFullArr[2],
          daysFullArr[3],
          daysFullArr[4],
          daysFullArr[5],
        ]
      : ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  return { shortByJsDay, fullByJsDay, todayLabel };
}

function formatSignedDelta(delta: number, suffix = ''): string {
  if (delta > 0) return `▲ +${delta}${suffix}`;
  if (delta < 0) return `▼ ${delta}${suffix}`;
  return `= 0${suffix}`;
}

function getDeltaTextClass(delta: number, darkBg = false): string {
  if (delta > 0) return darkBg ? 'text-emerald-300' : 'text-emerald-700';
  if (delta < 0) return darkBg ? 'text-amber-300' : 'text-orange-700';
  return darkBg ? 'text-slate-300' : 'text-slate-500';
}

export const PronunciationAnalyticsPanel: React.FC<PronunciationAnalyticsPanelProps> = ({
  soundsMeta,
  soundProgress,
  starPathHistory = [],
  selectedSound,
  activeGroupTitle,
  onSelectSound,
  isMobile = false,
}) => {
  const { lang } = useAppLanguage();
  const c = COPY[lang];
  const [isExpanded, setIsExpanded] = useState(false);
  const [metric, setMetric] = useState<AnalyticsMetric>('accuracy');
  const [sevenDayScope, setSevenDayScope] = useState<SevenDayScope>('all');

  const chartData = useMemo<SoundChartDatum[]>(() => {
    return soundsMeta.map((meta) => {
      const stat = soundProgress[meta.sound];
      const prog = computeSoundProgression(stat);
      const totalAttempts = stat?.totalAttempts ?? 0;
      const correctAttempts = stat?.correctAttempts ?? 0;
      const accuracy =
        typeof stat?.accuracy === 'number'
          ? Math.max(0, Math.min(100, Math.round(stat.accuracy)))
          : 0;
      const completedLevels = prog.completedLevels.length;
      const isMastered = prog.isAllMastered;
      const tier = resolveSoundTier(metric, accuracy, completedLevels, totalAttempts, isMastered);

      return {
        sound: meta.sound,
        title: meta.title,
        icon: meta.icon,
        accuracy,
        completedLevels,
        totalAttempts,
        correctAttempts,
        earnedStars: prog.totalEarnedStars,
        isMastered,
        tier,
        chartValue: metric === 'accuracy' ? accuracy : completedLevels,
      };
    });
  }, [soundsMeta, soundProgress, metric]);

  const summary = useMemo(() => {
    const practiced = chartData.filter((d) => d.totalAttempts > 0 || d.completedLevels > 0);
    const avgAccuracy =
      practiced.length > 0
        ? Math.round(practiced.reduce((acc, d) => acc + d.accuracy, 0) / practiced.length)
        : 0;
    const totalCompletedLevels = chartData.reduce((acc, d) => acc + d.completedLevels, 0);
    const maxLevels = chartData.length * TOTAL_PRONUNCIATION_LEVELS;
    const masteredCount = chartData.filter((d) => d.isMastered).length;
    const best =
      practiced.length > 0
        ? [...practiced].sort((a, b) => {
            if (b.completedLevels !== a.completedLevels) return b.completedLevels - a.completedLevels;
            return b.accuracy - a.accuracy;
          })[0]
        : null;

    return {
      practicedCount: practiced.length,
      avgAccuracy,
      totalCompletedLevels,
      maxLevels,
      masteredCount,
      best,
    };
  }, [chartData]);

  // Build 7-day comparative voice frequency & average accuracy series
  const sevenDayAnalytics = useMemo(() => {
    const { shortByJsDay, fullByJsDay, todayLabel } = getWeekdayLabels(lang);
    const normalizedSelected = selectedSound.toUpperCase();
    const history = Array.isArray(starPathHistory) ? starPathHistory : [];

    // Aggregate snapshots by date for the active scope
    const byDateAll = new Map<string, { attempts: number; accuracyWeightedSum: number }>();
    const byDateScoped = new Map<string, { attempts: number; accuracyWeightedSum: number }>();

    for (const snap of history) {
      if (!snap || typeof snap.date !== 'string') continue;
      const count = Math.max(0, Number(snap.exercisesDoneToday || 0));
      if (count <= 0) continue;
      const weightedSum =
        typeof snap.dailyAccuracySum === 'number' && Number.isFinite(snap.dailyAccuracySum)
          ? snap.dailyAccuracySum
          : count * Math.max(0, Math.min(100, Number(snap.accuracy || 0)));

      const prevAll = byDateAll.get(snap.date) || { attempts: 0, accuracyWeightedSum: 0 };
      byDateAll.set(snap.date, {
        attempts: prevAll.attempts + count,
        accuracyWeightedSum: prevAll.accuracyWeightedSum + weightedSum,
      });

      if (sevenDayScope === 'all' || (snap.sound || '').toUpperCase() === normalizedSelected) {
        const prevScoped = byDateScoped.get(snap.date) || { attempts: 0, accuracyWeightedSum: 0 };
        byDateScoped.set(snap.date, {
          attempts: prevScoped.attempts + count,
          accuracyWeightedSum: prevScoped.accuracyWeightedSum + weightedSum,
        });
      }
    }

    const now = new Date();
    const rawDays: Array<{
      date: string;
      shortDate: string;
      dayLabel: string;
      fullDayLabel: string;
      attempts: number;
      accuracy: number | null;
      weightedSum: number;
      isToday: boolean;
    }> = [];

    let headerSevenDayTotalAll = 0;

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - offset);
      const dateKey = getLocalDateKey(d);
      const isToday = offset === 0;
      const jsDay = d.getDay();

      headerSevenDayTotalAll += byDateAll.get(dateKey)?.attempts || 0;

      const bucket = byDateScoped.get(dateKey);
      const attempts = bucket?.attempts || 0;
      const weightedSum = bucket?.accuracyWeightedSum || 0;
      const accuracy =
        attempts > 0 ? Math.max(0, Math.min(100, Math.round(weightedSum / attempts))) : null;

      rawDays.push({
        date: dateKey,
        shortDate: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`,
        dayLabel: isToday ? todayLabel : shortByJsDay[jsDay],
        fullDayLabel: isToday ? `${fullByJsDay[jsDay]} (${todayLabel})` : fullByJsDay[jsDay],
        attempts,
        accuracy,
        weightedSum,
        isToday,
      });
    }

    const totalAttempts = rawDays.reduce((acc, d) => acc + d.attempts, 0);
    const totalWeightedAccuracy = rawDays.reduce((acc, d) => acc + d.weightedSum, 0);
    const activeDays = rawDays.filter((d) => d.attempts > 0).length;
    const avgAccuracy =
      totalAttempts > 0
        ? Math.max(0, Math.min(100, Math.round(totalWeightedAccuracy / totalAttempts)))
        : 0;
    const avgDailyAttempts = totalAttempts > 0 ? Math.round((totalAttempts / 7) * 10) / 10 : 0;
    const maxAttempts = rawDays.reduce((max, d) => Math.max(max, d.attempts), 0);

    // Peak day: highest accuracy among active days (tie-break by attempts count)
    const activeRawDays = rawDays.filter((d) => d.attempts > 0);
    const peakDate =
      activeRawDays.length > 0
        ? [...activeRawDays].sort((a, b) => {
            const accDiff = (b.accuracy ?? 0) - (a.accuracy ?? 0);
            if (accDiff !== 0) return accDiff;
            return b.attempts - a.attempts;
          })[0].date
        : null;

    let lastActiveAccuracy: number | null = null;
    const series: SevenDayVoiceDatum[] = rawDays.map((day, idx) => {
      const prevDay = idx > 0 ? rawDays[idx - 1] : null;
      const attemptsDeltaVsPrev = prevDay ? day.attempts - prevDay.attempts : null;
      const accuracyDeltaVsPrevActive =
        day.accuracy !== null && lastActiveAccuracy !== null
          ? day.accuracy - lastActiveAccuracy
          : null;
      const attemptsDeltaVsAvg = Math.round((day.attempts - avgDailyAttempts) * 10) / 10;
      const accuracyDeltaVsAvg =
        day.accuracy !== null && totalAttempts > 0 ? day.accuracy - avgAccuracy : null;

      if (day.accuracy !== null) {
        lastActiveAccuracy = day.accuracy;
      }

      return {
        date: day.date,
        shortDate: day.shortDate,
        dayLabel: day.dayLabel,
        fullDayLabel: day.fullDayLabel,
        attempts: day.attempts,
        accuracy: day.accuracy,
        attemptsDeltaVsPrev,
        accuracyDeltaVsPrevActive,
        attemptsDeltaVsAvg,
        accuracyDeltaVsAvg,
        isToday: day.isToday,
        isPeakDay: peakDate === day.date,
      };
    });

    const todayPoint = series[series.length - 1] || null;
    const peakPoint = series.find((d) => d.isPeakDay) || null;

    return {
      series,
      headerSevenDayTotalAll,
      totalAttempts,
      activeDays,
      avgAccuracy,
      avgDailyAttempts,
      maxAttempts,
      todayPoint,
      peakPoint,
    };
  }, [starPathHistory, selectedSound, sevenDayScope, lang]);

  const getTierLabel = (tier: SoundTier): string => {
    if (tier === 'mastered') return c.statusMastered;
    if (tier === 'progress') return c.statusProgress;
    if (tier === 'needs_practice') return c.statusNeedsPractice;
    return c.statusNotStarted;
  };

  const chartMinWidth = isMobile && chartData.length > 6 ? chartData.length * 46 : undefined;
  const attemptsAxisMax = Math.max(4, Math.ceil(sevenDayAnalytics.maxAttempts * 1.25));

  return (
    <section
      aria-label={c.heading}
      className="bg-white rounded-2xl border border-amber-200/80 shadow-xs overflow-hidden"
    >
      {/* Compact Header Strip (always visible, single-click expand) */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-bold text-sm text-slate-900 leading-snug">
                {c.heading}
              </h3>
              {activeGroupTitle && (
                <span className="text-xs font-semibold text-amber-700 truncate">
                  · {activeGroupTitle}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums mt-0.5">
              <span>
                {c.avgAccuracyLabel}:{' '}
                <strong className="text-slate-900">{summary.avgAccuracy}%</strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>
                {c.stagesLabel}:{' '}
                <strong className="text-slate-900">
                  {summary.totalCompletedLevels}/{summary.maxLevels}
                </strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>
                {c.masteredLabel}:{' '}
                <strong className="text-emerald-700">
                  {summary.masteredCount}/{chartData.length}
                </strong>
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>
                {c.sevenDayBadgeLabel}:{' '}
                <strong className="text-sky-700">
                  {sevenDayAnalytics.headerSevenDayTotalAll}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{isExpanded ? c.collapseBtn : c.expandBtn}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>
      </div>

      {/* Expandable Dual-Analytics Grid (Per-Sound Bar Chart + 7-Day Comparative Combo Chart) */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-3.5 border-t border-slate-100">
          <div className={`grid grid-cols-1 ${isMobile ? '' : 'lg:grid-cols-12'} gap-5 items-stretch`}>
            {/* LEFT PANEL (7 cols): Per-Sound Progress Bar Chart */}
            <div className={`${isMobile ? '' : 'lg:col-span-7'} flex flex-col justify-between space-y-3.5 min-w-0`}>
              {/* Controls & KPI Readout Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      {c.avgAccuracyLabel}:{' '}
                      <strong className="text-slate-900">{summary.avgAccuracy}%</strong>
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {c.masteredLabel}:{' '}
                      <strong className="text-emerald-700">
                        {summary.masteredCount} {c.soundsUnit}
                      </strong>
                    </span>
                  </span>
                  {summary.best && (
                    <span className="inline-flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>
                        {c.bestSoundLabel}:{' '}
                        <strong className="text-slate-900">
                          {summary.best.sound} ({summary.best.accuracy}% · {summary.best.completedLevels}/8)
                        </strong>
                      </span>
                    </span>
                  )}
                </div>

                {/* Interactive Segmented Metric Toggle */}
                <div
                  role="tablist"
                  aria-label={c.heading}
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 self-start sm:self-auto shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={metric === 'accuracy'}
                    onClick={() => setMetric('accuracy')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      metric === 'accuracy'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c.metricAccuracy}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={metric === 'levels'}
                    onClick={() => setMetric('levels')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      metric === 'levels'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c.metricStages}
                  </button>
                </div>
              </div>

              {/* Interactive Bar Chart */}
              <div className="w-full overflow-x-auto pb-1">
                <div
                  style={{
                    width: chartMinWidth ? `${chartMinWidth}px` : '100%',
                    height: isMobile ? 210 : 236,
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -14, bottom: 4 }}
                      barCategoryGap="22%"
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis
                        dataKey="sound"
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickLine={false}
                        tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }}
                      />
                      <YAxis
                        domain={metric === 'accuracy' ? [0, 100] : [0, TOTAL_PRONUNCIATION_LEVELS]}
                        ticks={metric === 'accuracy' ? [0, 25, 50, 75, 100] : [0, 2, 4, 6, 8]}
                        tickFormatter={(val) => (metric === 'accuracy' ? `${val}%` : `${val}`)}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(251, 191, 36, 0.12)' }}
                        content={({ active, payload }) => {
                          if (!active || !payload || !payload.length) return null;
                          const item = payload[0].payload as SoundChartDatum;
                          return (
                            <div className="bg-slate-900 text-white rounded-2xl px-3.5 py-2.5 shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[175px]">
                              <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
                                <span className="font-display font-bold text-sm text-white">
                                  {item.icon} {item.sound}
                                </span>
                                <span
                                  className="font-bold text-[11px]"
                                  style={{
                                    color:
                                      TIER_COLORS[item.tier] === '#cbd5e1'
                                        ? '#cbd5e1'
                                        : TIER_COLORS[item.tier],
                                  }}
                                >
                                  {getTierLabel(item.tier)}
                                </span>
                              </div>
                              <div className="space-y-1 tabular-nums text-slate-200">
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-slate-400">{c.tooltipAccuracy}</span>
                                  <strong className="text-white">{item.accuracy}%</strong>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-slate-400">{c.tooltipStages}</span>
                                  <strong className="text-amber-300">
                                    {item.completedLevels}/{TOTAL_PRONUNCIATION_LEVELS}
                                  </strong>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-slate-400">{c.tooltipAttempts}</span>
                                  <strong className="text-white">
                                    {item.correctAttempts}/{item.totalAttempts}
                                  </strong>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-slate-400">{c.tooltipStars}</span>
                                  <strong className="text-amber-300">{item.earnedStars}/24</strong>
                                </div>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Bar
                        dataKey="chartValue"
                        radius={[8, 8, 2, 2]}
                        maxBarSize={36}
                        onClick={(entry) => {
                          const clickedSound = (entry as unknown as { sound?: string })?.sound;
                          if (clickedSound) {
                            onSelectSound(clickedSound);
                          }
                        }}
                        className="cursor-pointer"
                      >
                        {chartData.map((entry) => {
                          const isCurrent = entry.sound === selectedSound;
                          return (
                            <Cell
                              key={entry.sound}
                              fill={TIER_COLORS[entry.tier]}
                              stroke={isCurrent ? '#0f172a' : 'none'}
                              strokeWidth={isCurrent ? 2 : 0}
                            />
                          );
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Dual-Coded Legend & Actionable Hint */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5 text-[11px] text-slate-600">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 shrink-0" />
                    <span>{c.legendMastered}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 shrink-0" />
                    <span>{c.legendProgress}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-orange-600 shrink-0" />
                    <span>{c.legendNeedsPractice}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 shrink-0" />
                    <span>{c.legendNotStarted}</span>
                  </span>
                </div>
                <span className="text-slate-500">
                  {summary.practicedCount === 0 ? c.emptyHint : c.clickHint}
                </span>
              </div>
            </div>

            {/* RIGHT PANEL (5 cols): 7-Day Comparative Voice Frequency & Accuracy Combo Chart */}
            <div
              className={`${
                isMobile ? 'border-t border-slate-100 pt-4' : 'lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-5'
              } flex flex-col justify-between space-y-3.5 min-w-0`}
            >
              {/* Header + Scope Toggle (All Sounds vs Selected Sound) */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Mic className="w-4 h-4 text-sky-600 shrink-0" />
                    <h4 className="font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                      {c.sevenDayHeading}
                    </h4>
                  </div>

                  <div
                    role="tablist"
                    aria-label={c.sevenDayHeading}
                    className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 border border-slate-200 shrink-0"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sevenDayScope === 'all'}
                      onClick={() => setSevenDayScope('all')}
                      className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        sevenDayScope === 'all'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {c.scopeAll}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sevenDayScope === 'selected'}
                      onClick={() => setSevenDayScope('selected')}
                      className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        sevenDayScope === 'selected'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {c.scopeSelected(selectedSound)}
                    </button>
                  </div>
                </div>

                {/* 7-Day Compact KPI Line */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 tabular-nums">
                  <span>
                    <strong className="text-sky-700">{sevenDayAnalytics.totalAttempts}</strong>{' '}
                    {c.voiceCountUnit}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    {c.avgAccuracyLabel}:{' '}
                    <strong className="text-emerald-700">{sevenDayAnalytics.avgAccuracy}%</strong>
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span>
                    <strong className="text-slate-900">{sevenDayAnalytics.activeDays}/7</strong>{' '}
                    {c.activeDaysUnit}
                  </span>
                </div>
              </div>

              {/* Dual-Axis Combo Chart: Daily Voice Attempts Bars + Daily Avg Accuracy Line + 7d Reference Line */}
              <div className="w-full" style={{ height: isMobile ? 205 : 236 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={sevenDayAnalytics.series}
                    margin={{ top: 10, right: -10, left: -20, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="dayLabel"
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      tick={{ fill: '#334155', fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis
                      yAxisId="attempts"
                      allowDecimals={false}
                      domain={[0, attemptsAxisMax]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#0284c7', fontSize: 10, fontWeight: 700 }}
                    />
                    <YAxis
                      yAxisId="accuracy"
                      orientation="right"
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tickFormatter={(val) => `${val}%`}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#059669', fontSize: 10, fontWeight: 700 }}
                    />

                    {sevenDayAnalytics.totalAttempts > 0 && (
                      <ReferenceLine
                        yAxisId="accuracy"
                        y={sevenDayAnalytics.avgAccuracy}
                        stroke="#94a3b8"
                        strokeDasharray="4 4"
                        strokeWidth={1.5}
                      />
                    )}

                    <Tooltip
                      cursor={{ fill: 'rgba(14, 165, 233, 0.08)' }}
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const point = payload[0].payload as SevenDayVoiceDatum;
                        return (
                          <div className="bg-slate-900 text-white rounded-2xl px-3.5 py-2.5 shadow-xl border border-slate-700 text-xs space-y-2 min-w-[215px]">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
                              <div>
                                <span className="font-display font-bold text-xs text-white block">
                                  {point.fullDayLabel}
                                </span>
                                <span className="text-[10px] text-slate-400 tabular-nums">
                                  {point.shortDate}
                                </span>
                              </div>
                              {point.isPeakDay && (
                                <span className="text-[10px] font-bold text-amber-300 shrink-0">
                                  ★ {c.peakTag}
                                </span>
                              )}
                            </div>

                            {point.attempts === 0 ? (
                              <p className="text-[11px] text-slate-300 leading-snug">
                                {c.tooltipNoAttempts}
                              </p>
                            ) : (
                              <div className="space-y-1.5 tabular-nums">
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-slate-400">{c.tooltipVoiceAttempts}</span>
                                  <strong className="text-sky-300">{point.attempts}</strong>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-slate-400">{c.tooltipDailyAccuracy}</span>
                                  <strong className="text-emerald-300">{point.accuracy}%</strong>
                                </div>

                                {/* Comparative Day-over-Day Delta */}
                                {(point.attemptsDeltaVsPrev !== null ||
                                  point.accuracyDeltaVsPrevActive !== null) && (
                                  <div className="pt-1.5 border-t border-slate-800 space-y-1 text-[11px]">
                                    <span className="text-slate-400 block">{c.tooltipVsPrevDay}:</span>
                                    <div className="flex items-center justify-between gap-2">
                                      {point.attemptsDeltaVsPrev !== null && (
                                        <span
                                          className={`font-bold ${getDeltaTextClass(
                                            point.attemptsDeltaVsPrev,
                                            true
                                          )}`}
                                        >
                                          {formatSignedDelta(point.attemptsDeltaVsPrev)}
                                        </span>
                                      )}
                                      {point.accuracyDeltaVsPrevActive !== null && (
                                        <span
                                          className={`font-bold ${getDeltaTextClass(
                                            point.accuracyDeltaVsPrevActive,
                                            true
                                          )}`}
                                        >
                                          {formatSignedDelta(point.accuracyDeltaVsPrevActive, '%')}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Comparative vs 7-Day Average */}
                                {point.accuracyDeltaVsAvg !== null && (
                                  <div className="pt-1 border-t border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                                    <span className="text-slate-400">{c.tooltipVsWeeklyAvg}:</span>
                                    <span
                                      className={`font-bold ${getDeltaTextClass(
                                        point.accuracyDeltaVsAvg,
                                        true
                                      )}`}
                                    >
                                      {formatSignedDelta(point.accuracyDeltaVsAvg, '%')}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      }}
                    />

                    <Bar
                      yAxisId="attempts"
                      dataKey="attempts"
                      radius={[6, 6, 2, 2]}
                      maxBarSize={24}
                    >
                      {sevenDayAnalytics.series.map((entry) => (
                        <Cell
                          key={entry.date}
                          fill={
                            entry.attempts === 0
                              ? '#e2e8f0'
                              : entry.isPeakDay
                                ? '#0369a1'
                                : entry.isToday
                                  ? '#0284c7'
                                  : '#38bdf8'
                          }
                        />
                      ))}
                    </Bar>

                    <Line
                      yAxisId="accuracy"
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#059669"
                      strokeWidth={2.5}
                      connectNulls
                      dot={{
                        r: 3.5,
                        fill: '#059669',
                        stroke: '#ffffff',
                        strokeWidth: 1.5,
                      }}
                      activeDot={{
                        r: 5.5,
                        fill: '#059669',
                        stroke: '#ffffff',
                        strokeWidth: 2,
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* Comparative Footer Readout & Dual-Coded Legend */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5 text-[11px] text-slate-600">
                {sevenDayAnalytics.totalAttempts === 0 ? (
                  <p className="text-slate-500 leading-snug">{c.sevenDayEmptyHint}</p>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums">
                    {sevenDayAnalytics.todayPoint && sevenDayAnalytics.todayPoint.attempts > 0 ? (
                      <span>
                        <span className="text-slate-500">{c.todayVsAvgLabel}: </span>
                        <strong
                          className={getDeltaTextClass(
                            sevenDayAnalytics.todayPoint.attemptsDeltaVsAvg
                          )}
                        >
                          {formatSignedDelta(sevenDayAnalytics.todayPoint.attemptsDeltaVsAvg)}
                        </strong>
                        {sevenDayAnalytics.todayPoint.accuracyDeltaVsAvg !== null && (
                          <>
                            <span className="text-slate-300 mx-1" aria-hidden="true">
                              ·
                            </span>
                            <strong
                              className={getDeltaTextClass(
                                sevenDayAnalytics.todayPoint.accuracyDeltaVsAvg
                              )}
                            >
                              {formatSignedDelta(
                                sevenDayAnalytics.todayPoint.accuracyDeltaVsAvg,
                                '%'
                              )}
                            </strong>
                          </>
                        )}
                      </span>
                    ) : (
                      <span className="text-slate-500">{c.todayQuietLabel}</span>
                    )}

                    {sevenDayAnalytics.peakPoint && (
                      <>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>
                          <span className="text-slate-500">{c.bestDayLabel}: </span>
                          <strong className="text-slate-900">
                            {sevenDayAnalytics.peakPoint.dayLabel} (
                            {sevenDayAnalytics.peakPoint.attempts} ·{' '}
                            {sevenDayAnalytics.peakPoint.accuracy}%)
                          </strong>
                        </span>
                      </>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-sky-600 shrink-0" />
                    <span>{c.legendVoiceAttempts}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-emerald-600 rounded-full shrink-0" />
                    <span>{c.legendAvgAccuracyLine}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 border-t-2 border-dashed border-slate-400 shrink-0" />
                    <span>{c.legendWeeklyBaseline}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
