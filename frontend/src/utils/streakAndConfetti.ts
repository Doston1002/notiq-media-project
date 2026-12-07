import confetti from 'canvas-confetti';
import { UserProgress } from '../types';
import { audioManager } from './audio';
import { triggerWebHaptic } from './haptics';

const CONFETTI_STORAGE_PREFIX = 'notiq_daily_goal_confetti_date_v1:';
const inMemoryBlastedKeys = new Set<string>();

/** Returns local calendar YYYY-MM-DD key so streak rollovers respect user's local midnight. */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(d);
}

/**
 * Returns the effective consecutive-day streak count:
 * - If `dailyStarClaimedDate` is recorded and is older than yesterday, the streak expired (0).
 * - Otherwise returns the current stored `streakDays` (>= 0).
 */
export function getEffectiveStreakDays(
  streakDays: number | undefined,
  dailyStarClaimedDate?: string,
  now: Date = new Date()
): number {
  const safeStreak = Math.max(0, Math.round(streakDays || 0));
  if (!dailyStarClaimedDate) {
    return safeStreak;
  }
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);
  if (dailyStarClaimedDate === todayKey || dailyStarClaimedDate === yesterdayKey) {
    return safeStreak;
  }
  return 0;
}

export interface DailyGoalMilestoneResult {
  unlockedDailyGoalToday: boolean;
  streakDays: number;
  dailyStarsCount: number;
  dailyStarClaimedDate?: string;
  bonusStars: number;
  todayKey: string;
}

/**
 * Evaluates whether completing an exercise crosses `dailyGoal` for the first time today.
 * Increments `streakDays` strictly when meeting `dailyGoal` on consecutive calendar days.
 */
export function applyDailyGoalMilestone(
  current: UserProgress,
  nextTodayCount: number,
  now: Date = new Date()
): DailyGoalMilestoneResult {
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);
  const targetGoal = Math.max(1, current.dailyGoal || 3);
  const prevClaimed = current.dailyStarClaimedDate;

  if (nextTodayCount >= targetGoal && prevClaimed !== todayKey) {
    const prevEffective = getEffectiveStreakDays(current.streakDays, prevClaimed, now);
    const nextStreakDays =
      prevClaimed === yesterdayKey
        ? Math.max(1, prevEffective) + 1
        : 1;

    return {
      unlockedDailyGoalToday: true,
      streakDays: nextStreakDays,
      dailyStarsCount: (current.dailyStarsCount || 0) + 1,
      dailyStarClaimedDate: todayKey,
      bonusStars: 3,
      todayKey,
    };
  }

  return {
    unlockedDailyGoalToday: false,
    streakDays: getEffectiveStreakDays(current.streakDays, prevClaimed, now),
    dailyStarsCount: current.dailyStarsCount || 0,
    dailyStarClaimedDate: prevClaimed,
    bonusStars: 0,
    todayKey,
  };
}

export type StreakFlameTier = 'spark' | 'ignite' | 'burning' | 'blazing' | 'legend';

export interface StreakFlameVisual {
  fontSize: number;
  tier: StreakFlameTier;
  nextMilestone: number | null;
  glowClass: string;
  muted: boolean;
}

/**
 * Progressive fire emoji sizing as consecutive-day dailyGoal streak grows:
 * 0 -> 13px | 1–2 -> 15px | 3–6 -> 17px | 7–13 -> 19px | 14+ -> 21px
 */
