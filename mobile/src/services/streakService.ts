import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProgress } from '../types';

const CONFETTI_DATE_PREFIX = '@notiq_kids_mobile_confetti_date_v1:';
const inMemoryMobileBlastedKeys = new Set<string>();

export function getMobileLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMobileYesterdayDateKey(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getMobileLocalDateKey(d);
}

/**
 * Returns effective consecutive-day daily-goal streak:
 * resets to 0 if the last claimed daily goal date is older than yesterday.
 */
export function getMobileEffectiveStreakDays(
  streakDays: number | undefined,
  dailyStarClaimedDate?: string,
  now: Date = new Date()
): number {
  const safeStreak = Math.max(0, Math.round(streakDays || 0));
  if (!dailyStarClaimedDate) {
    return safeStreak;
  }
  const todayKey = getMobileLocalDateKey(now);
  const yesterdayKey = getMobileYesterdayDateKey(now);
  if (dailyStarClaimedDate === todayKey || dailyStarClaimedDate === yesterdayKey) {
    return safeStreak;
  }
  return 0;
}

export interface MobileDailyGoalMilestone {
  progress: UserProgress;
  unlockedDailyGoalToday: boolean;
}

/**
 * Evaluates a student progress update on React Native mobile and increments
 * `streakDays` + sets `dailyStarClaimedDate` when crossing `dailyGoal`
 * for the first time today.
 */
export function applyMobileDailyGoalMilestone(
  previous: UserProgress,
  candidate: UserProgress,
  now: Date = new Date()
): MobileDailyGoalMilestone {
  const todayKey = getMobileLocalDateKey(now);
  const yesterdayKey = getMobileYesterdayDateKey(now);
  const targetGoal = Math.max(1, candidate.dailyGoal || previous.dailyGoal || 3);

  const prevClaimed = previous.dailyStarClaimedDate || candidate.dailyStarClaimedDate;
  const nextTodayCount =
    candidate.todayDate && candidate.todayDate !== todayKey
      ? 0
      : Math.max(0, Math.round(candidate.todayExercisesDone || 0));

  if (nextTodayCount >= targetGoal && prevClaimed !== todayKey) {
    const prevEffective = getMobileEffectiveStreakDays(previous.streakDays, prevClaimed, now);
    const nextStreakDays =
      prevClaimed === yesterdayKey
        ? Math.max(1, prevEffective) + 1
        : 1;

    return {
      unlockedDailyGoalToday: true,
      progress: {
        ...candidate,
        todayDate: todayKey,
        todayExercisesDone: nextTodayCount,
        dailyGoal: targetGoal,
        streakDays: nextStreakDays,
        dailyStarsCount: (candidate.dailyStarsCount || 0) + 1,
        dailyStarClaimedDate: todayKey,
        stars: (candidate.stars || 0) + 3,
        lastActiveDate: todayKey,
      },
    };
  }

  return {
    unlockedDailyGoalToday: false,
    progress: {
      ...candidate,
      todayDate: todayKey,
      todayExercisesDone: nextTodayCount,
      dailyGoal: targetGoal,
      streakDays: getMobileEffectiveStreakDays(candidate.streakDays, prevClaimed, now),
      dailyStarClaimedDate: prevClaimed,
      lastActiveDate: todayKey,
    },
  };
}

export interface MobileStreakFlameVisual {
  fontSize: number;
  nextMilestone: number | null;
  muted: boolean;
}

export function getMobileStreakFlameVisual(streakDays: number): MobileStreakFlameVisual {
  const days = Math.max(0, Math.round(streakDays || 0));
  if (days >= 14) {
    return { fontSize: 21, nextMilestone: null, muted: false };
  }
  if (days >= 7) {
    return { fontSize: 19, nextMilestone: 14, muted: false };
  }
  if (days >= 3) {
    return { fontSize: 17, nextMilestone: 7, muted: false };
  }
  if (days >= 1) {
    return { fontSize: 15, nextMilestone: 3, muted: false };
  }
  return { fontSize: 13, nextMilestone: 1, muted: true };
}

/**
 * Ensures the automatic mobile Confetti Blast triggers at most once per calendar day per user.
 */
export async function claimMobileDailyConfettiBlastOnceToday(userId: string): Promise<boolean> {
  const todayKey = getMobileLocalDateKey();
  const memKey = `${userId}:${todayKey}`;
  if (inMemoryMobileBlastedKeys.has(memKey)) {
    return false;
  }

  const storageKey = `${CONFETTI_DATE_PREFIX}${userId}`;
  try {
    const existing = await AsyncStorage.getItem(storageKey);
    if (existing === todayKey) {
      inMemoryMobileBlastedKeys.add(memKey);
      return false;
    }
    await AsyncStorage.setItem(storageKey, todayKey);
  } catch {
    // Proceed with in-memory guard if AsyncStorage fails
  }

  inMemoryMobileBlastedKeys.add(memKey);
  return true;
}
