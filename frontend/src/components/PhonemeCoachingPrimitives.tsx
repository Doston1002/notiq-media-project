'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Info,
  Loader2,
  Play,
  Square,
  X,
} from 'lucide-react';
import { PronunciationSoundProgress, StarPathDailySnapshot } from '../types';
import {
  getExercisesForSoundLevelByLang,
  getPronunciationExercises,
  getTargetSoundsMeta,
} from '../data/contentRegistry';
import { TOTAL_PRONUNCIATION_LEVELS } from '../data/pronunciationData';
import { AppLanguage, useAppLanguage } from '../i18n';
import { audioManager } from '../utils/audio';

const EXERCISES_PER_LEVEL = 3;
const LEVEL_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const POPOVER_OPEN_EVENT = 'notiq-phoneme-tip-open';
const AUDIO_PLAY_EVENT = 'notiq-phoneme-audio-active';

export interface PhonemeSessionTrend {
  delta: number | null;
  direction: 'up' | 'down' | 'flat' | 'none';
  previousAccuracy: number | null;
  currentAccuracy: number;
}

export type PhonemeMasteryTier = 'starter' | 'developing' | 'mastered';

export interface PhonemeLevelSegment {
  level: number;
  fillPct: number;
  passedCount: number;
  status: 'completed' | 'in_progress' | 'active' | 'upcoming';
  unlocked: boolean;
}

export interface PhonemeLevelProgressSummary {
  completedLevels: number[];
  completedCount: number;
  totalLevels: number;
  currentLevel: number;
  passedExercisesTotal: number;
  totalExercisesPossible: number;
  completionPct: number;
  segments: PhonemeLevelSegment[];
}

export interface AggregateLevelProgressSummary {
  completionPct: number;
  completedStagesTotal: number;
  totalStagesPossible: number;
  segments: Array<{
    level: number;
    avgFillPct: number;
    completedPhonemes: number;
    totalPhonemes: number;
  }>;
}

export interface ResolvedPhonemeTip {
  sound: string;
  title: string;
  tier: PhonemeMasteryTier;
  tierLabel: string;
  accuracy: number;
  attempts: number;
  currentLevel: number;
  completedLevelsCount: number;
  completionPct: number;
  anatomicalHint: string;
  coachingTip: string;
  levelTitle: string | null;
  samplePrompt: string | null;
}

const COACHING_COPY: Record<
  AppLanguage,
  {
    tierLabels: Record<PhonemeMasteryTier, string>;
    tierCoaching: Record<PhonemeMasteryTier, string>;
    defaultHint: (sound: string) => string;
    infoAria: (title: string) => string;
    closeAria: string;
    anatomicalHeading: string;
    masteryTipHeading: string;
    sampleHeading: string;
    levelLabel: (lvl: number) => string;
    levelsProgress: (done: number, total: number) => string;
    practiceLevelBtn: (lvl: number) => string;
    summaryBarTitle: string;
    levelShort: (lvl: number) => string;
    levelSegmentTitle: (lvl: number, fillPct: number, passed: number) => string;
    summarySegmentTitle: (lvl: number, done: number, total: number, avgPct: number) => string;
    playGuideAria: (title: string) => string;
    stopGuideAria: (title: string) => string;
    spokenSamplePrefix: string;
    trendImprovedTitle: (prev: number, curr: number, delta: number) => string;
    trendDeclinedTitle: (prev: number, curr: number, delta: number) => string;
  }
