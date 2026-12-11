'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, ChevronDown, UserPlus, Users } from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { CourseMasteryStats, MasteryTierKey } from './courseMasteryAnalytics';
import { SPRING_PANEL } from './studioMotionPresets';

interface CourseMasteryAnalyticsPanelProps {
  lang: AppLanguage;
  stats: CourseMasteryStats;
  totalCourseEnrolled?: number;
  isFiltered?: boolean;
  filterSlot?: React.ReactNode;
  onResetFilter?: () => void;
  onFocusModule?: (moduleId: string) => void;
  onOpenMembersTab?: () => void;
}

const COPY: Record<
  AppLanguage,
  {
    heading: string;
    subtitle: string;
    avgLabel: string;
    studentsUnit: string;
    lessonsUnit: string;
    scoreLabel: string;
    moduleChartTitle: string;
    moduleChartHint: string;
    tierChartTitle: string;
    tierMastered: string;
    tierInProgress: string;
    tierNeedsSupport: string;
    targetLine: string;
    completionWord: string;
    emptyTitle: string;
    emptySub: string;
    addMembersBtn: string;
    noModulesNote: string;
    toggleShow: string;
    toggleHide: string;
  }
> = {
  uz: {
    heading: 'Kurs o‘zlashtirish tahlili',
    subtitle: 'Modullar kesimida yakunlash foizi va a’zolarning o‘zlashtirish taqsimoti',
    avgLabel: 'O‘rtacha o‘zlashtirish',
    studentsUnit: 'o‘quvchi',
    lessonsUnit: 'dars',
    scoreLabel: 'O‘rtacha ball',
    moduleChartTitle: 'Modullar bo‘yicha yakunlash (%)',
    moduleChartHint: 'Modul ustunini bossangiz pastda o‘sha modul ochiladi',
    tierChartTitle: 'O‘zlashtirish darajasi taqsimoti',
    tierMastered: 'Yuqori (80%+)',
    tierInProgress: 'Jarayonda (50–79%)',
    tierNeedsSupport: 'E’tibor kerak (<50%)',
    targetLine: '80% maqsad',
    completionWord: 'Yakunlash',
    emptyTitle: 'Bu kursda hali yozilgan o‘quvchilar yo‘q',
    emptySub: 'O‘quvchilar qo‘shilib darslarni bajarishni boshlagach, modullar va darslar bo‘yicha real o‘zlashtirish grafiklari shu yerda ko‘rinadi.',
    addMembersBtn: 'A’zolar bo‘limiga o‘tish',
    noModulesNote: 'Grafik ko‘rinishi uchun kamida 1 ta modul qo‘shing.',
    toggleShow: 'Grafikni ochish',
    toggleHide: 'Yig‘ish',
  },
  ru: {
    heading: 'Аналитика усвоения курса',
    subtitle: 'Процент прохождения по модулям и распределение учеников по уровням',
    avgLabel: 'Среднее усвоение',
    studentsUnit: 'уч.',
    lessonsUnit: 'ур.',
    scoreLabel: 'Средний балл',
    moduleChartTitle: 'Завершение по модулям (%)',
    moduleChartHint: 'Нажмите на столбец модуля, чтобы раскрыть его ниже',
    tierChartTitle: 'Распределение по уровням',
    tierMastered: 'Высокий (80%+)',
    tierInProgress: 'В процессе (50–79%)',
    tierNeedsSupport: 'Нужна помощь (<50%)',
    targetLine: 'Цель 80%',
    completionWord: 'Завершено',
    emptyTitle: 'На этом курсе пока нет зачисленных учеников',
    emptySub: 'Как только ученики запишутся и начнут проходить уроки, здесь появятся реальные графики усвоения.',
    addMembersBtn: 'Перейти к участникам',
    noModulesNote: 'Добавьте хотя бы 1 модуль для отображения графика.',
    toggleShow: 'Показать график',
    toggleHide: 'Свернуть',
  },
  en: {
    heading: 'Course Mastery Analytics',
    subtitle: 'Module-by-module completion rates and student mastery tier distribution',
    avgLabel: 'Avg mastery',
    studentsUnit: 'students',
    lessonsUnit: 'lessons',
    scoreLabel: 'Avg score',
    moduleChartTitle: 'Completion by Module (%)',
    moduleChartHint: 'Click any module bar to expand and jump to it below',
    tierChartTitle: 'Student Mastery Tiers',
    tierMastered: 'Mastered (80%+)',
    tierInProgress: 'In Progress (50–79%)',
    tierNeedsSupport: 'Needs Support (<50%)',
    targetLine: '80% target',
    completionWord: 'Completion',
    emptyTitle: 'No enrolled students yet',
    emptySub: 'Once students join and complete lessons, live module and per-lesson mastery charts will appear here.',
    addMembersBtn: 'Go to Members',
    noModulesNote: 'Add at least 1 module to display module analytics.',
    toggleShow: 'Show chart',
    toggleHide: 'Collapse',
  },
  kaa: {
    heading: 'Курс өзлестириў таҳлили',
    subtitle: 'Модуллер кесиминде жуўмақлаў проценти ҳәм оқыўшылар дәрежеси',
    avgLabel: 'Орташа өзлестириў',
    studentsUnit: 'оқыўшы',
    lessonsUnit: 'сабақ',
    scoreLabel: 'Орташа балл',
    moduleChartTitle: 'Модуллер бойынша жуўмақлаў (%)',
    moduleChartHint: 'Модул бағанын бассаңыз төменде сол модул ашылады',
    tierChartTitle: 'Өзлестириў дәрежеси',
    tierMastered: 'Жоқары (80%+)',
    tierInProgress: 'Процессте (50–79%)',
    tierNeedsSupport: 'Итибар керек (<50%)',
    targetLine: '80% мақсет',
    completionWord: 'Жуўмақлаў',
    emptyTitle: 'Бул курста ҳәли жазылған оқыўшылар жоқ',
    emptySub: 'Оқыўшылар қосылып сабақларды орынлағаннан соң реал өзлестириў графиклери усы жерде көринеди.',
    addMembersBtn: 'Ағзалар бөлимине өтиў',
    noModulesNote: 'График көриниўи ушын кеминде 1 модул қосың.',
    toggleShow: 'Графикти ашыў',
    toggleHide: 'Жыйыў',
  },
};

