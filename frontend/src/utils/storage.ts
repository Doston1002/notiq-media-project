import { UserProgress, DiagnosticResult, DailyActivityPoint, WarmUpSessionRecord, PronunciationSoundProgress, PronunciationLevel, MasteryBadgeRecord, MasteryCongratsRecord, StarPathDailySnapshot } from '../types';
import { EXERCISES_PER_LEVEL, TOTAL_PRONUNCIATION_LEVELS } from '../data/pronunciationData';
import i18n, { AppLanguage, getCurrentLanguage, getTargetSoundsForLang } from '../i18n';
import { applyDailyGoalMilestone, getEffectiveStreakDays, getLocalDateKey } from './streakAndConfetti';

const STORAGE_KEY = 'notiq_kids_progress_v1';
const LEGACY_STORAGE_KEY = 'nutqim_rivojlantiraman_progress_v1';
export const PRONUNCIATION_ROADMAP_VERSION = 2;

export function getStorageKeyForLang(lang: AppLanguage = getCurrentLanguage()): string {
  return lang === 'uz' ? STORAGE_KEY : `${STORAGE_KEY}_${lang}`;
}

export function getTrackedSounds(lang: AppLanguage = getCurrentLanguage()): readonly string[] {
  return getTargetSoundsForLang(lang);
}

function getLocalizedDayLabels(lang: AppLanguage = getCurrentLanguage()) {
  const daysShortArr = i18n.t('common.daysShort', { lng: lang, returnObjects: true }) as string[];
  const daysFullArr = i18n.t('common.daysFull', { lng: lang, returnObjects: true }) as string[];
  const todayLabel = String(i18n.t('common.today', { lng: lang }) || 'Bugun');
  // i18n arrays are Mon..Sun; JS Date.getDay() is Sun..Sat
  const shortByJsDay =
    Array.isArray(daysShortArr) && daysShortArr.length === 7
      ? [daysShortArr[6], daysShortArr[0], daysShortArr[1], daysShortArr[2], daysShortArr[3], daysShortArr[4], daysShortArr[5]]
      : ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
  const fullByJsDay =
    Array.isArray(daysFullArr) && daysFullArr.length === 7
      ? [daysFullArr[6], daysFullArr[0], daysFullArr[1], daysFullArr[2], daysFullArr[3], daysFullArr[4], daysFullArr[5]]
      : ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  return { shortByJsDay, fullByJsDay, todayLabel };
}

export function createFreshSoundStat(
  sound: string,
  lang: AppLanguage = getCurrentLanguage()
): PronunciationSoundProgress {
  return {
    sound,
    totalAttempts: 0,
    correctAttempts: 0,
    accuracy: 0,
    currentLevel: 1,
    completedLevels: [],
    completedExercisesByLevel: {},
    lastPracticed: String(i18n.t('common.notStarted', { lng: lang }) || 'Hali boshlanmagan'),
  };
}

export function createFreshPronunciationStats(
  lang: AppLanguage = getCurrentLanguage()
): Record<string, PronunciationSoundProgress> {
  const stats: Record<string, PronunciationSoundProgress> = {};
  for (const sound of getTrackedSounds(lang)) {
    stats[sound] = createFreshSoundStat(sound, lang);
  }
  return stats;
}

export function createMasteryBadgeRecord(
  sound: string,
  stat?: PronunciationSoundProgress,
  existing?: MasteryBadgeRecord,
  lang: AppLanguage = getCurrentLanguage()
): MasteryBadgeRecord {
  const normalizedSound = sound.toUpperCase();
  const now = new Date();
  const year = now.getFullYear();
  const tracked = getTrackedSounds(lang);
  const soundIndex = Math.max(1, tracked.indexOf(normalizedSound) + 1);
  const localizedTitle = String(i18n.t('ai.masteryBadgeTitle', { lng: lang }) || 'Notiq Ustasi').replace(/!$/, '');
  return {
    sound: normalizedSound,
    title: localizedTitle,
    badgeCode: existing?.badgeCode || `NK-${lang.toUpperCase()}-${normalizedSound}-0${soundIndex}${year}`,
    awardedAt: existing?.awardedAt || now.toISOString(),
    accuracy: stat?.accuracy ? Math.max(stat.accuracy, existing?.accuracy || 0) : existing?.accuracy || 100,
    totalStars: TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL,
    completedLevels: TOTAL_PRONUNCIATION_LEVELS,
  };
}

export function getMasteredSounds(
  pronunciationStats?: Record<string, PronunciationSoundProgress>,
  lang: AppLanguage = getCurrentLanguage()
): string[] {
  if (!pronunciationStats) return [];
  return getTrackedSounds(lang).filter((sound) => computeSoundProgression(pronunciationStats[sound]).isAllMastered);
}

export function upsertMasteryCongratsRecord(
  existing: Record<string, MasteryCongratsRecord> | undefined,
  record: MasteryCongratsRecord
): Record<string, MasteryCongratsRecord> {
  const normalizedSound = record.sound.trim().toUpperCase();
  const prev = existing?.[normalizedSound];
  const resolvedIsFavorite =
    record.isFavorite !== undefined ? record.isFavorite : prev?.isFavorite;
  const resolvedFavoritedAt =
    record.favoritedAt !== undefined
      ? record.favoritedAt
      : resolvedIsFavorite
      ? prev?.favoritedAt
      : undefined;

  return {
    ...(existing || {}),
    [normalizedSound]: {
      ...prev,
      ...record,
      sound: normalizedSound,
      createdAt: record.createdAt || prev?.createdAt || new Date().toISOString(),
      ...(resolvedIsFavorite !== undefined ? { isFavorite: resolvedIsFavorite } : {}),
      ...(resolvedFavoritedAt ? { favoritedAt: resolvedFavoritedAt } : {}),
    },
  };
}