> = {
  uz: {
    tierLabels: {
      starter: 'Boshlang‘ich daraja',
      developing: 'Rivojlanish bosqichi',
      mastered: 'Mustahkamlangan',
    },
    tierCoaching: {
      starter:
        'Oyna oldida sekin va tiniq takrorlang: avval yakka tovushni 3 marta cho‘zib ayting, so‘ngra qisqa bo‘g‘inlarga o‘ting.',
      developing:
        'Tovush o‘rni shakllangan — endi uni so‘z boshi, o‘rtasi va oxirida bir xil ritmda, shoshmasdan mustahkamlang.',
      mastered:
        'A’lo natija! Endi ushbu tovushni qisqa gaplar, tez aytishlar va hikoya ichida erkin oqimda qo‘llab mustahkamlang.',
    },
    defaultHint: (s) => `«${s}» tovushini aniq nafas oqimi va to‘g‘ri til holati bilan sekin talaffuz qiling.`,
    infoAria: (title) => `${title} bo‘yicha talaffuz maslahatlari`,
    closeAria: 'Yopish',
    anatomicalHeading: 'Til va lab holati',
    masteryTipHeading: 'Joriy daraja bo‘yicha maslahat',
    sampleHeading: 'Joriy bosqich mashq namunasi',
    levelLabel: (lvl) => `${lvl}/8-bosqich`,
    levelsProgress: (done, total) => `${done}/${total} bosqich`,
    practiceLevelBtn: (lvl) => `${lvl}-bosqichni mashq qilish`,
    summaryBarTitle: '8 bosqichli mashq dasturi bajarilishi',
    levelShort: (lvl) => `B${lvl}`,
    levelSegmentTitle: (lvl, fillPct, passed) =>
      `${lvl}-bosqich: ${fillPct}% (${passed}/${EXERCISES_PER_LEVEL} mashq)`,
    summarySegmentTitle: (lvl, done, total, avgPct) =>
      `${lvl}-bosqich: ${avgPct}% (${done}/${total} tovush tugatgan)`,
    playGuideAria: (title) => `${title} audio qo‘llanmasini tinglash`,
    stopGuideAria: (title) => `${title} audio qo‘llanmasini to‘xtatish`,
    spokenSamplePrefix: 'Masalan',
    trendImprovedTitle: (prev, curr, delta) =>
      `Oxirgi mashqqa nisbatan +${delta}% o‘sish (${prev}% → ${curr}%)`,
    trendDeclinedTitle: (prev, curr, delta) =>
      `Oxirgi mashqqa nisbatan ${delta}% pasayish (${prev}% → ${curr}%)`,
  },
  ru: {
    tierLabels: {
      starter: 'Начальный уровень',
      developing: 'Этап закрепления',
      mastered: 'Уверенное владение',
    },
    tierCoaching: {
      starter:
        'Тренируйтесь перед зеркалом в спокойном темпе: сначала протяжно произнесите изолированный звук 3 раза, затем переходите к слогам.',
      developing:
        'Артикуляция уже формируется — удерживайте чёткий звук в начале, середине и конце слов без спешки.',
      mastered:
        'Отличный результат! Автоматизируйте звук в словосочетаниях, скороговорках и связной речи в естественном темпе.',
    },
    defaultHint: (s) => `Произносите звук «${s}» плавно, контролируя положение языка и ровный выдох.`,
    infoAria: (title) => `Советы по произношению: ${title}`,
    closeAria: 'Закрыть',
    anatomicalHeading: 'Артикуляция и выдох',
    masteryTipHeading: 'Совет для текущего уровня',
    sampleHeading: 'Пример текущего этапа',
    levelLabel: (lvl) => `Уровень ${lvl}/8`,
    levelsProgress: (done, total) => `${done}/${total} уровн.`,
    practiceLevelBtn: (lvl) => `Тренировать уровень ${lvl}`,
    summaryBarTitle: 'Выполнение 8 этапов практики',
    levelShort: (lvl) => `У${lvl}`,
    levelSegmentTitle: (lvl, fillPct, passed) =>
      `Уровень ${lvl}: ${fillPct}% (${passed}/${EXERCISES_PER_LEVEL} упр.)`,
    summarySegmentTitle: (lvl, done, total, avgPct) =>
      `Уровень ${lvl}: ${avgPct}% (${done}/${total} звуков завершено)`,
    playGuideAria: (title) => `Прослушать аудиогид: ${title}`,
    stopGuideAria: (title) => `Остановить аудиогид: ${title}`,
    spokenSamplePrefix: 'Например',
    trendImprovedTitle: (prev, curr, delta) =>
      `Рост +${delta}% по сравнению с прошлой сессией (${prev}% → ${curr}%)`,
    trendDeclinedTitle: (prev, curr, delta) =>
      `Снижение ${delta}% по сравнению с прошлой сессией (${prev}% → ${curr}%)`,
  },
  en: {
    tierLabels: {
      starter: 'Starter level',
      developing: 'Developing control',
      mastered: 'Mastered',
    },
    tierCoaching: {
      starter:
        'Practice slowly in front of a mirror: hold the isolated sound clearly 3 times first, then blend into open syllables.',
      developing:
        'Placement is taking hold — focus on steady transitions in initial, medial, and final word positions without rushing.',
      mastered:
        'Strong mastery! Carry this sound smoothly into full phrases, tongue twisters, and everyday conversational speed.',
    },
    defaultHint: (s) => `Produce the "${s}" sound clearly with steady airflow and relaxed jaw posture.`,
    infoAria: (title) => `Pronunciation tips for ${title}`,
    closeAria: 'Close',
    anatomicalHeading: 'Mouth & tongue placement',
    masteryTipHeading: 'Tip for your mastery level',
    sampleHeading: 'Active stage target prompt',
    levelLabel: (lvl) => `Level ${lvl}/8`,
    levelsProgress: (done, total) => `${done}/${total} levels`,
    practiceLevelBtn: (lvl) => `Practice Level ${lvl}`,
    summaryBarTitle: '8-level practice completion',
    levelShort: (lvl) => `L${lvl}`,
    levelSegmentTitle: (lvl, fillPct, passed) =>
      `Level ${lvl}: ${fillPct}% (${passed}/${EXERCISES_PER_LEVEL} exercises)`,
    summarySegmentTitle: (lvl, done, total, avgPct) =>
      `Level ${lvl}: ${avgPct}% (${done}/${total} phonemes completed)`,
    playGuideAria: (title) => `Play audio pronunciation guide for ${title}`,
    stopGuideAria: (title) => `Stop audio pronunciation guide for ${title}`,
    spokenSamplePrefix: 'For example',
    trendImprovedTitle: (prev, curr, delta) =>
      `Improved +${delta}% since last session (${prev}% → ${curr}%)`,
    trendDeclinedTitle: (prev, curr, delta) =>
      `Declined ${delta}% since last session (${prev}% → ${curr}%)`,
  },
  kaa: {
    tierLabels: {
      starter: 'Баслаўыш дәреже',
      developing: 'Беккемлеў басқышы',
      mastered: 'Өзлестирилген',
    },
    tierCoaching: {
      starter:
        'Айна алдында әсте ҳәм анық тәкирарлаң: дәслеп жеке сести 3 рет созып айтың, кейин буўынларға өтиң.',
      developing:
        'Сес орны қәлиплеспекте — енди оны сөз басы, ортасы ҳәм ақырында асықпай анық айтыўды шынығың.',
      mastered:
        'Жоқары нәтийже! Енди бул сести гәплер, тез айтыўлар ҳәм еркин сөйлеўде турақлы қолланың.',
    },
    defaultHint: (s) => `«${s}» сесин анық дем ағымы ҳәм дурыс тил жағдайы менен әсте айтың.`,
    infoAria: (title) => `${title} бойынша айтылыў мәсләҳәтлери`,
    closeAria: 'Жабыў',
    anatomicalHeading: 'Тил ҳәм ерин жағдайы',
    masteryTipHeading: 'Ҳәзирги дәреже бойынша мәсләҳәт',
    sampleHeading: 'Ҳәзирги басқыш үлгиси',
    levelLabel: (lvl) => `${lvl}/8-басқыш`,
    levelsProgress: (done, total) => `${done}/${total} басқыш`,
    practiceLevelBtn: (lvl) => `${lvl}-басқышты шынығыў`,
    summaryBarTitle: '8 басқышлы шынығыў орынланыўы',
    levelShort: (lvl) => `Б${lvl}`,
    levelSegmentTitle: (lvl, fillPct, passed) =>
      `${lvl}-басқыш: ${fillPct}% (${passed}/${EXERCISES_PER_LEVEL} шынығыў)`,
    summarySegmentTitle: (lvl, done, total, avgPct) =>
      `${lvl}-басқыш: ${avgPct}% (${done}/${total} сес жуўмақлаған)`,
    playGuideAria: (title) => `${title} аудио қолланбасын тыңлаў`,
    stopGuideAria: (title) => `${title} аудио қолланбасын тоқтатыў`,
    spokenSamplePrefix: 'Мысалы',
    trendImprovedTitle: (prev, curr, delta) =>
      `Соңғы шынығыўға салыстырғанда +${delta}% өсиў (${prev}% → ${curr}%)`,
    trendDeclinedTitle: (prev, curr, delta) =>
      `Соңғы шынығыўға салыстырғанда ${delta}% төменлеў (${prev}% → ${curr}%)`,
  },
};

