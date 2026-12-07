'use client';

import React, { useId } from 'react';
import { Star } from 'lucide-react';
import { triggerWebHaptic } from '../utils/haptics';

interface DailyGoalRingProps {
  completed: number;
  goal?: number;
  size?: number;
  isOnGradientSurface?: boolean;
  label?: string;
  actionHint?: string;
  onPress?: () => void;
  onClick?: () => void;
}

/**
 * Interactive 3-segment (or N-segment) circular daily goal indicator with
 * centered tabular exercise count, subtle breathing nudge while incomplete,
 * celebratory golden star glow when complete, and Web Vibration API haptics.
 */
export const DailyGoalRing: React.FC<DailyGoalRingProps> = ({
  completed,
  goal = 3,
  size = 136,
  isOnGradientSurface = false,
  label,
  actionHint,
  onPress,
  onClick,
}) => {
  const uid = useId().replace(/:/g, '');
  const safeGoal = Math.max(1, Math.round(goal));
  const safeCompleted = Math.max(0, Math.round(completed));
  const clampedCompleted = Math.min(safeGoal, safeCompleted);
  const isComplete = safeCompleted >= safeGoal;
  const pressHandler = onClick ?? onPress;
  const shouldBreathe = safeCompleted < safeGoal && Boolean(pressHandler);

  const strokeWidth = Math.max(9, Math.round(size * 0.088));
  const center = size / 2;
  const radius = center - strokeWidth - 6;
  const circumference = 2 * Math.PI * radius;

  // Clean angular separation between segments so each daily exercise reads as a distinct milestone
  const gapDegrees = safeGoal <= 4 ? 14 : 8;
  const segmentDegrees = 360 / safeGoal;
  const arcDegrees = Math.max(12, segmentDegrees - gapDegrees);
  const arcLength = (arcDegrees / 360) * circumference;

  const trackColor = isOnGradientSurface
    ? 'rgba(255, 255, 255, 0.24)'
    : '#e2e8f0';

  const gradId = `daily-goal-grad-${uid}`;
  const glowId = `daily-goal-glow-${uid}`;

  const ariaLabel =
    label ||
    `Daily goal progress: ${clampedCompleted} of ${safeGoal} exercises completed${
      actionHint ? `. ${actionHint}` : ''
    }`;

  const handleActivate = () => {
    triggerWebHaptic(isComplete ? 'success' : 'light');
    pressHandler?.();
  };

  return (
    <button
      type="button"
      id="daily-goal-circular-ring"
      onClick={handleActivate}
      aria-label={ariaLabel}
      title={actionHint || ariaLabel}
      className="group relative inline-flex items-center justify-center rounded-full select-none cursor-pointer transition-transform duration-150 ease-out hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/70"
      style={{ width: size, height: size }}
    >
      {/* Subtle breathing halo nudge while daily exercises remain (stops cleanly at 3/3) */}
      {shouldBreathe && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full animate-goal-halo-breathe"
          style={{
            background: isOnGradientSurface
              ? 'radial-gradient(circle, rgba(255, 255, 255, 0.34) 0%, rgba(254, 240, 138, 0.16) 58%, rgba(255, 255, 255, 0) 76%)'
              : 'radial-gradient(circle, rgba(245, 158, 11, 0.28) 0%, rgba(234, 88, 12, 0.12) 58%, rgba(245, 158, 11, 0) 76%)',
            filter: 'blur(6px)',
          }}
        />
      )}

      {/* Celebratory warm star glow behind the ring when all segments are complete */}
      {isComplete && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full transition-opacity duration-300 motion-safe:animate-pulse"
          style={{
            background:
              'radial-gradient(circle, rgba(254, 240, 138, 0.52) 0%, rgba(251, 191, 36, 0.22) 55%, rgba(251, 191, 36, 0) 76%)',
            filter: 'blur(6px)',
          }}
        />
      )}

      <div
        className={`relative flex items-center justify-center ${
          shouldBreathe ? 'animate-goal-ring-breathe' : ''
        }`}
        style={{ width: size, height: size }}
      >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeGoal}
        aria-valuenow={clampedCompleted}
        aria-label={ariaLabel}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            {isComplete ? (
              <>
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#f59e0b" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ea580c" />
              </>
            )}
          </linearGradient>

          <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {Array.from({ length: safeGoal }).map((_, index) => {
          const isFilled = index < clampedCompleted;
          // Start at 12 o'clock (-90deg), offset by half gap for symmetric balance
          const startAngle = -90 + index * segmentDegrees + gapDegrees / 2;

          return (
            <g
              key={index}
              transform={`rotate(${startAngle} ${center} ${center})`}
            >
              {/* Unfilled Track Segment */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={trackColor}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={`${arcLength} ${circumference}`}
              />

              {/* Filled Milestone Segment */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeDashoffset={isFilled ? 0 : arcLength + 2}
                filter={isComplete ? `url(#${glowId})` : undefined}
                style={{
                  opacity: isFilled ? 1 : 0,
                  transition:
                    'stroke-dashoffset 480ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease-out',
                }}
              />
            </g>
          );
        })}
      </svg>

      {/* Center Readout: Star Emblem + Tabular X / 3 Counter */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <Star
          className={`mb-0.5 transition-transform duration-200 group-hover:scale-110 ${
            isComplete
              ? 'w-5 h-5 text-yellow-200 fill-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.85)]'
              : isOnGradientSurface
                ? 'w-4 h-4 text-amber-100 fill-amber-200/80'
                : clampedCompleted > 0
                  ? 'w-4 h-4 text-amber-500 fill-amber-400'
                  : 'w-4 h-4 text-slate-300'
          }`}
        />
        <span
          className={`font-display font-black tracking-tight leading-none tabular-nums ${
            size >= 130 ? 'text-2xl' : 'text-xl'
          } ${isOnGradientSurface ? 'text-white' : 'text-slate-900'}`}
        >
          {clampedCompleted}
          <span
            className={`font-bold text-sm ${
              isOnGradientSurface ? 'text-amber-100/90' : 'text-slate-400'
            }`}
          >
            /{safeGoal}
          </span>
        </span>
        {actionHint && (
          <span
            className={`mt-1 text-[10px] font-bold leading-tight max-w-[82px] truncate ${
              isOnGradientSurface ? 'text-yellow-100' : 'text-amber-700'
            }`}
          >
            {actionHint}
          </span>
        )}
      </div>
      </div>
    </button>
  );
};
