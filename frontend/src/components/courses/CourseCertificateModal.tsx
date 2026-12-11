'use client';

import React from 'react';
import { Award, CheckCircle2, Printer, ShieldCheck, X } from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';

interface CourseCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: AppLanguage;
  studentName: string;
  courseTitle: string;
  teacherName: string;
  certificateCode: string;
  issuedAt?: string;
  completedLessonsCount?: number;
  totalLessonsCount?: number;
}

const CERT_COPY: Record<
  AppLanguage,
  {
    badge: string;
    heading: string;
    presentedTo: string;
    completedLine: string;
    courseLabel: string;
    teacherLabel: string;
    dateLabel: string;
    codeLabel: string;
    verifiedLine: string;
    printBtn: string;
    closeBtn: string;
    lessonsUnit: string;
  }
> = {
  uz: {
    badge: 'NOTIQ-KIDS RASMIY KURS SERTIFIKATI',
    heading: 'Muvaffaqiyatli yakunlash sertifikati',
    presentedTo: 'Ushbu sertifikat quyidagi o‘quvchiga topshiriladi:',
    completedLine: 'Quyidagi logopedik kurs dasturini 100% muvaffaqiyatli yakunlagani uchun:',
    courseLabel: 'Kurs nomi',
    teacherLabel: 'Mas’ul logoped / ustoz',
    dateLabel: 'Berilgan sana',
    codeLabel: 'Sertifikat raqami',
    verifiedLine: 'Notiq-Kids interaktiv nutq rivojlantirish platformasida tasdiqlangan',
    printBtn: 'Chop etish / PDF saqlash',
    closeBtn: 'Yopish',
    lessonsUnit: 'dars yakunlandi',
  },
  ru: {
    badge: 'ОФИЦИАЛЬНЫЙ СЕРТИФИКАТ КУРСА NOTIQ-KIDS',
    heading: 'Сертификат об успешном завершении',
    presentedTo: 'Настоящим подтверждается, что ученик:',
    completedLine: 'успешно завершил(а) 100% программы логопедического курса:',
    courseLabel: 'Название курса',
    teacherLabel: 'Ответственный логопед / педагог',
    dateLabel: 'Дата выдачи',
    codeLabel: 'Номер сертификата',
    verifiedLine: 'Подтверждено на платформе развития речи Notiq-Kids',
    printBtn: 'Печать / Сохранить PDF',
    closeBtn: 'Закрыть',
    lessonsUnit: 'уроков пройдено',
  },
  en: {
    badge: 'OFFICIAL NOTIQ-KIDS COURSE CERTIFICATE',
    heading: 'Certificate of Achievement',
    presentedTo: 'This certificate is proudly presented to:',
    completedLine: 'for successfully completing 100% of the speech therapy course:',
    courseLabel: 'Course title',
    teacherLabel: 'Lead Speech Therapist',
    dateLabel: 'Date issued',
    codeLabel: 'Certificate ID',
    verifiedLine: 'Verified on the Notiq-Kids Speech Therapy Platform',
    printBtn: 'Print / Save PDF',
    closeBtn: 'Close',
    lessonsUnit: 'lessons completed',
  },
  kaa: {
    badge: 'NOTIQ-KIDS РӘСМИЙ КУРС СЕРТИФИКАТЫ',
    heading: 'Сәтли жуўмақлаў сертификаты',
    presentedTo: 'Бул сертификат төмендеги оқыўшыға тапсырылады:',
    completedLine: 'Төмендеги логопедиялық курс бағдарламасын 100% табыслы тамамлағаны ушын:',
    courseLabel: 'Курс аты',
    teacherLabel: 'Жуўапкер логопед / устаз',
    dateLabel: 'Берилген сәне',
    codeLabel: 'Сертификат номери',
    verifiedLine: 'Notiq-Kids сөйлеўди раўажландырыў платформасында тастыйықланған',
    printBtn: 'Басып шығарыў / PDF сақлаў',
    closeBtn: 'Жабыў',
    lessonsUnit: 'сабақ орынланды',
  },
};

export const CourseCertificateModal: React.FC<CourseCertificateModalProps> = ({
  isOpen,
  onClose,
  lang,
  studentName,
  courseTitle,
  teacherName,
  certificateCode,
  issuedAt,
  completedLessonsCount,
  totalLessonsCount,
}) => {
  if (!isOpen) return null;
  const copy = CERT_COPY[lang] || CERT_COPY.uz;
  const formattedDate = issuedAt
    ? new Date(issuedAt).toLocaleDateString(lang === 'en' ? 'en-US' : lang === 'ru' ? 'ru-RU' : 'uz-UZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-xs">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-amber-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 print:hidden">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Award className="w-4 h-4 text-amber-600" />
            <span>{copy.heading}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{copy.printBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeBtn}
              className="w-8 h-8 rounded-xl bg-slate-200/80 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Canvas */}
        <div className="p-5 sm:p-8 overflow-y-auto">
          <div className="relative rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/60 p-6 sm:p-8 text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold tracking-wider uppercase">
              <Award className="w-3.5 h-3.5 text-amber-700" />
              <span>{copy.badge}</span>
            </div>

            <div className="space-y-1">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                {copy.heading}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">{copy.presentedTo}</p>
            </div>

            <div className="py-3 px-4 border-y border-amber-200/80 bg-white/80 rounded-xl">
              <p className="font-display font-black text-2xl sm:text-3xl text-emerald-800 tracking-tight">
                {studentName}
              </p>
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <p className="text-xs sm:text-sm text-slate-600">{copy.completedLine}</p>
              <p className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                «{courseTitle}»
              </p>
              {typeof completedLessonsCount === 'number' && typeof totalLessonsCount === 'number' && totalLessonsCount > 0 && (
                <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 tabular-nums">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {completedLessonsCount}/{totalLessonsCount} {copy.lessonsUnit} (100%)
                  </span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200/80 text-left">
              <div className="p-3 rounded-xl bg-white/90 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {copy.teacherLabel}
                </span>
                <span className="text-xs font-bold text-slate-900 mt-0.5 block truncate">
                  {teacherName}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/90 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {copy.dateLabel}
                </span>
                <span className="text-xs font-bold text-slate-900 mt-0.5 block tabular-nums">
                  {formattedDate}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/90 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {copy.codeLabel}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-800 mt-0.5 block tabular-nums">
                  {certificateCode}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{copy.verifiedLine}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