export function toggleMasteryCongratsFavorite(
  existing: Record<string, MasteryCongratsRecord> | undefined,
  params: {
    sound: string;
    soundTitle: string;
    messageText?: string;
    badgeCode: string;
    createdAt?: string;
  }
): Record<string, MasteryCongratsRecord> {
  const normalizedSound = params.sound.trim().toUpperCase();
  const prev = existing?.[normalizedSound];
  const nextIsFavorite = !Boolean(prev?.isFavorite);
  const nowIso = new Date().toISOString();

  return {
    ...(existing || {}),
    [normalizedSound]: {
      sound: normalizedSound,
      soundTitle: prev?.soundTitle || params.soundTitle,
      messageText: prev?.messageText || params.messageText || '',
      createdAt: prev?.createdAt || params.createdAt || nowIso,
      badgeCode: prev?.badgeCode || params.badgeCode,
      ...(prev?.modelUsed ? { modelUsed: prev.modelUsed } : {}),
      isFavorite: nextIsFavorite,
      ...(nextIsFavorite ? { favoritedAt: nowIso } : {}),
    },
  };
}

export function mergeMasteryCongratsHistory(
  localMap?: Record<string, MasteryCongratsRecord>,
  remoteMap?: Record<string, MasteryCongratsRecord>
): Record<string, MasteryCongratsRecord> {
  const merged: Record<string, MasteryCongratsRecord> = {};
  const addEntry = (rawKey: string, rec?: MasteryCongratsRecord) => {
    if (!rec || typeof rec !== 'object' || (!rec.messageText && !rec.isFavorite)) return;
    const key = (rec.sound || rawKey).trim().toUpperCase();
    const existing = merged[key];
    if (!existing) {
      merged[key] = { ...rec, sound: key };
      return;
    }
    const existingTime = Date.parse(existing.createdAt || '') || 0;
    const incomingTime = Date.parse(rec.createdAt || '') || 0;
    const base = incomingTime >= existingTime ? { ...existing, ...rec } : { ...rec, ...existing };
    const existingFavTime = Date.parse(existing.favoritedAt || '') || 0;
    const incomingFavTime = Date.parse(rec.favoritedAt || '') || 0;
    const isFavorite =
      incomingFavTime > existingFavTime
        ? Boolean(rec.isFavorite)
        : existingFavTime > incomingFavTime
        ? Boolean(existing.isFavorite)
        : Boolean(rec.isFavorite ?? existing.isFavorite);
    const favoritedAt = isFavorite
      ? incomingFavTime >= existingFavTime
        ? rec.favoritedAt || existing.favoritedAt
        : existing.favoritedAt || rec.favoritedAt
      : undefined;

    merged[key] = {
      ...base,
      sound: key,
      messageText: base.messageText || existing.messageText || rec.messageText || '',
      isFavorite,
      ...(favoritedAt ? { favoritedAt } : {}),
    };
  };

  if (localMap && typeof localMap === 'object') {
    for (const [k, v] of Object.entries(localMap)) addEntry(k, v);
  }
  if (remoteMap && typeof remoteMap === 'object') {
    for (const [k, v] of Object.entries(remoteMap)) addEntry(k, v);
  }
  return merged;
}

export function upsertStarPathSnapshot(
  existingHistory: StarPathDailySnapshot[] | undefined,
  sound: string,
  stat: PronunciationSoundProgress,
  dateStr: string = getLocalDateKey(),
  attemptScore?: number,
  isCorrect?: boolean
): StarPathDailySnapshot[] {
  const prog = computeSoundProgression(stat);
  const normalizedSound = sound.toUpperCase();
  const list = Array.isArray(existingHistory) ? existingHistory.map((item) => ({ ...item })) : [];
  const idx = list.findIndex((item) => item.date === dateStr && item.sound === normalizedSound);

  const clampedScore =
    typeof attemptScore === 'number' && Number.isFinite(attemptScore)
      ? Math.max(0, Math.min(100, Math.round(attemptScore)))
      : typeof isCorrect === 'boolean'
        ? isCorrect
          ? 100
          : Math.max(0, Math.min(100, Math.round(stat.accuracy || 0)))
        : Math.max(0, Math.min(100, Math.round(stat.accuracy || 0)));

  if (idx >= 0) {
    const prev = list[idx];
    const prevCount = Math.max(0, prev.exercisesDoneToday || 0);
    const nextCount = prevCount + 1;
    const prevSum =
      typeof prev.dailyAccuracySum === 'number'
        ? prev.dailyAccuracySum
        : prevCount * Math.max(0, Math.min(100, prev.accuracy || 0));
    const nextSum = prevSum + clampedScore;
    const prevCorrect =
      typeof prev.dailyCorrectCount === 'number'
        ? prev.dailyCorrectCount
        : Math.round((prevCount * Math.max(0, Math.min(100, prev.accuracy || 0))) / 100);
    const nextCorrect = prevCorrect + (isCorrect ? 1 : 0);

    list[idx] = {
      ...prev,
      unlockedStage: prog.unlockedMaxLevel,
      completedStages: prog.completedLevels.length,
      totalStars: prog.totalEarnedStars,
      exercisesDoneToday: nextCount,
      accuracy: Math.round(nextSum / nextCount),
      dailyAccuracySum: nextSum,
      dailyCorrectCount: nextCorrect,
    };
  } else {
    list.push({
      date: dateStr,
      sound: normalizedSound,
      unlockedStage: prog.unlockedMaxLevel,
      completedStages: prog.completedLevels.length,
      totalStars: prog.totalEarnedStars,
      exercisesDoneToday: 1,
      accuracy: clampedScore,
      dailyAccuracySum: clampedScore,
      dailyCorrectCount: isCorrect ? 1 : 0,
    });
  }

  // Retain last 45 days max to keep storage lean
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 45);
  const cutoffStr = getLocalDateKey(cutoff);
  return list.filter((item) => item.date >= cutoffStr);
}

