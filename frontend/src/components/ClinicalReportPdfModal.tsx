'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { X, Printer, FileText, Award, CheckCircle2, Star } from 'lucide-react';
import { UserProgress } from '../types';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import { getTargetSoundsMeta } from '../data/contentRegistry';

interface ClinicalReportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  grade?: string;
  teacherName?: string;
  progress: Partial<UserProgress> | null;
}

type DocMode = 'report' | 'certificate';

const COPY: Record<
  AppLanguage,
  {
    modalTitle: string;
    tabReport: string;
    tabCert: string;
    printBtn: string;
    closeBtn: string;
    reportHeading: string;
    reportSubheading: string;
    studentLabel: string;
    gradeLabel: string;
    dateLabel: string;
    therapistLabel: string;
    summaryStats: string;
    totalStars: string;
    exercisesDone: string;
    avgAccuracy: string;
    streakDays: string;
    soundTableTitle: string;
    colSound: string;
    colLevel: string;
    colAttempts: string;
    colAccuracy: string;
    colStatus: string;
    statusMastered: string;
    statusProgress: string;
    statusNeedsWork: string;
    therapistNotesLabel: string;
    therapistNotesPlaceholder: string;
    signatureLabel: string;
    certTitle: string;
    certSubtitle: string;
    certAwardedTo: string;
    certBody: string;
    certMasteredSounds: string;
    certSeal: string;
  }