export function computePhonemeSessionTrend(
  sound: string,
  currentAccuracy: number,
  starPathHistory?: StarPathDailySnapshot[],
  stat?: PronunciationSoundProgress
): PhonemeSessionTrend {
  const targetKey = sound.toUpperCase();
  const byDate = new Map<string, number>();

  if (Array.isArray(starPathHistory)) {
    for (const snap of starPathHistory) {
      if (!snap || typeof snap.sound !== 'string' || typeof snap.date !== 'string') continue;
      if (snap.sound.toUpperCase() !== targetKey) continue;
      const acc = Math.max(0, Math.min(100, Math.round(snap.accuracy ?? 0)));
      byDate.set(snap.date.slice(0, 10), acc);
    }
  }

  const sortedDates = Array.from(byDate.keys()).sort((a, b) => a.localeCompare(b));
  const points = sortedDates.map((date) => ({
    date,
    accuracy: byDate.get(date) as number,
  }));

  const liveDate = stat?.lastPracticed?.slice(0, 10) || null;
  if (
    stat &&
    (stat.totalAttempts ?? 0) > 0 &&
    liveDate &&
    (points.length === 0 || liveDate > points[points.length - 1].date)
  ) {
    points.push({
      date: liveDate,
      accuracy: Math.max(0, Math.min(100, Math.round(currentAccuracy))),
    });
  } else if (
    stat &&
    (stat.totalAttempts ?? 0) > 0 &&
    points.length > 0 &&
    liveDate === points[points.length - 1].date
  ) {
    points[points.length - 1] = {
      date: liveDate,
      accuracy: Math.max(0, Math.min(100, Math.round(currentAccuracy))),
    };
  }

  if (points.length < 2) {
    return {
      delta: null,
      direction: 'none',
      previousAccuracy: null,
      currentAccuracy: Math.max(0, Math.min(100, Math.round(currentAccuracy))),
    };
  }

  const prevAcc = points[points.length - 2].accuracy;
  const latestAcc = points[points.length - 1].accuracy;
  const delta = latestAcc - prevAcc;

  return {
    delta,
    direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat',
    previousAccuracy: prevAcc,
    currentAccuracy: latestAcc,
  };
}

