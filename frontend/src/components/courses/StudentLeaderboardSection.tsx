'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  Crown,
  Medal,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import {
  LeaderboardSortDir,
  LeaderboardSortKey,
  sortLeaderboardEntries,
  StudentLeaderboardEntry,
} from './courseMasteryAnalytics';
import { PresenceAvatarDot } from '../StudentPresenceIndicator';

interface StudentLeaderboardSectionProps {
  lang: AppLanguage;
  entries: StudentLeaderboardEntry[];
  periodLabel?: string;
  isFiltered?: boolean;
  onResetFilter?: () => void;
  onOpenStudent: (studentId: string) => void;
}

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    podiumTitle: string;
    colRank: string;
    colStudent: string;
    colStars: string;
    colActivity: string;
    colActiveDays: string;
    colAccuracy: string;
    starsUnit: string;
    exercisesUnit: string;
    daysUnit: string;
    lessonsUnit: string;
    emptyTitle: string;
    emptyFiltered: string;
    resetBtn: string;
    totalStarsLabel: string;
    totalActivityLabel: string;
  }
> = {
  uz: {
    title: 'O‘quvchilar yulduzlar va faollik reytingi',
    subtitle: 'Joriy filtrlar asosida eng faol peshqadamlar va saralanadigan natijalar jadvali.',
    podiumTitle: 'Top-3 peshqadamlar',
    colRank: '#',
    colStudent: 'O‘quvchi',
    colStars: 'Yulduzlar',
    colActivity: 'Faollik',
    colActiveDays: 'Faol kun',
    colAccuracy: 'Aniqlik',
    starsUnit: 'yulduz',
    exercisesUnit: 'mashq',
    daysUnit: 'kun',
    lessonsUnit: 'dars',
    emptyTitle: 'Reyting ko‘rinishi uchun o‘quvchilar qo‘shilib mashq bajarishi kerak.',
    emptyFiltered: 'Tanlangan sinf, o‘quvchi yoki sana oralig‘i bo‘yicha natija topilmadi.',
    resetBtn: 'Filtrlarni tozalash',
    totalStarsLabel: 'Jami yulduz',
    totalActivityLabel: 'Jami faollik',
  },
  ru: {
    title: 'Рейтинг звёзд и активности учеников',
    subtitle: 'Топ-3 лидера и сортируемая таблица результатов по текущим фильтрам.',
    podiumTitle: 'Топ-3 лидера',
    colRank: '#',
    colStudent: 'Ученик',
    colStars: 'Звёзды',
    colActivity: 'Активность',
    colActiveDays: 'Акт. дней',
    colAccuracy: 'Точность',
    starsUnit: 'звёзд',
    exercisesUnit: 'упр.',
    daysUnit: 'дн.',
    lessonsUnit: 'ур.',
    emptyTitle: 'Рейтинг заполнится после того, как ученики начнут выполнять задания.',
    emptyFiltered: 'По выбранному классу, ученику или периоду записей не найдено.',
    resetBtn: 'Сбросить фильтры',
    totalStarsLabel: 'Всего звёзд',
    totalActivityLabel: 'Всего упр.',
  },
  en: {
    title: 'Student Stars & Activity Leaderboard',
    subtitle: 'Top-3 leaders and sortable performance table synced with active studio filters.',
    podiumTitle: 'Top 3 Leaders',
    colRank: '#',
    colStudent: 'Student',
    colStars: 'Stars',
    colActivity: 'Activity',
    colActiveDays: 'Active Days',
    colAccuracy: 'Accuracy',
    starsUnit: 'stars',
    exercisesUnit: 'drills',
    daysUnit: 'days',
    lessonsUnit: 'lessons',
    emptyTitle: 'Leaderboard will populate once students complete exercises.',
    emptyFiltered: 'No students matched the active class, student, or date filter.',
    resetBtn: 'Reset filters',
    totalStarsLabel: 'Total stars',
    totalActivityLabel: 'Total activity',
  },
  kaa: {
    title: 'Оқыўшылар жулдызлар ҳәм белсендилик рейтинги',
    subtitle: 'Ағымдағы фильтрлер бойынша Топ-3 алдыңғылар ҳәм сараланатуғын кесте.',
    podiumTitle: 'Топ-3 алдыңғылар',
    colRank: '#',
    colStudent: 'Оқыўшы',
    colStars: 'Жулдызлар',
    colActivity: 'Белсендилик',
    colActiveDays: 'Белсенди күн',
    colAccuracy: 'Анықлық',
    starsUnit: 'жулдыз',
    exercisesUnit: 'шынығыў',
    daysUnit: 'күн',
    lessonsUnit: 'сабақ',
    emptyTitle: 'Рейтинг оқыўшылар шынығыўларды орынлағаннан соң көринеди.',
    emptyFiltered: 'Танланған класс, оқыўшы ямаса дәўир бойынша нәтийже табылмады.',
    resetBtn: 'Фильтрлерди тазалаў',
    totalStarsLabel: 'Жәми жулдыз',
    totalActivityLabel: 'Жәми белсендилик',
  },
};