const FILTER_EMPTY_COPY: Record<
  AppLanguage,
  { title: string; sub: string; resetBtn: string }
> = {
  uz: {
    title: 'Tanlangan filtr bo‘yicha o‘quvchi topilmadi',
    sub: 'Sinf, o‘quvchi yoki sana oralig‘ini o‘zgartiring yoxud barcha filtrlarni tozalang.',
    resetBtn: 'Filtrlarni tozalash',
  },
  ru: {
    title: 'По выбранному фильтру ученики не найдены',
    sub: 'Измените класс, ученика или диапазон дат либо сбросьте все фильтры.',
    resetBtn: 'Сбросить фильтры',
  },
  en: {
    title: 'No students matched the active filter',
    sub: 'Adjust the class, student, or date range — or reset filters to view all enrolled students.',
    resetBtn: 'Reset filters',
  },
  kaa: {
    title: 'Танланған фильтр бойынша оқыўшы табылмады',
    sub: 'Класс, оқыўшы ямаса сәне аралығын өзгертиң ямаса фильтрлерди тазалаң.',
    resetBtn: 'Фильтрлерди тазалаў',
  },
};

function getBarColor(pct: number): string {
  if (pct >= 80) return '#059669';
  if (pct >= 50) return '#D97706';
  return '#E11D48';
}