export interface ComputedSoundProgression {
  completedLevels: number[];
  unlockedMaxLevel: PronunciationLevel;
  isAllMastered: boolean;
  totalEarnedStars: number;
  maxStars: number;
  getLevelCompletedIds: (level: number) => string[];
  getLevelCompletedCount: (level: number) => number;
  isLevelCompleted: (level: number) => boolean;
  isLevelUnlocked: (level: number) => boolean;
  isLevelLocked: (level: number) => boolean;
}

/**
 * Single source of truth for strict sequential 1..8 stage unlocking.
 * Stage N unlocks only when all previous stages 1..(N-1) have 3/3 exercises completed.
 */
export function computeSoundProgression(stat?: PronunciationSoundProgress): ComputedSoundProgression {
  const rawByLevel = stat?.completedExercisesByLevel || {};
  const explicitCompleted = new Set<number>(
    Array.isArray(stat?.completedLevels)
      ? stat!.completedLevels.filter((n) => typeof n === 'number' && n >= 1 && n <= TOTAL_PRONUNCIATION_LEVELS)
      : []
  );

  const normalizedByLevel: Record<number, string[]> = {};
  for (let lvl = 1; lvl <= TOTAL_PRONUNCIATION_LEVELS; lvl++) {
    const rawIds = rawByLevel[String(lvl)];
    const uniqueIds = Array.isArray(rawIds)
      ? Array.from(new Set(rawIds.filter((id): id is string => typeof id === 'string' && id.length > 0)))
      : [];
    normalizedByLevel[lvl] = uniqueIds;
    if (uniqueIds.length >= EXERCISES_PER_LEVEL) {
      explicitCompleted.add(lvl);
    }
  }

  // Enforce strict sequential completion chain: level N only counts as unlocked if 1..(N-1) are completed
  const completedLevels: number[] = [];
  let unlockedMaxLevel = 1;
  for (let lvl = 1; lvl <= TOTAL_PRONUNCIATION_LEVELS; lvl++) {
    if (explicitCompleted.has(lvl)) {
      completedLevels.push(lvl);
      if (lvl < TOTAL_PRONUNCIATION_LEVELS) {
        unlockedMaxLevel = lvl + 1;
      } else {
        unlockedMaxLevel = TOTAL_PRONUNCIATION_LEVELS;
      }
    } else {
      unlockedMaxLevel = lvl;
      break;
    }
  }

  const completedSet = new Set(completedLevels);
  const isAllMastered = completedLevels.length === TOTAL_PRONUNCIATION_LEVELS;

  const getLevelCompletedIds = (level: number): string[] => normalizedByLevel[level] || [];
  const getLevelCompletedCount = (level: number): number => {
    if (completedSet.has(level)) return EXERCISES_PER_LEVEL;
    return Math.min(EXERCISES_PER_LEVEL, (normalizedByLevel[level] || []).length);
  };

  let totalEarnedStars = 0;
  for (let lvl = 1; lvl <= TOTAL_PRONUNCIATION_LEVELS; lvl++) {
    totalEarnedStars += getLevelCompletedCount(lvl);
  }

  return {
    completedLevels,
    unlockedMaxLevel: unlockedMaxLevel as PronunciationLevel,
    isAllMastered,
    totalEarnedStars,
    maxStars: TOTAL_PRONUNCIATION_LEVELS * EXERCISES_PER_LEVEL,
    getLevelCompletedIds,
    getLevelCompletedCount,
    isLevelCompleted: (level: number) => completedSet.has(level),
    isLevelUnlocked: (level: number) => level <= unlockedMaxLevel,
    isLevelLocked: (level: number) => level > unlockedMaxLevel,
  };
}