interface PhonemeTrendArrowProps {
  trend: PhonemeSessionTrend;
  size?: 'xs' | 'sm';
}

export const PhonemeTrendArrow: React.FC<PhonemeTrendArrowProps> = ({
  trend,
  size = 'xs',
}) => {
  const { lang } = useAppLanguage();
  const copy = COACHING_COPY[lang] || COACHING_COPY.uz;

  if (
    trend.delta === null ||
    trend.delta === 0 ||
    trend.previousAccuracy === null ||
    (trend.direction !== 'up' && trend.direction !== 'down')
  ) {
    return null;
  }

  const isUp = trend.direction === 'up';
  const tooltip = isUp
    ? copy.trendImprovedTitle(trend.previousAccuracy, trend.currentAccuracy, trend.delta)
    : copy.trendDeclinedTitle(trend.previousAccuracy, trend.currentAccuracy, trend.delta);

  const iconClass = size === 'sm' ? 'w-3.5 h-3.5 shrink-0' : 'w-3 h-3 shrink-0';
  const textClass = size === 'sm' ? 'text-xs' : 'text-[11px]';

  return (
    <span
      title={tooltip}
      aria-label={tooltip}
      className={`inline-flex items-center gap-0.5 font-extrabold tabular-nums whitespace-nowrap shrink-0 ${textClass} ${
        isUp ? 'text-emerald-600' : 'text-rose-600'
      }`}
    >
      {isUp ? (
        <ArrowUpRight className={iconClass} aria-hidden="true" />
      ) : (
        <ArrowDownRight className={iconClass} aria-hidden="true" />
      )}
      <span>{isUp ? `+${trend.delta}%` : `${trend.delta}%`}</span>
    </span>
  );
};

interface PhonemeAudioGuideButtonProps {
  sound: string;
  stat?: PronunciationSoundProgress;
}

