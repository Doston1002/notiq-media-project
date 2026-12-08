'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, Crown, Star, Trophy } from 'lucide-react';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';

export type CelebrationVariant = 'exercise' | 'level' | 'badge';

export interface CelebrationEvent {
  id: number;
  variant: CelebrationVariant;
  starsEarned: number;
  title?: string;
  subtitle?: string;
  badgeLabel?: string;
}

interface ExerciseCelebrationOverlayProps {
  event: CelebrationEvent | null;
  onComplete: (eventId: number) => void;
}

const DEFAULT_TITLES: Record<AppLanguage, Record<CelebrationVariant, string>> = {
  uz: {
    exercise: 'Barakalla!',
    level: 'Bosqich zabt etildi!',
    badge: 'Yangi nishon ochildi!',
  },
  ru: {
    exercise: 'Отлично!',
    level: 'Этап пройден!',
    badge: 'Новый значок открыт!',
  },
  en: {
    exercise: 'Great job!',
    level: 'Stage completed!',
    badge: 'New badge unlocked!',
  },
  kaa: {
    exercise: 'Жарайсың!',
    level: 'Басқыш бағындырылды!',
    badge: 'Жаңа белги ашылды!',
  },
};

const STAR_UNIT: Record<AppLanguage, string> = {
  uz: 'yulduz',
  ru: 'звёзд',
  en: 'stars',
  kaa: 'жулдыз',
};

interface ParabolicParticleConfig {
  id: number;
  tx: number;
  apexY: number;
  dropY: number;
  rot: number;
  delayMs: number;
  size: number;
  color: string;
}

/**
 * Primary hero star trajectories with ballistic parabolic launch + gravity drop.
 * Tighter stagger delays (0..68ms) keep motion cohesive at 60 FPS.
 */
const HERO_STAR_PARTICLES: ParabolicParticleConfig[] = [
  { id: 1, tx: -124, apexY: -98, dropY: 36, rot: -175, delayMs: 0, size: 19, color: '#f59e0b' },
  { id: 2, tx: -78, apexY: -146, dropY: 44, rot: 155, delayMs: 28, size: 22, color: '#fbbf24' },
  { id: 3, tx: -26, apexY: -168, dropY: 48, rot: -125, delayMs: 14, size: 17, color: '#fde047' },
  { id: 4, tx: 30, apexY: -166, dropY: 46, rot: 170, delayMs: 42, size: 21, color: '#f59e0b' },
  { id: 5, tx: 84, apexY: -140, dropY: 42, rot: -150, delayMs: 22, size: 20, color: '#10b981' },
  { id: 6, tx: 126, apexY: -94, dropY: 36, rot: 190, delayMs: 52, size: 18, color: '#fbbf24' },
  { id: 7, tx: -144, apexY: -54, dropY: 32, rot: -195, delayMs: 62, size: 16, color: '#38bdf8' },
  { id: 8, tx: 144, apexY: -52, dropY: 32, rot: 185, delayMs: 48, size: 16, color: '#fb923c' },
];

/**
 * Fast inner spark micro-stars that create 2-tier ballistic depth without CSS blur/filter cost.
 */
const SPARK_STAR_PARTICLES: ParabolicParticleConfig[] = [
  { id: 101, tx: -62, apexY: -86, dropY: 20, rot: 110, delayMs: 18, size: 12, color: '#fde047' },
  { id: 102, tx: 64, apexY: -88, dropY: 20, rot: -115, delayMs: 32, size: 12, color: '#f59e0b' },
  { id: 103, tx: -98, apexY: -44, dropY: 16, rot: -95, delayMs: 44, size: 11, color: '#10b981' },
  { id: 104, tx: 98, apexY: -42, dropY: 16, rot: 105, delayMs: 38, size: 11, color: '#38bdf8' },
  { id: 105, tx: -18, apexY: -118, dropY: 24, rot: 135, delayMs: 56, size: 11, color: '#fbbf24' },
  { id: 106, tx: 22, apexY: -116, dropY: 24, rot: -130, delayMs: 64, size: 11, color: '#fb923c' },
];

const pendingConfettiTimers = new Set<number>();

