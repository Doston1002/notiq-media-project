'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Star, Check, Trophy, Sparkles, Compass, Lock } from 'lucide-react';
import { PronunciationLevel } from '../types';
import { EXERCISES_PER_LEVEL } from '../data/pronunciationData';
import { useAppLanguage } from '../i18n';

export interface StarPathLevelMeta {
  level: PronunciationLevel;
  title: string;
  shortTitle: string;
  exampleBySound: Record<string, string>;
}

export const STAR_PATH_LEVELS: StarPathLevelMeta[] = [
  {
    level: 1,
    title: 'Faqat tovush',
    shortTitle: 'Tovush',
    exampleBySound: { R: 'R-r-r', L: 'L-l-l', S: 'S-s-s', SH: 'Sh-sh', CH: 'Ch-ch', Q: 'Q-q-q' },
  },
  {
    level: 2,
    title: 'Tovush + unli',
    shortTitle: 'Bo‘g‘in',
    exampleBySound: { R: 'RA-RO', L: 'LA-LO', S: 'SA-SO', SH: 'SHA-SHO', CH: 'CHA-CHO', Q: 'QA-QO' },
  },
  {
    level: 3,
    title: 'So‘z boshida',
    shortTitle: 'Boshida',
    exampleBySound: { R: 'Raketa', L: 'Lola', S: 'Soat', SH: 'Shar', CH: 'Choynak', Q: 'Qaldirg‘och' },
  },
  {
    level: 4,
    title: 'So‘z o‘rtasida',
    shortTitle: 'O‘rtasida',
    exampleBySound: { R: 'Arava', L: 'Olma', S: 'Asal', SH: 'Mushuk', CH: 'Kuchukcha', Q: 'Chaqmoq' },
  },
  {
    level: 5,
    title: 'So‘z oxirida',
    shortTitle: 'Oxirida',
    exampleBySound: { R: 'Anor', L: 'Fil', S: 'Tovus', SH: 'Quyosh', CH: 'Qaldirg‘och', Q: 'Qayiq' },
  },
  {
    level: 6,
    title: 'Qisqa iboralar',
    shortTitle: 'Iboralar',
    exampleBySound: { R: 'Qizil gul', L: 'Oq laylak', S: 'Sariq sabzi', SH: 'Shirin sharbat', CH: 'Chiroyli choynak', Q: 'Qora qarg‘a' },
  },
  {
    level: 7,
    title: 'To‘liq gaplar',
    shortTitle: 'Gaplar',
    exampleBySound: { R: 'Rustam...', L: 'Lola...', S: 'Salim...', SH: 'Shokir...', CH: 'Charos...', Q: 'Qodir...' },
  },
  {
    level: 8,
    title: 'Hikoyacha',
    shortTitle: 'Hikoyacha',
    exampleBySound: { R: 'Matn', L: 'Matn', S: 'Matn', SH: 'Matn', CH: 'Matn', Q: 'Matn' },
  },
];

interface SoundStarPathMapProps {
  selectedSound: string;
  soundTitle: string;
  selectedLevel: number;
  unlockedMaxLevel: number;
  completedLevels: number[];
  completedExercisesByLevel?: Record<string, string[]>;
  accuracy: number;
  onSelectLevel: (level: PronunciationLevel) => void;
  isMobile?: boolean;
  justCompletedLevel?: number | null;
}

const DESKTOP_POINTS: Record<number, { x: number; y: number; leftPct: number; topPct: number }> = {
  1: { x: 100, y: 70, leftPct: 12.5, topPct: 25 },
  2: { x: 300, y: 70, leftPct: 37.5, topPct: 25 },
  3: { x: 500, y: 70, leftPct: 62.5, topPct: 25 },
  4: { x: 700, y: 70, leftPct: 87.5, topPct: 25 },
  5: { x: 700, y: 196, leftPct: 87.5, topPct: 70 },
  6: { x: 500, y: 196, leftPct: 62.5, topPct: 70 },
  7: { x: 300, y: 196, leftPct: 37.5, topPct: 70 },
  8: { x: 100, y: 196, leftPct: 12.5, topPct: 70 },
};

const DESKTOP_SEGMENTS: { from: number; to: number; d: string }[] = [
  { from: 1, to: 2, d: 'M 100 70 C 165 44, 235 96, 300 70' },
  { from: 2, to: 3, d: 'M 300 70 C 365 44, 435 96, 500 70' },
  { from: 3, to: 4, d: 'M 500 70 C 565 44, 635 96, 700 70' },
  { from: 4, to: 5, d: 'M 700 70 C 776 70, 776 196, 700 196' },
  { from: 5, to: 6, d: 'M 700 196 C 635 170, 565 222, 500 196' },
  { from: 6, to: 7, d: 'M 500 196 C 435 170, 365 222, 300 196' },
  { from: 7, to: 8, d: 'M 300 196 C 235 170, 165 222, 100 196' },
];

