'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StudentActivityEvent, StudentActivityType } from '../types';
import {
  Activity,
  Volume2,
  ClipboardCheck,
  Wind,
  BookOpen,
  CheckCircle2,
  Crown,
  Sparkles,
  Puzzle,
  Clock,
  Star,
} from 'lucide-react';

interface StudentLiveActivityFeedProps {
  activities: StudentActivityEvent[];
  studentName: string;
  isOnline?: boolean;
  maxItems?: number;
  compact?: boolean;
  emptyHint?: string;
}

function getActivityVisual(type: StudentActivityType): {
  icon: React.ReactNode;
  badgeBg: string;
  badgeText: string;
  label: string;
} {
  switch (type) {
    case 'pronunciation':
      return {
        icon: <Volume2 className="w-4 h-4" />,
        badgeBg: 'bg-rose-50 border-rose-200',
        badgeText: 'text-rose-700',
        label: 'Talaffuz',
      };
    case 'diagnostic':
      return {
        icon: <ClipboardCheck className="w-4 h-4" />,
        badgeBg: 'bg-indigo-50 border-indigo-200',
        badgeText: 'text-indigo-700',
        label: 'Diagnostika',
      };
    case 'warmup':
      return {
        icon: <Wind className="w-4 h-4" />,
        badgeBg: 'bg-sky-50 border-sky-200',
        badgeText: 'text-sky-700',
        label: 'Qizdirish',
      };
    case 'story':
      return {
        icon: <BookOpen className="w-4 h-4" />,
        badgeBg: 'bg-violet-50 border-violet-200',
        badgeText: 'text-violet-700',
        label: 'Hikoya',
      };
    case 'assignment':
      return {
        icon: <CheckCircle2 className="w-4 h-4" />,
        badgeBg: 'bg-emerald-50 border-emerald-200',
        badgeText: 'text-emerald-700',
        label: 'Uyga vazifa',
      };
    case 'mastery':
      return {
        icon: <Crown className="w-4 h-4" />,
        badgeBg: 'bg-amber-50 border-amber-300',
        badgeText: 'text-amber-700',
        label: 'Notiq Ustasi',
      };
    case 'ai_practice':
      return {
        icon: <Sparkles className="w-4 h-4" />,
        badgeBg: 'bg-purple-50 border-purple-200',
        badgeText: 'text-purple-700',
        label: 'AI Mashq',
      };
    case 'exercise':
    default:
      return {
        icon: <Puzzle className="w-4 h-4" />,
        badgeBg: 'bg-teal-50 border-teal-200',
        badgeText: 'text-teal-700',
        label: 'Mashq',
      };
  }
}

export function formatActivityClock(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 45) return 'Hozirgina';
  if (diffSec < 3600) return `${Math.max(1, Math.floor(diffSec / 60))} daqiqa oldin`;
  const date = new Date(ts);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  if (isToday) {
    return `Bugun, ${date.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return date.toLocaleString('uz-UZ', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const StudentLiveActivityFeed: React.FC<StudentLiveActivityFeedProps> = ({
  activities,
  studentName,
  isOnline = false,
  maxItems = 15,
  compact = false,
  emptyHint,
}) => {
  const visible = activities.slice(0, maxItems);

  return (
    <div
      className={`bg-white rounded-3xl border border-slate-200 ${
        compact ? 'p-4 sm:p-5 space-y-3' : 'p-4 sm:p-6 space-y-4'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
            <Activity className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
              Real vaqtdagi bajarilgan jarayonlar
            </h3>
            <p className="text-[11px] text-slate-500 truncate">
              {studentName} bajargan har bir mashq darhol shu yerda aks etadi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
              isOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
              }`}
            />
            <span>{isOnline ? 'Hozir onlayn' : 'Oflayn'}</span>
          </span>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full tabular-nums">
            {activities.length} ta
          </span>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-1">
          <p className="text-xs font-bold text-slate-700">
            Hozircha bajarilgan jarayonlar qayd etilmagan
          </p>
          <p className="text-[11px] text-slate-500 max-w-md mx-auto leading-relaxed">
            {emptyHint ||
              `${studentName} o‘z kabinetida talaffuz, diagnostika, hikoya yoki so‘z mashqini bajargani zahoti natija shu yerda real vaqtda ko‘rinadi.`}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {visible.map((act) => {
            const visual = getActivityVisual(act.type);
            return (
              <div
                key={act.id}
                className="p-3 sm:p-3.5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 border border-slate-200/80 transition-colors flex items-start gap-3"
              >
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${visual.badgeBg} ${visual.badgeText}`}
                >
                  {visual.icon}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${visual.badgeBg} ${visual.badgeText}`}
                      >
                        {visual.label}
                      </span>
                      {act.targetSound && (
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800">
                          «{act.targetSound}»
                        </span>
                      )}
                      {typeof act.level === 'number' && (
                        <span className="text-[10px] font-bold text-slate-600 tabular-nums">
                          {act.level}-bosqich
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400 shrink-0 tabular-nums">
                      <Clock className="w-3 h-3 shrink-0" />
                      {formatActivityClock(act.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    {act.title}
                  </p>
                  {act.detail && (
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">
                      {act.detail}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {typeof act.isSuccess === 'boolean' && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          act.isSuccess
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {act.isSuccess ? '✓ Muvaffaqiyatli' : '↻ Qayta mashq'}
                      </span>
                    )}
                    {typeof act.score === 'number' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 tabular-nums">
                        Natija: {act.score}%
                      </span>
                    )}
                    {typeof act.starsEarned === 'number' && act.starsEarned > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 tabular-nums">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        +{act.starsEarned}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