export const PhonemeAudioGuideButton: React.FC<PhonemeAudioGuideButtonProps> = ({
  sound,
  stat,
}) => {
  const { lang } = useAppLanguage();
  const copy = COACHING_COPY[lang] || COACHING_COPY.uz;
  const instanceId = useId();
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const activeRef = useRef(false);

  const tip = useMemo(() => resolvePhonemeMasteryTip(lang, sound, stat), [lang, sound, stat]);

  useEffect(() => {
    const handleOtherAudio = (event: Event) => {
      const activeId = (event as CustomEvent<string | null>).detail;
      if (activeId !== instanceId && activeRef.current) {
        activeRef.current = false;
        setStatus('idle');
      }
    };
    window.addEventListener(AUDIO_PLAY_EVENT, handleOtherAudio);
    return () => {
      window.removeEventListener(AUDIO_PLAY_EVENT, handleOtherAudio);
      if (activeRef.current) {
        activeRef.current = false;
        audioManager.stopSpeaking();
      }
    };
  }, [instanceId]);

  const handleTogglePlay = (event: React.MouseEvent) => {
    event.stopPropagation();

    if (status === 'loading' || status === 'playing') {
      activeRef.current = false;
      setStatus('idle');
      audioManager.stopSpeaking();
      window.dispatchEvent(new CustomEvent<string | null>(AUDIO_PLAY_EVENT, { detail: null }));
      return;
    }

    const parts = [tip.title, tip.anatomicalHint];
    if (tip.samplePrompt) {
      parts.push(`${copy.spokenSamplePrefix}: ${tip.samplePrompt}`);
    }
    const script = parts.filter(Boolean).join('. ');

    activeRef.current = true;
    setStatus('loading');
    window.dispatchEvent(new CustomEvent<string | null>(AUDIO_PLAY_EVENT, { detail: instanceId }));

    if (!audioManager.isSoundEnabled()) {
      audioManager.setSoundEnabled(true);
    }

    audioManager.speak(
      script,
      0.85,
      () => {
        if (activeRef.current) {
          activeRef.current = false;
          setStatus('idle');
        }
      },
      () => {
        if (activeRef.current) {
          setStatus('playing');
        }
      },
      (isLoading) => {
        if (!activeRef.current) return;
        if (isLoading) {
          setStatus('loading');
        }
      },
      {
        lang,
        intonation: 'instruction',
        targetSound: tip.sound,
      }
    );
  };

  const isBusy = status === 'loading' || status === 'playing';
  const label = isBusy ? copy.stopGuideAria(tip.title) : copy.playGuideAria(tip.title);

  return (
    <button
      type="button"
      onClick={handleTogglePlay}
      aria-label={label}
      title={label}
      aria-pressed={isBusy}
      className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
        status === 'playing'
          ? 'bg-teal-600 text-white'
          : status === 'loading'
            ? 'bg-teal-50 text-teal-700'
            : 'text-slate-500 hover:text-teal-700 hover:bg-teal-50'
      }`}
    >
      {status === 'loading' ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : status === 'playing' ? (
        <Square className="w-2.5 h-2.5 fill-current" />
      ) : (
        <Play className="w-3 h-3 fill-current translate-x-[0.5px]" />
      )}
    </button>
  );
};

export function findPhonemeStat(
  statsMap: Record<string, PronunciationSoundProgress> | undefined,
  sound: string
): PronunciationSoundProgress | undefined {
  if (!statsMap) return undefined;
  return statsMap[sound] || statsMap[sound.toUpperCase()] || statsMap[sound.toLowerCase()];
}

export function computePhonemeLevelProgress(
  stat?: PronunciationSoundProgress
): PhonemeLevelProgressSummary {
  const totalLevels = TOTAL_PRONUNCIATION_LEVELS || 8;
  const completedSet = new Set<number>();

  if (Array.isArray(stat?.completedLevels)) {
    for (const lvl of stat.completedLevels) {
      if (lvl >= 1 && lvl <= totalLevels) {
        completedSet.add(lvl);
      }
    }
  }

  const byLevel = stat?.completedExercisesByLevel || {};
  const rawCurrent = Math.max(1, Math.min(totalLevels, Math.round(stat?.currentLevel ?? 1)));

  // Infer completed prior levels if legacy records only tracked currentLevel
  if (completedSet.size === 0 && Object.keys(byLevel).length === 0 && (stat?.totalAttempts ?? 0) > 0) {
    for (let lvl = 1; lvl < rawCurrent; lvl++) {
      completedSet.add(lvl);
    }
  }

  let passedExercisesTotal = 0;
  const segments: PhonemeLevelSegment[] = LEVEL_NUMBERS.map((level) => {
    const passedIds = Array.isArray(byLevel[String(level)]) ? byLevel[String(level)] : [];
    const passedCount = completedSet.has(level)
      ? EXERCISES_PER_LEVEL
      : Math.min(EXERCISES_PER_LEVEL, passedIds.length);

    if (passedCount >= EXERCISES_PER_LEVEL) {
      completedSet.add(level);
    }

    passedExercisesTotal += passedCount;
    const isCompleted = completedSet.has(level);
    const fillPct = isCompleted
      ? 100
      : Math.round((passedCount / EXERCISES_PER_LEVEL) * 100);

    const unlocked = isCompleted || level <= rawCurrent || level === completedSet.size + 1;

    const status: PhonemeLevelSegment['status'] = isCompleted
      ? 'completed'
      : passedCount > 0
        ? 'in_progress'
        : level === rawCurrent
          ? 'active'
          : 'upcoming';

    return {
      level,
      fillPct,
      passedCount,
      status,
      unlocked,
    };
  });

  const completedLevels = Array.from(completedSet).sort((a, b) => a - b);
  const totalExercisesPossible = totalLevels * EXERCISES_PER_LEVEL;
  const completionPct = Math.max(
    0,
    Math.min(100, Math.round((passedExercisesTotal / totalExercisesPossible) * 100))
  );

  return {
    completedLevels,
    completedCount: completedLevels.length,
    totalLevels,
    currentLevel: rawCurrent,
    passedExercisesTotal,
    totalExercisesPossible,
    completionPct,
    segments,
  };
}

export function computeAggregateLevelProgress(
  sounds: string[],
  statsMap?: Record<string, PronunciationSoundProgress>
): AggregateLevelProgressSummary {
  const uniqueSounds = Array.from(new Set(sounds)).filter(Boolean);
  const totalPhonemes = uniqueSounds.length;
  if (totalPhonemes === 0) {
    return {
      completionPct: 0,
      completedStagesTotal: 0,
      totalStagesPossible: 0,
      segments: LEVEL_NUMBERS.map((level) => ({
        level,
        avgFillPct: 0,
        completedPhonemes: 0,
        totalPhonemes: 0,
      })),
    };
  }

  const perSound = uniqueSounds.map((sound) =>
    computePhonemeLevelProgress(findPhonemeStat(statsMap, sound))
  );

  const passedTotal = perSound.reduce((sum, item) => sum + item.passedExercisesTotal, 0);
  const possibleTotal = perSound.reduce((sum, item) => sum + item.totalExercisesPossible, 0);
  const completedStagesTotal = perSound.reduce((sum, item) => sum + item.completedCount, 0);
  const totalStagesPossible = totalPhonemes * TOTAL_PRONUNCIATION_LEVELS;

  const segments = LEVEL_NUMBERS.map((level, idx) => {
    const sumFill = perSound.reduce((acc, item) => acc + item.segments[idx].fillPct, 0);
    const completedPhonemes = perSound.filter(
      (item) => item.segments[idx].status === 'completed'
    ).length;

    return {
      level,
      avgFillPct: Math.round(sumFill / totalPhonemes),
      completedPhonemes,
      totalPhonemes,
    };
  });

  return {
    completionPct:
      possibleTotal > 0 ? Math.max(0, Math.min(100, Math.round((passedTotal / possibleTotal) * 100))) : 0,
    completedStagesTotal,
    totalStagesPossible,
    segments,
  };
}

export function resolvePhonemeMasteryTip(
  lang: AppLanguage,
  sound: string,
  stat?: PronunciationSoundProgress
): ResolvedPhonemeTip {
  const copy = COACHING_COPY[lang] || COACHING_COPY.uz;
  const meta = getTargetSoundsMeta(lang).find(
    (m) => m.sound.toUpperCase() === sound.toUpperCase()
  );
  const levelProgress = computePhonemeLevelProgress(stat);

  const attempts = Math.max(0, Math.round(stat?.totalAttempts ?? 0));
  const correct = Math.max(0, Math.min(attempts, Math.round(stat?.correctAttempts ?? 0)));
  const rawAccuracy =
    typeof stat?.accuracy === 'number' && Number.isFinite(stat.accuracy)
      ? Math.round(stat.accuracy)
      : attempts > 0
        ? Math.round((correct / attempts) * 100)
        : 0;
  const accuracy = Math.max(0, Math.min(100, rawAccuracy));

  let tier: PhonemeMasteryTier = 'starter';
  if (
    (accuracy >= 80 && (levelProgress.completedCount >= 5 || attempts >= 5)) ||
    levelProgress.completedCount >= 6
  ) {
    tier = 'mastered';
  } else if (attempts > 0 && (accuracy >= 55 || levelProgress.completedCount >= 2)) {
    tier = 'developing';
  }

  const exactLevelExercises = getExercisesForSoundLevelByLang(
    lang,
    meta?.sound || sound,
    levelProgress.currentLevel
  );
  const fallbackSoundExercise =
    exactLevelExercises[0] ||
    getPronunciationExercises(lang).find(
      (ex) => ex.targetSound.toUpperCase() === sound.toUpperCase()
    );

  const anatomicalHint =
    fallbackSoundExercise?.phoneticHint ||
    meta?.description ||
    copy.defaultHint(meta?.sound || sound);

  const samplePrompt = fallbackSoundExercise
    ? [fallbackSoundExercise.wordOrPhrase || fallbackSoundExercise.prompt, fallbackSoundExercise.sentenceContext]
        .filter(Boolean)
        .slice(0, 1)
        .join('')
    : null;

  return {
    sound: meta?.sound || sound,
    title: meta?.title || sound,
    tier,
    tierLabel: copy.tierLabels[tier],
    accuracy,
    attempts,
    currentLevel: levelProgress.currentLevel,
    completedLevelsCount: levelProgress.completedCount,
    completionPct: levelProgress.completionPct,
    anatomicalHint,
    coachingTip: copy.tierCoaching[tier],
    levelTitle: fallbackSoundExercise?.levelTitle || null,
    samplePrompt,
  };
}

interface PhonemeTipPopoverProps {
  sound: string;
  stat?: PronunciationSoundProgress;
  onPractice?: (sound: string, level: number) => void;
  align?: 'left' | 'right';
}

export const PhonemeTipPopover: React.FC<PhonemeTipPopoverProps> = ({
  sound,
  stat,
  onPractice,
  align = 'left',
}) => {
  const { lang } = useAppLanguage();
  const copy = COACHING_COPY[lang] || COACHING_COPY.uz;
  const instanceId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const tip = useMemo(() => resolvePhonemeMasteryTip(lang, sound, stat), [lang, sound, stat]);

  useEffect(() => {
    const handleOtherOpen = (event: Event) => {
      const detailId = (event as CustomEvent<string>).detail;
      if (detailId !== instanceId) {
        setOpen(false);
      }
    };
    window.addEventListener(POPOVER_OPEN_EVENT, handleOtherOpen);
    return () => window.removeEventListener(POPOVER_OPEN_EVENT, handleOtherOpen);
  }, [instanceId]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const toggleOpen = (event: React.MouseEvent) => {
    event.stopPropagation();
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        window.dispatchEvent(new CustomEvent<string>(POPOVER_OPEN_EVENT, { detail: instanceId }));
      }
      return next;
    });
  };

  const tierAccentClass =
    tip.tier === 'mastered'
      ? 'text-emerald-700'
      : tip.tier === 'developing'
        ? 'text-amber-700'
        : 'text-rose-700';

  return (
    <div ref={containerRef} className="relative inline-flex items-center shrink-0">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={copy.infoAria(tip.title)}
        title={copy.infoAria(tip.title)}
        className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
          open
            ? 'bg-teal-600 text-white'
            : 'text-slate-400 hover:text-teal-700 hover:bg-teal-50'
        }`}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={copy.infoAria(tip.title)}
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-full mt-2 z-50 w-72 sm:w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 text-left space-y-3 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm text-slate-900 truncate">
                {tip.title}
              </div>
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                <span className={`font-bold ${tierAccentClass}`}>{tip.tierLabel}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{tip.accuracy}%</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{copy.levelLabel(tip.currentLevel)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={copy.closeAria}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-slate-500">{copy.anatomicalHeading}</div>
              <p className="text-slate-800 font-medium leading-relaxed">{tip.anatomicalHint}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-100">
              <div className="text-[11px] font-bold text-slate-500">{copy.masteryTipHeading}</div>
              <p className="text-slate-700 leading-relaxed">{tip.coachingTip}</p>
            </div>

            {tip.samplePrompt && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-slate-500 shrink-0">
                  {copy.sampleHeading}:
                </span>
                <span className="font-display font-bold text-teal-800 truncate">
                  {tip.samplePrompt}
                </span>
              </div>
            )}
          </div>

          {onPractice && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onPractice(tip.sound, tip.currentLevel);
              }}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white shrink-0" />
              <span>{copy.practiceLevelBtn(tip.currentLevel)}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

