'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Eye,
  FlaskConical,
  Globe,
  Headphones,
  KeyRound,
  Lock,
  Maximize2,
  Play,
  Send,
  Sparkles,
  Target,
  Video,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { ViewMode } from '../../types';
import type {
  CourseDetailView,
  CourseLinkedExerciseView,
  CourseModuleRecord,
} from '../../services/coursesApi';
import { AnimatePresence, motion } from 'motion/react';
import { findNotiqExercise } from './CourseExercisePickerModal';
import { CourseExerciseSandboxStage } from './CourseExerciseSandboxModal';
import { BACKDROP_TRANSITION, SPRING_MODAL, SPRING_PANEL } from './studioMotionPresets';

function toSafeEmbedUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
      if (parsed.pathname.startsWith('/embed/')) return parsed.toString();
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

const PREVIEW_COPY: Record<
  AppLanguage,
  {
    bannerTitle: string;
    bannerSub: string;
    modeEnrolled: string;
    modeLocked: string;
    backToEdit: string;
    progressLabel: string;
    modulesTitle: string;
    noLessons: string;
    videoExternal: string;
    audioGuide: string;
    lessonText: string;
    homeworkTitle: string;
    linkedExerciseTitle: string;
    startInlineBtn: string;
    startFullscreenBtn: string;
    markDoneSim: string;
    doneSim: string;
    lockedHeading: string;
    lockedDesc: string;
    lockedCodePlaceholder: string;
    lockedJoinBtn: string;
    lockedRequestBtn: string;
    lockedPrivacyNote: string;
    minUnit: string;
    goalAccuracy: string;
    goalReps: string;
    repsUnit: string;
    sandboxHint: string;
    prevLesson: string;
    nextLesson: string;
  }