export function generateDefaultActivityHistory(
  todayExercises: number = 2,
  todayStars: number = 2,
  lang: AppLanguage = getCurrentLanguage()
): DailyActivityPoint[] {
  const { shortByJsDay, fullByJsDay, todayLabel } = getLocalizedDayLabels(lang);
  
  const points: DailyActivityPoint[] = [];
  const now = new Date();

  // Past 6 days + today = 7 days
  const samplePast = [
    { ex: 1, st: 1, acc: 100 },
    { ex: 2, st: 2, acc: 100 },
    { ex: 0, st: 0, acc: 0 },
    { ex: 3, st: 2, acc: 67 },
    { ex: 4, st: 3, acc: 75 },
    { ex: 3, st: 2, acc: 67 },
  ];

  for (let i = 6; i >= 1; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayOfWeek = d.getDay();
    const dateStr = d.toISOString().slice(0, 10);
    const sample = samplePast[6 - i] || { ex: 2, st: 2, acc: 80 };
    points.push({
      date: dateStr,
      dayName: shortByJsDay[dayOfWeek],
      fullDayName: fullByJsDay[dayOfWeek],
      exercisesDone: sample.ex,
      stars: sample.st,
      accuracy: sample.acc,
    });
  }

  // Today
  const todayDayOfWeek = now.getDay();
  points.push({
    date: now.toISOString().slice(0, 10),
    dayName: todayLabel,
    fullDayName: `${fullByJsDay[todayDayOfWeek]} (${todayLabel})`,
    exercisesDone: todayExercises,
    stars: todayStars,
    accuracy: todayExercises > 0 ? 80 : 0,
  });

  return points;
}

export const DEFAULT_WARM_UP_HISTORY: WarmUpSessionRecord[] = [
  {
    id: 'warmup-ses-1',
    exerciseId: 'nafas-shamolcha-pufak',
    title: 'Shamolcha va Pufak',
    category: 'breathing',
    categoryLabel: 'Nafas mashqi',
    emoji: '🎈',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    dateFormatted: 'Bugun, 10:45',
    dayName: 'Bugun',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-2',
    exerciseId: 'lab-tabassum-xartumcha',
    title: 'Tabassum va Trubochka (I - U)',
    category: 'lip_gymnastics',
    categoryLabel: 'Lab gimnastikasi',
    emoji: '😄',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    dateFormatted: 'Bugun, 10:40',
    dayName: 'Bugun',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-3',
    exerciseId: 'nafas-gul-va-sham',
    title: 'Gul va Sham',
    category: 'breathing',
    categoryLabel: 'Nafas mashqi',
    emoji: '🌸',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    dateFormatted: 'Kecha, 16:20',
    dayName: 'Kecha',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-4',
    exerciseId: 'lab-otchaning-chopishi',
    title: 'Otchaning Chopishi',
    category: 'lip_gymnastics',
    categoryLabel: 'Artikulyatsion gimnastika',
    emoji: '🐴',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 - 1000 * 60 * 5).toISOString(),
    dateFormatted: 'Kecha, 16:15',
    dayName: 'Kecha',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-5',
    exerciseId: 'lab-momiq-sharlar',
    title: 'Momiq Sharlar (Yonoqlarni Puflash)',
    category: 'lip_gymnastics',
    categoryLabel: 'Lab va yonoq gimnastikasi',
    emoji: '🐡',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 - 1000 * 60 * 10).toISOString(),
    dateFormatted: 'Kecha, 16:10',
    dayName: 'Kecha',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-6',
    exerciseId: 'nafas-qaynoq-choy',
    title: 'Issiq Choyni Sovutish',
    category: 'breathing',
    categoryLabel: 'Nafas mashqi',
    emoji: '🍵',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    dateFormatted: '2 kun oldin, 15:30',
    dayName: '2 kun oldin',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-7',
    exerciseId: 'lab-soat-kapgiri',
    title: 'Soat Kapgiri (Tik-Tak)',
    category: 'lip_gymnastics',
    categoryLabel: 'Til gimnastikasi',
    emoji: '⏰',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 48 - 1000 * 60 * 5).toISOString(),
    dateFormatted: '2 kun oldin, 15:25',
    dayName: '2 kun oldin',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-8',
    exerciseId: 'nafas-dengiz-tolqini',
    title: 'Dengiz To‘lqinlari',
    category: 'breathing',
    categoryLabel: 'Nafas mashqi',
    emoji: '🌊',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    dateFormatted: '3 kun oldin, 11:15',
    dayName: '3 kun oldin',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-9',
    exerciseId: 'lab-tabassum-xartumcha',
    title: 'Tabassum va Trubochka (I - U)',
    category: 'lip_gymnastics',
    categoryLabel: 'Lab gimnastikasi',
    emoji: '😄',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 72 - 1000 * 60 * 5).toISOString(),
    dateFormatted: '3 kun oldin, 11:10',
    dayName: '3 kun oldin',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-10',
    exerciseId: 'nafas-shamolcha-pufak',
    title: 'Shamolcha va Pufak',
    category: 'breathing',
    categoryLabel: 'Nafas mashqi',
    emoji: '🎈',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    dateFormatted: '4 kun oldin, 14:05',
    dayName: '4 kun oldin',
    starsEarned: 5,
  },
  {
    id: 'warmup-ses-11',
    exerciseId: 'lab-otchaning-chopishi',
    title: 'Otchaning Chopishi',
    category: 'lip_gymnastics',
    categoryLabel: 'Artikulyatsion gimnastika',
    emoji: '🐴',
    durationSeconds: 30,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 96 - 1000 * 60 * 5).toISOString(),
    dateFormatted: '4 kun oldin, 14:00',
    dayName: '4 kun oldin',
    starsEarned: 5,
  },
];

