import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ChatRoomSummary,
  DiagnosticResult,
  ParentChildOverview,
  PersonalPlan14Day,
  PronunciationSoundProgress,
  StudentAssignment,
  TeacherStudentOverview,
  UserProgress,
  VirtualPetState,
} from '../types';
import { getMobileEffectiveStreakDays, getMobileLocalDateKey } from './streakService';

const PROGRESS_CACHE_PREFIX = '@notiq_kids_mobile_progress_v3:';
const ASSIGNMENTS_CACHE_PREFIX = '@notiq_kids_mobile_assignments_v1:';
const CHAT_ROOMS_CACHE_PREFIX = '@notiq_kids_mobile_chat_rooms_v1:';
const PARENT_OVERVIEW_CACHE_PREFIX = '@notiq_kids_mobile_parent_overview_v1:';
const TEACHER_OVERVIEW_CACHE_PREFIX = '@notiq_kids_mobile_teacher_overview_v1:';

export const CORE_SOUNDS = ['R', 'SH', 'L', 'S', 'CH', 'Q'] as const;

export const DEFAULT_VIRTUAL_PET: VirtualPetState = {
  species: 'lion',
  petName: 'Sherzod',
  happiness: 80,
  energy: 85,
  xp: 20,
  starsSpent: 0,
  ownedItemIds: [],
};

export const SOUND_META: Record<
  string,
  { sound: string; title: string; emoji: string; color: string; hint: string }
> = {
  R: {
    sound: 'R',
    title: 'Raketa',
    emoji: '🚀',
    color: '#e11d48',
    hint: 'Til uchini yuqori tanglayga tekkizib titrating: R-r-r!',
  },
  SH: {
    sound: 'SH',
    title: 'Shamol',
    emoji: '🍃',
    color: '#059669',
    hint: 'Lablarni oldinga cho‘zing, iliq havo chiqaring: Sh-sh-sh!',
  },
  L: {
    sound: 'L',
    title: 'Lola',
    emoji: '🌷',
    color: '#4f46e5',
    hint: 'Til uchini yuqori tishlar orqasiga yumshoq bosing: L-l-l!',
  },
  S: {
    sound: 'S',
    title: 'Sabzi',
    emoji: '🥕',
    color: '#d97706',
    hint: 'Tishlarni jipslashtirib, salqin havo puflang: S-s-s!',
  },
  CH: {
    sound: 'CH',
    title: 'Chumoli',
    emoji: '🐜',
    color: '#0284c7',
    hint: 'Til uchini tanglayga tegizib tez ajrating: Ch-ch-ch!',
  },
  Q: {
    sound: 'Q',
    title: 'Quyosh',
    emoji: '☀️',
    color: '#9333ea',
    hint: 'Tomoq orqa qismini yengil siqib ayting: Q-q-q!',
  },
};

export function createDefaultSoundProgress(sound: string): PronunciationSoundProgress {
  return {
    sound,
    currentLevel: 1,
    completedLevels: [],
    attempts: 0,
    successes: 0,
    bestAccuracy: 0,
    lastAccuracy: 0,
    mastered: false,
  };
}

export function createDefaultStudentProgress(
  studentName: string = 'O‘quvchi',
  grade: string = '1-sinf'
): UserProgress {
  const pronunciationProgress: Record<string, PronunciationSoundProgress> = {};
  for (const sound of CORE_SOUNDS) {
    pronunciationProgress[sound] = createDefaultSoundProgress(sound);
  }

  return {
    studentName,
    grade,
    stars: 0,
    dailyStarsCount: 0,
    todayExercisesDone: 0,
    dailyGoal: 3,
    streakDays: 1,
    totalExercisesDone: 0,
    correctAnswersCount: 0,
    unlockedBadges: ['first_step'],
    pronunciationProgress,
    diagnosticResults: [],
    breathGamesCompleted: 0,
    tongueTwistersCompleted: 0,
    virtualPet: { ...DEFAULT_VIRTUAL_PET },
    todayDate: getMobileLocalDateKey(),
    lastActiveDate: getMobileLocalDateKey(),
  };
}

export const GUEST_PREVIEW_PROGRESS: UserProgress = {
  studentName: 'Mehmon o‘quvchi',
  grade: '2-sinf',
  stars: 42,
  dailyStarsCount: 8,
  todayExercisesDone: 2,
  dailyGoal: 3,
  streakDays: 5,
  totalExercisesDone: 18,
  correctAnswersCount: 15,
  unlockedBadges: ['first_step', 'r_starter', 'story_listener'],
  pronunciationProgress: {
    R: { sound: 'R', currentLevel: 3, completedLevels: [1, 2], attempts: 10, successes: 8, bestAccuracy: 86, lastAccuracy: 82, mastered: false },
    SH: { sound: 'SH', currentLevel: 4, completedLevels: [1, 2, 3], attempts: 12, successes: 10, bestAccuracy: 90, lastAccuracy: 88, mastered: false },
    L: { sound: 'L', currentLevel: 5, completedLevels: [1, 2, 3, 4], attempts: 14, successes: 13, bestAccuracy: 94, lastAccuracy: 92, mastered: false },
    S: { sound: 'S', currentLevel: 2, completedLevels: [1], attempts: 6, successes: 5, bestAccuracy: 78, lastAccuracy: 75, mastered: false },
    CH: { sound: 'CH', currentLevel: 2, completedLevels: [1], attempts: 5, successes: 4, bestAccuracy: 74, lastAccuracy: 72, mastered: false },
    Q: { sound: 'Q', currentLevel: 3, completedLevels: [1, 2], attempts: 8, successes: 7, bestAccuracy: 85, lastAccuracy: 80, mastered: false },
  },
  diagnosticResults: [],
  breathGamesCompleted: 2,
  tongueTwistersCompleted: 4,
  virtualPet: { ...DEFAULT_VIRTUAL_PET },
};