export const CourseMasteryAnalyticsPanel: React.FC<CourseMasteryAnalyticsPanelProps> = ({
  lang,
  stats,
  totalCourseEnrolled,
  isFiltered = false,
  filterSlot,
  onResetFilter,
  onFocusModule,
  onOpenMembersTab,
}) => {
  const copy = COPY[lang] || COPY.uz;
  const filterEmpty = FILTER_EMPTY_COPY[lang] || FILTER_EMPTY_COPY.uz;
  const [isOpen, setIsOpen] = useState(true);
  const rawTotal = totalCourseEnrolled ?? stats.totalEnrolled;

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
    <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Collapsible Header Row */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
      >
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm text-slate-900 truncate">
              {copy.heading}
            </h3>
            <p className="text-[11px] text-slate-500 truncate">
              {copy.avgLabel}:{' '}
              <span className="font-bold text-emerald-700 tabular-nums">
                {stats.overallAvgProgress}%
              </span>{' '}
              ·{' '}
              <span className="tabular-nums">
                {stats.totalEnrolled} {copy.studentsUnit}
              </span>{' '}
              ·{' '}
              <span className="tabular-nums">
                {stats.totalLessons} {copy.lessonsUnit}
              </span>
              {stats.overallAvgScore !== null && (
                <>
                  {' '}
                  · {copy.scoreLabel}:{' '}
                  <span className="font-bold text-slate-800 tabular-nums">
                    {stats.overallAvgScore}%
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 shrink-0 whitespace-nowrap">
          <span>{isOpen ? copy.toggleHide : copy.toggleShow}</span>
          <motion.span
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={SPRING_PANEL}
            className="inline-flex"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </span>
      </button>

      {/* Collapsible Charts Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="course-analytics-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={SPRING_PANEL}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="p-4 sm:p-5 space-y-4">
              {filterSlot}

              {rawTotal === 0 ? (
                <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      <span>{copy.emptyTitle}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-xl leading-relaxed">
                      {copy.emptySub}
                    </p>
                  </div>
                  {onOpenMembersTab && (
                    <button
                      type="button"
                      onClick={onOpenMembersTab}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-auto"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{copy.addMembersBtn}</span>
                    </button>
                  )}
                </div>
              ) : stats.totalEnrolled === 0 && isFiltered ? (
                <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800">{filterEmpty.title}</p>
                    <p className="text-[11px] text-slate-500 max-w-xl leading-relaxed">
                      {filterEmpty.sub}
                    </p>
                  </div>
                  {onResetFilter && (
                    <button
                      type="button"
                      onClick={onResetFilter}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-auto"
                    >
                      <span>{filterEmpty.resetBtn}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Left: Module Completion Bar Chart */}
                  <div className="lg:col-span-7 flex flex-col justify-between space-y-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{copy.moduleChartTitle}</p>
                      <p className="text-[11px] text-slate-500">{copy.moduleChartHint}</p>
                    </div>

                    {stats.moduleBars.length === 0 ? (
                      <div className="h-48 rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-500">
                        {copy.noModulesNote}
                      </div>
                    ) : (
                      <div className="h-52 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={stats.moduleBars}
                            margin={{ top: 12, right: 12, left: -18, bottom: 2 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                              stroke="#E2E8F0"
                            />
                            <XAxis
                              dataKey="indexLabel"
                              tick={{ fontSize: 11, fill: '#475569', fontWeight: 700 }}
                              axisLine={{ stroke: '#E2E8F0' }}
                              tickLine={false}
                            />
                            <YAxis
                              domain={[0, 100]}
                              ticks={[0, 25, 50, 75, 100]}
                              tick={{ fontSize: 11, fill: '#64748B' }}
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
                              cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                              content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload as CourseMasteryStats['moduleBars'][number];
                                return (
                                  <div className="rounded-xl bg-slate-900 text-white px-3 py-2 text-xs shadow-xl border border-slate-700 space-y-0.5">
                                    <p className="font-bold text-white max-w-[220px] truncate">
                                      {d.title}
                                    </p>
                                    <p className="text-emerald-300 font-bold tabular-nums">
                                      {copy.completionWord}: {d.avgCompletionPct}%
                                    </p>
                                    <p className="text-[11px] text-slate-300 tabular-nums">
                                      {d.lessonCount} {copy.lessonsUnit} · {d.completedTotal}/
                                      {d.possibleTotal}
                                    </p>
                                  </div>
                                );
                              }}
                            />
                            <Bar
                              dataKey="avgCompletionPct"
                              radius={[8, 8, 2, 2]}
                              maxBarSize={42}
                              className="cursor-pointer"
                              onClick={(entry) => {
                                if (entry && 'moduleId' in entry && onFocusModule) {
                                  onFocusModule(String(entry.moduleId));
                                }
                              }}
                            >
                              {stats.moduleBars.map((entry) => (
                                <Cell
                                  key={entry.moduleId}
                                  fill={getBarColor(entry.avgCompletionPct)}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Right: Mastery Tier Donut Chart */}
                  <div className="lg:col-span-5 flex flex-col justify-between pt-4 lg:pt-0 lg:pl-5 border-t lg:border-t-0 lg:border-l border-slate-100 space-y-3">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{copy.tierChartTitle}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {stats.totalEnrolled} {copy.studentsUnit} · {copy.targetLine}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="relative w-36 h-36 shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              dataKey="count"
                              nameKey="key"
                              cx="50%"
                              cy="50%"
                              innerRadius={42}
                              outerRadius={62}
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
                                const d = payload[0].payload as CourseMasteryStats['tierDistribution'][number];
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
                            {stats.overallAvgProgress}%
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 mt-0.5">
                            {copy.avgLabel.split(' ')[0]}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-2.5 min-w-0">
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
                                style={{
                                  width: `${tier.pct}%`,
                                  backgroundColor: tier.color,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