export const DEFAULT_USER_PROGRESS: UserProgress = {
  studentName: "Jasur",
  grade: "2-sinf",
  stars: 12,
  totalExercisesDone: 15,
  correctAnswersCount: 13,
  moduleProgress: {
    tovush: 3,
    rasm: 4,
    soz: 3,
    gap: 2,
    hikoya: 1,
    talaffuz: 3,
  },
  pronunciationStats: createFreshPronunciationStats('uz'),
  pronunciationRoadmapVersion: PRONUNCIATION_ROADMAP_VERSION,
  masteryBadges: {},
  masteryCongratsHistory: {},
  starPathHistory: [],
  diagnosticHistory: [
    {
      date: "2026-09-20",
      scores: {
        tovush_farqlash: 65,
        tovush_aniqlash: 70,
        lugat_boyligi: 80,
        gap_tuzish: 50,
        boglanishli_nutq: 45,
      },
      totalScore: 62,
      weakestAreas: ['boglanishli_nutq', 'gap_tuzish'],
      strongestAreas: ['lugat_boyligi', 'tovush_aniqlash'],
      recommendations: [
        {
          moduleId: 'hikoya',
          moduleTitle: "Hikoya tuz",
          description: "Rasmlar ketma-ketligini mantiqiy tartibda so‘zlab berish",
          reason: "Bog‘lanishli nutq ko‘rsatkichi 45% bo‘lganligi sababli tavsiya etiladi.",
        },
        {
          moduleId: 'gap',
          moduleTitle: "Gap tuz",
          description: "2-4 rasmlar yordamida to‘g‘ri gap tuzish",
          reason: "Gap tuzish ko‘rsatkichini 50% dan yuqoriga ko‘tarish uchun.",
        },
      ],
    },
  ],
  lastActive: new Date().toISOString(),
  streakDays: 5,
  unlockedBadges: ['first_step', 'best_pronouncer', 'most_active', 'sound_master', 'story_teller', 'builder_star', 'streak_fire'],
  todayDate: new Date().toISOString().slice(0, 10),
  todayExercisesDone: 2,
  dailyGoal: 3,
  dailyStarsCount: 3,
  dailyStarClaimedDate: undefined,
  activityHistory: generateDefaultActivityHistory(2, 2, 'uz'),
  warmUpHistory: DEFAULT_WARM_UP_HISTORY,
  totalWarmUpSeconds: 330,
};

export function hydratePronunciationStats(
  rawStats?: Record<string, any>,
  roadmapVersion?: number,
  lang: AppLanguage = getCurrentLanguage()
): NonNullable<UserProgress['pronunciationStats']> {
  // Always start fresh at Stage 1 when migrating from legacy pre-seeded mock stats (version < 2)
  if (roadmapVersion !== PRONUNCIATION_ROADMAP_VERSION) {
    return createFreshPronunciationStats(lang);
  }

  const merged: NonNullable<UserProgress['pronunciationStats']> = createFreshPronunciationStats(lang);
  const notStartedLabel = String(i18n.t('common.notStarted', { lng: lang }) || 'Hali boshlanmagan');

  if (rawStats && typeof rawStats === 'object') {
    for (const [sound, stat] of Object.entries(rawStats)) {
      if (!stat || typeof stat !== 'object') continue;

      const completedExercisesByLevel: Record<string, string[]> = {};
      if (stat.completedExercisesByLevel && typeof stat.completedExercisesByLevel === 'object') {
        for (const [lvlKey, ids] of Object.entries(stat.completedExercisesByLevel)) {
          if (Array.isArray(ids)) {
            completedExercisesByLevel[lvlKey] = Array.from(
              new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))
            );
          }
        }
      }

      const rawCompletedLevels: number[] = Array.isArray(stat.completedLevels)
        ? Array.from(
            new Set(
              stat.completedLevels.filter(
                (n: unknown): n is number => typeof n === 'number' && n >= 1 && n <= TOTAL_PRONUNCIATION_LEVELS
              )
            )
          )
        : [];

      const draftStat: PronunciationSoundProgress = {
        sound,
        totalAttempts: Number(stat.totalAttempts || 0),
        correctAttempts: Number(stat.correctAttempts || 0),
        accuracy: Number(stat.accuracy || 0),
        currentLevel: (stat.currentLevel || 1) as PronunciationLevel,
        completedLevels: rawCompletedLevels,
        completedExercisesByLevel,
        lastPracticed: stat.lastPracticed || notStartedLabel,
        difficultyNote: stat.difficultyNote,
      };

      const progression = computeSoundProgression(draftStat);

      merged[sound] = {
        ...draftStat,
        currentLevel: progression.unlockedMaxLevel,
        completedLevels: progression.completedLevels,
      };
    }
  }

  return merged;
}

export function createFreshStudentProgress(
  studentName: string,
  grade?: string,
  lang: AppLanguage = getCurrentLanguage()
): UserProgress {
  const todayStr = new Date().toISOString().slice(0, 10);
  const defaultGrade = grade || String(i18n.t('common.grade1', { lng: lang }) || '1-sinf');
  const defaultName = studentName || String(i18n.t('roles.student', { lng: lang }) || 'O‘quvchi');
  return {
    studentName: defaultName,
    grade: defaultGrade,
    stars: 0,
    totalExercisesDone: 0,
    correctAnswersCount: 0,
    moduleProgress: {
      tovush: 0,
      rasm: 0,
      soz: 0,
      gap: 0,
      hikoya: 0,
      talaffuz: 0,
      hikoyachalar: 0,
    },
    pronunciationStats: createFreshPronunciationStats(lang),
    pronunciationRoadmapVersion: PRONUNCIATION_ROADMAP_VERSION,
    masteryBadges: {},
    masteryCongratsHistory: {},
    starPathHistory: [],
    diagnosticHistory: [],
    lastActive: new Date().toISOString(),
    streakDays: 0,
    unlockedBadges: [],
    todayDate: todayStr,
    todayExercisesDone: 0,
    dailyGoal: 3,
    dailyStarsCount: 0,
    dailyStarClaimedDate: undefined,
    activityHistory: [],
    warmUpHistory: [],
    totalWarmUpSeconds: 0,
    activeLang: lang,
  };
}

