'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Calendar,
  Check,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  Loader2,
  RotateCcw,
  User,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import {
  AnalyticsFilterState,
  applyDatePreset,
  countActiveFilterDimensions,
  DateRangePreset,
  filterStudentsByGrade,
} from './courseMasteryAnalytics';
import { SPRING_PANEL } from './studioMotionPresets';

export interface FilterStudentOption {
  id: string;
  name: string;
  grade?: string;
}

export interface AnalyticsFilterToolbarProps {
  lang: AppLanguage;
  filter: AnalyticsFilterState;
  defaultPreset?: DateRangePreset;
  grades: string[];
  students: FilterStudentOption[];
  matchedCount: number;
  totalCount: number;
  variant?: 'studio' | 'course';
  onChange: (next: AnalyticsFilterState) => void;
  onReset: () => void;
  onExportExcel?: () => Promise<string | void> | void;
  onExportPdf?: () => Promise<string | void> | void;
  onOpenBranding?: () => void;
  hasCustomLogo?: boolean;
}

const COPY: Record<
  AppLanguage,
  {
    filtersLabel: string;
    gradeLabel: string;
    allGrades: string;
    studentLabel: string;
    allStudents: string;
    preset7d: string;
    preset30d: string;
    preset90d: string;
    presetAll: string;
    fromLabel: string;
    toLabel: string;
    resetBtn: string;
    exportExcel: string;
    exportPdf: string;
    brandingBtn: string;
    exporting: string;
    exportedOk: string;
    exportFailed: string;
    matchedWord: string;
    studentsUnit: string;
    activeWord: string;
  }
> = {
  uz: {
    filtersLabel: 'Filtrlar',
    gradeLabel: 'Sinf',
    allGrades: 'Barcha sinflar',
    studentLabel: 'O‘quvchi',
    allStudents: 'Barcha o‘quvchilar',
    preset7d: '7 kun',
    preset30d: '30 kun',
    preset90d: '90 kun',
    presetAll: 'Barchasi',
    fromLabel: 'Dan',
    toLabel: 'Gacha',
    resetBtn: 'Tozalash',
    exportExcel: 'Excel (.xlsx)',
    exportPdf: 'PDF (.pdf)',
    brandingBtn: 'PDF logotip',
    exporting: 'Tayyorlanmoqda...',
    exportedOk: 'Yuklab olindi',
    exportFailed: 'Yuklab olishda xatolik yuz berdi',
    matchedWord: 'Tanlov',
    studentsUnit: 'o‘quvchi',
    activeWord: 'aktiv filtr',
  },
  ru: {
    filtersLabel: 'Фильтры',
    gradeLabel: 'Класс',
    allGrades: 'Все классы',
    studentLabel: 'Ученик',
    allStudents: 'Все ученики',
    preset7d: '7 дней',
    preset30d: '30 дней',
    preset90d: '90 дней',
    presetAll: 'Весь период',
    fromLabel: 'С',
    toLabel: 'По',
    resetBtn: 'Сбросить',
    exportExcel: 'Excel (.xlsx)',
    exportPdf: 'PDF (.pdf)',
    brandingBtn: 'Логотип PDF',
    exporting: 'Создание...',
    exportedOk: 'Скачано',
    exportFailed: 'Ошибка при экспорте файла',
    matchedWord: 'Выборка',
    studentsUnit: 'уч.',
    activeWord: 'акт. фильтр',
  },
  en: {
    filtersLabel: 'Filters',
    gradeLabel: 'Class',
    allGrades: 'All classes',
    studentLabel: 'Student',
    allStudents: 'All students',
    preset7d: '7d',
    preset30d: '30d',
    preset90d: '90d',
    presetAll: 'All time',
    fromLabel: 'From',
    toLabel: 'To',
    resetBtn: 'Reset',
    exportExcel: 'Excel (.xlsx)',
    exportPdf: 'PDF (.pdf)',
    brandingBtn: 'PDF Branding',
    exporting: 'Generating...',
    exportedOk: 'Downloaded',
    exportFailed: 'Failed to export report',
    matchedWord: 'Showing',
    studentsUnit: 'students',
    activeWord: 'active',
  },
  kaa: {
    filtersLabel: 'Фильтрлер',
    gradeLabel: 'Класс',
    allGrades: 'Барлық класслар',
    studentLabel: 'Оқыўшы',
    allStudents: 'Барлық оқыўшылар',
    preset7d: '7 күн',
    preset30d: '30 күн',
    preset90d: '90 күн',
    presetAll: 'Барлығы',
    fromLabel: 'Басланыўы',
    toLabel: 'Ақыры',
    resetBtn: 'Тазалаў',
    exportExcel: 'Excel (.xlsx)',
    exportPdf: 'PDF (.pdf)',
    brandingBtn: 'PDF логотип',
    exporting: 'Таярланбақта...',
    exportedOk: 'Жүклеп алынды',
    exportFailed: 'Файлды жүклеўде қәтелик',
    matchedWord: 'Танлаў',
    studentsUnit: 'оқыўшы',
    activeWord: 'актив фильтр',
  },
};

