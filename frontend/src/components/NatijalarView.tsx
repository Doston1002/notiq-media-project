'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { UserProgress, ViewMode, DiagnosticArea } from '../types';
import { getDiagnosticAreasMeta, getTargetSoundsMeta } from '../data/contentRegistry';
import { useAppLanguage } from '../i18n';
import { ShareResultsModal } from './ShareResultsModal';
import { LearningRoadmap } from './LearningRoadmap';
import { StudentAchievementsChart } from './StudentAchievementsChart';
import { BadgesDisplay } from './BadgesDisplay';
import { PracticeHistoryTimeline } from './PracticeHistoryTimeline';
import { PronunciationMasteryAnalytics } from './PronunciationMasteryAnalytics';
import { PhonemeStatsRechartsPanel } from './PhonemeStatsRechartsPanel';
import { ClinicalReportPdfModal } from './ClinicalReportPdfModal';
import {
  PHONEME_CATEGORY_ORDER,
  PhonemeCategoryFilter,
  getPhonemeCategoryLabel,
  matchesPhonemeCategory,
} from '../utils/phonemeCategories';
import { exportPhonemeMasteryReportPdf } from '../utils/exportPhonemeReportPdf';
import { 
  Award, 
  Sparkles, 
  CheckCircle2, 
  TrendingUp, 
  Flame, 
  RotateCcw, 
  Activity, 
  BookOpen, 
  Edit3, 
  Calendar, 
  AlertTriangle, 
  Smile, 
  Share2, 
  Send, 
  FileText,
  Timer,
  LineChart,
  Download,
  Filter,
  Check,
  Loader2,
} from 'lucide-react';

interface NatijalarViewProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
  onUpdateName: (newName: string, newGrade: string) => void;
  onResetProgress: () => void;
  onStartLevel?: (sound: string, level: number) => void;
  onOpenMasteryModal?: (sound: string) => void;
}

type NatijalarTab = 'mastery_analytics' | 'practice_history' | 'overview' | 'badges' | 'diagnostic';