export function hydrateStudentProgressFromServer(
  studentName: string,
  grade: string | undefined,
  raw: Partial<UserProgress> | null | undefined,
  lang: AppLanguage = getCurrentLanguage()
): UserProgress {
  const fresh = createFreshStudentProgress(studentName, grade, lang);
  if (!raw || typeof raw !== 'object') {
    return fresh;
  }

  // Extract language-specific progress slice if stored inside progressByLang
  const langSlice =
    raw.progressByLang && typeof raw.progressByLang === 'object' && raw.progressByLang[lang]
      ? raw.progressByLang[lang]
      : lang === 'uz' || !raw.activeLang || raw.activeLang === lang
      ? raw
      : null;

  if (!langSlice) {
    return {
      ...fresh,
      progressByLang: raw.progressByLang,
    };
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayExercisesDone =
    langSlice.todayDate === todayStr ? Number(langSlice.todayExercisesDone || 0) : 0;

  const hydrated: UserProgress = {
    ...fresh,
    ...langSlice,
    studentName: studentName || langSlice.studentName || fresh.studentName,
    grade: grade || langSlice.grade || fresh.grade,
    stars: Number(langSlice.stars || 0),
    totalExercisesDone: Number(langSlice.totalExercisesDone || 0),
    correctAnswersCount: Number(langSlice.correctAnswersCount || 0),
    moduleProgress: {
      ...fresh.moduleProgress,
      ...(langSlice.moduleProgress && typeof langSlice.moduleProgress === 'object' ? langSlice.moduleProgress : {}),
    },
    pronunciationStats: hydratePronunciationStats(
      langSlice.pronunciationStats,
      langSlice.pronunciationRoadmapVersion ?? PRONUNCIATION_ROADMAP_VERSION,
      lang
    ),
    pronunciationRoadmapVersion: PRONUNCIATION_ROADMAP_VERSION,
    masteryBadges:
      langSlice.masteryBadges && typeof langSlice.masteryBadges === 'object' ? langSlice.masteryBadges : {},
    masteryCongratsHistory:
      langSlice.masteryCongratsHistory && typeof langSlice.masteryCongratsHistory === 'object'
        ? mergeMasteryCongratsHistory(langSlice.masteryCongratsHistory)
        : {},
    starPathHistory: Array.isArray(langSlice.starPathHistory) ? langSlice.starPathHistory : [],
    diagnosticHistory: Array.isArray(langSlice.diagnosticHistory) ? langSlice.diagnosticHistory : [],
    streakDays: Number(langSlice.streakDays || 0),
    unlockedBadges: Array.isArray(langSlice.unlockedBadges) ? langSlice.unlockedBadges : [],
    todayDate: todayStr,
    todayExercisesDone,
    dailyGoal: Number(langSlice.dailyGoal || 3),
    dailyStarsCount: Number(langSlice.dailyStarsCount || 0),
    dailyStarClaimedDate: langSlice.dailyStarClaimedDate,
    activityHistory: Array.isArray(langSlice.activityHistory) ? langSlice.activityHistory : [],
    warmUpHistory: Array.isArray(langSlice.warmUpHistory) ? langSlice.warmUpHistory : [],
    totalWarmUpSeconds: Number(langSlice.totalWarmUpSeconds || 0),
    activeLang: lang,
    progressByLang: raw.progressByLang,
  };

  return syncAndEvaluateBadges(hydrated, lang);
}

export function loadUserProgress(lang: AppLanguage = getCurrentLanguage()): UserProgress {
  const defaultForLang: UserProgress =
    lang === 'uz'
      ? DEFAULT_USER_PROGRESS
      : {
          ...createFreshStudentProgress(
            String(i18n.t('app.guestStudent', { lng: lang }) || 'Guest'),
            String(i18n.t('common.grade2', { lng: lang }) || '2'),
            lang
          ),
          activityHistory: generateDefaultActivityHistory(0, 0, lang),
        };

  if (typeof window === 'undefined') return defaultForLang;
  try {
    const key = getStorageKeyForLang(lang);
    const raw =
      localStorage.getItem(key) ||
      (lang === 'uz' ? localStorage.getItem(LEGACY_STORAGE_KEY) : null);
    if (!raw) return defaultForLang;
    const parsed = JSON.parse(raw);
    const todayStr = new Date().toISOString().slice(0, 10);
    // If stored day is different from today, reset today's counter
    const todayExercisesDone = parsed.todayDate === todayStr 
      ? (parsed.todayExercisesDone ?? 0) 
      : 0;

    const history = parsed.activityHistory && parsed.activityHistory.length > 0
      ? parsed.activityHistory
      : generateDefaultActivityHistory(todayExercisesDone, Math.min(parsed.stars || 0, 3), lang);

    const warmUpHistory = parsed.warmUpHistory && parsed.warmUpHistory.length > 0
      ? parsed.warmUpHistory
      : lang === 'uz'
      ? DEFAULT_WARM_UP_HISTORY
      : [];

    const totalWarmUpSeconds = parsed.totalWarmUpSeconds ?? 
      warmUpHistory.reduce((acc: number, s: WarmUpSessionRecord) => acc + (s.durationSeconds || 30), 0);

    const loaded: UserProgress = { 
      ...defaultForLang, 
      ...parsed,
      pronunciationStats: hydratePronunciationStats(
        parsed.pronunciationStats,
        parsed.pronunciationRoadmapVersion,
        lang
      ),
      pronunciationRoadmapVersion: PRONUNCIATION_ROADMAP_VERSION,
      masteryBadges:
        parsed.pronunciationRoadmapVersion === PRONUNCIATION_ROADMAP_VERSION &&
        parsed.masteryBadges &&
        typeof parsed.masteryBadges === 'object'
          ? parsed.masteryBadges
          : {},
      masteryCongratsHistory:
        parsed.pronunciationRoadmapVersion === PRONUNCIATION_ROADMAP_VERSION &&
        parsed.masteryCongratsHistory &&
        typeof parsed.masteryCongratsHistory === 'object'
          ? mergeMasteryCongratsHistory(parsed.masteryCongratsHistory)
          : {},
      starPathHistory:
        parsed.pronunciationRoadmapVersion === PRONUNCIATION_ROADMAP_VERSION &&
        Array.isArray(parsed.starPathHistory)
          ? parsed.starPathHistory
          : [],
      todayDate: todayStr,
      todayExercisesDone,
      dailyGoal: parsed.dailyGoal || 3,
      dailyStarsCount: parsed.dailyStarsCount ?? (lang === 'uz' ? 3 : 0),
      dailyStarClaimedDate: parsed.dailyStarClaimedDate,
      streakDays: getEffectiveStreakDays(parsed.streakDays, parsed.dailyStarClaimedDate),
      activityHistory: history,
      warmUpHistory,
      totalWarmUpSeconds,
      activeLang: lang,
    };
    return syncAndEvaluateBadges(loaded, lang);
  } catch (e) {
    console.error("Error reading localStorage:", e);
    return defaultForLang;
  }
}

export function recordWarmUpSession(
  current: UserProgress,
  session: Omit<WarmUpSessionRecord, 'id'>,
  lang: AppLanguage = getCurrentLanguage()
): UserProgress {
  const newRecord: WarmUpSessionRecord = {
    ...session,
    id: `warmup-ses-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };

  const currentHistory = current.warmUpHistory || [];
  const updatedHistory = [newRecord, ...currentHistory];
  const newTotalSeconds = (current.totalWarmUpSeconds || 0) + session.durationSeconds;
  const newStars = current.stars + (session.starsEarned || 5);

  const updated: UserProgress = {
    ...current,
    stars: newStars,
    warmUpHistory: updatedHistory,
    totalWarmUpSeconds: newTotalSeconds,
    lastActive: new Date().toISOString(),
    activeLang: lang,
  };

  saveUserProgress(updated, lang);
  return updated;
}

export function saveUserProgress(
  progress: UserProgress,
  lang: AppLanguage = getCurrentLanguage()
): void {
  if (typeof window === 'undefined') return;
  try {
    const { progressByLang: _omit, ...cleanSlice } = progress;
    localStorage.setItem(getStorageKeyForLang(lang), JSON.stringify({ ...cleanSlice, activeLang: lang }));
  } catch (e) {
    console.error("Error saving localStorage:", e);
  }
}

export function recordExerciseAttempt(
  current: UserProgress,
  moduleKey: 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya',
  isCorrect: boolean,
  earnedStars: number = 1,
  lang: AppLanguage = getCurrentLanguage()
): { updated: UserProgress; unlockedDailyStar: boolean } {
  const todayStr = getLocalDateKey();
  const isSameDay = current.todayDate === todayStr;
  const currentTodayCount = isSameDay ? (current.todayExercisesDone || 0) : 0;
  const newTodayCount = currentTodayCount + 1;
  const targetGoal = current.dailyGoal || 3;

  const milestone = applyDailyGoalMilestone(current, newTodayCount);
  const unlockedDailyStar = milestone.unlockedDailyGoalToday;
  const newDailyStarsCount = milestone.dailyStarsCount;
  const newClaimedDate = milestone.dailyStarClaimedDate;
  const bonusStars = milestone.bonusStars;

  // Activity History Tracking
  const { fullByJsDay, todayLabel } = getLocalizedDayLabels(lang);
  const rawHistory = current.activityHistory && current.activityHistory.length > 0
    ? current.activityHistory.map(p => ({ ...p }))
    : generateDefaultActivityHistory(currentTodayCount, 0, lang);

  const todayIdx = rawHistory.findIndex(p => p.date === todayStr);
  const correctCount = current.correctAnswersCount + (isCorrect ? 1 : 0);
  const totalCount = current.totalExercisesDone + 1;
  const newAcc = Math.round((correctCount / totalCount) * 100);

  if (todayIdx >= 0) {
    rawHistory[todayIdx] = {
      ...rawHistory[todayIdx],
      date: todayStr,
      dayName: todayLabel,
      exercisesDone: (rawHistory[todayIdx].exercisesDone || 0) + 1,
      stars: (rawHistory[todayIdx].stars || 0) + (isCorrect ? earnedStars : 0) + bonusStars,
      accuracy: newAcc,
    };
  } else {
    const now = new Date();
    rawHistory.push({
      date: todayStr,
      dayName: todayLabel,
      fullDayName: `${fullByJsDay[now.getDay()]} (${todayLabel})`,
      exercisesDone: 1,
      stars: (isCorrect ? earnedStars : 0) + bonusStars,
      accuracy: isCorrect ? 100 : 0,
    });
  }

  const updated: UserProgress = {
    ...current,
    totalExercisesDone: current.totalExercisesDone + 1,
    correctAnswersCount: current.correctAnswersCount + (isCorrect ? 1 : 0),
    stars: current.stars + (isCorrect ? earnedStars : 0) + bonusStars,
    streakDays: milestone.streakDays,
    moduleProgress: {
      ...current.moduleProgress,
      [moduleKey]: (current.moduleProgress[moduleKey] || 0) + 1,
    },
    lastActive: new Date().toISOString(),
    todayDate: todayStr,
    todayExercisesDone: newTodayCount,
    dailyGoal: targetGoal,
    dailyStarsCount: newDailyStarsCount,
    dailyStarClaimedDate: newClaimedDate,
    activityHistory: rawHistory,
    activeLang: lang,
  };

  // Evaluate dynamic badges unlock
  const updatedWithBadges = syncAndEvaluateBadges(updated, lang);
  if (unlockedDailyStar || newTodayCount >= targetGoal) {
    const s = new Set(updatedWithBadges.unlockedBadges);
    s.add('daily_star');
    updatedWithBadges.unlockedBadges = Array.from(s);
  }

  saveUserProgress(updatedWithBadges, lang);
  return { updated: updatedWithBadges, unlockedDailyStar };
}

export function syncAndEvaluateBadges(
  current: UserProgress,
  lang: AppLanguage = getCurrentLanguage()
): UserProgress {
  const badges = new Set(current.unlockedBadges || []);

  const totalExercises = current.totalExercisesDone || 0;
  const correct = current.correctAnswersCount || 0;
  const accuracy = totalExercises > 0 ? Math.round((correct / totalExercises) * 100) : 0;
  const streak = current.streakDays || 0;
  const modules = current.moduleProgress || { tovush: 0, rasm: 0, soz: 0, gap: 0, hikoya: 0 };
  const dailyStars = current.dailyStarsCount || 0;
  const diagnosticCount = current.diagnosticHistory?.length || 0;

  if (totalExercises >= 1) badges.add('first_step');
  if (totalExercises >= 10 || (totalExercises >= 8 && streak >= 3)) badges.add('most_active');
  if ((totalExercises >= 5 && accuracy >= 80) || (modules.tovush >= 3 && accuracy >= 75)) badges.add('best_pronouncer');
  if (streak >= 3) badges.add('streak_fire');
  if (modules.tovush >= 5) badges.add('sound_master');
  if (diagnosticCount >= 1) badges.add('diagnostic_hero');
  if (modules.gap >= 2 && (modules.hikoya >= 1 || (modules.hikoyachalar || 0) >= 1)) badges.add('super_bilimdon');
  if ((modules.talaffuz || 0) >= 2 || modules.tovush >= 3) badges.add('voice_wizard');
  if (modules.hikoya >= 3 || (modules.hikoyachalar || 0) >= 2) badges.add('story_teller');
  if (modules.gap >= 4) badges.add('sentence_wizard');
  if (dailyStars >= 1) badges.add('daily_star');
  if ((modules.talaffuz || 0) >= 1 || (current.pronunciationStats && Object.keys(current.pronunciationStats).length > 0)) badges.add('pronunciation_master');
  if (modules.soz >= 5) badges.add('builder_star');
  if (modules.rasm >= 5) badges.add('vocab_champ');

  // 15. Notiq Ustasi (any sound completed 8/8 levels in this language)
  const masteredSounds = getMasteredSounds(current.pronunciationStats, lang);
  const nextMasteryBadges: Record<string, MasteryBadgeRecord> = { ...(current.masteryBadges || {}) };
  for (const sound of masteredSounds) {
    nextMasteryBadges[sound] = createMasteryBadgeRecord(
      sound,
      current.pronunciationStats?.[sound],
      nextMasteryBadges[sound],
      lang
    );
  }
  if (masteredSounds.length > 0) {
    badges.add('notiq_ustasi');
  } else {
    badges.delete('notiq_ustasi');
  }

  return {
    ...current,
    masteryBadges: nextMasteryBadges,
    unlockedBadges: Array.from(badges),
  };
}

export function recordDiagnosticResult(
  current: UserProgress,
  result: DiagnosticResult,
  lang: AppLanguage = getCurrentLanguage()
): UserProgress {
  const updated: UserProgress = {
    ...current,
    stars: current.stars + 5, // Reward 5 stars for taking diagnostic test
    diagnosticHistory: [result, ...current.diagnosticHistory],
    lastActive: new Date().toISOString(),
    activeLang: lang,
  };

  const finalProgress = syncAndEvaluateBadges(updated, lang);
  const s = new Set(finalProgress.unlockedBadges);
  s.add('diagnostic_hero');
  finalProgress.unlockedBadges = Array.from(s);

  saveUserProgress(finalProgress, lang);
  return finalProgress;
}