const MOBILE_POINTS: Record<number, { x: number; y: number; leftPct: number; topPct: number }> = {
  1: { x: 90, y: 48, leftPct: 25, topPct: 10.9 },
  2: { x: 270, y: 48, leftPct: 75, topPct: 10.9 },
  3: { x: 270, y: 152, leftPct: 75, topPct: 34.5 },
  4: { x: 90, y: 152, leftPct: 25, topPct: 34.5 },
  5: { x: 90, y: 256, leftPct: 25, topPct: 58.2 },
  6: { x: 270, y: 256, leftPct: 75, topPct: 58.2 },
  7: { x: 270, y: 360, leftPct: 75, topPct: 81.8 },
  8: { x: 90, y: 360, leftPct: 25, topPct: 81.8 },
};

const MOBILE_SEGMENTS: { from: number; to: number; d: string }[] = [
  { from: 1, to: 2, d: 'M 90 48 C 145 30, 215 66, 270 48' },
  { from: 2, to: 3, d: 'M 270 48 C 334 48, 334 152, 270 152' },
  { from: 3, to: 4, d: 'M 270 152 C 215 134, 145 170, 90 152' },
  { from: 4, to: 5, d: 'M 90 152 C 26 152, 26 256, 90 256' },
  { from: 5, to: 6, d: 'M 90 256 C 145 238, 215 274, 270 256' },
  { from: 6, to: 7, d: 'M 270 256 C 334 256, 334 360, 270 360' },
  { from: 7, to: 8, d: 'M 270 360 C 215 342, 145 378, 90 360' },
];

