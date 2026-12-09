'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  RefreshCw,
  Loader2,
  Target,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PersonalPlan14Day, UserProgress, ViewMode } from '../types';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import { parseAiErrorResponse } from '../utils/aiError';
import { getTargetSoundsMeta } from '../data/contentRegistry';
import { generatePersonalPlan14DayApi } from '../services/authApi';

interface PersonalPlanViewProps {
  progress: UserProgress;
  onBack: () => void;
  onNavigate: (view: ViewMode) => void;
  onSavePlan: (plan: PersonalPlan14Day) => void;
  onAddStars: (amount: number, activityMeta?: { title: string; detail: string; targetSound?: string }) => void;
}

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    generateBtn: string;
    regenerateBtn: string;
    generating: string;
    focusSounds: string;
    overallProgress: string;
    dayLabel: string;
    tipLabel: string;
    openModule: string;
    emptyTitle: string;
    emptyDesc: string;
    sourceAi: string;
    sourceClinical: string;
    minUnit: string;
    completedDay: string;
  }
> = {
  uz: {
    title: '14 kunlik shaxsiy AI mashq rejasi',
    subtitle: 'Diagnostika va muammoli tovushlar natijasiga ko‘ra har kunlik moslashtirilgan dastur',
    generateBtn: '14 kunlik shaxsiy reja tuzish',
    regenerateBtn: 'Rejani yangilash',
    generating: 'AI reja tuzilmoqda...',
    focusSounds: 'Asosiy maqsadli tovushlar',
    overallProgress: 'Umumiy bajarilish',
    dayLabel: 'kun',
    tipLabel: 'Kunlik logoped maslahati',
    openModule: 'Mashqqa o‘tish',
    emptyTitle: 'Shaxsiy 14 kunlik rejangizni yarating',
    emptyDesc: 'Tizim bolaning zaif tovushlari va diagnostika ballarini tahlil qilib, kuniga 8–12 daqiqalik tayyor mashqlar zanjirini tuzadi.',
    sourceAi: 'Gemini AI tomonidan moslashtirilgan',
    sourceClinical: 'Klinik metodika asosida tuzilgan',
    minUnit: 'daq',
    completedDay: 'Kun yakunlandi!',
  },
  ru: {
    title: '14-дневный персональный ИИ-план',
    subtitle: 'Адаптивная ежедневная программа на основе диагностики и проблемных звуков',
    generateBtn: 'Создать 14-дневный план',
    regenerateBtn: 'Обновить план',
    generating: 'ИИ составляет план...',
    focusSounds: 'Целевые звуки',
    overallProgress: 'Общий прогресс',
    dayLabel: 'день',
    tipLabel: 'Совет логопеда на сегодня',
    openModule: 'Открыть упражнение',
    emptyTitle: 'Создайте персональный план на 14 дней',
    emptyDesc: 'Система проанализирует слабые звуки и диагностику ребёнка и подготовит ежедневные задания по 8–12 минут.',
    sourceAi: 'Сформировано Gemini ИИ',
    sourceClinical: 'По клинической методике',
    minUnit: 'мин',
    completedDay: 'День завершён!',
  },
  en: {
    title: '14-Day Adaptive AI Therapy Plan',
    subtitle: 'Personalized daily schedule built from your diagnostics and target sounds',
    generateBtn: 'Generate 14-Day Plan',
    regenerateBtn: 'Regenerate Plan',
    generating: 'Generating AI plan...',
    focusSounds: 'Target Focus Sounds',
    overallProgress: 'Plan Completion',
    dayLabel: 'Day',
    tipLabel: 'Daily Therapist Tip',
    openModule: 'Open Activity',
    emptyTitle: 'Build Your Personal 14-Day Plan',
    emptyDesc: 'We analyze your weakest sounds and diagnostic results to build a structured 8–12 minute daily practice routine.',
    sourceAi: 'Personalized by Gemini AI',
    sourceClinical: 'Clinical Speech Therapy Engine',
    minUnit: 'min',
    completedDay: 'Day Complete!',
  },
  kaa: {
    title: '14 күнлик жеке AI шынығыў режеси',
    subtitle: 'Диагностика ҳәм машқалалы дыбыслар нәтийжесине қарап дүзилген күнлик бағдарлама',
    generateBtn: '14 күнлик жеке реже дүзиў',
    regenerateBtn: 'Режени жаңалаў',
    generating: 'AI реже дүзилмекте...',
    focusSounds: 'Тийкарғы мақсетли дыбыслар',
    overallProgress: 'Улыўма орынланыў',
    dayLabel: 'күн',
    tipLabel: 'Күнлик логопед мәсләҳәти',
    openModule: 'Шынығыўға өтиў',
    emptyTitle: 'Жеке 14 күнлик режеңизди жаратың',
    emptyDesc: 'Система баланың әззи дыбыслары ҳәм диагностика балларын таллап, күнине 8–12 минутлық таяр шынығыўлар режесин дүзеди.',
    sourceAi: 'Gemini AI тәрепинен дүзилген',
    sourceClinical: 'Клиникалық методика тийкарында',
    minUnit: 'мин',
    completedDay: 'Күн жуўмақланды!',
  },
};