export function normalizeStudentProgress(
  raw: Record<string, unknown> | null | undefined,
  fallbackName: string = 'O‘quvchi',
  fallbackGrade: string = '1-sinf'
): UserProgress {
  const base = createDefaultStudentProgress(fallbackName, fallbackGrade);
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  // Support both web `pronunciationStats` and mobile `pronunciationProgress`
  const rawPron =
    (raw.pronunciationProgress && typeof raw.pronunciationProgress === 'object'
      ? (raw.pronunciationProgress as Record<string, Partial<PronunciationSoundProgress>>)
      : null) ||
    (raw.pronunciationStats && typeof raw.pronunciationStats === 'object'
      ? (raw.pronunciationStats as Record<string, any>)
      : {});

  const pronunciationProgress: Record<string, PronunciationSoundProgress> = {};
  for (const sound of CORE_SOUNDS) {
    const existing = rawPron[sound];
    const completedLevels = Array.isArray(existing?.completedLevels)
      ? existing.completedLevels.filter((n: unknown): n is number => typeof n === 'number')
      : [];
    const attempts =
      typeof existing?.attempts === 'number'
        ? existing.attempts
        : typeof existing?.totalAttempts === 'number'
          ? existing.totalAttempts
          : 0;
    const successes =
      typeof existing?.successes === 'number'
        ? existing.successes
        : typeof existing?.correctAttempts === 'number'
          ? existing.correctAttempts
          : 0;
    const bestAccuracy =
      typeof existing?.bestAccuracy === 'number'
        ? existing.bestAccuracy
        : typeof existing?.accuracy === 'number'
          ? existing.accuracy
          : 0;

    pronunciationProgress[sound] = {
      sound,
      currentLevel:
        typeof existing?.currentLevel === 'number' && existing.currentLevel >= 1
          ? Math.min(8, Math.round(existing.currentLevel))
          : Math.min(8, completedLevels.length + 1),
      completedLevels,
      attempts: Math.max(0, attempts),
      successes: Math.max(0, successes),
      bestAccuracy: Math.max(0, Math.min(100, Math.round(bestAccuracy))),
      lastAccuracy:
        typeof existing?.lastAccuracy === 'number'
          ? Math.max(0, Math.min(100, Math.round(existing.lastAccuracy)))
          : Math.max(0, Math.min(100, Math.round(bestAccuracy))),
      mastered: Boolean(existing?.mastered || completedLevels.length >= 8),
      masteredAt: typeof existing?.masteredAt === 'string' ? existing.masteredAt : undefined,
    };
  }

  const rawBadges = Array.isArray(raw.unlockedBadges)
    ? raw.unlockedBadges.filter((b): b is string => typeof b === 'string')
    : base.unlockedBadges;

  const rawDiagnostics = Array.isArray(raw.diagnosticResults)
    ? (raw.diagnosticResults.filter(
        (d): d is DiagnosticResult => Boolean(d && typeof d === 'object')
      ) as DiagnosticResult[])
    : [];

  const virtualPet =
    raw.virtualPet && typeof raw.virtualPet === 'object'
      ? { ...DEFAULT_VIRTUAL_PET, ...(raw.virtualPet as Partial<VirtualPetState>) }
      : { ...DEFAULT_VIRTUAL_PET };

  const personalPlan14Day =
    raw.personalPlan14Day && typeof raw.personalPlan14Day === 'object'
      ? (raw.personalPlan14Day as PersonalPlan14Day)
      : undefined;

  return {
    studentName:
      typeof raw.studentName === 'string' && raw.studentName.trim()
        ? raw.studentName.trim()
        : fallbackName,
    grade:
      typeof raw.grade === 'string' && raw.grade.trim()
        ? raw.grade.trim()
        : fallbackGrade,
    stars: typeof raw.stars === 'number' ? Math.max(0, Math.round(raw.stars)) : 0,
    dailyStarsCount:
      typeof raw.dailyStarsCount === 'number' ? Math.max(0, Math.round(raw.dailyStarsCount)) : 0,
    todayExercisesDone:
      typeof raw.todayExercisesDone === 'number'
        ? Math.max(0, Math.round(raw.todayExercisesDone))
        : 0,
    dailyGoal:
      typeof raw.dailyGoal === 'number' && raw.dailyGoal > 0 ? Math.round(raw.dailyGoal) : 3,
    streakDays: getMobileEffectiveStreakDays(
      typeof raw.streakDays === 'number' && raw.streakDays >= 0 ? Math.round(raw.streakDays) : 0,
      typeof raw.dailyStarClaimedDate === 'string' ? raw.dailyStarClaimedDate : undefined
    ),
    totalExercisesDone:
      typeof raw.totalExercisesDone === 'number'
        ? Math.max(0, Math.round(raw.totalExercisesDone))
        : 0,
    correctAnswersCount:
      typeof raw.correctAnswersCount === 'number'
        ? Math.max(0, Math.round(raw.correctAnswersCount))
        : 0,
    unlockedBadges: rawBadges.length > 0 ? rawBadges : ['first_step'],
    pronunciationProgress,
    diagnosticResults: rawDiagnostics,
    breathGamesCompleted:
      typeof raw.breathGamesCompleted === 'number' ? Math.max(0, raw.breathGamesCompleted) : 0,
    tongueTwistersCompleted:
      typeof raw.tongueTwistersCompleted === 'number'
        ? Math.max(0, raw.tongueTwistersCompleted)
        : 0,
    virtualPet,
    personalPlan14Day,
    todayDate: typeof raw.todayDate === 'string' ? raw.todayDate : base.todayDate,
    dailyStarClaimedDate:
      typeof raw.dailyStarClaimedDate === 'string' ? raw.dailyStarClaimedDate : undefined,
    lastActiveDate:
      typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : base.lastActiveDate,
  };
}