interface PhonemeLevelProgressBarProps {
  sound: string;
  stat?: PronunciationSoundProgress;
  accentColor?: string;
  onSelectLevel?: (sound: string, level: number) => void;
  compact?: boolean;
}

export const PhonemeLevelProgressBar: React.FC<PhonemeLevelProgressBarProps> = ({
  sound,
  stat,
  accentColor = '#0d9488',
  onSelectLevel,
  compact = false,
}) => {
  const { lang } = useAppLanguage();
  const copy = COACHING_COPY[lang] || COACHING_COPY.uz;
  const levelProgress = useMemo(() => computePhonemeLevelProgress(stat), [stat]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
        <span className="font-semibold text-slate-500">
          {copy.levelsProgress(levelProgress.completedCount, levelProgress.totalLevels)}
        </span>
        <span className="font-extrabold text-slate-800">{levelProgress.completionPct}%</span>
      </div>

      <div
        role="group"
        aria-label={`${sound} ${copy.summaryBarTitle}: ${levelProgress.completionPct}%`}
        className="grid grid-cols-8 gap-1"
      >
        {levelProgress.segments.map((seg) => {
          const isClickable = Boolean(onSelectLevel && seg.unlocked);
          const segmentTitle = copy.levelSegmentTitle(seg.level, seg.fillPct, seg.passedCount);

          const fillColor =
            seg.status === 'completed'
              ? accentColor
              : seg.status === 'in_progress'
                ? '#f59e0b'
                : 'transparent';

          const baseTrackClass =
            seg.status === 'active'
              ? 'bg-amber-50 ring-1 ring-amber-400/90'
              : 'bg-slate-100';

          const innerBar = (
            <span
              className={`block w-full ${compact ? 'h-2' : 'h-2.5'} rounded-full overflow-hidden ${baseTrackClass}`}
            >
              <span
                className="block h-full rounded-full transition-all duration-300"
                style={{
                  width: `${seg.fillPct}%`,
                  backgroundColor: fillColor,
                }}
              />
            </span>
          );

          if (!isClickable) {
            return (
              <div
                key={seg.level}
                title={segmentTitle}
                className="flex flex-col items-center gap-0.5"
              >
                {innerBar}
                {!compact && (
                  <span className="text-[9px] font-semibold text-slate-400 tabular-nums leading-none">
                    {seg.level}
                  </span>
                )}
              </div>
            );
          }

          return (
            <button
              key={seg.level}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectLevel?.(sound, seg.level);
              }}
              title={segmentTitle}
              aria-label={`${sound} ${segmentTitle}`}
              className="group flex flex-col items-center gap-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-sm"
            >
              {innerBar}
              {!compact && (
                <span
                  className={`text-[9px] font-bold tabular-nums leading-none transition-colors ${
                    seg.status === 'completed'
                      ? 'text-teal-700'
                      : seg.status === 'active' || seg.status === 'in_progress'
                        ? 'text-amber-700'
                        : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                >
                  {seg.level}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface ChartAggregateLevelProgressBarProps {
  sounds: string[];
  statsMap?: Record<string, PronunciationSoundProgress>;
  labelOverride?: string;
}

export const ChartAggregateLevelProgressBar: React.FC<ChartAggregateLevelProgressBarProps> = ({
  sounds,
  statsMap,
  labelOverride,
}) => {
  const { lang } = useAppLanguage();
  const copy = COACHING_COPY[lang] || COACHING_COPY.uz;
  const aggregate = useMemo(
    () => computeAggregateLevelProgress(sounds, statsMap),
    [sounds, statsMap]
  );

  return (
    <div className="pt-3 border-t border-slate-100 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
        <span className="font-bold text-slate-700">{labelOverride || copy.summaryBarTitle}</span>
        <div className="flex items-center gap-2 text-slate-600 font-semibold">
          <span>
            {copy.levelsProgress(aggregate.completedStagesTotal, aggregate.totalStagesPossible)}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-extrabold text-teal-700">{aggregate.completionPct}%</span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={aggregate.completionPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={labelOverride || copy.summaryBarTitle}
        className="grid grid-cols-8 gap-1.5"
      >
        {aggregate.segments.map((seg) => (
          <div
            key={seg.level}
            title={copy.summarySegmentTitle(
              seg.level,
              seg.completedPhonemes,
              seg.totalPhonemes,
              seg.avgFillPct
            )}
            className="space-y-1"
          >
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${seg.avgFillPct}%`,
                  backgroundColor: seg.avgFillPct >= 100 ? '#0d9488' : '#14b8a6',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 tabular-nums">
              <span>{copy.levelShort(seg.level)}</span>
              <span>{seg.avgFillPct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
