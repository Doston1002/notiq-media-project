'use client';

import React from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertCircle, BarChart3, Target, TrendingUp } from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { MasteryTierKey, StudioMasteryStats } from './courseMasteryAnalytics';

interface StudioMasteryChartsSectionProps {
  lang: AppLanguage;
  stats: StudioMasteryStats;
  filterSlot?: React.ReactNode;
  periodLabel?: string;
  isFiltered?: boolean;
  onResetFilter?: () => void;
  onOpenStudentsSection?: () => void;
}

const COPY: Record<
  AppLanguage,
  {
    sectionTitle: string;
    sectionSub: string;
    tierTitle: string;
    tierMastered: string;
    tierInProgress: string;
    tierNeedsSupport: string;
    evaluatedUnit: string;
    soundTitle: string;
    soundSub: string;
    weakestPrefix: string;
    soundEmpty: string;
    weeklyTitle: string;
    weeklySub: string;
    weeklyExercises: string;
    weeklyAccuracy: string;
    weeklyStudents: string;
    weeklyEmpty: string;
    studentsBtn: string;
    targetBenchmark: string;
    tierEmpty: string;
    avgWord: string;
  }
> = {
  uz: {
    sectionTitle: 'O‘quvchilar umumiy o‘zlashtirish tahlili',
    sectionSub: 'O‘zlashtirish darajalari, tovushlar (R, L, S, SH, CH, Q) aniqligi va so‘nggi 7 kunlik faollik grafigi.',
    tierTitle: 'Umumiy o‘zlashtirish darajasi',
    tierMastered: 'Yuqori (80%+)',
    tierInProgress: 'Jarayonda (50–79%)',
    tierNeedsSupport: 'E’tibor kerak (<50%)',
    evaluatedUnit: 'o‘quvchi tahlil qilindi',
    soundTitle: 'Tovushlar bo‘yicha o‘zlashtirish',
    soundSub: 'Talaffuz aniqligi (%) · 80% maqsad chizig‘i',
    weakestPrefix: 'Ustuvor mashq kerak:',
    soundEmpty: 'Tovushlar kesimidagi grafik o‘quvchilar talaffuz mashqlarini bajargach to‘ladi.',
    weeklyTitle: 'Haftalik progress va faollik (7 kun)',
    weeklySub: 'Kunlik bajarilgan mashqlar soni va o‘rtacha aniqlik foizi',
    weeklyExercises: 'Mashqlar soni',
    weeklyAccuracy: 'O‘rtacha aniqlik',
    weeklyStudents: 'Faol o‘quvchi',
    weeklyEmpty: 'So‘nggi 7 kunda qayd etilgan mashq faolligi hali yo‘q.',
    studentsBtn: 'O‘quvchilar ro‘yxati',
    targetBenchmark: '80% me’yor',
    tierEmpty: 'O‘quvchilar qo‘shilgach umumiy daraja halqasi shu yerda ko‘rinadi.',
    avgWord: 'O‘rtacha',
  },
  ru: {
    sectionTitle: 'Общая аналитика усвоения учеников',
    sectionSub: 'Распределение по уровням, точность по звукам (R, L, S, SH, CH, Q) и динамика за 7 дней.',
    tierTitle: 'Уровень усвоения',
    tierMastered: 'Высокий (80%+)',
    tierInProgress: 'В процессе (50–79%)',
    tierNeedsSupport: 'Нужна помощь (<50%)',
    evaluatedUnit: 'учеников оценено',
    soundTitle: 'Усвоение по звукам',
    soundSub: 'Точность произношения (%) · цель 80%',
    weakestPrefix: 'Приоритетный звук:',
    soundEmpty: 'График по звукам заполнится после первых упражнений на произношение.',
    weeklyTitle: 'Недельный прогресс и активность (7 дней)',
    weeklySub: 'Количество выполненных упражнений и средняя точность по дням',
    weeklyExercises: 'Упражнения',
    weeklyAccuracy: 'Средняя точность',
    weeklyStudents: 'Активных уч.',
    weeklyEmpty: 'За последние 7 дней активность пока не зафиксирована.',
    studentsBtn: 'Список учеников',
    targetBenchmark: 'Цель 80%',
    tierEmpty: 'После добавления учеников здесь отобразится диаграмма уровней.',
    avgWord: 'Среднее',
  },
  en: {
    sectionTitle: 'Overall Student Mastery Analytics',
    sectionSub: 'Mastery tier breakdown, phoneme accuracy (R, L, S, SH, CH, Q), and 7-day progress trend.',
    tierTitle: 'Overall Mastery Distribution',
    tierMastered: 'Mastered (80%+)',
    tierInProgress: 'In Progress (50–79%)',
    tierNeedsSupport: 'Needs Support (<50%)',
    evaluatedUnit: 'students evaluated',
    soundTitle: 'Mastery by Target Sound',
    soundSub: 'Average accuracy (%) · 80% clinical target',
    weakestPrefix: 'Focus priority:',
    soundEmpty: 'Sound-by-sound bars populate once students complete pronunciation drills.',
    weeklyTitle: 'Weekly Progress & Activity (7 Days)',
    weeklySub: 'Daily completed exercises alongside average accuracy percentage',
    weeklyExercises: 'Exercises',
    weeklyAccuracy: 'Avg accuracy',
    weeklyStudents: 'Active students',
    weeklyEmpty: 'No practice activity recorded in the last 7 days yet.',
    studentsBtn: 'View students',
    targetBenchmark: '80% goal',
    tierEmpty: 'Add students to view the overall mastery distribution ring.',
    avgWord: 'Average',
  },
  kaa: {
    sectionTitle: 'Оқыўшылардың улыўма өзлестириў таҳлили',
    sectionSub: 'Өзлестириў дәрежелери, сеслер (R, L, S, SH, CH, Q) анықлығы ҳәм 7 күнлик белсендилик графиги.',
    tierTitle: 'Улыўма өзлестириў дәрежеси',
    tierMastered: 'Жоқары (80%+)',
    tierInProgress: 'Процессте (50–79%)',
    tierNeedsSupport: 'Итибар керек (<50%)',
    evaluatedUnit: 'оқыўшы таҳлил етилди',
    soundTitle: 'Сеслер бойынша өзлестириў',
    soundSub: 'Айтылыў анықлығы (%) · 80% мақсет сызығы',
    weakestPrefix: 'Тийкарғы дыққат:',
    soundEmpty: 'Сеслер графиги оқыўшылар шынығыўларды орынлағаннан соң толады.',
    weeklyTitle: 'Ҳәптелик прогресс ҳәм белсендилик (7 күн)',
    weeklySub: 'Күнлик орынланған шынығыўлар саны ҳәм орташа анықлық',
    weeklyExercises: 'Шынығыўлар',
    weeklyAccuracy: 'Орташа анықлық',
    weeklyStudents: 'Белсенди оқыўшы',
    weeklyEmpty: 'Соңғы 7 күнде шынығыў белсендилиги ҳәли дизимге алынбаған.',
    studentsBtn: 'Оқыўшылар дизими',
    targetBenchmark: '80% меёр',
    tierEmpty: 'Оқыўшылар қосылғаннан соң улыўма дәреже шеңбери көринеди.',
    avgWord: 'Орташа',
  },
};