> = {
  uz: {
    bannerTitle: 'O‘quvchi ko‘zida jonli sinov (Student Preview Modal)',
    bannerSub: 'Konstruktordan chiqmasdan saqlanmagan darslar va Notiq-Kids mashqlarini real vaqtda sinab ko‘ring.',
    modeEnrolled: 'A’zo o‘quvchi',
    modeLocked: 'Yopiq kurs (qulf)',
    backToEdit: 'Konstruktorga qaytish',
    progressLabel: 'Simulyatsiya progressi',
    modulesTitle: 'Kurs dasturi',
    noLessons: 'Ushbu kursda hali dars qo‘shilmagan. Konstruktorga qaytib dars qo‘shing.',
    videoExternal: 'Video havolani yangi oynada ochish',
    audioGuide: 'Ustozning ovozli yo‘riqnomasi',
    lessonText: 'Dars materiali',
    homeworkTitle: 'Uyga vazifa topshirig‘i',
    linkedExerciseTitle: 'Ulangan Notiq-Kids interaktiv mashqi',
    startInlineBtn: 'Shu yerda ishga tushirish',
    startFullscreenBtn: 'To‘liq ekranda sinash',
    markDoneSim: 'Bajarildi (sinov)',
    doneSim: 'Bajarildi',
    lockedHeading: 'Bu yopiq logopedik kurs',
    lockedDesc: 'A’zo bo‘lmagan o‘quvchi va ota-onalar faqat kurs tavsifini ko‘radi. Darslar, videolar, e’lonlar va guruh chati himoyalangan.',
    lockedCodePlaceholder: 'Taklif kodi: NK-XXXX-XXXX',
    lockedJoinBtn: 'Taklif kodi bilan kirish',
    lockedRequestBtn: 'Ustozga ariza yuborish',
    lockedPrivacyNote: 'Kirish tasdiqlangach barcha modullar, darslar va guruh chati avtomatik ochiladi.',
    minUnit: 'daq',
    goalAccuracy: 'Maqsadli aniqlik',
    goalReps: 'Takrorlash',
    repsUnit: 'marta',
    sandboxHint: 'Haqiqiy mashq dars kartasi ichida yoki to‘liq ekranda izolyatsiya rejimida ishlaydi',
    prevLesson: 'Oldingi dars',
    nextLesson: 'Keyingi dars',
  },
  ru: {
    bannerTitle: 'Живая проверка глазами ученика (Student Preview Modal)',
    bannerSub: 'Проверяйте несохранённые уроки и реальные тренажёры Notiq-Kids вживую без выхода из конструктора.',
    modeEnrolled: 'Участник курса',
    modeLocked: 'Закрытый (гость)',
    backToEdit: 'Вернуться в конструктор',
    progressLabel: 'Симуляция прогресса',
    modulesTitle: 'Программа курса',
    noLessons: 'В курсе пока нет уроков. Вернитесь в конструктор и добавьте первый урок.',
    videoExternal: 'Открыть видеоссылку',
    audioGuide: 'Голосовая инструкция педагога',
    lessonText: 'Материал урока',
    homeworkTitle: 'Домашнее задание',
    linkedExerciseTitle: 'Привязанный тренажёр Notiq-Kids',
    startInlineBtn: 'Запустить здесь',
    startFullscreenBtn: 'Во весь экран',
    markDoneSim: 'Выполнено (тест)',
    doneSim: 'Выполнено',
    lockedHeading: 'Это закрытый логопедический курс',
    lockedDesc: 'Незачисленные ученики и родители видят только описание курса. Уроки, видео, объявления и групповой чат скрыты.',
    lockedCodePlaceholder: 'Код приглашения: NK-XXXX-XXXX',
    lockedJoinBtn: 'Войти по коду',
    lockedRequestBtn: 'Отправить заявку педагогу',
    lockedPrivacyNote: 'После одобрения заявки или ввода кода все уроки и чат откроются автоматически.',
    minUnit: 'мин',
    goalAccuracy: 'Целевая точность',
    goalReps: 'Повторения',
    repsUnit: 'раз',
    sandboxHint: 'Реальный тренажёр запускается прямо в карточке урока или во весь экран в режиме песочницы',
    prevLesson: 'Предыдущий урок',
    nextLesson: 'Следующий урок',
  },
  en: {
    bannerTitle: 'Live Student Preview Modal',
    bannerSub: 'Test unsaved lessons and real Notiq-Kids interactive exercises live without leaving the constructor.',
    modeEnrolled: 'Enrolled Student',
    modeLocked: 'Closed (Locked)',
    backToEdit: 'Back to Constructor',
    progressLabel: 'Simulated Progress',
    modulesTitle: 'Course Curriculum',
    noLessons: 'No lessons added yet. Return to the constructor to add lessons.',
    videoExternal: 'Open video link',
    audioGuide: 'Teacher Audio Guide',
    lessonText: 'Lesson Content',
    homeworkTitle: 'Homework Prompt',
    linkedExerciseTitle: 'Linked Notiq-Kids Exercise',
    startInlineBtn: 'Launch Inline Here',
    startFullscreenBtn: 'Fullscreen Test',
    markDoneSim: 'Mark Complete (Sim)',
    doneSim: 'Completed',
    lockedHeading: 'This is a Closed Course',
    lockedDesc: 'Non-enrolled students and parents only see the overview card. Lessons, videos, announcements, and group chat stay private.',
    lockedCodePlaceholder: 'Invite code: NK-XXXX-XXXX',
    lockedJoinBtn: 'Join with Invite Code',
    lockedRequestBtn: 'Request Teacher Approval',
    lockedPrivacyNote: 'Once approved or invited, all modules, lessons, and the course chat unlock automatically.',
    minUnit: 'min',
    goalAccuracy: 'Target accuracy',
    goalReps: 'Repetitions',
    repsUnit: 'reps',
    sandboxHint: 'Runs the real interactive module inline inside the lesson card or expanded fullscreen',
    prevLesson: 'Previous Lesson',
    nextLesson: 'Next Lesson',
  },
  kaa: {
    bannerTitle: 'Оқыўшы көзинде жанлы сынақ (Student Preview Modal)',
    bannerSub: 'Конструктордан шықпастан сақланбаған сабақлар ҳәм Notiq-Kids шынығыўларын реал ўақытта сынаң.',
    modeEnrolled: 'Ағза оқыўшы',
    modeLocked: 'Жабық курс (қулп)',
    backToEdit: 'Конструкторға қайтыў',
    progressLabel: 'Сынақ прогресси',
    modulesTitle: 'Курс бағдарламасы',
    noLessons: 'Бул курста ҳәли сабақ қосылмаған. Конструкторға қайтып сабақ қосың.',
    videoExternal: 'Видео силтемени ашыў',
    audioGuide: 'Устаздың даўыслы көрсетпеси',
    lessonText: 'Сабақ материалы',
    homeworkTitle: 'Үйге ўазыйпа',
    linkedExerciseTitle: 'Жалғанған Notiq-Kids шынығыўы',
    startInlineBtn: 'Усы жерде иске түсириў',
    startFullscreenBtn: 'Толық экранда сынаў',
    markDoneSim: 'Орынланды (сынақ)',
    doneSim: 'Орынланды',
    lockedHeading: 'Бул жабық логопедиялық курс',
    lockedDesc: 'Ағза болмаған оқыўшылар тек курс сипатламасын көреди. Сабақлар, видеолар ҳәм чат қорғалған.',
    lockedCodePlaceholder: 'Мирәт коды: NK-XXXX-XXXX',
    lockedJoinBtn: 'Код пенен кириў',
    lockedRequestBtn: 'Устазға арза жибериў',
    lockedPrivacyNote: 'Кириў тастыйықланғаннан соң барлық сабақлар ҳәм топар чаты ашылады.',
    minUnit: 'мин',
    goalAccuracy: 'Мақсетли анықлық',
    goalReps: 'Қайталаў',
    repsUnit: 'мәрте',
    sandboxHint: 'Ҳақыйқый шынығыў сабақ картасы ишинде ямаса толық экранда сынақ режиминде ислейди',
    prevLesson: 'Алдыңғы сабақ',
    nextLesson: 'Кейинги сабақ',
  },
};