export const PersonalPlanView: React.FC<PersonalPlanViewProps> = ({
  progress,
  onBack,
  onNavigate,
  onSavePlan,
  onAddStars,
}) => {
  const { lang } = useAppLanguage();
  const copy = COPY[lang] || COPY.uz;

  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const plan =
    progress.personalPlan14Day && progress.personalPlan14Day.lang === lang
      ? progress.personalPlan14Day
      : null;

  const computedWeakSounds = useMemo(() => {
    const soundMeta = getTargetSoundsMeta(lang);
    const stats = progress.pronunciationStats || {};
    const scored = soundMeta.map((s) => ({
      id: s.sound,
      acc: stats[s.sound]?.accuracy ?? 0,
    }));
    scored.sort((a, b) => a.acc - b.acc);
    return scored.slice(0, 4).map((s) => s.id);
  }, [lang, progress.pronunciationStats]);

  const latestDiagnosticScore =
    progress.diagnosticHistory?.[0]?.totalScore ?? null;

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const nextPlan = await generatePersonalPlan14DayApi({
        studentName: progress.studentName || 'Notiq',
        lang,
        weakSounds: computedWeakSounds,
        diagnosticScore: latestDiagnosticScore,
      });
      onSavePlan(nextPlan);
      setSelectedDay(1);
    } catch (err: any) {
      const parsedErr = parseAiErrorResponse({ rawError: err }, lang);
      setErrorMsg(`${parsedErr.title}: ${parsedErr.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = (dayNumber: number, taskId: string) => {
    if (!plan) return;
    let newlyCompleted = false;
    let completedTitle = '';
    let completedSound: string | undefined;

    const updatedDays = plan.days.map((d) => {
      if (d.day !== dayNumber) return d;
      return {
        ...d,
        tasks: d.tasks.map((task) => {
          if (task.id !== taskId) return task;
          const nextDone = !task.completed;
          if (nextDone) {
            newlyCompleted = true;
            completedTitle = task.title;
            completedSound = task.targetSound;
          }
          return { ...task, completed: nextDone };
        }),
      };
    });

    onSavePlan({ ...plan, days: updatedDays });

    if (newlyCompleted) {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
      onAddStars(5, {
        title: `${copy.dayLabel} ${dayNumber}: ${completedTitle}`,
        detail: copy.title,
        targetSound: completedSound,
      });
    }
  };

  const completionStats = useMemo(() => {
    if (!plan) return { done: 0, total: 0, pct: 0 };
    let done = 0;
    let total = 0;
    for (const d of plan.days) {
      for (const task of d.tasks) {
        total += 1;
        if (task.completed) done += 1;
      }
    }
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [plan]);

  const activeDayObj = useMemo(() => {
    if (!plan) return null;
    return plan.days.find((d) => d.day === selectedDay) || plan.days[0] || null;
  }, [plan, selectedDay]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-emerald-200/80 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{copy.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="px-4 py-2.5 min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-xs cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{copy.generating}</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>{plan ? copy.regenerateBtn : copy.generateBtn}</span>
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {!plan ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CalendarDays className="w-8 h-8" />
          </div>
          <div className="max-w-lg mx-auto space-y-2">
            <h2 className="font-display font-black text-xl text-slate-900">
              {copy.emptyTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{copy.emptyDesc}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-bold text-slate-500">{copy.focusSounds}:</span>
            {computedWeakSounds.map((sound) => (
              <span
                key={sound}
                className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black"
              >
                {sound}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="px-6 py-3 min-h-[46px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm cursor-pointer inline-flex items-center gap-2 shadow-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? copy.generating : copy.generateBtn}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary + Progress Bar */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
                  <Sparkles className="w-3.5 h-3.5" />
                  {plan.source === 'gemini' ? copy.sourceAi : copy.sourceClinical}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                  <Target className="w-3.5 h-3.5 text-orange-500" />
                  {plan.focusSounds.join(' · ')}
                </span>
              </div>
              <span className="text-xs font-black text-emerald-700 tabular-nums">
                {copy.overallProgress}: {completionStats.done}/{completionStats.total} ({completionStats.pct}%)
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{plan.summary}</p>

            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                style={{ width: `${completionStats.pct}%` }}
              />
            </div>
          </div>

          {/* 14-Day Selector Grid */}
          <div className="grid grid-cols-7 gap-2">
            {plan.days.map((d) => {
              const dayAllDone = d.tasks.length > 0 && d.tasks.every((t) => t.completed);
              const isSelected = d.day === activeDayObj?.day;
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDay(d.day)}
                  className={`p-2 sm:p-2.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : dayAllDone
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <span className="text-[10px] font-bold opacity-80">
                    {lang === 'en' ? `${copy.dayLabel} ${d.day}` : `${d.day}-${copy.dayLabel}`}
                  </span>
                  <span className="text-xs sm:text-sm font-black">{d.focusSound}</span>
                  {dayAllDone && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-600'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Detail Card */}
          {activeDayObj && (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wide">
                    {lang === 'en'
                      ? `${copy.dayLabel} ${activeDayObj.day}`
                      : `${activeDayObj.day}-${copy.dayLabel}`}{' '}
                    · {activeDayObj.focusSound}
                  </span>
                  <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 mt-0.5">
                    {activeDayObj.theme}
                  </h2>
                </div>
                {activeDayObj.tasks.every((t) => t.completed) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    <Award className="w-4 h-4" />
                    {copy.completedDay}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {activeDayObj.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      task.completed
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleTask(activeDayObj.day, task.id)}
                        className="mt-0.5 text-emerald-600 hover:scale-110 transition-transform cursor-pointer shrink-0"
                        aria-label={task.title}
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        ) : (
                          <Circle className="w-6 h-6 text-slate-400" />
                        )}
                      </button>
                      <div>
                        <p
                          className={`text-sm font-extrabold ${
                            task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {task.description}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mt-1.5 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {task.durationMinutes} {copy.minUnit}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(task.targetModule)}
                      className="px-3.5 py-2 min-h-[38px] rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-emerald-800 text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>{copy.openModule}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs text-amber-950 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold block">{copy.tipLabel}:</span>
                  <span>{activeDayObj.tip}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