export const AnalyticsFilterToolbar: React.FC<AnalyticsFilterToolbarProps> = ({
  lang,
  filter,
  defaultPreset = '7d',
  grades,
  students,
  matchedCount,
  totalCount,
  variant = 'studio',
  onChange,
  onReset,
  onExportExcel,
  onExportPdf,
  onOpenBranding,
  hasCustomLogo = false,
}) => {
  const copy = COPY[lang] || COPY.uz;
  const [exportingType, setExportingType] = useState<'excel' | 'pdf' | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const visibleStudents = useMemo(
    () => filterStudentsByGrade(students, filter.grade),
    [students, filter.grade]
  );

  const activeDimensions = countActiveFilterDimensions(filter, defaultPreset);
  const hasActiveFilter = activeDimensions > 0;

  const handleGradeChange = (nextGrade: string) => {
    const narrowed = filterStudentsByGrade(students, nextGrade);
    const keepStudent =
      filter.studentId === 'ALL' || narrowed.some((s) => s.id === filter.studentId);
    onChange({
      ...filter,
      grade: nextGrade,
      studentId: keepStudent ? filter.studentId : 'ALL',
    });
  };

  const handlePresetClick = (preset: DateRangePreset) => {
    onChange({
      ...filter,
      ...applyDatePreset(preset),
    });
  };

  const handleCustomDateChange = (field: 'dateFrom' | 'dateTo', val: string) => {
    const nextFrom = field === 'dateFrom' ? val : filter.dateFrom;
    const nextTo = field === 'dateTo' ? val : filter.dateTo;
    onChange({
      ...filter,
      datePreset: nextFrom || nextTo ? 'custom' : 'all',
      dateFrom: nextFrom,
      dateTo: nextTo,
    });
  };

  const triggerExport = async (kind: 'excel' | 'pdf') => {
    const fn = kind === 'excel' ? onExportExcel : onExportPdf;
    if (!fn || exportingType) return;
    setExportingType(kind);
    setFeedback(null);
    try {
      await fn();
      setFeedback({
        kind: 'ok',
        text: `${kind === 'excel' ? 'Excel' : 'PDF'} · ${copy.exportedOk}`,
      });
      window.setTimeout(() => setFeedback(null), 3200);
    } catch {
      setFeedback({ kind: 'err', text: copy.exportFailed });
      window.setTimeout(() => setFeedback(null), 4000);
    } finally {
      setExportingType(null);
    }
  };

  const presets: Array<{ id: DateRangePreset; label: string }> = [
    { id: '7d', label: copy.preset7d },
    { id: '30d', label: copy.preset30d },
    { id: '90d', label: copy.preset90d },
    { id: 'all', label: copy.presetAll },
  ];

  const wrapperClass =
    variant === 'course'
      ? 'bg-slate-50/90 rounded-xl p-3 border border-slate-200 space-y-2.5'
      : 'bg-slate-50/70 rounded-xl p-3.5 border border-slate-200 space-y-3';

  return (
    <div className={wrapperClass}>
      {/* Row 1: Class + Cascading Student + Date Presets + Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {/* Class / Grade Select */}
          <label className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus-within:border-emerald-500">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="sr-only">{copy.gradeLabel}</span>
            <select
              value={filter.grade}
              onChange={(e) => handleGradeChange(e.target.value)}
              aria-label={copy.gradeLabel}
              className="bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer pr-1 max-w-[140px]"
            >
              <option value="ALL">{copy.allGrades}</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          {/* Cascading Student Select */}
          <label className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus-within:border-emerald-500">
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="sr-only">{copy.studentLabel}</span>
            <select
              value={filter.studentId}
              onChange={(e) => onChange({ ...filter, studentId: e.target.value })}
              aria-label={copy.studentLabel}
              className="bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer pr-1 max-w-[175px] truncate"
            >
              <option value="ALL">
                {copy.allStudents} ({visibleStudents.length})
              </option>
              {visibleStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                  {st.grade && filter.grade === 'ALL' ? ` · ${st.grade}` : ''}
                </option>
              ))}
            </select>
          </label>

          {/* Quick Date Range Segmented Controls */}
          <div
            className="inline-flex items-center gap-0.5 p-0.5 bg-slate-200/70 rounded-xl"
            role="group"
            aria-label={copy.filtersLabel}
          >
            {presets.map((p) => {
              const active = filter.datePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetClick(p.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: PDF Branding + Export Excel & PDF Actions */}
        {(onOpenBranding || onExportExcel || onExportPdf) && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenBranding && (
              <button
                type="button"
                onClick={onOpenBranding}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.brandingBtn}</span>
                {hasCustomLogo && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            )}
            {onExportExcel && (
              <button
                type="button"
                disabled={exportingType !== null}
                onClick={() => void triggerExport('excel')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                {exportingType === 'excel' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                )}
                <span>{exportingType === 'excel' ? copy.exporting : copy.exportExcel}</span>
              </button>
            )}
            {onExportPdf && (
              <button
                type="button"
                disabled={exportingType !== null}
                onClick={() => void triggerExport('pdf')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                {exportingType === 'pdf' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileText className="w-3.5 h-3.5" />
                )}
                <span>{exportingType === 'pdf' ? copy.exporting : copy.exportPdf}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Row 2: Custom Date Inputs + Clean Metadata Summary + 1-Click Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <label className="inline-flex items-center gap-1">
              <span>{copy.fromLabel}:</span>
              <input
                type="date"
                value={filter.dateFrom}
                onChange={(e) => handleCustomDateChange('dateFrom', e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-800 tabular-nums outline-none focus:border-emerald-500"
              />
            </label>
            <span className="text-slate-300">—</span>
            <label className="inline-flex items-center gap-1">
              <span>{copy.toLabel}:</span>
              <input
                type="date"
                value={filter.dateTo}
                onChange={(e) => handleCustomDateChange('dateTo', e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-800 tabular-nums outline-none focus:border-emerald-500"
              />
            </label>
          </div>

          <AnimatePresence>
            {hasActiveFilter && (
              <motion.button
                key="reset-filters-btn"
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={SPRING_PANEL}
                onClick={onReset}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{copy.resetBtn}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Clean Zero-Pill Status Metadata & Export Confirmation */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
          <span className="inline-flex items-center gap-1 font-medium">
            <Filter className="w-3 h-3 text-slate-400" />
            <span>
              {copy.matchedWord}:{' '}
              <strong className="text-slate-800">
                {matchedCount}/{totalCount}
              </strong>{' '}
              {copy.studentsUnit}
            </span>
          </span>
          {hasActiveFilter && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-emerald-700">
                {activeDimensions} {copy.activeWord}
              </span>
            </>
          )}
          <AnimatePresence>
            {feedback && (
              <motion.span
                key="export-feedback"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={SPRING_PANEL}
                className={`inline-flex items-center gap-1 font-bold ${
                  feedback.kind === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                <span aria-hidden="true">·</span>
                {feedback.kind === 'ok' && <Check className="w-3 h-3" />}
                <span>{feedback.text}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