export const SoundStarPathMap: React.FC<SoundStarPathMapProps> = ({
  selectedSound,
  soundTitle,
  selectedLevel,
  unlockedMaxLevel,
  completedLevels,
  completedExercisesByLevel = {},
  accuracy,
  onSelectLevel,
  isMobile = false,
  justCompletedLevel = null,
}) => {
  const { t } = useAppLanguage();
  const localizedLevels = useMemo(() => {
    const raw = t('talaffuz.levelNames', { returnObjects: true });
    const names = Array.isArray(raw) ? (raw as string[]) : [];
    return STAR_PATH_LEVELS.map((item, idx) => {
      const full = names[idx] || item.title;
      const short = full.includes(':') ? full.split(':').slice(1).join(':').trim() : full;
      return { ...item, title: full, shortTitle: short };
    });
  }, [t]);

  const completedSet = new Set(completedLevels);
  const completedCount = completedSet.size;
  const isAllMastered = completedCount >= 8;
  const masteryPercent = Math.round((completedCount / 8) * 100);

  const isSegmentLit = (from: number, to: number) =>
    completedSet.has(from) && (completedSet.has(to) || to <= unlockedMaxLevel);

  const renderNode = (
    item: StarPathLevelMeta,
    point: { leftPct: number; topPct: number },
    compact: boolean
  ) => {
    const isCompleted = completedSet.has(item.level);
    const isLocked = !isCompleted && item.level > unlockedMaxLevel;
    const isActive = selectedLevel === item.level && !isLocked;
    const isFinal = item.level === 8;
    const isCelebrating = justCompletedLevel === item.level;
    const levelDoneCount = isCompleted
      ? EXERCISES_PER_LEVEL
      : Math.min(EXERCISES_PER_LEVEL, (completedExercisesByLevel[String(item.level)] || []).length);

    return (
      <div
        key={item.level}
        style={{ left: `${point.leftPct}%`, top: `${point.topPct}%` }}
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
      >
        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            if (!isLocked) onSelectLevel(item.level);
          }}
          aria-current={isActive ? 'step' : undefined}
          aria-disabled={isLocked}
          aria-label={`${item.title} (${isCompleted ? '3/3' : isLocked ? t('common.locked') : `${levelDoneCount}/3`})`}
          title={item.title}
          className={`group relative flex items-center justify-center rounded-full transition-transform duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/70 ${
            compact ? 'w-12 h-12' : 'w-13 h-13'
          } ${
            isLocked
              ? 'bg-slate-100 text-slate-400 border-2 border-slate-200 cursor-not-allowed opacity-75'
              : isActive
              ? isCompleted
                ? 'bg-amber-500 text-white ring-4 ring-slate-900 shadow-lg scale-110 cursor-pointer'
                : 'bg-slate-900 text-amber-300 ring-4 ring-amber-300 shadow-lg scale-110 cursor-pointer'
              : isCompleted
              ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white border-2 border-amber-200 shadow-md hover:scale-108 cursor-pointer'
              : 'bg-white text-amber-600 border-2 border-amber-300 hover:border-amber-500 shadow-xs hover:scale-106 cursor-pointer'
          } ${isCelebrating ? 'scale-115' : ''}`}
        >
          {isLocked ? (
            <Lock className={`${compact ? 'w-4.5 h-4.5' : 'w-5 h-5'} text-slate-400`} />
          ) : isFinal ? (
            <Trophy
              className={`${compact ? 'w-5 h-5' : 'w-5.5 h-5.5'} transition-transform duration-200 ${
                isCompleted ? 'text-white fill-amber-200/40' : isActive ? 'text-amber-300' : 'text-amber-500'
              }`}
            />
          ) : (
            <Star
              className={`${compact ? 'w-5 h-5' : 'w-5.5 h-5.5'} transition-transform duration-200 ${
                isCompleted
                  ? 'text-white fill-white'
                  : isActive
                  ? 'text-amber-300 fill-amber-300/30'
                  : 'text-amber-400 fill-amber-100'
              }`}
            />
          )}

          <span
            className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-extrabold tabular-nums flex items-center justify-center border-2 border-white shadow-xs ${
              isCompleted
                ? 'bg-emerald-600 text-white'
                : isActive
                ? 'bg-amber-500 text-white'
                : isLocked
                ? 'bg-slate-200 text-slate-500'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isCompleted ? <Check className="w-3 h-3 stroke-[3]" /> : item.level}
          </span>
        </button>

        <div className={`mt-1.5 text-center pointer-events-none ${compact ? 'w-28' : 'w-32'}`}>
          <div
            className={`text-xs font-bold leading-tight truncate ${
              isLocked
                ? 'text-slate-400'
                : isActive
                ? 'text-slate-900'
                : isCompleted
                ? 'text-amber-900'
                : 'text-slate-700'
            }`}
          >
            <span className="tabular-nums">{item.level}.</span> {item.shortTitle}
          </div>
          <div
            className={`text-[11px] leading-tight truncate mt-0.5 tabular-nums ${
              isLocked
                ? 'text-slate-400'
                : isActive
                ? 'text-amber-700 font-semibold'
                : isCompleted
                ? 'text-emerald-700 font-medium'
                : 'text-amber-700 font-medium'
            }`}
          >
            {isCompleted
              ? `3/3 · ${t('common.completed')}`
              : isLocked
              ? t('common.locked')
              : `${levelDoneCount}/${EXERCISES_PER_LEVEL} · ${t('common.unlocked')}`}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label={`${selectedSound} — ${t('talaffuz.stagePathTitle')}`}
      className="bg-white rounded-3xl border border-amber-200/80 shadow-xs overflow-hidden"
    >
      <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-3.5 sm:pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-600 shrink-0" />
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-snug">
              {selectedSound} ({t('common.soundSuffix')}) — {t('talaffuz.stagePathTitle')}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-medium">
            <span>{soundTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-amber-800 font-semibold">
              {completedCount}/8 ({masteryPercent}%)
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{t('common.accuracy')}: {accuracy}%</span>
          </div>
        </div>

        <div className={`flex items-center gap-4 shrink-0 ${isMobile ? 'w-full' : 'w-full sm:w-auto'}`}>
          <div className={isMobile ? 'w-full' : 'w-full sm:w-40'}>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
              <span>{t('common.level')}</span>
              <span className="tabular-nums text-amber-700 font-bold">{completedCount}/8</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-amber-100/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                style={{ width: `${masteryPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {isAllMastered && (
        <div className="mx-5 mt-4 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-950">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold leading-snug">
            {t('talaffuz.soundMastered')} ({selectedSound})
          </p>
        </div>
      )}

      <div className="px-3 sm:px-5 py-4 bg-gradient-to-b from-amber-50/30 via-white to-amber-50/20">
        {!isMobile && (
          <div className="hidden sm:block relative w-full h-[280px] select-none">
            <svg
              viewBox="0 0 800 280"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {DESKTOP_SEGMENTS.map((seg) => {
                const lit = isSegmentLit(seg.from, seg.to);
                return (
                  <g key={`${seg.from}-${seg.to}`}>
                    <path
                      d={seg.d}
                      fill="none"
                      stroke={lit ? '#fde68a' : '#e2e8f0'}
                      strokeWidth={lit ? 10 : 6}
                      strokeLinecap="round"
                      strokeDasharray={lit ? undefined : '8 10'}
                      className="transition-colors duration-300"
                    />
                    {lit && (
                      <path
                        d={seg.d}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        className="transition-colors duration-300"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {localizedLevels.map((item) =>
              renderNode(item, DESKTOP_POINTS[item.level], false)
            )}
          </div>
        )}

        <div className={`${isMobile ? 'block' : 'block sm:hidden'} relative w-full h-[440px] select-none`}>
          <svg
            viewBox="0 0 360 440"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {MOBILE_SEGMENTS.map((seg) => {
              const lit = isSegmentLit(seg.from, seg.to);
              return (
                <g key={`m-${seg.from}-${seg.to}`}>
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={lit ? '#fde68a' : '#e2e8f0'}
                    strokeWidth={lit ? 9 : 5}
                    strokeLinecap="round"
                    strokeDasharray={lit ? undefined : '7 9'}
                  />
                  {lit && (
                    <path
                      d={seg.d}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {localizedLevels.map((item) =>
            renderNode(item, MOBILE_POINTS[item.level], true)
          )}
        </div>
      </div>

      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            {t('common.completed')}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-amber-300 inline-block" />
            {t('common.inProgress')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            {t('common.locked')}
          </span>
        </div>
        <span className="tabular-nums font-semibold text-slate-700">
          {t('common.level')}: {selectedLevel}
        </span>
      </div>
    </section>
  );
};