> = {
  uz: {
    modalTitle: 'PDF Logopedik Hisobot va Sertifikat',
    tabReport: 'Klinik hisobot (A4)',
    tabCert: 'Bola sertifikati',
    printBtn: 'PDF saqlash / Chop etish',
    closeBtn: 'Yopish',
    reportHeading: 'NOTIQ-KIDS LOGOPEDIK XULOSA VA PROGRESS HISOBOTI',
    reportSubheading: 'Bolalar nutqini rivojlantirish va artikulyatsiya monitoringi',
    studentLabel: 'O‘quvchi',
    gradeLabel: 'Sinf / Guruh',
    dateLabel: 'Sana',
    therapistLabel: 'Mas’ul logoped',
    summaryStats: 'Umumiy ko‘rsatkichlar',
    totalStars: 'Jami yulduzchalar',
    exercisesDone: 'Bajarilgan mashqlar',
    avgAccuracy: 'O‘rtacha aniqlik',
    streakDays: 'Kunlik seriya',
    soundTableTitle: 'Muammoli tovushlar bo‘yicha klinik dinamika',
    colSound: 'Tovush',
    colLevel: 'Bosqich',
    colAttempts: 'Urinishlar',
    colAccuracy: 'Aniqlik',
    colStatus: 'Holat',
    statusMastered: 'O‘zlashtirilgan',
    statusProgress: 'Jarayonda',
    statusNeedsWork: 'Qo‘shimcha mashq kerak',
    therapistNotesLabel: 'Logoped xulosasi va uyga tavsiyalar',
    therapistNotesPlaceholder: 'Masalan: R va SH tovushlarida ijobiy o‘sish kuzatildi. Har kuni 10 daqiqa artikulyatsiya oynasi va tez aytish mashqlarini davom ettirish tavsiya etiladi.',
    signatureLabel: 'Logoped imzosi va sana',
    certTitle: 'FAXRIY SERTIFIKAT',
    certSubtitle: 'NOTIQ-KIDS NUTQ RIVOJLANTIRISH PLATFORMASI',
    certAwardedTo: 'Ushbu sertifikat bilan taqdirlanadi:',
    certBody: 'Muntazam mashqlar, tirishqoqlik va aniq talaffuz yo‘lidagi ajoyib yutuqlari uchun!',
    certMasteredSounds: 'Faol o‘zlashtirilgan tovushlar',
    certSeal: 'Notiq Ustasi',
  },
  ru: {
    modalTitle: 'PDF Логопедический отчёт и Сертификат',
    tabReport: 'Клинический отчёт (A4)',
    tabCert: 'Сертификат ребёнка',
    printBtn: 'Сохранить PDF / Печать',
    closeBtn: 'Закрыть',
    reportHeading: 'NOTIQ-KIDS — ЛОГОПЕДИЧЕСКОЕ ЗАКЛЮЧЕНИЕ И ОТЧЁТ О ПРОГРЕССЕ',
    reportSubheading: 'Мониторинг развития детской речи и звукопроизношения',
    studentLabel: 'Ученик',
    gradeLabel: 'Класс / Группа',
    dateLabel: 'Дата',
    therapistLabel: 'Логопед',
    summaryStats: 'Основные показатели',
    totalStars: 'Всего звёзд',
    exercisesDone: 'Выполнено упражнений',
    avgAccuracy: 'Средняя точность',
    streakDays: 'Серия дней',
    soundTableTitle: 'Динамика по проблемным звукам',
    colSound: 'Звук',
    colLevel: 'Этап',
    colAttempts: 'Попытки',
    colAccuracy: 'Точность',
    colStatus: 'Статус',
    statusMastered: 'Закреплён',
    statusProgress: 'В процессе',
    statusNeedsWork: 'Требует практики',
    therapistNotesLabel: 'Заключение логопеда и рекомендации',
    therapistNotesPlaceholder: 'Например: Отмечается уверенный прогресс по звукам Р и Ш. Рекомендуется 10 минут ежедневной артикуляционной гимнастики.',
    signatureLabel: 'Подпись логопеда и дата',
    certTitle: 'ПОЧЁТНЫЙ СЕРТИФИКАТ',
    certSubtitle: 'ПЛАТФОРМА РАЗВИТИЯ РЕЧИ NOTIQ-KIDS',
    certAwardedTo: 'Награждается:',
    certBody: 'За старание, ежедневные тренировки и отличные успехи в чистом произношении!',
    certMasteredSounds: 'Освоенные звуки',
    certSeal: 'Мастер Речи',
  },
  en: {
    modalTitle: 'PDF Clinical Report & Kid Certificate',
    tabReport: 'Clinical Report (A4)',
    tabCert: 'Kid Certificate',
    printBtn: 'Save PDF / Print',
    closeBtn: 'Close',
    reportHeading: 'NOTIQ-KIDS SPEECH THERAPY PROGRESS REPORT',
    reportSubheading: 'Pediatric Articulation & Phonemic Mastery Summary',
    studentLabel: 'Student',
    gradeLabel: 'Grade / Group',
    dateLabel: 'Date',
    therapistLabel: 'Speech Therapist',
    summaryStats: 'Performance Overview',
    totalStars: 'Total Stars',
    exercisesDone: 'Exercises Completed',
    avgAccuracy: 'Average Accuracy',
    streakDays: 'Daily Streak',
    soundTableTitle: 'Target Phoneme Clinical Breakdown',
    colSound: 'Sound',
    colLevel: 'Stage',
    colAttempts: 'Attempts',
    colAccuracy: 'Accuracy',
    colStatus: 'Status',
    statusMastered: 'Mastered',
    statusProgress: 'In Progress',
    statusNeedsWork: 'Needs Practice',
    therapistNotesLabel: 'Therapist Clinical Notes & Home Recommendations',
    therapistNotesPlaceholder: 'e.g., Strong steady gains on R and TH sounds. Continue 10 minutes daily mirror practice and rhythmic tongue twisters.',
    signatureLabel: 'Therapist Signature & Date',
    certTitle: 'CERTIFICATE OF ACHIEVEMENT',
    certSubtitle: 'NOTIQ-KIDS SPEECH THERAPY PLATFORM',
    certAwardedTo: 'Proudly presented to:',
    certBody: 'For dedication, joyful daily practice, and outstanding progress in clear speech!',
    certMasteredSounds: 'Target Sounds Mastered',
    certSeal: 'Master Speaker',
  },
  kaa: {
    modalTitle: 'PDF Логопедиялық Есабат ҳәм Сертификат',
    tabReport: 'Клиникалық есабат (A4)',
    tabCert: 'Бала сертификаты',
    printBtn: 'PDF сақлаў / Басып шығарыў',
    closeBtn: 'Жабыў',
    reportHeading: 'NOTIQ-KIDS ЛОГОПЕДИЯЛЫҚ ЖУЎМАҚ ҲӘМ ПРОГРЕСС ЕСАБАТЫ',
    reportSubheading: 'Балалар нутқын раўажландырыў ҳәм артикуляция мониторинги',
    studentLabel: 'Оқыўшы',
    gradeLabel: 'Класс / Топар',
    dateLabel: 'Сәне',
    therapistLabel: 'Жуўапкер логопед',
    summaryStats: 'Улыўма көрсеткишлер',
    totalStars: 'Жәми жулдызшалар',
    exercisesDone: 'Орынланған шынығыўлар',
    avgAccuracy: 'Орташа анықлық',
    streakDays: 'Күнлик серия',
    soundTableTitle: 'Машқалалы дыбыслар бойынша клиникалық динамика',
    colSound: 'Дыбыс',
    colLevel: 'Басқыш',
    colAttempts: 'Урыныслар',
    colAccuracy: 'Анықлық',
    colStatus: 'Жағдайы',
    statusMastered: 'Өзлестирилген',
    statusProgress: 'Процессте',
    statusNeedsWork: 'Қосымша шынығыў керек',
    therapistNotesLabel: 'Логопед жуўмағы ҳәм үйге усыныслар',
    therapistNotesPlaceholder: 'Мысалы: Р ҳәм Қ дыбысларында унамлы өсиў бар. Ҳәр күни 10 минут артикуляция айнасы ҳәм жаңылтпашларды даўам етиў усыныс етиледи.',
    signatureLabel: 'Логопед қолы ҳәм сәне',
    certTitle: 'ҲҮРМЕТЛИ СЕРТИФИКАТ',
    certSubtitle: 'NOTIQ-KIDS НУТҚ РАЎАЖЛАНДЫРЫЎ ПЛАТФОРМАСЫ',
    certAwardedTo: 'Усы сертификат пенен сыйлықланады:',
    certBody: 'Тараққыйлы шынығыўлар, талапшаңлық ҳәм анық айтылыў жолындағы әжайып жетискенликлери ушын!',
    certMasteredSounds: 'Өзлестирилген дыбыслар',
    certSeal: 'Шешен Уста',
  },
};

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const ClinicalReportPdfModal: React.FC<ClinicalReportPdfModalProps> = ({
  isOpen,
  onClose,
  studentName,
  grade,
  teacherName,
  progress,
}) => {
  const { lang } = useAppLanguage();
  const copy = COPY[lang] || COPY.uz;

  const [docMode, setDocMode] = useState<DocMode>('report');
  const [therapistNote, setTherapistNote] = useState(copy.therapistNotesPlaceholder);

  const todayFormatted = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const soundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);

  const soundRows = useMemo(() => {
    const stats = progress?.pronunciationStats || {};
    return soundsMeta.slice(0, 12).map((s) => {
      const st = stats[s.sound];
      const accuracy = st?.accuracy ?? 0;
      const attempts = st?.totalAttempts ?? 0;
      const level = st?.currentLevel ?? 1;
      const completedCount = st?.completedLevels?.length ?? 0;
      const status =
        completedCount >= 8 || accuracy >= 85
          ? 'mastered'
          : attempts > 0
          ? 'progress'
          : 'needs_work';
      return { id: s.sound, label: s.sound, accuracy, attempts, level, status };
    });
  }, [soundsMeta, progress]);

  const totalStars = progress?.stars ?? 0;
  const totalExercises = progress?.totalExercisesDone ?? 0;
  const streakDays = progress?.streakDays ?? 1;
  const practicedRows = soundRows.filter((r) => r.attempts > 0);
  const avgAccuracy =
    practicedRows.length > 0
      ? Math.round(
          practicedRows.reduce((sum, r) => sum + r.accuracy, 0) / practicedRows.length
        )
      : progress?.diagnosticHistory?.[0]?.totalScore ?? 0;

  const masteredSoundLabels = soundRows
    .filter((r) => r.status === 'mastered')
    .map((r) => r.label);

  if (!isOpen) return null;

  const handlePrintPdf = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }

    const isCert = docMode === 'certificate';
    const htmlContent = isCert
      ? `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(copy.certTitle)} — ${escapeHtml(studentName)}</title>
  <style>
    @page { size: A4 landscape; margin: 12mm; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; margin: 0; padding: 0; color: #0f172a; }
    .cert { border: 10px double #f59e0b; border-radius: 24px; padding: 36px 44px; min-height: 170mm; box-sizing: border-box; background: linear-gradient(135deg, #fffbeb 0%, #ffffff 50%, #fff7ed 100%); display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
    .sub { font-size: 13px; letter-spacing: 3px; font-weight: 800; color: #ea580c; }
    .title { font-size: 40px; font-weight: 900; color: #0f172a; margin: 10px 0 6px; letter-spacing: 2px; }
    .awarded { font-size: 16px; color: #475569; margin-top: 16px; }
    .name { font-size: 36px; font-weight: 900; color: #c2410c; margin: 10px 0; border-bottom: 3px solid #fed7aa; display: inline-block; padding: 4px 36px; }
    .desc { font-size: 16px; color: #334155; max-width: 620px; margin: 14px auto; line-height: 1.5; }
    .stats { display: flex; justify-content: center; gap: 28px; margin: 18px 0; }
    .stat { background: #ffffff; border: 2px solid #fde68a; border-radius: 16px; padding: 12px 24px; }
    .stat-v { font-size: 24px; font-weight: 900; color: #b45309; }
    .stat-l { font-size: 12px; font-weight: 700; color: #64748b; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #fde68a; font-size: 13px; color: #475569; }
    .seal { background: #f59e0b; color: #fff; padding: 10px 20px; border-radius: 999px; font-weight: 900; font-size: 14px; }
  </style>
</head>
<body>
  <div class="cert">
    <div>
      <div class="sub">${escapeHtml(copy.certSubtitle)}</div>
      <div class="title">${escapeHtml(copy.certTitle)}</div>
      <div class="awarded">${escapeHtml(copy.certAwardedTo)}</div>
      <div class="name">${escapeHtml(studentName)}</div>
      <div class="desc">${escapeHtml(copy.certBody)}</div>
      <div class="stats">
        <div class="stat"><div class="stat-v">⭐ ${totalStars}</div><div class="stat-l">${escapeHtml(copy.totalStars)}</div></div>
        <div class="stat"><div class="stat-v">${totalExercises}</div><div class="stat-l">${escapeHtml(copy.exercisesDone)}</div></div>
        <div class="stat"><div class="stat-v">${avgAccuracy}%</div><div class="stat-l">${escapeHtml(copy.avgAccuracy)}</div></div>
      </div>
      ${
        masteredSoundLabels.length > 0
          ? `<div style="font-size:13px;font-weight:700;color:#0f766e;">${escapeHtml(copy.certMasteredSounds)}: ${escapeHtml(masteredSoundLabels.join(', '))}</div>`
          : ''
      }
    </div>
    <div class="footer">
      <div>${escapeHtml(copy.dateLabel)}: <strong>${escapeHtml(todayFormatted)}</strong></div>
      <div class="seal">★ ${escapeHtml(copy.certSeal)} ★</div>
      <div>${escapeHtml(copy.therapistLabel)}: <strong>${escapeHtml(teacherName || 'Notiq-Kids')}</strong></div>
    </div>
  </div>
</body>
</html>`
      : `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(copy.reportHeading)} — ${escapeHtml(studentName)}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; margin: 0; color: #0f172a; font-size: 12px; }
    .hdr { border-bottom: 3px solid #ea580c; padding-bottom: 12px; margin-bottom: 16px; }
    .hdr h1 { margin: 0; font-size: 17px; color: #0f172a; }
    .hdr p { margin: 4px 0 0; color: #64748b; font-size: 12px; }
    .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-bottom: 16px; }
    .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 16px; }
    .card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; text-align: center; }
    .card b { display: block; font-size: 18px; color: #ea580c; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th, td { border: 1px solid #e2e8f0; padding: 7px 10px; text-align: left; }
    th { background: #fff7ed; color: #9a3412; font-weight: 700; }
    .notes { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; min-height: 60px; margin-bottom: 24px; line-height: 1.5; }
    .sign { display: flex; justify-content: space-between; padding-top: 16px; border-top: 1px dashed #94a3b8; color: #475569; }
  </style>
</head>
<body>
  <div class="hdr">
    <h1>${escapeHtml(copy.reportHeading)}</h1>
    <p>${escapeHtml(copy.reportSubheading)}</p>
  </div>
  <div class="meta">
    <div><strong>${escapeHtml(copy.studentLabel)}:</strong> ${escapeHtml(studentName)}</div>
    <div><strong>${escapeHtml(copy.dateLabel)}:</strong> ${escapeHtml(todayFormatted)}</div>
    <div><strong>${escapeHtml(copy.gradeLabel)}:</strong> ${escapeHtml(grade || progress?.grade || '1-sinf')}</div>
    <div><strong>${escapeHtml(copy.therapistLabel)}:</strong> ${escapeHtml(teacherName || 'Notiq-Kids')}</div>
  </div>
  <div class="cards">
    <div class="card"><b>${totalStars}</b><span>${escapeHtml(copy.totalStars)}</span></div>
    <div class="card"><b>${totalExercises}</b><span>${escapeHtml(copy.exercisesDone)}</span></div>
    <div class="card"><b>${avgAccuracy}%</b><span>${escapeHtml(copy.avgAccuracy)}</span></div>
    <div class="card"><b>${streakDays}</b><span>${escapeHtml(copy.streakDays)}</span></div>
  </div>
  <h3 style="margin:0 0 8px;">${escapeHtml(copy.soundTableTitle)}</h3>
  <table>
    <thead>
      <tr>
        <th>${escapeHtml(copy.colSound)}</th>
        <th>${escapeHtml(copy.colLevel)}</th>
        <th>${escapeHtml(copy.colAttempts)}</th>
        <th>${escapeHtml(copy.colAccuracy)}</th>
        <th>${escapeHtml(copy.colStatus)}</th>
      </tr>
    </thead>
    <tbody>
      ${soundRows
        .map(
          (r) => `<tr>
            <td><strong>${escapeHtml(r.label)}</strong></td>
            <td>${r.level}/8</td>
            <td>${r.attempts}</td>
            <td>${r.accuracy}%</td>
            <td>${escapeHtml(
              r.status === 'mastered'
                ? copy.statusMastered
                : r.status === 'progress'
                ? copy.statusProgress
                : copy.statusNeedsWork
            )}</td>
          </tr>`
        )
        .join('')}
    </tbody>
  </table>
  <h3 style="margin:0 0 6px;">${escapeHtml(copy.therapistNotesLabel)}</h3>
  <div class="notes">${escapeHtml(therapistNote)}</div>
  <div class="sign">
    <span>${escapeHtml(copy.signatureLabel)}: ________________________</span>
    <span>${escapeHtml(todayFormatted)}</span>
  </div>
</body>
</html>`;

    doc.open();
    doc.write(htmlContent);
    doc.close();

    window.setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }, 150);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <h2 className="font-display font-black text-base sm:text-lg text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-600 shrink-0" />
            <span>{copy.modalTitle}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeBtn}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 pt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setDocMode('report')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 ${
                docMode === 'report'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{copy.tabReport}</span>
            </button>
            <button
              type="button"
              onClick={() => setDocMode('certificate')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 ${
                docMode === 'certificate'
                  ? 'bg-white text-amber-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{copy.tabCert}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-4 py-2.5 min-h-[40px] rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>{copy.printBtn}</span>
          </button>
        </div>

        {/* Document Preview Area */}
        <div className="p-5 overflow-y-auto space-y-4">
          {docMode === 'report' ? (
            <div className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-white">
              <div className="border-b-2 border-orange-500 pb-3">
                <h3 className="font-display font-black text-base text-slate-900">
                  {copy.reportHeading}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{copy.reportSubheading}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-200">
                <div>
                  <span className="text-slate-400 block">{copy.studentLabel}</span>
                  <strong className="text-slate-900">{studentName}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.gradeLabel}</span>
                  <strong className="text-slate-900">{grade || progress?.grade || '1-sinf'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.dateLabel}</span>
                  <strong className="text-slate-900 tabular-nums">{todayFormatted}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.therapistLabel}</span>
                  <strong className="text-slate-900">{teacherName || 'Notiq-Kids'}</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xl font-black text-amber-800 tabular-nums">{totalStars}</div>
                  <div className="text-[11px] font-bold text-amber-900">{copy.totalStars}</div>
                </div>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                  <div className="text-xl font-black text-sky-800 tabular-nums">{totalExercises}</div>
                  <div className="text-[11px] font-bold text-sky-900">{copy.exercisesDone}</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xl font-black text-emerald-800 tabular-nums">{avgAccuracy}%</div>
                  <div className="text-[11px] font-bold text-emerald-900">{copy.avgAccuracy}</div>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                  <div className="text-xl font-black text-indigo-800 tabular-nums">{streakDays}</div>
                  <div className="text-[11px] font-bold text-indigo-900">{copy.streakDays}</div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-orange-50 text-orange-900">
                      <th className="p-2 border border-slate-200 text-left">{copy.colSound}</th>
                      <th className="p-2 border border-slate-200 text-left">{copy.colLevel}</th>
                      <th className="p-2 border border-slate-200 text-left">{copy.colAttempts}</th>
                      <th className="p-2 border border-slate-200 text-left">{copy.colAccuracy}</th>
                      <th className="p-2 border border-slate-200 text-left">{copy.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {soundRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="p-2 border border-slate-200 font-black">{row.label}</td>
                        <td className="p-2 border border-slate-200 tabular-nums">{row.level}/8</td>
                        <td className="p-2 border border-slate-200 tabular-nums">{row.attempts}</td>
                        <td className="p-2 border border-slate-200 tabular-nums font-bold">
                          {row.accuracy}%
                        </td>
                        <td className="p-2 border border-slate-200">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                              row.status === 'mastered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : row.status === 'progress'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {row.status === 'mastered'
                              ? copy.statusMastered
                              : row.status === 'progress'
                              ? copy.statusProgress
                              : copy.statusNeedsWork}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <label
                  htmlFor="pdf-therapist-notes"
                  className="block text-xs font-extrabold text-slate-700 mb-1.5"
                >
                  {copy.therapistNotesLabel}
                </label>
                <textarea
                  id="pdf-therapist-notes"
                  rows={3}
                  value={therapistNote}
                  onChange={(e) => setTherapistNote(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-300"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border-4 border-double border-amber-400 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 sm:p-8 text-center space-y-4">
              <p className="text-[11px] font-black tracking-[0.25em] text-orange-600 uppercase">
                {copy.certSubtitle}
              </p>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-slate-900">
                {copy.certTitle}
              </h3>
              <p className="text-xs font-semibold text-slate-500">{copy.certAwardedTo}</p>
              <div className="text-2xl sm:text-3xl font-black text-orange-700 border-b-2 border-amber-300 inline-block px-8 pb-1">
                {studentName}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 max-w-md mx-auto leading-relaxed">
                {copy.certBody}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <div className="px-4 py-2.5 rounded-2xl bg-white border border-amber-200 shadow-xs">
                  <div className="text-lg font-black text-amber-700 inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    {totalStars}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">{copy.totalStars}</div>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white border border-emerald-200 shadow-xs">
                  <div className="text-lg font-black text-emerald-700 tabular-nums">
                    {avgAccuracy}%
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">{copy.avgAccuracy}</div>
                </div>
              </div>

              {masteredSoundLabels.length > 0 && (
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {copy.certMasteredSounds}: {masteredSoundLabels.join(', ')}
                  </span>
                </div>
              )}

              <div className="pt-4 border-t border-amber-200/80 flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span className="tabular-nums">{todayFormatted}</span>
                <span className="px-3 py-1 rounded-full bg-amber-500 text-white font-black">
                  ★ {copy.certSeal} ★
                </span>
                <span>{teacherName || 'Notiq-Kids'}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