function clearPendingConfettiTimers(): void {
  if (typeof window === 'undefined') return;
  for (const timerId of pendingConfettiTimers) {
    window.clearTimeout(timerId);
  }
  pendingConfettiTimers.clear();
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Fires physics-synchronized star confetti bursts calibrated for steady 60 FPS.
 * Cancels stale secondary bursts if triggered rapidly back-to-back.
 */
export function fireStarConfettiBurst(intensity: CelebrationVariant = 'exercise'): void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return;

  clearPendingConfettiTimers();
  const palette = ['#f59e0b', '#fde047', '#10b981', '#38bdf8', '#fb923c'];

  try {
    if (intensity === 'exercise') {
      confetti({
        particleCount: 22,
        spread: 58,
        startVelocity: 38,
        gravity: 1.08,
        decay: 0.91,
        scalar: 0.88,
        ticks: 86,
        origin: { x: 0.5, y: 0.66 },
        shapes: ['star', 'circle'],
        colors: palette,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
      return;
    }

    if (intensity === 'level') {
      confetti({
        particleCount: 40,
        spread: 76,
        startVelocity: 44,
        gravity: 1.06,
        decay: 0.91,
        scalar: 1,
        ticks: 102,
        origin: { x: 0.5, y: 0.62 },
        shapes: ['star', 'circle'],
        colors: palette,
        disableForReducedMotion: true,
        zIndex: 9999,
      });
      const tid = window.setTimeout(() => {
        pendingConfettiTimers.delete(tid);
        confetti({
          particleCount: 18,
          angle: 62,
          spread: 48,
          startVelocity: 40,
          gravity: 1.08,
          decay: 0.91,
          ticks: 92,
          origin: { x: 0.18, y: 0.68 },
          shapes: ['star'],
          colors: ['#f59e0b', '#fde047', '#ffffff'],
          disableForReducedMotion: true,
          zIndex: 9999,
        });
        confetti({
          particleCount: 18,
          angle: 118,
          spread: 48,
          startVelocity: 40,
          gravity: 1.08,
          decay: 0.91,
          ticks: 92,
          origin: { x: 0.82, y: 0.68 },
          shapes: ['star'],
          colors: ['#f59e0b', '#fde047', '#10b981'],
          disableForReducedMotion: true,
          zIndex: 9999,
        });
      }, 135);
      pendingConfettiTimers.add(tid);
      return;
    }

    // 'badge' (highest intensity: synchronized parabolic fountain + tight side cannons)
    confetti({
      particleCount: 54,
      spread: 88,
      startVelocity: 48,
      gravity: 1.06,
      decay: 0.91,
      scalar: 1.08,
      ticks: 112,
      origin: { x: 0.5, y: 0.58 },
      shapes: ['star', 'circle'],
      colors: ['#f59e0b', '#fde047', '#10b981', '#4f46e5', '#ffffff'],
      disableForReducedMotion: true,
      zIndex: 9999,
    });
    const tid = window.setTimeout(() => {
      pendingConfettiTimers.delete(tid);
      confetti({
        particleCount: 24,
        angle: 60,
        spread: 54,
        startVelocity: 44,
        gravity: 1.08,
        decay: 0.91,
        ticks: 100,
        origin: { x: 0.14, y: 0.7 },
        shapes: ['star', 'circle'],
        colors: ['#f59e0b', '#fde047', '#ffffff'],
        disableForReducedMotion: true,
        zIndex: 9999,
      });
      confetti({
        particleCount: 24,
        angle: 120,
        spread: 54,
        startVelocity: 44,
        gravity: 1.08,
        decay: 0.91,
        ticks: 100,
        origin: { x: 0.86, y: 0.7 },
        shapes: ['star', 'circle'],
        colors: ['#f59e0b', '#fde047', '#10b981'],
        disableForReducedMotion: true,
        zIndex: 9999,
      });
    }, 145);
    pendingConfettiTimers.add(tid);
  } catch {
    // ignore canvas-confetti edge cases in headless contexts
  }
}

export const ExerciseCelebrationOverlay: React.FC<ExerciseCelebrationOverlayProps> = ({
  event,
  onComplete,
}) => {
  const { lang } = useAppLanguage();

  useEffect(() => {
    if (!event) return;
    fireStarConfettiBurst(event.variant);

    const durationMs = event.variant === 'exercise' ? 1360 : 1860;
    const timer = window.setTimeout(() => {
      onComplete(event.id);
    }, durationMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [event, onComplete]);

  if (!event) return null;

  const isElevated = event.variant !== 'exercise';
  const heading = event.title || DEFAULT_TITLES[lang][event.variant];
  const starUnit = STAR_UNIT[lang];
  const heroParticles = isElevated ? HERO_STAR_PARTICLES : HERO_STAR_PARTICLES.slice(0, 6);
  const sparkParticles = isElevated ? SPARK_STAR_PARTICLES : SPARK_STAR_PARTICLES.slice(0, 4);

  return (
    <div
      key={event.id}
      aria-live="polite"
      aria-atomic="true"
      className="fixed inset-0 z-[75] pointer-events-none flex items-center justify-center px-4"
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Expanding golden radial glow halo (GPU scale3d only) */}
        <div
          aria-hidden="true"
          className={`absolute rounded-full pointer-events-none animate-celebration-halo ${
            isElevated
              ? 'w-72 h-72 bg-radial from-amber-300/65 via-yellow-200/30 to-transparent'
              : 'w-56 h-56 bg-radial from-amber-300/55 via-amber-100/20 to-transparent'
          }`}
        />

        {/* Expanding shockwave light ring */}
        <div
          aria-hidden="true"
          className={`absolute rounded-full border-2 pointer-events-none animate-celebration-ripple ${
            event.variant === 'badge'
              ? 'w-44 h-44 border-amber-400/80'
              : event.variant === 'level'
                ? 'w-40 h-40 border-emerald-400/75'
                : 'w-32 h-32 border-amber-400/70'
          }`}
        />

        {/* Two-tier parabolic ballistic flying stars (zero per-particle CSS filters) */}
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          {heroParticles.map((p) => (
            <span
              key={p.id}
              className="absolute animate-star-flight"
              style={
                {
                  '--tx': `${p.tx}px`,
                  '--apex-y': `${p.apexY}px`,
                  '--drop-y': `${p.dropY}px`,
                  '--rot': `${p.rot}deg`,
                  '--delay': `${p.delayMs}ms`,
                } as React.CSSProperties
              }
            >
              <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                <path d="M12 2l2.92 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 7.08-1.01L12 2z" />
              </svg>
            </span>
          ))}

          {sparkParticles.map((s) => (
            <span
              key={s.id}
              className="absolute animate-star-spark"
              style={
                {
                  '--tx': `${s.tx}px`,
                  '--apex-y': `${s.apexY}px`,
                  '--drop-y': `${s.dropY}px`,
                  '--rot': `${s.rot}deg`,
                  '--delay': `${s.delayMs}ms`,
                } as React.CSSProperties
              }
            >
              <svg width={s.size} height={s.size} viewBox="0 0 24 24" fill={s.color}>
                <path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" />
              </svg>
            </span>
          ))}
        </div>

        {/* Damped-Spring Badge Reveal Card (no heavy backdrop-blur during animation) */}
        <div
          className={`relative overflow-hidden rounded-3xl border bg-white shadow-xl px-6 py-4 flex items-center gap-4 max-w-sm ${
            event.variant === 'badge'
              ? 'border-amber-300 shadow-amber-500/20 animate-celebration-badge-long'
              : event.variant === 'level'
                ? 'border-emerald-300 shadow-emerald-500/20 animate-celebration-badge-long'
                : 'border-amber-200 shadow-amber-500/15 animate-celebration-badge'
          }`}
        >
          {/* Synchronized single-pass metallic sheen sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-amber-200/60 to-transparent animate-celebration-sheen"
          />

          {/* Medallion emblem with rotating rays + staggered 55ms spring pop */}
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="absolute -inset-2 w-[72px] h-[72px] animate-mastery-rays opacity-75"
            >
              <g transform="translate(40,40)">
                {Array.from({ length: 12 }).map((_, idx) => (
                  <polygon
                    key={idx}
                    points="0,-38 3,-22 -3,-22"
                    fill={
                      event.variant === 'level'
                        ? idx % 2 === 0
                          ? 'rgba(16,185,129,0.34)'
                          : 'rgba(251,191,36,0.22)'
                        : idx % 2 === 0
                          ? 'rgba(245,158,11,0.38)'
                          : 'rgba(253,224,71,0.22)'
                    }
                    transform={`rotate(${idx * 30})`}
                  />
                ))}
              </g>
            </svg>

            <div
              className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center shadow-md border-2 border-white animate-celebration-emblem ${
                event.variant === 'badge'
                  ? 'bg-gradient-to-br from-amber-400 via-yellow-400 to-orange-500 text-amber-950'
                  : event.variant === 'level'
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                    : 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
              }`}
            >
              {event.variant === 'badge' ? (
                <Crown className="w-6 h-6 fill-current" />
              ) : event.variant === 'level' ? (
                <Trophy className="w-6 h-6" />
              ) : (
                <Star className="w-6 h-6 fill-current" />
              )}
            </div>
          </div>

          {/* Crisp Text & Tabular Star Readout */}
          <div className="relative z-10 min-w-0 text-left">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display font-bold text-base text-slate-900 leading-tight">
                {heading}
              </span>
              {event.starsEarned > 0 && (
                <span className="text-sm font-extrabold text-amber-600 tabular-nums whitespace-nowrap">
                  +{event.starsEarned} {starUnit}
                </span>
              )}
            </div>
            {(event.subtitle || event.badgeLabel) && (
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                {event.badgeLabel && (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>{event.badgeLabel}</span>
                  </span>
                )}
                {event.badgeLabel && event.subtitle && <span aria-hidden="true">·</span>}
                {event.subtitle && <span className="truncate">{event.subtitle}</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