export const NatijalarView: React.FC<NatijalarViewProps> = ({
  progress,
  onNavigate,
  onUpdateName,
  onResetProgress,
  onStartLevel,
  onOpenMasteryModal,
}) => {
  const { lang, t } = useAppLanguage();
  const diagnosticAreasMeta = useMemo(() => getDiagnosticAreasMeta(lang), [lang]);

  const [activeTab, setActiveTab] = useState<NatijalarTab>('mastery_analytics');
  const [selectedCategory, setSelectedCategory] = useState<PhonemeCategoryFilter>('all');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'done' | 'error'>('idle');
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(progress.studentName);
  const [gradeInput, setGradeInput] = useState(progress.grade);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const accuracyRate = progress.totalExercisesDone > 0
    ? Math.round((progress.correctAnswersCount / progress.totalExercisesDone) * 100)
    : 0;

  const categoryCounts = useMemo(() => {
    const targetSounds = getTargetSoundsMeta(lang).map((item) => item.sound);
    const seen = new Set(targetSounds.map((s) => s.toUpperCase()));
    const combinedSounds = [...targetSounds];
    for (const key of Object.keys(progress.pronunciationStats || {})) {
      if (!seen.has(key.toUpperCase())) {
        combinedSounds.push(key);
        seen.add(key.toUpperCase());
      }
    }

    const counts: Record<PhonemeCategoryFilter, number> = {
      all: combinedSounds.length,
      vowels: 0,
      fricatives: 0,
      plosives: 0,
      liquids: 0,
      nasals: 0,
    };

    for (const cat of PHONEME_CATEGORY_ORDER) {
      counts[cat] = combinedSounds.filter((sound) => matchesPhonemeCategory(sound, cat)).length;
    }

    return counts;
  }, [lang, progress.pronunciationStats]);

  const handleExportReport = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setExportStatus('idle');
    try {
      await exportPhonemeMasteryReportPdf({
        progress,
        lang,
        selectedCategory,
        rechartsContainerId: 'phoneme-recharts-svg-host',
        d3ContainerId: 'pronunciation-analytics-chart-wrapper',
      });
      setExportStatus('done');
      window.setTimeout(() => setExportStatus('idle'), 3000);
    } catch (err) {
      console.error('[NatijalarView] Failed to export phoneme mastery PDF:', err);
      setExportStatus('error');
      window.setTimeout(() => setExportStatus('idle'), 4000);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleSaveName = () => {
    if (nameInput.trim()) {
      onUpdateName(nameInput.trim(), gradeInput.trim());
      setIsEditingName(false);
    }
  };

  const latestDiagnostic = progress.diagnosticHistory?.[0];
  const warmUpCount = progress.warmUpHistory?.length || 0;
  const safeModuleProgress = progress.moduleProgress || {
    tovush: 0,
    rasm: 0,
    soz: 0,
    gap: 0,
    hikoya: 0,
  };

  const ui = {
    uz: {
      editName: 'Ismni o‘zgartirish',
      programSuffix: 'Nutqni rivojlantirish dasturi',
      streakSuffix: 'kunlik faol mashq',
      dailyStar: 'Kunlik Yulduz',
      tabDiagnostic: 'Diagnostika hisoboti',
      parentContact: 'Ota-onalar bilan aloqa',
      parentBannerTitle: 'Ota-onalarga natijalarni yuborish',
      parentBannerDesc: 'O‘quvchining erishgan yutuqlari, kunlik yulduzlari va logopedik tavsiyasini tayyor matnli xulosa qilib Telegram, WhatsApp yoki SMS orqali ulashing.',
      strongTitle: 'Kuchli tomonlaringiz:',
      strongDesc: 'Ushbu sohalarda eng yuqori natijalarga erishmoqdasiz',
      strongItem1Title: 'Lug‘at boyligi',
      strongItem1Desc: 'Predmetlarni aniq nomlay olish va tushunish',
      strongItem2Title: 'Tovushni so‘zdan aniqlash',
      strongItem2Desc: 'So‘z boshidagi va oxiridagi tovushlarni topish',
      focusTitle: 'Qayta ishlash kerak bo‘lgan bo‘limlar:',
      focusDesc: 'Logoped tomonidan tavsiya etilgan qo‘shimcha mashqlar',
      focusItem1Title: 'Bog‘lanishli nutq (Hikoya tuzish)',
      focusItem1Desc: 'Voqealarni ketma-ket bayon qilish ustida ishlash',
      focusItem2Title: 'Gap tuzishda grammatik aloqa',
      focusItem2Desc: 'So‘zlarni o‘zaro to‘g‘ri shaklda bog‘lash',
      practiceBtn: 'Mashq qilish',
      doneSuffix: 'bajarildi',
      latestDiagTitle: 'Oxirgi diagnostika hisoboti',
      diagRecs: 'Logopedik tavsiyalar:',
      noDiagTitle: 'Hozircha diagnostika natijasi mavjud emas',
      noDiagDesc: 'Bolaning nutqiy rivojlanishini 10 ta maxsus test orqali aniqlang va individual reja oling.',
      takeDiag: 'Diagnostikadan o‘tish',
      resetConfirm: 'Barcha yutuqlar va natijalarni nollashtirmoqchimisiz?',
      resetBtn: 'Natijalarni qayta nollashtirish (Reset)',
      exportReport: 'Hisobotni yuklash (PDF)',
      exportingReport: 'PDF tayyorlanmoqda...',
      exportDone: 'PDF yuklandi',
      exportError: 'Qayta urinib ko‘ring',
      categoryFilterLabel: 'Tovush toifasi:',
      resetFilter: 'Filtrni tozalash',
      exportTooltip: 'Tovushlar mahorati, grafiklar va mashq tendensiyalari bo‘yicha PDF hisobotni yuklab olish',
    },
    ru: {
      editName: 'Изменить имя',
      programSuffix: 'Программа развития речи',
      streakSuffix: 'дн. активных занятий',
      dailyStar: 'Звезда дня',
      tabDiagnostic: 'Отчёт диагностики',
      parentContact: 'Связь с родителями',
      parentBannerTitle: 'Отправить результаты родителям',
      parentBannerDesc: 'Поделитесь достижениями ребёнка, звёздами дня и рекомендациями логопеда в Telegram, WhatsApp или SMS.',
      strongTitle: 'Сильные стороны:',
      strongDesc: 'В этих направлениях достигнуты лучшие результаты',
      strongItem1Title: 'Словарный запас',
      strongItem1Desc: 'Точное называние предметов и понимание значений',
      strongItem2Title: 'Распознавание звуков',
      strongItem2Desc: 'Нахождение звуков в начале и конце слова',
      focusTitle: 'Что стоит потренировать:',
      focusDesc: 'Дополнительные упражнения от логопеда',
      focusItem1Title: 'Связная речь (Составление историй)',
      focusItem1Desc: 'Последовательный пересказ событий по картинкам',
      focusItem2Title: 'Грамматический строй предложения',
      focusItem2Desc: 'Правильное согласование слов в предложении',
      practiceBtn: 'Тренировать',
      doneSuffix: 'выполнено',
      latestDiagTitle: 'Последний отчёт диагностики',
      diagRecs: 'Рекомендации логопеда:',
      noDiagTitle: 'Результатов диагностики пока нет',
      noDiagDesc: 'Пройдите 10 интерактивных заданий и получите персональный план развития речи.',
      takeDiag: 'Пройти диагностику',
      resetConfirm: 'Сбросить все достижения и результаты для текущего языка?',
      resetBtn: 'Сбросить результаты',
      exportReport: 'Экспорт отчёта (PDF)',
      exportingReport: 'Создание PDF...',
      exportDone: 'PDF скачан',
      exportError: 'Попробуйте снова',
      categoryFilterLabel: 'Категория звуков:',
      resetFilter: 'Сбросить',
      exportTooltip: 'Скачать сводный PDF-отчёт с графиками и трендами практики по звукам',
    },
    en: {
      editName: 'Edit name',
      programSuffix: 'Speech Development Program',
      streakSuffix: 'day active streak',
      dailyStar: 'Daily Stars',
      tabDiagnostic: 'Diagnostic Report',
      parentContact: 'Parent Sharing',
      parentBannerTitle: 'Share results with parents',
      parentBannerDesc: 'Send a ready-to-share summary of stars, accuracy, and speech therapist recommendations via Telegram, WhatsApp, or SMS.',
      strongTitle: 'Strongest Areas:',
      strongDesc: 'Where the learner achieves the highest accuracy',
      strongItem1Title: 'Vocabulary Mastery',
      strongItem1Desc: 'Naming objects clearly and understanding word meanings',
      strongItem2Title: 'Phonemic Awareness',
      strongItem2Desc: 'Spotting target sounds at the start and end of words',
      focusTitle: 'Areas to Practice Next:',
      focusDesc: 'Recommended extra practice from your speech coach',
      focusItem1Title: 'Connected Speech (Story Building)',
      focusItem1Desc: 'Arranging and retelling events in logical order',
      focusItem2Title: 'Sentence Grammar Structure',
      focusItem2Desc: 'Connecting words into natural, accurate sentences',
      practiceBtn: 'Practice',
      doneSuffix: 'completed',
      latestDiagTitle: 'Latest Diagnostic Report',
      diagRecs: 'Speech Therapist Recommendations:',
      noDiagTitle: 'No diagnostic results yet',
      noDiagDesc: 'Complete the 10-question assessment to generate a personalized speech plan.',
      takeDiag: 'Start Diagnostic',
      resetConfirm: 'Reset all progress and achievements for this language?',
      resetBtn: 'Reset Progress',
      exportReport: 'Export Report',
      exportingReport: 'Generating PDF...',
      exportDone: 'PDF Downloaded',
      exportError: 'Export failed',
      categoryFilterLabel: 'Phoneme category:',
      resetFilter: 'Reset',
      exportTooltip: 'Download a summary PDF of phoneme mastery, active charts, and practice trends',
    },
    kaa: {
      editName: 'Атын өзгертиў',
      programSuffix: 'Сөйлеўди раўажландырыў бағдарламасы',
      streakSuffix: 'күнлик белсенди шынығыў',
      dailyStar: 'Күнлик Жулдыз',
      tabDiagnostic: 'Диагностика есабаты',
      parentContact: 'Ата-аналар менен байланыс',
      parentBannerTitle: 'Ата-аналарға нәтийжелерди жибериў',
      parentBannerDesc: 'Оқыўшының жетискенликлери, күнлик жулдызлары ҳәм логопед усынысын Telegram, WhatsApp ямаса SMS арқалы бөлисиң.',
      strongTitle: 'Күшли тәреплериңиз:',
      strongDesc: 'Усы бағдарларда ең жоқары нәтийжелерге ериспектесиз',
      strongItem1Title: 'Сөзлик байлығы',
      strongItem1Desc: 'Затларды анық атаў ҳәм түсиниў',
      strongItem2Title: 'Сести сөзден ажыратыў',
      strongItem2Desc: 'Сөз басындағы ҳәм ақырындағы сеслерди табыў',
      focusTitle: 'Қайта ислеў керек бөлимлер:',
      focusDesc: 'Логопед тәрепинен усынылған қосымша шынығыўлар',
      focusItem1Title: 'Байланыслы сөйлеў (Гүрриң дүзиў)',
      focusItem1Desc: 'Ўақыяларды избе-из баянлаў үстинде ислеў',
      focusItem2Title: 'Гәп дүзиўде грамматикалық байланыс',
      focusItem2Desc: 'Сөзлерди өз-ара дурыс формада байланыстырыў',
      practiceBtn: 'Шынығыў',
      doneSuffix: 'орынланды',
      latestDiagTitle: 'Соңғы диагностика есабаты',
      diagRecs: 'Логопед усыныслары:',
      noDiagTitle: 'Ҳәзирше диагностика нәтийжеси жоқ',
      noDiagDesc: 'Баланың сөйлеў раўажланыўын 10 арнаўлы тест арқалы анықлаң ҳәм жеке реже алың.',
      takeDiag: 'Диагностикадан өтиў',
      resetConfirm: 'Усы тилдеги барлық жетискенликлер ҳәм нәтийжелерди нөлге түсирейик пе?',
      resetBtn: 'Нәтийжелерди тазалаў (Reset)',
      exportReport: 'Есабатты жүклеў (PDF)',
      exportingReport: 'PDF таярланбақта...',
      exportDone: 'PDF жүкленди',
      exportError: 'Қайта урынып көриң',
      categoryFilterLabel: 'Сес топары:',
      resetFilter: 'Тазалаў',
      exportTooltip: 'Сеслер шеберлиги, графиклери ҳәм шынығыў динамикасы бойынша PDF есабатты жүклеў',
    },
  }[lang];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      <div className="bg-sky-50 border border-sky-200/80 rounded-2xl px-4 py-2.5 text-xs font-semibold text-sky-900 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
        <span>{t('results.languageProgressNote')}</span>
      </div>
      
      {/* Profile & Main Stats Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 lg:p-8 border border-slate-200 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5 sm:gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 text-center sm:text-left min-w-0">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-sky-100 border-2 border-sky-300 flex items-center justify-center text-3xl sm:text-4xl shadow-xs shrink-0">
            👦
          </div>
          <div className="min-w-0 w-full sm:w-auto">
            {!isEditingName ? (
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h2 className="font-display font-black text-xl sm:text-2xl lg:text-3xl text-slate-800 truncate">
                  {progress.studentName}
                </h2>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer shrink-0"
                  title={ui.editName}
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="border border-slate-300 rounded-xl px-2.5 py-1.5 text-sm font-bold text-slate-800 w-full sm:w-36 focus:outline-sky-500"
                />
                <input
                  type="text"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value)}
                  className="border border-slate-300 rounded-xl px-2.5 py-1.5 text-sm text-slate-600 flex-1 sm:flex-none sm:w-28 focus:outline-sky-500"
                />
                <button
                  onClick={handleSaveName}
                  className="bg-sky-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  {t('common.save')}
                </button>
              </div>
            )}
            
            <p className="text-slate-400 text-xs sm:text-sm font-medium">
              {progress.grade} • {ui.programSuffix}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1 rounded-full text-xs font-bold">
                <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                <span>{progress.streakDays} {ui.streakSuffix}</span>
              </div>

              <button
                id="btn-quick-share-results"
                onClick={() => setShowShareModal(true)}
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 whitespace-nowrap"
                title={ui.parentBannerTitle}
              >
                <Share2 className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{t('results.shareResults')}</span>
              </button>

              <button
                id="btn-export-phoneme-report"
                type="button"
                disabled={isExportingPdf}
                onClick={handleExportReport}
                title={ui.exportTooltip}
                className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-65 text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 text-white animate-spin shrink-0" />
                ) : exportStatus === 'done' ? (
                  <Check className="w-3.5 h-3.5 text-white shrink-0" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-white shrink-0" />
                )}
                <span>
                  {isExportingPdf
                    ? ui.exportingReport
                    : exportStatus === 'done'
                      ? ui.exportDone
                      : exportStatus === 'error'
                        ? ui.exportError
                        : ui.exportReport}
                </span>
              </button>

              <button
                id="btn-open-pdf-report"
                type="button"
                onClick={() => setShowPdfModal(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{t('nav.pdfReport')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick summary numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-center gap-3 sm:gap-4 lg:gap-6 bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-100 w-full lg:w-auto shrink-0">
          <div className="text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase block">{t('results.totalStars')}</span>
            <span className="font-display font-black text-xl sm:text-2xl text-amber-500 flex items-center justify-center gap-1 tabular-nums">
              ⭐ {progress.stars}
            </span>
          </div>
          <div className="hidden lg:block w-px h-8 bg-slate-200" />
          <div className="text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase block">{ui.dailyStar}</span>
            <span className="font-display font-black text-xl sm:text-2xl text-orange-500 flex items-center justify-center gap-1 tabular-nums">
              🌟 {progress.dailyStarsCount ?? 1}
            </span>
          </div>
          <div className="hidden lg:block w-px h-8 bg-slate-200" />
          <div className="text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase block">{t('results.exercisesDone')}</span>
            <span className="font-display font-black text-xl sm:text-2xl text-emerald-600 tabular-nums">
              {progress.totalExercisesDone}
            </span>
          </div>
          <div className="hidden lg:block w-px h-8 bg-slate-200" />
          <div className="text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-bold uppercase block">{t('common.accuracy')}</span>
            <span className="font-display font-black text-xl sm:text-2xl text-purple-600 tabular-nums">
              {accuracyRate}%
            </span>
          </div>
        </div>
      </div>

      {/* 5 Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto no-scrollbar">

        {/* Tab 0: Pronunciation Mastery Analytics (D3) */}
        <button
          id="tab-btn-mastery-analytics"
          onClick={() => setActiveTab('mastery_analytics')}
          className={`flex-1 min-w-[140px] sm:min-w-[155px] min-h-[42px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'mastery_analytics'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <LineChart className="w-4 h-4 shrink-0" />
          <span>{t('results.pronunciationTab')}</span>
        </button>

        {/* Tab 1: Practice History */}
        <button
          id="tab-btn-practice-history"
          onClick={() => setActiveTab('practice_history')}
          className={`flex-1 min-w-[160px] sm:min-w-[170px] min-h-[42px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'practice_history'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Timer className="w-4 h-4 shrink-0" />
          <span>{t('results.historyTab')}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold tabular-nums ${
            activeTab === 'practice_history' ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-900'
          }`}>
            {warmUpCount}
          </span>
        </button>

        {/* Tab 2: General Overview */}
        <button
          id="tab-btn-overview"
          onClick={() => setActiveTab('overview')}
          className={`flex-1 min-w-[140px] sm:min-w-[150px] min-h-[42px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'overview'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-4 h-4 shrink-0" />
          <span>{t('results.overviewTab')}</span>
        </button>

        {/* Tab 3: Badges & Roadmap */}
        <button
          id="tab-btn-badges"
          onClick={() => setActiveTab('badges')}
          className={`flex-1 min-w-[150px] sm:min-w-[155px] min-h-[42px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'badges'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Award className="w-4 h-4 shrink-0" />
          <span>{t('results.badgesTab')}</span>
        </button>

        {/* Tab 4: Diagnostic Report */}
        <button
          id="tab-btn-diagnostic"
          onClick={() => setActiveTab('diagnostic')}
          className={`flex-1 min-w-[150px] sm:min-w-[155px] min-h-[42px] py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'diagnostic'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Activity className="w-4 h-4 shrink-0" />
          <span>{ui.tabDiagnostic}</span>
        </button>

      </div>

      {/* ======================================================== */}
      {/* TAB 0: PRONUNCIATION MASTERY ANALYTICS (RECHARTS + D3) */}
      {/* ======================================================== */}
      {activeTab === 'mastery_analytics' && (
        <div className="space-y-6">
          {/* Mastery Analytics Toolbar: Phoneme Category Filter + Instant PDF Export */}
          <div
            id="mastery-analytics-toolbar"
            className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <label
                htmlFor="mastery-category-filter-select"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 whitespace-nowrap shrink-0"
              >
                <Filter className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>{ui.categoryFilterLabel}</span>
              </label>

              <select
                id="mastery-category-filter-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as PhonemeCategoryFilter)}
                className="min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="all">
                  {`${getPhonemeCategoryLabel('all', lang)} (${categoryCounts.all})`}
                </option>
                {PHONEME_CATEGORY_ORDER.map((categoryId) => (
                  <option key={categoryId} value={categoryId}>
                    {`${getPhonemeCategoryLabel(categoryId, lang)} (${categoryCounts[categoryId]})`}
                  </option>
                ))}
              </select>

              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  id="btn-reset-category-filter"
                  onClick={() => setSelectedCategory('all')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 underline decoration-slate-300 underline-offset-2 px-1.5 py-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3 shrink-0" />
                  <span>{ui.resetFilter}</span>
                </button>
              )}
            </div>

            <button
              id="btn-mastery-export-report"
              type="button"
              disabled={isExportingPdf}
              onClick={handleExportReport}
              title={ui.exportTooltip}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-65 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              {isExportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : exportStatus === 'done' ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isExportingPdf
                  ? ui.exportingReport
                  : exportStatus === 'done'
                    ? ui.exportDone
                    : exportStatus === 'error'
                      ? ui.exportError
                      : ui.exportReport}
              </span>
            </button>
          </div>

          <PhonemeStatsRechartsPanel
            progress={progress}
            onNavigate={onNavigate}
            onStartLevel={onStartLevel}
            selectedCategory={selectedCategory}
            onResetCategory={() => setSelectedCategory('all')}
          />
          <PronunciationMasteryAnalytics
            progress={progress}
            onNavigate={onNavigate}
            onStartLevel={onStartLevel}
            selectedCategory={selectedCategory}
            onResetCategory={() => setSelectedCategory('all')}
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: PRACTICE HISTORY TIMELINE & CONSISTENCY */}
      {/* ======================================================== */}
      {activeTab === 'practice_history' && (
        <PracticeHistoryTimeline 
          progress={progress} 
          onNavigate={onNavigate} 
        />
      )}

      {/* ======================================================== */}
      {/* TAB 2: OVERVIEW & GENERAL PROGRESS */}
      {/* ======================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in">
          
          {/* Interactive Achievements & Progress Chart (Yulduzlar va Mashqlar grafigi) */}
          <StudentAchievementsChart 
            progress={progress}
            onNavigate={onNavigate}
          />

          {/* Ota-onalarga natijalarni yuborish (Share with Parents banner) */}
          <section 
            id="parent-share-banner-card"
            className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-6 sm:p-7 text-white shadow-lg shadow-orange-500/15 flex flex-col sm:flex-row items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 border border-white/30">
                <Share2 className="w-7 h-7" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-1">
                  <Sparkles className="w-3 h-3 text-yellow-200" />
                  <span>{ui.parentContact}</span>
                </div>
                <h3 className="font-display font-black text-xl text-white">
                  {ui.parentBannerTitle}
                </h3>
                <p className="text-amber-100 text-xs sm:text-sm max-w-xl leading-relaxed mt-1 font-medium">
                  {ui.parentBannerDesc}
                </p>
              </div>
            </div>

            <button
              id="btn-share-parent-summary"
              type="button"
              onClick={() => setShowShareModal(true)}
              className="bg-white text-orange-600 hover:bg-amber-50 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl shadow-md active:scale-98 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 border border-white/40"
            >
              <Send className="w-4 h-4 text-orange-600" />
              <span>{t('results.shareResults')}</span>
            </button>
          </section>

          {/* Progress Breakdown: Strong Areas & Areas Requiring Practice */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Strong Areas Card */}
            <div className="bg-white rounded-3xl p-6 border border-emerald-100 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-800">
                    {ui.strongTitle}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {ui.strongDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="bg-emerald-50/60 border border-emerald-200/80 p-3.5 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-emerald-950 block">{ui.strongItem1Title}</span>
                    <span className="text-xs text-emerald-700">{ui.strongItem1Desc}</span>
                  </div>
                  <span className="font-display font-black text-emerald-700 text-base">85%</span>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-200/80 p-3.5 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-emerald-950 block">{ui.strongItem2Title}</span>
                    <span className="text-xs text-emerald-700">{ui.strongItem2Desc}</span>
                  </div>
                  <span className="font-display font-black text-emerald-700 text-base">75%</span>
                </div>
              </div>
            </div>

            {/* Areas Requiring Practice Card */}
            <div className="bg-white rounded-3xl p-6 border border-amber-100 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-800">
                    {ui.focusTitle}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {ui.focusDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="bg-amber-50/60 border border-amber-200/80 p-3.5 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-amber-950 block">{ui.focusItem1Title}</span>
                    <span className="text-xs text-amber-700">{ui.focusItem1Desc}</span>
                  </div>
                  <button
                    onClick={() => onNavigate('hikoya')}
                    className="text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-xl cursor-pointer shrink-0 ml-2"
                  >
                    {ui.practiceBtn}
                  </button>
                </div>

                <div className="bg-rose-50/60 border border-rose-200/80 p-3.5 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-rose-950 block">{ui.focusItem2Title}</span>
                    <span className="text-xs text-rose-700">{ui.focusItem2Desc}</span>
                  </div>
                  <button
                    onClick={() => onNavigate('gap')}
                    className="text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-xl cursor-pointer shrink-0 ml-2"
                  >
                    {ui.practiceBtn}
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Module Completion Indicators */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <h3 className="font-display font-bold text-xl text-slate-800">
              {t('results.moduleProgressTitle')}
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>1. {t('nav.tovush')} ({safeModuleProgress.tovush ?? 0} / 8 {ui.doneSuffix})</span>
                  <span>{Math.min(100, Math.round(((safeModuleProgress.tovush ?? 0) / 8) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${Math.min(100, ((safeModuleProgress.tovush ?? 0) / 8) * 100)}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>2. {t('nav.rasm')} ({safeModuleProgress.rasm ?? 0} / 8 {ui.doneSuffix})</span>
                  <span>{Math.min(100, Math.round(((safeModuleProgress.rasm ?? 0) / 8) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-orange-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${Math.min(100, ((safeModuleProgress.rasm ?? 0) / 8) * 100)}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>3. {t('nav.soz')} ({safeModuleProgress.soz ?? 0} / 8 {ui.doneSuffix})</span>
                  <span>{Math.min(100, Math.round(((safeModuleProgress.soz ?? 0) / 8) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${Math.min(100, ((safeModuleProgress.soz ?? 0) / 8) * 100)}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>4. {t('nav.gap')} ({safeModuleProgress.gap ?? 0} / 6 {ui.doneSuffix})</span>
                  <span>{Math.min(100, Math.round(((safeModuleProgress.gap ?? 0) / 6) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-violet-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${Math.min(100, ((safeModuleProgress.gap ?? 0) / 6) * 100)}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>5. {t('nav.hikoya')} ({safeModuleProgress.hikoya ?? 0} / 5 {ui.doneSuffix})</span>
                  <span>{Math.min(100, Math.round(((safeModuleProgress.hikoya ?? 0) / 5) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-rose-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${Math.min(100, ((safeModuleProgress.hikoya ?? 0) / 5) * 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: BADGES & ROADMAP */}
      {/* ======================================================== */}
      {activeTab === 'badges' && (
        <div className="space-y-8 animate-in fade-in">
          
          {/* Visually Prominent 'My Learning Roadmap' (Mening O‘rganish Xaritam) */}
          <LearningRoadmap
            onNavigate={onNavigate}
            onStartLevel={onStartLevel}
            soundProgress={progress.pronunciationStats}
            studentName={progress.studentName}
            onOpenMasteryModal={onOpenMasteryModal}
          />

          {/* Gamification: Yutuqlar medali (Badges & Medals Showcase) */}
          <BadgesDisplay 
            progress={progress}
            onNavigate={onNavigate}
            onOpenMasteryModal={onOpenMasteryModal}
          />

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: DIAGNOSTIC REPORT */}
      {/* ======================================================== */}
      {activeTab === 'diagnostic' && (
        <div className="space-y-8 animate-in fade-in">
          
          {latestDiagnostic ? (
            <div className="bg-sky-50/70 border border-sky-200 rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Activity className="w-6 h-6 text-sky-600" />
                  <h3 className="font-display font-bold text-lg text-slate-800">
                    {ui.latestDiagTitle} ({latestDiagnostic.date})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShareModal(true)}
                    className="text-xs font-bold bg-white hover:bg-sky-50 text-sky-700 border border-sky-300 px-3 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                    title={ui.parentBannerTitle}
                  >
                    <Share2 className="w-3.5 h-3.5 text-sky-600" />
                    <span>{t('results.shareResults')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('diagnostika')}
                    className="text-xs font-bold bg-sky-500 hover:bg-sky-600 text-white px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    {t('diagnostika.retakeTest')}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                {(Object.keys(latestDiagnostic.scores || {}) as DiagnosticArea[]).map((area) => (
                  <div key={area} className="bg-white p-3 rounded-2xl border border-sky-100 text-center">
                    <span className="text-[11px] font-semibold text-slate-500 block leading-tight mb-1">
                      {diagnosticAreasMeta[area]?.title || area}
                    </span>
                    <span className="font-display font-black text-xl text-sky-700">
                      {latestDiagnostic.scores[area]}%
                    </span>
                  </div>
                ))}
              </div>

              {latestDiagnostic.recommendations && latestDiagnostic.recommendations.length > 0 && (
                <div className="pt-4 border-t border-sky-200/60 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-900">
                    {ui.diagRecs}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {latestDiagnostic.recommendations.map((rec, rIdx) => (
                      <div key={rIdx} className="bg-white p-3.5 rounded-2xl border border-sky-100 flex items-start justify-between gap-3">
                        <div>
                          <span className="font-bold text-xs text-sky-950 block">{rec.moduleTitle}</span>
                          <p className="text-[11px] text-slate-500 mt-0.5">{rec.description}</p>
                        </div>
                        <button
                          onClick={() => onNavigate(rec.moduleId)}
                          className="text-xs font-bold bg-sky-500 hover:bg-sky-600 text-white px-2.5 py-1.5 rounded-xl cursor-pointer shrink-0"
                        >
                          {t('common.start')}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400 space-y-3">
              <Activity className="w-12 h-12 mx-auto text-sky-400 opacity-80" />
              <h4 className="font-display font-bold text-base text-slate-700">
                {ui.noDiagTitle}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {ui.noDiagDesc}
              </p>
              <button
                onClick={() => onNavigate('diagnostika')}
                className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                {ui.takeDiag}
              </button>
            </div>
          )}

        </div>
      )}

      {/* Reset progress button with iFrame-safe inline confirmation */}
      <div className="text-center pt-4">
        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-xl border border-rose-200 transition-colors cursor-pointer"
          >
            {ui.resetBtn}
          </button>
        ) : (
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 text-left max-w-lg mx-auto">
            <span className="text-xs font-semibold text-rose-800">{ui.resetConfirm}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setConfirmingReset(false);
                  onResetProgress();
                }}
                className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                {t('common.yes')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="text-xs font-bold text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Share Results with Parents Modal */}
      <ShareResultsModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        progress={progress}
      />

      {/* Clinical PDF Speech Report & Kid Certificate Modal */}
      <ClinicalReportPdfModal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        studentName={progress.studentName}
        grade={progress.grade}
        progress={progress}
      />

    </div>
  );
};