const RESET_FILTER_LABEL: Record<AppLanguage, string> = {
  uz: 'Filtrlarni tozalash',
  ru: 'Сбросить фильтры',
  en: 'Reset filters',
  kaa: 'Фильтрлерди тазалаў',
};

function getSoundBarColor(status: 'strong' | 'moderate' | 'needs_support', count: number): string {
  if (count === 0) return '#E2E8F0';
  if (status === 'strong') return '#059669';
  if (status === 'moderate') return '#D97706';
  return '#E11D48';
}

export const StudioMasteryChartsSection: React.FC<StudioMasteryChartsSectionProps> = ({
  lang,
  stats,
  filterSlot,
  periodLabel,
  isFiltered = false,
  onResetFilter,
  onOpenStudentsSection,
}) => {
  const copy = COPY[lang] || COPY.uz;
  const resetText = RESET_FILTER_LABEL[lang] || RESET_FILTER_LABEL.uz;

  const tierLabels: Record<MasteryTierKey, string> = {
    mastered: copy.tierMastered,
    inProgress: copy.tierInProgress,
    needsSupport: copy.tierNeedsSupport,
  };

  const activeTiers = stats.tierDistribution.filter((t) => t.count > 0);
  const pieData =
    activeTiers.length > 0
      ? activeTiers
      : [{ key: 'inProgress' as MasteryTierKey, count: 1, pct: 0, color: '#E2E8F0' }];

  return (
    <section className="bg-white rounded-2xl p-5 border border-slate-200 space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{copy.sectionTitle}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{copy.sectionSub}</p>
        </div>

        {onOpenStudentsSection && (
          <button
            type="button"
            onClick={onOpenStudentsSection}
            className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer whitespace-nowrap self-start"
          >
            {copy.studentsBtn}
          </button>
        )}
      </div>

      {/* Filter & Export Controls Toolbar */}
      {filterSlot}

      {/* 2-Row / Responsive 12-Col Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* CHART 1: Overall Mastery Tier Donut (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-3">
          <div>
            <h3 className="font-display font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-emerald-600" />
              <span>{copy.tierTitle}</span>
            </h3>
            <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
              {stats.totalStudentsEvaluated} {copy.evaluatedUnit}
            </p>
          </div>

          {!stats.hasRealTierData ? (
            <div className="flex-1 min-h-[180px] rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 flex flex-col items-center justify-center gap-2.5 text-center text-xs text-slate-500">
              <span>{copy.tierEmpty}</span>
              {isFiltered && onResetFilter && (
                <button
                  type="button"
                  onClick={onResetFilter}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-[11px] font-bold cursor-pointer"
                >
                  {resetText}
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
              <div className="relative w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="count"
                      nameKey="key"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={64}
                      paddingAngle={activeTiers.length > 1 ? 3 : 0}
                      strokeWidth={0}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as StudioMasteryStats['tierDistribution'][number];
                        return (
                          <div className="rounded-lg bg-slate-900 text-white px-2.5 py-1.5 text-[11px] font-bold tabular-nums shadow-lg">
                            {tierLabels[d.key]}: {d.count} ({d.pct}%)
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display font-black text-xl text-slate-900 tabular-nums leading-none">
                    {stats.overallMasteryPct}%
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 mt-0.5">
                    {copy.avgWord}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2.5 min-w-0">
                {stats.tierDistribution.map((tier) => (
                  <div key={tier.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: tier.color }}
                        />
                        <span className="truncate">{tierLabels[tier.key]}</span>
                      </span>
                      <span className="font-bold text-slate-900 tabular-nums shrink-0">
                        {tier.count}{' '}
                        <span className="text-[11px] font-normal text-slate-500">
                          ({tier.pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${tier.pct}%`, backgroundColor: tier.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CHART 2: Sound-by-Sound Mastery Bar Chart (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between pt-5 lg:pt-0 lg:pl-5 border-t lg:border-t-0 lg:border-l border-slate-100 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-xs text-slate-900 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.soundTitle}</span>
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{copy.soundSub}</p>
            </div>
          </div>

          {!stats.hasRealSoundData ? (
            <div className="flex-1 min-h-[180px] rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 flex items-center justify-center text-center text-xs text-slate-500">
              {copy.soundEmpty}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.soundMasteryBars}
                    margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="sound"
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 800 }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 50, 80, 100]}
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <ReferenceLine
                      y={80}
                      stroke="#059669"
                      strokeDasharray="4 4"
                      strokeOpacity={0.65}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as StudioMasteryStats['soundMasteryBars'][number];
                        return (
                          <div className="rounded-xl bg-slate-900 text-white px-3 py-2 text-xs shadow-xl border border-slate-700 space-y-0.5 tabular-nums">
                            <p className="font-extrabold">{d.sound}</p>
                            <p className="text-emerald-300 font-bold">
                              {copy.weeklyAccuracy}: {d.avgAccuracy}%
                            </p>
                            <p className="text-[11px] text-slate-300">
                              {d.studentCount} · {copy.targetBenchmark}
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="avgAccuracy" radius={[6, 6, 2, 2]} maxBarSize={30}>
                      {stats.soundMasteryBars.map((entry) => (
                        <Cell
                          key={entry.sound}
                          fill={getSoundBarColor(entry.status, entry.studentCount)}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {stats.weakestSound && stats.weakestSound.avgAccuracy < 80 && (
                <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5 tabular-nums">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>
                    {copy.weakestPrefix}{' '}
                    <strong className="text-slate-900">{stats.weakestSound.sound}</strong> (
                    {stats.weakestSound.avgAccuracy}%)
                  </span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* CHART 3: Weekly Progress & Activity Line/Area Chart (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between pt-5 lg:pt-0 lg:pl-5 border-t lg:border-t-0 lg:border-l border-slate-100 space-y-3">
          <div>
            <h3 className="font-display font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-600" />
              <span>
                {periodLabel
                  ? `${copy.weeklyTitle.replace(/\s*\([^)]*\)\s*$/, '')} (${periodLabel})`
                  : copy.weeklyTitle}
              </span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{copy.weeklySub}</p>
          </div>

          {!stats.hasRealWeeklyData ? (
            <div className="flex-1 min-h-[180px] rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 flex flex-col items-center justify-center gap-2.5 text-center text-xs text-slate-500">
              <span>{copy.weeklyEmpty}</span>
              {isFiltered && onResetFilter && (
                <button
                  type="button"
                  onClick={onResetFilter}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-[11px] font-bold cursor-pointer"
                >
                  {resetText}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                  {copy.weeklyAccuracy} (%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-400/70" />
                  {copy.weeklyExercises}
                </span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={stats.weeklyTrend}
                    margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="studioWeeklyArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="dayLabel"
                      tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="acc"
                      domain={[0, 100]}
                      ticks={[0, 50, 100]}
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <YAxis yAxisId="ex" orientation="right" hide />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as StudioMasteryStats['weeklyTrend'][number];
                        return (
                          <div className="rounded-xl bg-slate-900 text-white px-3 py-2 text-xs shadow-xl border border-slate-700 space-y-0.5 tabular-nums">
                            <p className="font-bold text-slate-200">
                              {d.dayLabel} · {d.dateKey.slice(5)}
                            </p>
                            <p className="text-emerald-300 font-bold">
                              {copy.weeklyAccuracy}: {d.avgAccuracy}%
                            </p>
                            <p className="text-sky-300 font-semibold">
                              {copy.weeklyExercises}: {d.exercisesCount}
                            </p>
                            <p className="text-[11px] text-slate-300">
                              {copy.weeklyStudents}: {d.activeStudents}
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Area
                      yAxisId="ex"
                      type="monotone"
                      dataKey="exercisesCount"
                      fill="url(#studioWeeklyArea)"
                      stroke="#0284C7"
                      strokeWidth={1.75}
                    />
                    <Line
                      yAxisId="acc"
                      type="monotone"
                      dataKey="avgAccuracy"
                      stroke="#059669"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#059669', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