export function getStreakFlameVisual(streakDays: number): StreakFlameVisual {
  const days = Math.max(0, Math.round(streakDays || 0));
  if (days >= 14) {
    return {
      fontSize: 21,
      tier: 'legend',
      nextMilestone: null,
      glowClass: 'drop-shadow-[0_0_8px_rgba(245,158,11,0.85)]',
      muted: false,
    };
  }
  if (days >= 7) {
    return {
      fontSize: 19,
      tier: 'blazing',
      nextMilestone: 14,
      glowClass: 'drop-shadow-[0_0_6px_rgba(234,88,12,0.7)]',
      muted: false,
    };
  }
  if (days >= 3) {
    return {
      fontSize: 17,
      tier: 'burning',
      nextMilestone: 7,
      glowClass: 'drop-shadow-[0_0_5px_rgba(249,115,22,0.55)]',
      muted: false,
    };
  }
  if (days >= 1) {
    return {
      fontSize: 15,
      tier: 'ignite',
      nextMilestone: 3,
      glowClass: 'drop-shadow-[0_0_3px_rgba(249,115,22,0.35)]',
      muted: false,
    };
  }
  return {
    fontSize: 13,
    tier: 'spark',
    nextMilestone: 1,
    glowClass: '',
    muted: true,
  };
}

const CELEBRATION_COLORS = ['#f59e0b', '#fbbf24', '#f97316', '#f43f5e', '#10b981', '#38bdf8'];

/**
 * Fires a festive multi-cannon Confetti Blast across the screen strictly once
 * per calendar day when the student hits their daily goal for the first time today.
 */
export function launchDailyGoalConfettiBlastOnceToday(scopeId: string = 'default'): boolean {
  if (typeof window === 'undefined') return false;

  const todayKey = getLocalDateKey();
  const storageKey = `${CONFETTI_STORAGE_PREFIX}${scopeId}`;
  const memKey = `${scopeId}:${todayKey}`;

  if (inMemoryBlastedKeys.has(memKey)) {
    return false;
  }

  try {
    if (window.localStorage.getItem(storageKey) === todayKey) {
      inMemoryBlastedKeys.add(memKey);
      return false;
    }
    window.localStorage.setItem(storageKey, todayKey);
  } catch {
    // Continue with in-memory guard if localStorage is unavailable
  }

  inMemoryBlastedKeys.add(memKey);

  // Tactile & audio celebration
  triggerWebHaptic('success');
  try {
    audioManager.playFanfareSound();
  } catch {
    // Safe fallback if audio context is locked
  }

  // Respect prefers-reduced-motion accessibility preference
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
  } catch {
    // ignore
  }

  // Multi-cannon festive burst across the viewport
  try {
    // Volley 1: Left & right lower cannons converging upward
    confetti({
      particleCount: 70,
      angle: 60,
      spread: 62,
      startVelocity: 48,
      origin: { x: 0.08, y: 0.72 },
      colors: CELEBRATION_COLORS,
      zIndex: 9999,
    });
    confetti({
      particleCount: 70,
      angle: 120,
      spread: 62,
      startVelocity: 48,
      origin: { x: 0.92, y: 0.72 },
      colors: CELEBRATION_COLORS,
      zIndex: 9999,
    });

    // Volley 2: Center celebratory golden starburst
    window.setTimeout(() => {
      try {
        confetti({
          particleCount: 85,
          spread: 105,
          startVelocity: 38,
          scalar: 1.1,
          origin: { x: 0.5, y: 0.34 },
          colors: CELEBRATION_COLORS,
          zIndex: 9999,
        });
      } catch {
        // ignore
      }
    }, 220);

    // Volley 3: Twin mid-side follow-up bursts
    window.setTimeout(() => {
      try {
        confetti({
          particleCount: 45,
          angle: 72,
          spread: 55,
          startVelocity: 40,
          origin: { x: 0.22, y: 0.64 },
          colors: CELEBRATION_COLORS,
          zIndex: 9999,
        });
        confetti({
          particleCount: 45,
          angle: 108,
          spread: 55,
          startVelocity: 40,
          origin: { x: 0.78, y: 0.64 },
          colors: CELEBRATION_COLORS,
          zIndex: 9999,
        });
      } catch {
        // ignore
      }
    }, 460);
  } catch {
    // Safe fallback if canvas-confetti fails
  }

  return true;
}