export interface CourseStudentPreviewPanelProps {
  lang: AppLanguage;
  course: CourseDetailView;
  modules: CourseModuleRecord[];
  initialLessonId?: string;
  autoStartExercise?: boolean;
  onExitPreview: () => void;
  onLaunchExercise?: (view: ViewMode) => void;
}

export const CourseStudentPreviewPanel: React.FC<CourseStudentPreviewPanelProps> = ({
  lang,
  course,
  modules,
  initialLessonId,
  autoStartExercise = false,
  onExitPreview,
}) => {
  const copy = PREVIEW_COPY[lang] || PREVIEW_COPY.uz;
  const [perspective, setPerspective] = useState<'enrolled' | 'locked'>('enrolled');
  const allLessons = useMemo(() => modules.flatMap((m) => m.lessons), [modules]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    () => initialLessonId || allLessons[0]?.id || ''
  );
  const [simCompletedIds, setSimCompletedIds] = useState<string[]>([]);
  const [inlineExerciseActive, setInlineExerciseActive] = useState<boolean>(autoStartExercise);
  const [isExerciseExpanded, setIsExerciseExpanded] = useState<boolean>(false);

  const activeLessonIndex = useMemo(() => {
    const idx = allLessons.findIndex((l) => l.id === selectedLessonId);
    return idx >= 0 ? idx : 0;
  }, [allLessons, selectedLessonId]);

  const activeLesson = allLessons[activeLessonIndex] || null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isExerciseExpanded) {
          setIsExerciseExpanded(false);
        } else {
          onExitPreview();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExerciseExpanded, onExitPreview]);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setInlineExerciseActive(false);
    setIsExerciseExpanded(false);
  };

  const simPercent =
    allLessons.length > 0 ? Math.round((simCompletedIds.length / allLessons.length) * 100) : 0;

  const toggleSimDone = (lessonId: string) => {
    setSimCompletedIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={BACKDROP_TRANSITION}
      className="fixed inset-0 z-[65] bg-slate-950/65 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.bannerTitle}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={SPRING_MODAL}
        className="bg-slate-50 w-full max-w-7xl h-[93vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Top Control Bar */}
        <div className="bg-slate-900 text-white px-4 sm:px-5 py-3.5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <Eye className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold truncate">
                {copy.bannerTitle} · <span className="text-emerald-300">{course.title}</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">{copy.bannerSub}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {course.visibility === 'closed' && (
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-800 border border-slate-700">
                <button
                  type="button"
                  onClick={() => setPerspective('enrolled')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    perspective === 'enrolled'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {copy.modeEnrolled}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPerspective('locked');
                    setInlineExerciseActive(false);
                    setIsExerciseExpanded(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                    perspective === 'locked'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {copy.modeLocked}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onExitPreview}
              className="px-3.5 py-1.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {copy.backToEdit}
            </button>

            <button
              type="button"
              onClick={onExitPreview}
              aria-label={copy.backToEdit}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Perspective A: Closed Course Locked Guest View */}
          {course.visibility === 'closed' && perspective === 'locked' ? (
            <motion.div
              key="preview-locked"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PANEL}
              className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-2xl mx-auto my-6 text-center space-y-5"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 tabular-nums">
                  {course.teacherName} · {course.targetSound} · {modules.length} modul ·{' '}
                  {allLessons.length} dars
                </p>
                <h3 className="font-display font-black text-xl text-slate-900">{course.title}</h3>
                <p className="text-xs text-slate-600 max-w-lg mx-auto">{course.description}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-3">
                <p className="text-xs font-bold text-slate-900">{copy.lockedHeading}</p>
                <p className="text-xs text-slate-600">{copy.lockedDesc}</p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-400 font-mono">
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>{copy.lockedCodePlaceholder}</span>
                  </div>
                  <span className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold text-center whitespace-nowrap">
                    {copy.lockedJoinBtn}
                  </span>
                </div>
                <div className="pt-1 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{copy.lockedPrivacyNote}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700 whitespace-nowrap shrink-0">
                    <Send className="w-3 h-3" />
                    {copy.lockedRequestBtn}
                  </span>
                </div>
              </div>
            </motion.div>
          ) : allLessons.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500 max-w-lg mx-auto my-8">
              {copy.noLessons}
            </div>
          ) : (
            /* Perspective B: Enrolled Student Interactive Player + Inline/Fullscreen Live Exercise */
            <motion.div
              key="preview-enrolled"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_PANEL}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
            >
              {/* Left Curriculum Rail */}
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-4 lg:sticky lg:top-0">
                <div className="space-y-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">{copy.progressLabel}</span>
                    <span className="font-extrabold text-emerald-700 tabular-nums">
                      {simPercent}% ({simCompletedIds.length}/{allLessons.length})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      className="h-full bg-emerald-600"
                      initial={false}
                      animate={{ width: `${simPercent}%` }}
                      transition={SPRING_PANEL}
                    />
                  </div>
                </div>

                <div className="space-y-3 max-h-[64vh] overflow-y-auto pr-1">
                  {modules.map((mod, mIdx) => (
                    <div key={mod.id} className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500 px-1">
                        {mIdx + 1}. {mod.title}
                      </p>
                      <div className="space-y-1">
                        {mod.lessons.map((les, lIdx) => {
                          const active = activeLesson?.id === les.id;
                          const done = simCompletedIds.includes(les.id);
                          const hasEx = Boolean(les.linkedExerciseView);
                          return (
                            <button
                              key={les.id}
                              type="button"
                              onClick={() => handleSelectLesson(les.id)}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                active
                                  ? 'bg-emerald-600 text-white font-bold'
                                  : 'hover:bg-slate-100 text-slate-800 font-medium'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                {done ? (
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      active ? 'text-white' : 'text-emerald-600'
                                    }`}
                                  />
                                ) : (
                                  <Circle
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      active ? 'text-emerald-200' : 'text-slate-300'
                                    }`}
                                  />
                                )}
                                <span className="truncate">
                                  {mIdx + 1}.{lIdx + 1} {les.title}
                                </span>
                              </span>
                              <span className="flex items-center gap-1.5 shrink-0">
                                {hasEx && (
                                  <Sparkles
                                    className={`w-3 h-3 ${
                                      active ? 'text-amber-200' : 'text-emerald-600'
                                    }`}
                                  />
                                )}
                                <span
                                  className={`text-[10px] tabular-nums ${
                                    active ? 'text-emerald-100' : 'text-slate-400'
                                  }`}
                                >
                                  {les.durationMin} {copy.minUnit}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Active Lesson Stage */}
              {activeLesson && (
                <motion.div
                  key={activeLesson.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING_PANEL}
                  className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 tabular-nums">
                        {course.visibility === 'closed' ? (
                          <Lock className="w-3.5 h-3.5 text-amber-600" />
                        ) : (
                          <Globe className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        <span>
                          {course.title} · {activeLesson.durationMin} {copy.minUnit}
                          {activeLesson.targetSound ? ` · ${activeLesson.targetSound}` : ''}
                        </span>
                      </p>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 mt-1">
                        {activeLesson.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSimDone(activeLesson.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          simCompletedIds.includes(activeLesson.id)
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {simCompletedIds.includes(activeLesson.id)
                            ? copy.doneSim
                            : copy.markDoneSim}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Safe Video Embed / Link */}
                  {activeLesson.videoUrl && (() => {
                    const embed = toSafeEmbedUrl(activeLesson.videoUrl);
                    if (embed) {
                      return (
                        <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-200">
                          <iframe
                            src={embed}
                            title={activeLesson.title}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      );
                    }
                    return (
                      <a
                        href={activeLesson.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold"
                      >
                        <Video className="w-4 h-4 text-emerald-700" />
                        <span>{copy.videoExternal}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                      </a>
                    );
                  })()}

                  {/* Teacher Audio Guide */}
                  {activeLesson.audioDataUrl && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Headphones className="w-4 h-4 text-emerald-700" />
                        <span>{copy.audioGuide}</span>
                      </p>
                      <audio controls src={activeLesson.audioDataUrl} className="w-full h-9" />
                    </div>
                  )}

                  {/* Lesson Text */}
                  {activeLesson.contentText && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-slate-500">{copy.lessonText}</p>
                      <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                        {activeLesson.contentText}
                      </p>
                    </div>
                  )}

                  {/* Linked Notiq-Kids Interactive Exercise (Inline + Fullscreen Expandable!) */}
                  {activeLesson.linkedExerciseView && (() => {
                    const exInfo = findNotiqExercise(activeLesson.linkedExerciseView);
                    const resolvedSound =
                      activeLesson.targetSound ||
                      (course.targetSound && course.targetSound !== 'ALL'
                        ? course.targetSound
                        : undefined);

                    return (
                      <div className="space-y-3">
                        <AnimatePresence mode="wait">
                        {!inlineExerciseActive ? (
                          <motion.div
                            key="sandbox-launcher-card"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={SPRING_PANEL}
                            className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-0.5">
                                <p className="text-[11px] font-bold text-emerald-800">
                                  {copy.linkedExerciseTitle}
                                </p>
                                <p className="font-display font-bold text-sm text-slate-900">
                                  {exInfo
                                    ? exInfo.labels[lang] || exInfo.labels.uz
                                    : activeLesson.linkedExerciseView}
                                  {resolvedSound ? ` · ${resolvedSound}` : ''}
                                </p>
                                {exInfo && (
                                  <p className="text-xs text-slate-600">
                                    {exInfo.descriptions[lang] || exInfo.descriptions.uz}
                                  </p>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlineExerciseActive(true);
                                    setIsExerciseExpanded(false);
                                  }}
                                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                  <span>{copy.startInlineBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlineExerciseActive(true);
                                    setIsExerciseExpanded(true);
                                  }}
                                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                                >
                                  <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>{copy.startFullscreenBtn}</span>
                                </button>
                              </div>
                            </div>

                            <div className="pt-2.5 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-950 tabular-nums">
                              {(activeLesson.targetAccuracyPct || activeLesson.targetReps) ? (
                                <span className="inline-flex items-center gap-1.5 font-bold">
                                  <Target className="w-3.5 h-3.5 text-emerald-700" />
                                  {activeLesson.targetAccuracyPct
                                    ? `${copy.goalAccuracy}: ${activeLesson.targetAccuracyPct}%`
                                    : ''}
                                  {activeLesson.targetAccuracyPct && activeLesson.targetReps
                                    ? ' · '
                                    : ''}
                                  {activeLesson.targetReps
                                    ? `${copy.goalReps}: ${activeLesson.targetReps} ${copy.repsUnit}`
                                    : ''}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-bold text-emerald-800">
                                  <FlaskConical className="w-3.5 h-3.5" />
                                  Sandbox
                                </span>
                              )}
                              <span className="text-emerald-800/80">{copy.sandboxHint}</span>
                            </div>
                          </motion.div>
                        ) : (
                          <CourseExerciseSandboxStage
                            key={`${activeLesson.id}-${activeLesson.linkedExerciseView}`}
                            lang={lang}
                            exerciseView={
                              activeLesson.linkedExerciseView as CourseLinkedExerciseView
                            }
                            lessonTitle={activeLesson.title}
                            targetSound={resolvedSound}
                            targetAccuracyPct={activeLesson.targetAccuracyPct}
                            targetReps={activeLesson.targetReps}
                            mode="inline"
                            isExpanded={isExerciseExpanded}
                            onToggleExpand={() => setIsExerciseExpanded((prev) => !prev)}
                            onClose={() => {
                              setIsExerciseExpanded(false);
                              setInlineExerciseActive(false);
                            }}
                          />
                        )}
                        </AnimatePresence>
                      </div>
                    );
                  })()}

                  {/* Homework Prompt */}
                  {activeLesson.homeworkPrompt && (
                    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                      <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                        <span>{copy.homeworkTitle}</span>
                      </p>
                      <p className="text-xs text-amber-950 leading-relaxed">
                        {activeLesson.homeworkPrompt}
                      </p>
                    </div>
                  )}

                  {/* Lesson Next/Prev Footer */}
                  {allLessons.length > 1 && (
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={activeLessonIndex === 0}
                        onClick={() => handleSelectLesson(allLessons[activeLessonIndex - 1].id)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold cursor-pointer"
                      >
                        ← {copy.prevLesson}
                      </button>
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        {activeLessonIndex + 1} / {allLessons.length}
                      </span>
                      <button
                        type="button"
                        disabled={activeLessonIndex === allLessons.length - 1}
                        onClick={() => handleSelectLesson(allLessons[activeLessonIndex + 1].id)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                      >
                        {copy.nextLesson} →
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export const CourseStudentPreviewModal = CourseStudentPreviewPanel;
