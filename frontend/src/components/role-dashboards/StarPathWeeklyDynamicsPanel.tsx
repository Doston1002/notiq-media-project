'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { UserProgress, ViewMode } from '../../types';
import {
  TOTAL_PRONUNCIATION_LEVELS,
  EXERCISES_PER_LEVEL,
} from '../../data/pronunciationData';
import { getTargetSoundsMeta } from '../../data/contentRegistry';
import { useAppLanguage } from '../../i18n';
import type { AppLanguage } from '../../i18n/types';
import {
  computeSoundProgression,
  createFreshSoundStat,
  getMasteredSounds,
} from '../../utils/storage';
import { ROADMAP_LEVELS } from '../LearningRoadmap';
import {
  TrendingUp,
  Star,
  CheckCircle2,
  Lock,
  Crown,
  Play,
  ArrowRight,
  Calendar,
} from 'lucide-react';

interface StarPathWeeklyDynamicsPanelProps {
  progress: UserProgress;
  childName: string;
  onNavigate: (view: ViewMode) => void;
  onStartLevel?: (sound: string, level: number) => void;
  onOpenMasteryModal?: (sound: string) => void;
}

type SoundFilter = 'ALL' | string;
type ChartViewMetric = 'stages' | 'stars';

const PANEL_COPY: Record<AppLanguage, {
  last7Days: string;
  soundMaster: string;
  title: string;
  subtitle: string;
  stagesTab: string;
  starsTab: string;
  allTotal: string;
  allSounds: string;
  summaryTitle: string;
  goPractice: string;
  soundSuffix: string;
  stageSuffix: string;
}> = {
  uz: {
    last7Days: 'So‘nggi 7 kun',
    soundMaster: 'tovush ustasi',
    title: 'Rivojlanish dinamikasi',
    subtitle: 'Farzandingizning 8 bosqichli «Yulduzli yo‘l» bo‘yicha haftalik o‘sishi, bosqichma-bosqich ochilgan darajalari va to‘plagan yulduzlari.',
    stagesTab: 'Bosqichlar (1–8)',
    starsTab: 'Yulduzlar',
    allTotal: 'jami',
    allSounds: 'Barcha tovushlar',
    summaryTitle: '6 ta tovush bo‘yicha «Yulduzli yo‘l» qisqacha holati (batafsil grafik uchun bosing)',
    goPractice: 'Talaffuz mashqiga o‘tish',
    soundSuffix: 'tovushi',
    stageSuffix: '-bosqich',
  },
  ru: {
    last7Days: 'Последние 7 дней',
    soundMaster: 'освоено звуков',
    title: 'Динамика развития',
    subtitle: 'Недельный рост ребёнка по 8 этапам «Звёздного пути», открытые уровни и собранные звёзды.',
    stagesTab: 'Этапы (1–8)',
    starsTab: 'Звёзды',
    allTotal: 'всего',
    allSounds: 'Все звуки',
    summaryTitle: 'Краткий статус «Звёздного пути» по 6 звукам (нажмите для графика)',
    goPractice: 'Перейти к произношению',
    soundSuffix: 'звук',
    stageSuffix: '-й этап',
  },
  en: {
    last7Days: 'Last 7 days',
    soundMaster: 'sounds mastered',
    title: 'Weekly Progress Dynamics',
    subtitle: 'Your child’s weekly growth across the 8-stage Star Path, unlocked levels, and earned stars.',
    stagesTab: 'Stages (1–8)',
    starsTab: 'Stars',
    allTotal: 'total',
    allSounds: 'All sounds',
    summaryTitle: 'Quick Star Path overview across 6 sounds (click any sound for chart)',
    goPractice: 'Go to Pronunciation',
    soundSuffix: 'sound',
    stageSuffix: ' stage',
  },
  kaa: {
    last7Days: 'Соңғы 7 күн',
    soundMaster: 'сес устасы',
    title: 'Раўажланыў динамикасы',
    subtitle: 'Перзентиңиздиң 8 басқышлы «Жулдызлы жол» бойынша ҳәптелик өсиўи, ашылған дәрежелери ҳәм жулдызлары.',
    stagesTab: 'Басқышлар (1–8)',
    starsTab: 'Жулдызлар',
    allTotal: 'жәми',
    allSounds: 'Барлық сеслер',
    summaryTitle: '6 сес бойынша «Жулдызлы жол» қысқаша жағдайы (график ушын басың)',
    goPractice: 'Айтылыў шынығыўына өтиў',
    soundSuffix: 'сеси',
    stageSuffix: '-басқыш',
  },
};