function accuracyTone(pct: number): string {
  if (pct >= 80) return 'text-emerald-700';
  if (pct >= 50) return 'text-amber-700';
  return 'text-rose-700';
}

function accuracyBarColor(pct: number): string {
  if (pct >= 80) return 'bg-emerald-600';
  if (pct >= 50) return 'bg-amber-500';
  return 'bg-rose-500';
}

export const StudentLeaderboardSection: React.FC<StudentLeaderboardSectionProps> = ({
  lang,
  entries,
  periodLabel,
  isFiltered = false,
  onResetFilter,
  onOpenStudent,
}) => {
  const copy = COPY[lang] || COPY.uz;
  const [sortKey, setSortKey] = useState<LeaderboardSortKey>('stars');
  const [sortDir, setSortDir] = useState<LeaderboardSortDir>('desc');

  const topThree = useMemo(() => entries.slice(0, 3), [entries]);
  const sortedRows = useMemo(
    () => sortLeaderboardEntries(entries, sortKey, sortDir),
    [entries, sortKey, sortDir]
  );

  const totals = useMemo(() => {
    let stars = 0;
    let activity = 0;
    for (const e of entries) {
      stars += e.stars;
      activity += e.activityCount;
    }
    return { stars, activity };
  }, [entries]);

  const handleSort = (key: LeaderboardSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const renderSortIcon = (key: LeaderboardSortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="w-3 h-3 text-slate-400" />;
    return sortDir === 'desc' ? (
      <ArrowDown className="w-3 h-3 text-emerald-700" />
    ) : (
      <ArrowUp className="w-3 h-3 text-emerald-700" />
    );
  };

  return (
    <section className="bg-white rounded-2xl p-5 border border-slate-200 space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {copy.title}
              {periodLabel ? ` · ${periodLabel}` : ''}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{copy.subtitle}</p>
        </div>

        {entries.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums shrink-0">
            <span>
              {copy.totalStarsLabel}:{' '}
              <strong className="text-amber-700 font-extrabold">{totals.stars}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {copy.totalActivityLabel}:{' '}
              <strong className="text-slate-900 font-extrabold">{totals.activity}</strong>
            </span>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center gap-2.5 text-center text-xs text-slate-500">
          <span>{isFiltered ? copy.emptyFiltered : copy.emptyTitle}</span>
          {isFiltered && onResetFilter && (
            <button
              type="button"
              onClick={onResetFilter}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer"
            >
              {copy.resetBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Top-3 Podium Highlight Strip */}
          {topThree.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-500">{copy.podiumTitle}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {topThree.map((entry, idx) => {
                  const isFirst = idx === 0;
                  const isSecond = idx === 1;
                  const cardBorder = isFirst
                    ? 'border-amber-300 bg-amber-50/40'
                    : isSecond
                      ? 'border-slate-300 bg-slate-50/70'
                      : 'border-orange-200 bg-orange-50/30';
                  const rankColor = isFirst
                    ? 'text-amber-700'
                    : isSecond
                      ? 'text-slate-600'
                      : 'text-orange-700';

                  return (
                    <button
                      key={entry.studentId}
                      type="button"
                      onClick={() => onOpenStudent(entry.studentId)}
                      className={`text-left rounded-xl p-3.5 border ${cardBorder} hover:border-emerald-400 transition-colors cursor-pointer flex flex-col justify-between gap-3`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="relative text-xl shrink-0">
                            <span>{entry.avatar}</span>
                            {entry.isOnline && <PresenceAvatarDot isOnline={true} />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900 truncate">
                              {entry.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate tabular-nums">
                              {entry.grade} · {entry.activeDays} {copy.daysUnit}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 text-xs font-black tabular-nums shrink-0 ${rankColor}`}
                        >
                          {isFirst ? (
                            <Crown className="w-4 h-4 text-amber-500" />
                          ) : (
                            <Medal className="w-3.5 h-3.5" />
                          )}
                          <span>#{entry.rank}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1 font-extrabold text-amber-700">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          <span>{entry.stars}</span>
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600">
                          {entry.activityCount} {copy.exercisesUnit}
                        </span>
                        <span className={`font-extrabold ${accuracyTone(entry.accuracyRate)}`}>
                          {entry.accuracyRate}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full Sortable Leaderboard Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                  <th className="py-2.5 pl-3.5 pr-2 w-12">{copy.colRank}</th>
                  <th className="py-2.5 px-2.5">{copy.colStudent}</th>
                  <th className="py-2.5 px-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('stars')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                    >
                      <Star className="w-3 h-3 text-amber-500" />
                      <span>{copy.colStars}</span>
                      {renderSortIcon('stars')}
                    </button>
                  </th>
                  <th className="py-2.5 px-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('activityCount')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                    >
                      <Activity className="w-3 h-3 text-sky-600" />
                      <span>{copy.colActivity}</span>
                      {renderSortIcon('activityCount')}
                    </button>
                  </th>
                  <th className="py-2.5 px-2.5 text-right hidden sm:table-cell">
                    <button
                      type="button"
                      onClick={() => handleSort('activeDays')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                    >
                      <CalendarDays className="w-3 h-3 text-slate-500" />
                      <span>{copy.colActiveDays}</span>
                      {renderSortIcon('activeDays')}
                    </button>
                  </th>
                  <th className="py-2.5 pl-2.5 pr-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('accuracyRate')}
                      className="inline-flex items-center justify-end gap-1 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                    >
                      <Target className="w-3 h-3 text-emerald-600" />
                      <span>{copy.colAccuracy}</span>
                      {renderSortIcon('accuracyRate')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {sortedRows.map((row) => (
                  <tr
                    key={row.studentId}
                    onClick={() => onOpenStudent(row.studentId)}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 pl-3.5 pr-2 font-extrabold tabular-nums text-slate-500">
                      <span
                        className={
                          row.rank === 1
                            ? 'text-amber-700'
                            : row.rank === 2
                              ? 'text-slate-700'
                              : row.rank === 3
                                ? 'text-orange-700'
                                : 'text-slate-500'
                        }
                      >
                        {row.rank}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="relative text-base shrink-0">
                          <span>{row.avatar}</span>
                          {row.isOnline && <PresenceAvatarDot isOnline={true} />}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate max-w-[180px] sm:max-w-[240px]">
                            {row.name}
                          </p>
                          <p className="text-[11px] text-slate-500 tabular-nums truncate">
                            {row.grade}
                            {row.completedLessons > 0
                              ? ` · ${row.completedLessons} ${copy.lessonsUnit}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-extrabold text-amber-700 tabular-nums whitespace-nowrap">
                      <span className="inline-flex items-center justify-end gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        <span>{row.stars}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                      {row.activityCount}{' '}
                      <span className="text-[11px] font-normal text-slate-500">
                        {copy.exercisesUnit}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {row.activeDays}{' '}
                      <span className="text-[11px] font-normal text-slate-500">
                        {copy.daysUnit}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2.5 pr-3.5 text-right tabular-nums whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <div className="hidden md:block w-14 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${accuracyBarColor(row.accuracyRate)}`}
                            style={{ width: `${Math.max(0, Math.min(100, row.accuracyRate))}%` }}
                          />
                        </div>
                        <span className={`font-extrabold w-9 text-right ${accuracyTone(row.accuracyRate)}`}>
                          {row.accuracyRate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