export function calculateAccuracyPercent(progress: UserProgress): number {
  if (progress.totalExercisesDone > 0) {
    return Math.min(
      100,
      Math.round((progress.correctAnswersCount / progress.totalExercisesDone) * 100)
    );
  }
  const soundEntries = Object.values(progress.pronunciationProgress).filter(
    (s) => s.attempts > 0 || s.bestAccuracy > 0
  );
  if (soundEntries.length > 0) {
    const sum = soundEntries.reduce((acc, s) => acc + (s.bestAccuracy || 0), 0);
    return Math.round(sum / soundEntries.length);
  }
  return 0;
}

export function deriveBadges(progress: UserProgress): string[] {
  const set = new Set(progress.unlockedBadges || []);
  set.add('first_step');
  if (progress.stars >= 10) set.add('star_collector');
  if (progress.stars >= 25) set.add('bright_speaker');
  if (progress.streakDays >= 3) set.add('streak_3');
  if (progress.totalExercisesDone >= 5) set.add('active_learner');
  if ((progress.diagnosticResults?.length || 0) >= 1) set.add('diagnostic_done');
  for (const sound of CORE_SOUNDS) {
    if (progress.pronunciationProgress[sound]?.mastered) {
      set.add(`master_${sound.toLowerCase()}`);
    }
  }
  return Array.from(set);
}

// ===== OFFLINE CACHE HELPERS =====
export async function loadCachedProgress(userId: string): Promise<UserProgress | null> {
  try {
    const raw = await AsyncStorage.getItem(`${PROGRESS_CACHE_PREFIX}${userId}`);
    if (!raw) return null;
    return normalizeStudentProgress(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function saveCachedProgress(userId: string, progress: UserProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(`${PROGRESS_CACHE_PREFIX}${userId}`, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export async function loadCachedAssignments(userId: string): Promise<StudentAssignment[]> {
  try {
    const raw = await AsyncStorage.getItem(`${ASSIGNMENTS_CACHE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCachedAssignments(
  userId: string,
  assignments: StudentAssignment[]
): Promise<void> {
  try {
    await AsyncStorage.setItem(`${ASSIGNMENTS_CACHE_PREFIX}${userId}`, JSON.stringify(assignments));
  } catch {
    // ignore
  }
}

export async function loadCachedChatRooms(userId: string): Promise<ChatRoomSummary[]> {
  try {
    const raw = await AsyncStorage.getItem(`${CHAT_ROOMS_CACHE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCachedChatRooms(
  userId: string,
  rooms: ChatRoomSummary[]
): Promise<void> {
  try {
    await AsyncStorage.setItem(`${CHAT_ROOMS_CACHE_PREFIX}${userId}`, JSON.stringify(rooms));
  } catch {
    // ignore
  }
}

export async function loadCachedParentOverview(userId: string): Promise<ParentChildOverview[]> {
  try {
    const raw = await AsyncStorage.getItem(`${PARENT_OVERVIEW_CACHE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCachedParentOverview(
  userId: string,
  items: ParentChildOverview[]
): Promise<void> {
  try {
    await AsyncStorage.setItem(`${PARENT_OVERVIEW_CACHE_PREFIX}${userId}`, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export async function loadCachedTeacherOverview(userId: string): Promise<TeacherStudentOverview[]> {
  try {
    const raw = await AsyncStorage.getItem(`${TEACHER_OVERVIEW_CACHE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCachedTeacherOverview(
  userId: string,
  items: TeacherStudentOverview[]
): Promise<void> {
  try {
    await AsyncStorage.setItem(`${TEACHER_OVERVIEW_CACHE_PREFIX}${userId}`, JSON.stringify(items));
  } catch {
    // ignore
  }
}