interface WeeklyDayDatum {
  date: string;
  dayLabel: string;
  fullDayLabel: string;
  isToday: boolean;
  stageValue: number;        // 0..8 continuous stage progress (completedStages + activeStageStars/3)
  completedStages: number;   // 0..8 (or sum up to 48 for ALL)
  unlockedStage: number;     // 1..8 (average rounded for ALL)
  activeStageStars: number;  // 0..3 for single sound
  totalStars: number;        // 0..24 for single sound, 0..144 for ALL
  dailyStarsDelta: number;   // stars gained on this day
  exercisesToday: number;    // exercises practiced on this day
  accuracy: number;          // 0..100
}

const DAY_NAMES_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
const DAY_NAMES_FULL = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

function buildLastSevenDates(): { date: string; dayLabel: string; fullDayLabel: string; isToday: boolean }[] {
  const now = new Date();
  const result: { date: string; dayLabel: string; fullDayLabel: string; isToday: boolean }[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const date = d.toISOString().slice(0, 10);
    const dow = d.getDay();
    const isToday = offset === 0;
    result.push({
      date,
      dayLabel: isToday ? 'Bugun' : DAY_NAMES_SHORT[dow],
      fullDayLabel: isToday ? `${DAY_NAMES_FULL[dow]} (Bugun)` : DAY_NAMES_FULL[dow],
      isToday,
    });
  }
  return result;
}

export const StarPathWeeklyDynamicsPanel: React.FC<StarPathWeeklyDynamicsPanelProps> = ({
  progress,
  childName,
  onNavigate,
  onStartLevel,
  onOpenMasteryModal,
}) => {
  const { lang } = useAppLanguage();
  const copy = PANEL_COPY[lang];
  const targetSoundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);

  const [selectedSound, setSelectedSound] = useState<SoundFilter>('ALL');
  const [chartMetric, setChartMetric] = useState<ChartViewMetric>('stages');
  const [activeDayIdx, setActiveDayIdx] = useState<number>(6); // Default to Today

  useEffect(() => {
    setSelectedSound('ALL');
  }, [lang]);

  const pronunciationStats = progress.pronunciationStats || {};
  const masteredSounds = useMemo(
    () => getMasteredSounds(pronunciationStats),
    [pronunciationStats]
  );

  // Per-sound live progressions
  const soundProgressMap = useMemo(() => {
    const map: Record<string, ReturnType<typeof computeSoundProgression>> = {};
    for (const meta of targetSoundsMeta) {
      map[meta.sound] = computeSoundProgression(
        pronunciationStats[meta.sound] || createFreshSoundStat(meta.sound)
      );
    }
    return map;
  }, [pronunciationStats, targetSoundsMeta]);

  // Build authentic 7-day weekly trajectory for the selected sound (or ALL 6 sounds)
  const weeklyData: WeeklyDayDatum[] = useMemo(() => {
    const days = buildLastSevenDates();
    const history = Array.isArray(progress.starPathHistory) ? progress.starPathHistory : [];
    const activityMap = new Map(
      (progress.activityHistory || []).map((pt) => [pt.date, pt])
    );

    const targetSounds =
      selectedSound === 'ALL'
        ? targetSoundsMeta.map((m) => m.sound)
        : [selectedSound];

    // Helper: compute monotonic 7-day star series for a single sound anchored strictly to live state
    const buildSoundSeries = (sound: string) => {
      const liveStat = pronunciationStats[sound] || createFreshSoundStat(sound);
      const liveProg = soundProgressMap[sound] || computeSoundProgression(liveStat);
      const soundSnapshots = history
        .filter((s) => s.sound === sound)
        .sort((a, b) => a.date.localeCompare(b.date));

      const series = days.map((day, idx) => {
        if (day.isToday) {
          const todaySnap = soundSnapshots.find((s) => s.date === day.date);
          return {
            completedStages: liveProg.completedLevels.length,
            unlockedStage: liveProg.unlockedMaxLevel,
            totalStars: liveProg.totalEarnedStars,
            exercisesToday: todaySnap?.exercisesDoneToday || 0,
            accuracy: liveStat.accuracy || 0,
          };
        }

        // Find the most recent recorded snapshot on or before this date
        let latestBefore: (typeof soundSnapshots)[number] | undefined;
        let exactOnDay: (typeof soundSnapshots)[number] | undefined;
        for (const snap of soundSnapshots) {
          if (snap.date <= day.date) latestBefore = snap;
          if (snap.date === day.date) exactOnDay = snap;
        }

        if (latestBefore) {
          return {
            completedStages: Math.min(latestBefore.completedStages, liveProg.completedLevels.length),
            unlockedStage: Math.min(latestBefore.unlockedStage, liveProg.unlockedMaxLevel),
            totalStars: Math.min(latestBefore.totalStars, liveProg.totalEarnedStars),
            exercisesToday: exactOnDay?.exercisesDoneToday || 0,
            accuracy: latestBefore.accuracy,
          };
        }

        // If user has live progress for this sound without earlier snapshots (e.g. synced progress),
        // reflect a smooth conservative ramp ending at today's real progress rather than a sudden cliff.
        // If live progress is 0 (fresh user at Stage 1), keep strictly 0 across the week.
        if (liveProg.totalEarnedStars === 0) {
          return {
            completedStages: 0,
            unlockedStage: 1,
            totalStars: 0,
            exercisesToday: 0,
            accuracy: 0,
          };
        }

        // Check if any snapshot exists after this date — if a snapshot started mid-week, prior days were 0
        if (soundSnapshots.length > 0 && soundSnapshots[0].date > day.date) {
          return {
            completedStages: 0,
            unlockedStage: 1,
            totalStars: 0,
            exercisesToday: 0,
            accuracy: 0,
          };
        }

        // No snapshots exist yet for a pre-progressed sound: apportion proportionally by day index
        const ratio = idx / 6;
        const estStars = Math.round(liveProg.totalEarnedStars * ratio * 0.85);
        const estCompleted = Math.floor(estStars / EXERCISES_PER_LEVEL);
        return {
          completedStages: Math.min(estCompleted, liveProg.completedLevels.length),
          unlockedStage: Math.min(TOTAL_PRONUNCIATION_LEVELS, estCompleted + 1),
          totalStars: estStars,
          exercisesToday: 0,
          accuracy: liveStat.accuracy,
        };
      });

      return series;
    };

    const perSoundSeries = targetSounds.map((snd) => buildSoundSeries(snd));

    return days.map((day, idx) => {
      const totalStars = perSoundSeries.reduce((sum, s) => sum + s[idx].totalStars, 0);
      const prevTotalStars =
        idx > 0 ? perSoundSeries.reduce((sum, s) => sum + s[idx - 1].totalStars, 0) : totalStars;
      const dailyStarsDelta = idx === 0 ? 0 : Math.max(0, totalStars - prevTotalStars);

      const completedStagesSum = perSoundSeries.reduce((sum, s) => sum + s[idx].completedStages, 0);
      const avgStageValue =
        selectedSound === 'ALL'
          ? Number((totalStars / (targetSounds.length * EXERCISES_PER_LEVEL)).toFixed(2))
          : Number((totalStars / EXERCISES_PER_LEVEL).toFixed(2));

      const unlockedStage =
        selectedSound === 'ALL'
          ? Math.max(
              1,
              Math.min(
                TOTAL_PRONUNCIATION_LEVELS,
                Math.round(
                  perSoundSeries.reduce((sum, s) => sum + s[idx].unlockedStage, 0) /
                    targetSounds.length
                )
              )
            )
          : perSoundSeries[0][idx].unlockedStage;

      const activeStageStars =
        selectedSound === 'ALL'
          ? 0
          : totalStars >= TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL
          ? EXERCISES_PER_LEVEL
          : totalStars % EXERCISES_PER_LEVEL;

      const snapExercises = perSoundSeries.reduce((sum, s) => sum + s[idx].exercisesToday, 0);
      const fallbackAct = activityMap.get(day.date);
      const exercisesToday =
        snapExercises > 0
          ? snapExercises
          : selectedSound === 'ALL' && totalStars > 0
          ? fallbackAct?.exercisesDone || 0
          : 0;

      const nonZeroAcc = perSoundSeries.map((s) => s[idx].accuracy).filter((a) => a > 0);
      const accuracy =
        nonZeroAcc.length > 0
          ? Math.round(nonZeroAcc.reduce((a, b) => a + b, 0) / nonZeroAcc.length)
          : 0;

      return {
        date: day.date,
        dayLabel: day.dayLabel,
        fullDayLabel: day.fullDayLabel,
        isToday: day.isToday,
        stageValue: Math.min(TOTAL_PRONUNCIATION_LEVELS, avgStageValue),
        completedStages: completedStagesSum,
        unlockedStage,
        activeStageStars,
        totalStars,
        dailyStarsDelta,
        exercisesToday,
        accuracy,
      };
    });
  }, [
    selectedSound,
    pronunciationStats,
    soundProgressMap,
    progress.starPathHistory,
    progress.activityHistory,
  ]);

  const todayDatum = weeklyData[weeklyData.length - 1];
  const weekStartDatum = weeklyData[0];
  const inspectedDay = weeklyData[activeDayIdx] || todayDatum;

  const maxStarsTarget =
    selectedSound === 'ALL'
      ? targetSoundsMeta.length * TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL
      : TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL;

  const maxStagesTarget =
    selectedSound === 'ALL'
      ? targetSoundsMeta.length * TOTAL_PRONUNCIATION_LEVELS
      : TOTAL_PRONUNCIATION_LEVELS;

  const weeklyStageGrowth = Number(
    Math.max(0, todayDatum.stageValue - weekStartDatum.stageValue).toFixed(1)
  );
  const weeklyStarsGrowth = Math.max(0, todayDatum.totalStars - weekStartDatum.totalStars);

  // Selected single sound details
  const activeSoundMeta =
    selectedSound !== 'ALL'
      ? targetSoundsMeta.find((m) => m.sound === selectedSound) || targetSoundsMeta[0]
      : null;
  const activeSoundProg = selectedSound !== 'ALL' ? soundProgressMap[selectedSound] : null;
  const currentStageMeta =
    ROADMAP_LEVELS.find((lvl) => lvl.level === todayDatum.unlockedStage) || ROADMAP_LEVELS[0];

  // SVG Geometry (16:6 clean aspect ratio)
  const svgWidth = 680;
  const svgHeight = 248;
  const padLeft = 50;
  const padRight = 92;
  const padTop = 22;
  const padBottom = 38;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const yMax = useMemo(() => {
    if (chartMetric === 'stages') return TOTAL_PRONUNCIATION_LEVELS;
    const peakStars = Math.max(...weeklyData.map((d) => d.totalStars), 0);
    if (selectedSound === 'ALL') {
      return Math.max(24, Math.ceil(peakStars / 24) * 24);
    }
    return TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL; // 24
  }, [chartMetric, weeklyData, selectedSound]);

  const yTicks = useMemo(() => {
    if (chartMetric === 'stages') return [0, 2, 4, 6, 8];
    const step = yMax / 4;
    return [0, step, step * 2, step * 3, yMax];
  }, [chartMetric, yMax]);

  const plottedPoints = useMemo(() => {
    const stepX = plotW / Math.max(1, weeklyData.length - 1);
    return weeklyData.map((d, idx) => {
      const x = padLeft + idx * stepX;
      const val = chartMetric === 'stages' ? d.stageValue : d.totalStars;
      const clampedRatio = Math.max(0, Math.min(1, val / yMax));
      const y = padTop + plotH * (1 - clampedRatio);
      return { ...d, idx, x, y, val };
    });
  }, [weeklyData, chartMetric, yMax, plotW, plotH]);

  // Smooth cubic spline path
  const linePathD = useMemo(() => {
    if (plottedPoints.length === 0) return '';
    return plottedPoints.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = plottedPoints[i - 1];
      const midX = (prev.x + pt.x) / 2;
      return `${acc} C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  }, [plottedPoints]);

  const areaPathD = useMemo(() => {
    if (plottedPoints.length === 0) return '';
    const first = plottedPoints[0];
    const last = plottedPoints[plottedPoints.length - 1];
    const baseY = padTop + plotH;
    return `${linePathD} L ${last.x} ${baseY} L ${first.x} ${baseY} Z`;
  }, [plottedPoints, linePathD, padTop, plotH]);

  const handleLaunchChildPractice = (sound: string, level: number) => {
    if (onStartLevel) {
      onStartLevel(sound, level);
    } else {
      onNavigate('talaffuz');
    }
  };

  const hasAnyStarPathProgress = todayDatum.totalStars > 0;

  return (
    <section
      id="parent-starpath-dynamics-panel"
      aria-labelledby="rivojlanish-dinamikasi-heading"
      className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden"
    >
      {/* 1. Panel Header & Controls */}
      <div className="p-4 sm:p-6 lg:p-7 border-b border-slate-100 space-y-4 sm:space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
              <span>{childName}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.last7Days}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-indigo-700 font-bold">
                {masteredSounds.length}/{targetSoundsMeta.length} {copy.soundMaster}
              </span>
            </div>

            <h2
              id="rivojlanish-dinamikasi-heading"
              className="font-display font-black text-lg sm:text-xl lg:text-2xl text-slate-900 tracking-tight flex items-center gap-2"
            >
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600 shrink-0" />
              <span>{copy.title}</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-2xl">
              {copy.subtitle}
            </p>
          </div>

          {/* Metric Segmented Control */}
          <div
            className="grid grid-cols-2 sm:inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 w-full sm:w-auto self-start lg:self-auto shrink-0"
            role="group"
            aria-label={copy.title}
          >
            <button
              type="button"
              onClick={() => setChartMetric('stages')}
              className={`px-3 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                chartMetric === 'stages'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {copy.stagesTab}
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('stars')}
              className={`px-3 sm:px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap text-center ${
                chartMetric === 'stars'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {copy.starsTab} ({selectedSound === 'ALL' ? copy.allTotal : '0–24'})
            </button>
          </div>
        </div>

        {/* Sound Selector Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            id="parent-dynamics-sound-ALL"
            onClick={() => setSelectedSound('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
              selectedSound === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {copy.allSounds}
          </button>

          {targetSoundsMeta.map((meta) => {
            const prog = soundProgressMap[meta.sound] || computeSoundProgression(createFreshSoundStat(meta.sound));
            const isSelected = selectedSound === meta.sound;
            return (
              <button
                key={meta.sound}
                type="button"
                id={`parent-dynamics-sound-${meta.sound}`}
                onClick={() => setSelectedSound(meta.sound)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                }`}
              >
                <span>{meta.sound}</span>
                <span
                  className={`tabular-nums text-[11px] font-semibold inline-flex items-center gap-0.5 ${
                    isSelected
                      ? 'text-indigo-100'
                      : prog.isAllMastered
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                >
                  {prog.isAllMastered && (
                    <Crown className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                  )}
                  <span>{prog.completedLevels.length}/8</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* 4-Column Structured KPI Strip (Single Surface with Hairline Dividers) */}
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 border border-slate-200 rounded-2xl bg-slate-50/60">
          <div className="px-3 sm:px-4 py-2.5 sm:py-3">
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              {selectedSound === 'ALL' ? 'O‘rtacha faol bosqich' : `«${selectedSound}» faol bosqichi`}
            </span>
            <div className="font-display font-black text-base sm:text-xl text-slate-900 tabular-nums mt-0.5">
              {todayDatum.unlockedStage}-bosqich
            </div>
            <span className="text-[11px] text-slate-500 block truncate">
              {currentStageMeta.shortTitle}
            </span>
          </div>

          <div className="px-3 sm:px-4 py-2.5 sm:py-3">
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Yakunlangan bosqichlar
            </span>
            <div className="font-display font-black text-base sm:text-xl text-emerald-700 tabular-nums mt-0.5">
              {todayDatum.completedStages} / {maxStagesTarget}
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums block">
              {Math.round((todayDatum.completedStages / maxStagesTarget) * 100)}% o‘zlashtirildi
            </span>
          </div>

          <div className="px-3 sm:px-4 py-2.5 sm:py-3">
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              Yulduzli yo‘l yulduzlari
            </span>
            <div className="font-display font-black text-base sm:text-xl text-amber-600 tabular-nums mt-0.5 inline-flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
              <span>
                {todayDatum.totalStars} / {maxStarsTarget}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 block">
              Har bosqichda 3 yulduz
            </span>
          </div>

          <div className="px-3 sm:px-4 py-2.5 sm:py-3">
            <span className="text-[11px] font-semibold text-slate-500 block truncate">
              7 kunlik o‘sish
            </span>
            <div className="font-display font-black text-base sm:text-xl text-indigo-700 tabular-nums mt-0.5">
              {chartMetric === 'stages'
                ? `+${weeklyStageGrowth} bosqich`
                : `+${weeklyStarsGrowth} yulduz`}
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums block truncate">
              {todayDatum.accuracy > 0
                ? `O‘rtacha aniqlik: ${todayDatum.accuracy}%`
                : 'Mashq boshlashga tayyor'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Weekly Interactive 8-Stage Star Path SVG Chart */}
      <div className="p-4 sm:p-6 lg:p-7 space-y-5">
        <div className="relative rounded-2xl border border-slate-200 bg-slate-50/50 p-3 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
            <span className="font-bold text-slate-700">
              {selectedSound === 'ALL'
                ? 'Haftalik umumiy «Yulduzli yo‘l» grafigi (6 tovush)'
                : `«${selectedSound}» tovushi (${activeSoundMeta?.title}) — haftalik 8 bosqich grafigi`}
            </span>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-indigo-600 inline-block" />
                <span>{chartMetric === 'stages' ? 'Bosqich darajasi' : 'Jami yulduzlar'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-600 inline-block" />
                <span>Bugun</span>
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto no-scrollbar">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[520px] h-[238px] select-none"
              role="img"
              aria-label="8 bosqichli yulduzli yo'l bo'yicha haftalik rivojlanish grafigi"
            >
              <defs>
                <linearGradient id="parentStarPathArea" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartMetric === 'stages' ? '#4f46e5' : '#f59e0b'}
                    stopOpacity="0.22"
                  />
                  <stop
                    offset="100%"
                    stopColor={chartMetric === 'stages' ? '#4f46e5' : '#f59e0b'}
                    stopOpacity="0.01"
                  />
                </linearGradient>
              </defs>

              {/* Difficulty Zone Bands (Stages Mode: Easy 1-2, Medium 3-5, Hard 6-8) */}
              {chartMetric === 'stages' && (
                <g aria-hidden="true">
                  {/* Hard Zone: 6-8 */}
                  <rect
                    x={padLeft}
                    y={padTop}
                    width={plotW}
                    height={plotH * (2.5 / 8)}
                    fill="#eef2ff"
                    fillOpacity="0.55"
                  />
                  <text
                    x={padLeft + plotW + 10}
                    y={padTop + plotH * (1.25 / 8) + 3}
                    fontSize="10"
                    fontWeight="700"
                    fill="#4338ca"
                  >
                    6–8 Murakkab
                  </text>

                  {/* Medium Zone: 3-5 */}
                  <rect
                    x={padLeft}
                    y={padTop + plotH * (2.5 / 8)}
                    width={plotW}
                    height={plotH * (3 / 8)}
                    fill="#fffbeb"
                    fillOpacity="0.55"
                  />
                  <text
                    x={padLeft + plotW + 10}
                    y={padTop + plotH * (4 / 8) + 3}
                    fontSize="10"
                    fontWeight="700"
                    fill="#b45309"
                  >
                    3–5 O‘rtacha
                  </text>

                  {/* Easy Zone: 0-2.5 */}
                  <rect
                    x={padLeft}
                    y={padTop + plotH * (5.5 / 8)}
                    width={plotW}
                    height={plotH * (2.5 / 8)}
                    fill="#ecfdf5"
                    fillOpacity="0.5"
                  />
                  <text
                    x={padLeft + plotW + 10}
                    y={padTop + plotH * (6.75 / 8) + 3}
                    fontSize="10"
                    fontWeight="700"
                    fill="#047857"
                  >
                    1–2 Oson
                  </text>
                </g>
              )}

              {/* Horizontal Gridlines & Y-Axis Ticks */}
              {yTicks.map((tickVal, idx) => {
                const y = padTop + plotH * (1 - tickVal / yMax);
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={padLeft + plotW}
                      y2={y}
                      stroke={tickVal === 0 ? '#cbd5e1' : '#e2e8f0'}
                      strokeDasharray={tickVal === 0 ? 'none' : '3 4'}
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="700"
                      fill="#64748b"
                    >
                      {chartMetric === 'stages' ? `${tickVal}-b` : `${Math.round(tickVal)}⭐`}
                    </text>
                  </g>
                );
              })}

              {/* Vertical Focus Guide on Active / Inspected Day */}
              {plottedPoints[activeDayIdx] && (
                <line
                  x1={plottedPoints[activeDayIdx].x}
                  y1={padTop}
                  x2={plottedPoints[activeDayIdx].x}
                  y2={padTop + plotH}
                  stroke={chartMetric === 'stages' ? '#6366f1' : '#f59e0b'}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  strokeOpacity="0.65"
                />
              )}

              {/* Shaded Area under Weekly Curve */}
              <path d={areaPathD} fill="url(#parentStarPathArea)" />

              {/* Weekly Progression Curve */}
              <path
                d={linePathD}
                fill="none"
                stroke={chartMetric === 'stages' ? '#4f46e5' : '#d97706'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Day Data Points & Hit Columns */}
              {plottedPoints.map((pt) => {
                const isSelected = activeDayIdx === pt.idx;
                const isMasteredPoint =
                  chartMetric === 'stages' && pt.stageValue >= TOTAL_PRONUNCIATION_LEVELS;
                const colW = plotW / Math.max(1, plottedPoints.length - 1);

                return (
                  <g
                    key={pt.date}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${pt.fullDayLabel}: ${pt.stageValue} bosqich, ${pt.totalStars} yulduz`}
                    onMouseEnter={() => setActiveDayIdx(pt.idx)}
                    onClick={() => setActiveDayIdx(pt.idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveDayIdx(pt.idx);
                      }
                    }}
                  >
                    {/* Generous transparent hit target */}
                    <rect
                      x={pt.x - colW / 2}
                      y={padTop}
                      width={colW}
                      height={plotH + padBottom}
                      fill="transparent"
                    />

                    {/* Outer Halo for Active Point */}
                    {isSelected && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="11"
                        fill={chartMetric === 'stages' ? '#4f46e5' : '#f59e0b'}
                        fillOpacity="0.16"
                      />
                    )}

                    {/* Data Node Circle */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 6.5 : pt.isToday ? 5.5 : 4.5}
                      fill={
                        isMasteredPoint
                          ? '#f59e0b'
                          : pt.isToday
                          ? '#fbbf24'
                          : '#ffffff'
                      }
                      stroke={
                        isMasteredPoint || pt.isToday
                          ? '#b45309'
                          : chartMetric === 'stages'
                          ? '#4f46e5'
                          : '#d97706'
                      }
                      strokeWidth={isSelected ? '3' : '2.25'}
                    />

                    {/* Value Label above Active or Today Node */}
                    {(isSelected || pt.isToday || pt.val > 0) && (
                      <text
                        x={pt.x}
                        y={Math.max(padTop - 5, pt.y - 11)}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        fill={isSelected ? '#0f172a' : '#475569'}
                      >
                        {chartMetric === 'stages'
                          ? `${pt.stageValue.toFixed(1)}`
                          : `${pt.totalStars}`}
                      </text>
                    )}

                    {/* X-Axis Day Label */}
                    <text
                      x={pt.x}
                      y={svgHeight - 14}
                      textAnchor="middle"
                      fontSize={isSelected || pt.isToday ? '11' : '10'}
                      fontWeight={isSelected || pt.isToday ? '800' : '600'}
                      fill={pt.isToday ? '#4338ca' : isSelected ? '#0f172a' : '#64748b'}
                    >
                      {pt.dayLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Inspected Day Detail Strip */}
          <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <span className="font-bold text-slate-900">{inspectedDay.fullDayLabel}</span>
                <span className="text-slate-400 font-mono tabular-nums ml-2">
                  {inspectedDay.date}
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  {!hasAnyStarPathProgress
                    ? 'Hali talaffuz bosqichlari boshlanmagan — 1-bosqichdan boshlang va haftalik grafik jonlanadi.'
                    : selectedSound === 'ALL'
                    ? `6 tovush bo‘yicha jami ${inspectedDay.completedStages}/48 bosqich va ${inspectedDay.totalStars}/144 yulduz`
                    : `«${selectedSound}» tovushi: ${inspectedDay.completedStages}/8 bosqich yakunlangan · Faol: ${inspectedDay.unlockedStage}-bosqich (${inspectedDay.activeStageStars}/3)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold tabular-nums shrink-0">
              <span className="text-indigo-700">
                Bosqich: {inspectedDay.stageValue.toFixed(1)}/8
              </span>
              <span className="text-amber-700">
                Yulduz: {inspectedDay.totalStars}⭐
              </span>
              {inspectedDay.dailyStarsDelta > 0 && (
                <span className="text-emerald-700">
                  +{inspectedDay.dailyStarsDelta} shu kuni
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 3. Contextual 8-Stage Star Path Strip (Single Sound) OR 6-Sound Overview Row (ALL) */}
        {selectedSound !== 'ALL' && activeSoundProg ? (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-800">
                «{selectedSound}» tovushi — 8 bosqichli «Yulduzli yo‘l» holati
              </div>
              <div className="flex items-center gap-2">
                {activeSoundProg.isAllMastered && onOpenMasteryModal && (
                  <button
                    type="button"
                    onClick={() => onOpenMasteryModal(selectedSound)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Notiq Ustasi nishoni</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    handleLaunchChildPractice(selectedSound, activeSoundProg.unlockedMaxLevel)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                  <span>
                    {activeSoundProg.isAllMastered
                      ? 'Takrorlash'
                      : `${activeSoundProg.unlockedMaxLevel}-bosqichni mashq qilish`}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {ROADMAP_LEVELS.map((lvl) => {
                const isDone = activeSoundProg.isLevelCompleted(lvl.level);
                const isActive = !isDone && lvl.level === activeSoundProg.unlockedMaxLevel;
                const isLocked = activeSoundProg.isLevelLocked(lvl.level);
                const stars = activeSoundProg.getLevelCompletedCount(lvl.level);

                return (
                  <button
                    key={lvl.level}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleLaunchChildPractice(selectedSound, lvl.level)}
                    className={`p-2.5 rounded-xl border text-center transition-colors ${
                      isDone
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100 cursor-pointer'
                        : isActive
                        ? 'bg-amber-50 border-amber-300 text-amber-950 ring-1 ring-amber-300 hover:bg-amber-100 cursor-pointer'
                        : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                    title={`${lvl.title} (${stars}/3 yulduz)`}
                  >
                    <div className="flex items-center justify-center mb-1">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : isActive ? (
                        <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <div className="font-display font-black text-xs tabular-nums">
                      {lvl.level}-b
                    </div>
                    <div className="text-[10px] font-semibold truncate mt-0.5 opacity-80">
                      {lvl.shortTitle}
                    </div>
                    <div className="text-[10px] font-bold tabular-nums mt-0.5">
                      {stars}/3⭐
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                {copy.summaryTitle}
              </span>
              <button
                type="button"
                onClick={() => {
                  const firstSound = targetSoundsMeta[0]?.sound || 'R';
                  handleLaunchChildPractice(
                    firstSound,
                    soundProgressMap[firstSound]?.unlockedMaxLevel || 1
                  );
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
              >
                <span>{copy.goPractice}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {targetSoundsMeta.map((meta) => {
                const prog = soundProgressMap[meta.sound] || computeSoundProgression(createFreshSoundStat(meta.sound));
                const pct = Math.round((prog.totalEarnedStars / prog.maxStars) * 100);
                return (
                  <button
                    key={meta.sound}
                    type="button"
                    onClick={() => setSelectedSound(meta.sound)}
                    className="p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 bg-white text-left transition-colors cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-black text-sm text-slate-900">
                        {meta.sound} {copy.soundSuffix}
                      </span>
                      {prog.isAllMastered ? (
                        <Crown className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
                      ) : (
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {prog.completedLevels.length}/8
                        </span>
                      )}
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          prog.isAllMastered
                            ? 'bg-amber-400'
                            : pct > 0
                            ? 'bg-indigo-600'
                            : 'bg-slate-200'
                        }`}
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 tabular-nums">
                      <span>{prog.unlockedMaxLevel}{copy.stageSuffix}</span>
                      <span>{prog.totalEarnedStars}/24⭐</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
