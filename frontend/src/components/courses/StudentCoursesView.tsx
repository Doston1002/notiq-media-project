'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Megaphone,
  MessageSquare,
  Pin,
  Play,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { User, ViewMode } from '../../types';
import type { ParentChildOverview } from '../../services/authApi';
import {
  CourseDetailView,
  CourseLessonRecord,
  enrollOpenCourseApi,
  fetchCourseDetailApi,
  fetchCoursesApi,
  joinCourseByCodeApi,
  requestClosedCourseApi,
  toggleCourseLessonApi,
} from '../../services/coursesApi';
import { CourseCertificateModal } from './CourseCertificateModal';
import { findNotiqExercise } from './CourseExercisePickerModal';

interface StudentCoursesViewProps {
  lang: AppLanguage;
  currentUser: User;
  childrenOverview?: ParentChildOverview[];
  selectedChildId?: string | null;
  onSelectChild?: (childId: string) => void;
  onNavigate: (view: ViewMode) => void;
  onOpenGroupChat?: (groupId: string) => void;
}

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    childSelectorLabel: string;
    invitePlaceholder: string;
    joinByCodeBtn: string;
    tabMy: string;
    tabOpen: string;
    tabClosed: string;
    openBadge: string;
    closedBadge: string;
    enrolledBadge: string;
    pendingBadge: string;
    enrollOpenBtn: string;
    openCourseBtn: string;
    requestJoinBtn: string;
    requestNotePlaceholder: string;
    sendRequestBtn: string;
    cancel: string;
    emptyTitle: string;
    emptyDesc: string;
    backToCatalog: string;
    groupChatBtn: string;
    viewCertBtn: string;
    lessonsProgress: string;
    teacherAudioLabel: string;
    openVideoLink: string;
    homeworkLabel: string;
    launchExerciseBtn: string;
    markCompleteBtn: string;
    completedBtn: string;
    sessionsHeading: string;
    announcementsHeading: string;
    joinMeetingBtn: string;
    modulesUnit: string;
    lessonsUnit: string;
    teacherPrefix: string;
    joinedSuccess: string;
    requestSentSuccess: string;
    certUnlockedBanner: string;
    presentLabel: string;
    lateLabel: string;
    absentLabel: string;
  }
> = {
  uz: {
    title: 'Logopedik kurslar',
    subtitle: 'Ochiq kurslarga 1 klikda yoziling yoki ustozingiz bergan taklif kodi va ariza orqali yopiq kurslarga qo‘shiling.',
    childSelectorLabel: 'Farzand:',
    invitePlaceholder: 'Taklif kodi (masalan: NK-AB12-CD34)',
    joinByCodeBtn: 'Kod bilan kirish',
    tabMy: 'Mening kurslarim',
    tabOpen: 'Ochiq kurslar',
    tabClosed: 'Yopiq kurslar',
    openBadge: 'Ochiq kurs',
    closedBadge: 'Yopiq kurs',
    enrolledBadge: 'Yozilgan',
    pendingBadge: 'Ariza ko‘rib chiqilmoqda',
    enrollOpenBtn: 'Kursga yozilish',
    openCourseBtn: 'Kursni ochish',
    requestJoinBtn: 'Ariza yuborish',
    requestNotePlaceholder: 'Ustoz uchun qisqa izoh (masalan: R tovushini mashq qilmoqchimiz)...',
    sendRequestBtn: 'Arizani yuborish',
    cancel: 'Bekor qilish',
    emptyTitle: 'Bu bo‘limda hozircha kurslar yo‘q',
    emptyDesc: 'Ochiq kurslarni ko‘ring yoki ustozingizdan yopiq kurs taklif kodini so‘rang.',
    backToCatalog: 'Barcha kurslar',
    groupChatBtn: 'Kurs guruh chati',
    viewCertBtn: 'Sertifikatni ko‘rish',
    lessonsProgress: 'dars yakunlandi',
    teacherAudioLabel: 'Ustozning ovozli yo‘riqnomasi',
    openVideoLink: 'Video darsni ochish',
    homeworkLabel: 'Uyga vazifa ko‘rsatmasi',
    launchExerciseBtn: 'Notiq-Kids mashqini boshlash',
    markCompleteBtn: 'Darsni yakunlash',
    completedBtn: 'Yakunlandi',
    sessionsHeading: 'Rejalashtirilgan mashg‘ulotlar',
    announcementsHeading: 'Kurs e’lonlari',
    joinMeetingBtn: 'Onlayn darsga kirish',
    modulesUnit: 'modul',
    lessonsUnit: 'dars',
    teacherPrefix: 'Ustoz:',
    joinedSuccess: 'Kursga muvaffaqiyatli qo‘shildingiz!',
    requestSentSuccess: 'Kirish arizangiz ustozga yuborildi. Tasdiqlangach kurs ochiladi.',
    certUnlockedBanner: 'Tabriklaymiz! Kurs 100% yakunlandi va rasmiy sertifikat tayyor!',
    presentLabel: 'Keldi',
    lateLabel: 'Kechikdi',
    absentLabel: 'Kelmadi',
  },
  ru: {
    title: 'Логопедические курсы',
    subtitle: 'Записывайтесь на открытые курсы в 1 клик или присоединяйтесь к закрытым курсам по коду приглашения и заявке.',
    childSelectorLabel: 'Ребёнок:',
    invitePlaceholder: 'Инвайт-код (например: NK-AB12-CD34)',
    joinByCodeBtn: 'Войти по коду',
    tabMy: 'Мои курсы',
    tabOpen: 'Открытые курсы',
    tabClosed: 'Закрытые курсы',
    openBadge: 'Открытый курс',
    closedBadge: 'Закрытый курс',
    enrolledBadge: 'Записан',
    pendingBadge: 'Заявка на рассмотрении',
    enrollOpenBtn: 'Записаться',
    openCourseBtn: 'Открыть курс',
    requestJoinBtn: 'Подать заявку',
    requestNotePlaceholder: 'Короткий комментарий для логопеда...',
    sendRequestBtn: 'Отправить заявку',
    cancel: 'Отмена',
    emptyTitle: 'В этом разделе пока нет курсов',
    emptyDesc: 'Откройте каталог курсов или введите инвайт-код от вашего логопеда.',
    backToCatalog: 'Все курсы',
    groupChatBtn: 'Групповой чат курса',
    viewCertBtn: 'Открыть сертификат',
    lessonsProgress: 'уроков пройдено',
    teacherAudioLabel: 'Голосовая инструкция логопеда',
    openVideoLink: 'Открыть видеоурок',
    homeworkLabel: 'Домашнее задание',
    launchExerciseBtn: 'Начать упражнение Notiq-Kids',
    markCompleteBtn: 'Завершить урок',
    completedBtn: 'Пройдено',
    sessionsHeading: 'Расписание занятий',
    announcementsHeading: 'Объявления курса',
    joinMeetingBtn: 'Подключиться к занятию',
    modulesUnit: 'мод.',
    lessonsUnit: 'ур.',
    teacherPrefix: 'Логопед:',
    joinedSuccess: 'Вы успешно присоединились к курсу!',
    requestSentSuccess: 'Заявка отправлена логопеду. Доступ откроется после одобрения.',
    certUnlockedBanner: 'Поздравляем! Курс пройден на 100%, ваш сертификат готов!',
    presentLabel: 'Был',
    lateLabel: 'Опоздал',
    absentLabel: 'Не был',
  },
  en: {
    title: 'Speech Therapy Courses',
    subtitle: 'Join open courses in 1 click or access private therapist cohorts with an invite code or request.',
    childSelectorLabel: 'Child:',
    invitePlaceholder: 'Invite code (e.g. NK-AB12-CD34)',
    joinByCodeBtn: 'Join with Code',
    tabMy: 'My Courses',
    tabOpen: 'Open Courses',
    tabClosed: 'Closed Courses',
    openBadge: 'Open course',
    closedBadge: 'Closed course',
    enrolledBadge: 'Enrolled',
    pendingBadge: 'Request pending',
    enrollOpenBtn: 'Enroll Now',
    openCourseBtn: 'Open Course',
    requestJoinBtn: 'Request Access',
    requestNotePlaceholder: 'Short note for the therapist (optional)...',
    sendRequestBtn: 'Submit Request',
    cancel: 'Cancel',
    emptyTitle: 'No courses in this tab yet',
    emptyDesc: 'Browse open courses or enter an invite code provided by your speech therapist.',
    backToCatalog: 'All courses',
    groupChatBtn: 'Course Group Chat',
    viewCertBtn: 'View Certificate',
    lessonsProgress: 'lessons completed',
    teacherAudioLabel: 'Therapist Voice Guide',
    openVideoLink: 'Open Video Lesson',
    homeworkLabel: 'Homework Prompt',
    launchExerciseBtn: 'Start Notiq-Kids Exercise',
    markCompleteBtn: 'Mark Lesson Complete',
    completedBtn: 'Completed',
    sessionsHeading: 'Scheduled Sessions',
    announcementsHeading: 'Course Announcements',
    joinMeetingBtn: 'Join Online Session',
    modulesUnit: 'modules',
    lessonsUnit: 'lessons',
    teacherPrefix: 'Therapist:',
    joinedSuccess: 'Successfully enrolled in the course!',
    requestSentSuccess: 'Your join request has been sent to the therapist.',
    certUnlockedBanner: 'Congratulations! 100% completed — your official certificate is ready!',
    presentLabel: 'Present',
    lateLabel: 'Late',
    absentLabel: 'Absent',
  },
  kaa: {
    title: 'Логопедиялық курслар',
    subtitle: 'Ашық курсларға 1 кликте жазылың ямаса мирәт коды ҳәм арза арқалы жабық курсларға қосылың.',
    childSelectorLabel: 'Перзент:',
    invitePlaceholder: 'Мирәт коды (мысалы: NK-AB12-CD34)',
    joinByCodeBtn: 'Код пенен кириў',
    tabMy: 'Мениң курсларым',
    tabOpen: 'Ашық курслар',
    tabClosed: 'Жабық курслар',
    openBadge: 'Ашық курс',
    closedBadge: 'Жабық курс',
    enrolledBadge: 'Жазылған',
    pendingBadge: 'Арза көрип шығылмақта',
    enrollOpenBtn: 'Курсқа жазылыў',
    openCourseBtn: 'Курсты ашыў',
    requestJoinBtn: 'Арза жибериў',
    requestNotePlaceholder: 'Устаз ушын қысқаша изоҳ...',
    sendRequestBtn: 'Арзаны жибериў',
    cancel: 'Бийкар етиў',
    emptyTitle: 'Бул бөлимде ҳәзирше курс жоқ',
    emptyDesc: 'Ашық курсларды көриң ямаса устазыңыздан мирәт кодын сораң.',
    backToCatalog: 'Барлық курслар',
    groupChatBtn: 'Курс топар чаты',
    viewCertBtn: 'Сертификатты көриў',
    lessonsProgress: 'сабақ орынланды',
    teacherAudioLabel: 'Устаздың даўыслы көрсетпеси',
    openVideoLink: 'Видео сабақты ашыў',
    homeworkLabel: 'Үй тапсырмасы',
    launchExerciseBtn: 'Notiq-Kids шынығыўын баслаў',
    markCompleteBtn: 'Сабақты жуўмақлаў',
    completedBtn: 'Жуўмақланды',
    sessionsHeading: 'Режелестирилген сабақлар',
    announcementsHeading: 'Курс дағазалары',
    joinMeetingBtn: 'Онлайн сабаққа кириў',
    modulesUnit: 'модуль',
    lessonsUnit: 'сабақ',
    teacherPrefix: 'Устаз:',
    joinedSuccess: 'Курсқа табыслы қосылдыңыз!',
    requestSentSuccess: 'Кириў арзаңыз устазға жиберилди.',
    certUnlockedBanner: 'Қутлықлаймыз! Курс 100% тамамланды ҳәм сертификат таяр!',
    presentLabel: 'Келди',
    lateLabel: 'Кешикти',
    absentLabel: 'Келмеди',
  },
};

function parseSafeEmbedVideoUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{8,15}$/.test(id) ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === 'www.youtube.com' || host === 'youtube.com') {
      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v') || '';
        return /^[a-zA-Z0-9_-]{8,15}$/.test(id) ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.replace('/embed/', '').split('/')[0];
        return /^[a-zA-Z0-9_-]{8,15}$/.test(id) ? `https://www.youtube.com/embed/${id}` : null;
      }
    }
    if (host === 'vimeo.com' || host === 'www.vimeo.com') {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      return /^\d{6,12}$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export const StudentCoursesView: React.FC<StudentCoursesViewProps> = ({
  lang,
  currentUser,
  childrenOverview = [],
  selectedChildId,
  onSelectChild,
  onNavigate,
  onOpenGroupChat,
}) => {
  const copy = COPY[lang] || COPY.uz;

  const [courses, setCourses] = useState<CourseDetailView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<'my' | 'open' | 'closed'>('my');
  const [inviteCode, setInviteCode] = useState('');
  const [isJoiningCode, setIsJoiningCode] = useState(false);

  const [activeCourse, setActiveCourse] = useState<CourseDetailView | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [isBusyAction, setIsBusyAction] = useState(false);
  const [requestingCourseId, setRequestingCourseId] = useState<string | null>(null);
  const [requestNote, setRequestNote] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCertModal, setShowCertModal] = useState(false);

  const activeStudentId =
    currentUser.role === 'parent'
      ? selectedChildId || childrenOverview[0]?.child.id || undefined
      : currentUser.id;

  const activeStudentName =
    currentUser.role === 'parent'
      ? childrenOverview.find((c) => c.child.id === activeStudentId)?.child.name || currentUser.name
      : currentUser.name;

  const loadCourses = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchCoursesApi();
      setCourses(res.courses || []);
      if (tab === 'my' && !(res.courses || []).some((c) => c.isEnrolled)) {
        setTab('open');
      }
    } catch (err: any) {
      setError(err?.message || 'Kurslarni yuklashda xatolik');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const openPlayer = async (courseId: string) => {
    setError(null);
    setNotice(null);
    try {
      const detail = await fetchCourseDetailApi(courseId);
      setActiveCourse(detail);
      const firstLesson = detail.modules?.[0]?.lessons?.[0]?.id || null;
      setActiveLessonId(firstLesson);
    } catch (err: any) {
      setError(err?.message || 'Kursni ochishda xatolik');
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setIsJoiningCode(true);
    setError(null);
    setNotice(null);
    try {
      const joined = await joinCourseByCodeApi(inviteCode.trim(), activeStudentId);
      setInviteCode('');
      setNotice(copy.joinedSuccess);
      await loadCourses();
      setActiveCourse(joined);
      setActiveLessonId(joined.modules?.[0]?.lessons?.[0]?.id || null);
    } catch (err: any) {
      setError(err?.message || 'Taklif kodi noto‘g‘ri');
    } finally {
      setIsJoiningCode(false);
    }
  };

  const handleEnrollOpen = async (courseId: string) => {
    setIsBusyAction(true);
    setError(null);
    setNotice(null);
    try {
      const enrolled = await enrollOpenCourseApi(courseId, activeStudentId);
      setNotice(copy.joinedSuccess);
      await loadCourses();
      setActiveCourse(enrolled);
      setActiveLessonId(enrolled.modules?.[0]?.lessons?.[0]?.id || null);
    } catch (err: any) {
      setError(err?.message || 'Kursga yozilishda xatolik');
    } finally {
      setIsBusyAction(false);
    }
  };

  const handleSubmitJoinRequest = async (courseId: string) => {
    setIsBusyAction(true);
    setError(null);
    setNotice(null);
    try {
      await requestClosedCourseApi(courseId, {
        studentId: activeStudentId,
        note: requestNote.trim(),
      });
      setRequestingCourseId(null);
      setRequestNote('');
      setNotice(copy.requestSentSuccess);
      await loadCourses();
    } catch (err: any) {
      setError(err?.message || 'Ariza yuborishda xatolik');
    } finally {
      setIsBusyAction(false);
    }
  };

  const handleToggleLessonComplete = async (lessonId: string) => {
    if (!activeCourse) return;
    setIsBusyAction(true);
    setError(null);
    try {
      const updated = await toggleCourseLessonApi(activeCourse.id, lessonId, {
        studentId: activeStudentId,
      });
      setActiveCourse(updated);
      setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err: any) {
      setError(err?.message || 'Dars holatini yangilashda xatolik');
    } finally {
      setIsBusyAction(false);
    }
  };

  const filteredCourses = useMemo(() => {
    if (tab === 'my') return courses.filter((c) => c.isEnrolled);
    if (tab === 'open') return courses.filter((c) => c.visibility === 'open');
    return courses.filter((c) => c.visibility === 'closed');
  }, [courses, tab]);

  // ==================== COURSE PLAYER VIEW ====================
  if (activeCourse) {
    const activeEnrollment =
      activeCourse.myEnrollments?.find((e) => e.studentId === activeStudentId) ||
      activeCourse.myEnrollment;
    const completedSet = new Set(activeEnrollment?.completedLessonIds || []);
    const allLessons: CourseLessonRecord[] = activeCourse.modules.flatMap((m) => m.lessons);
    const currentLesson =
      allLessons.find((l) => l.id === activeLessonId) || allLessons[0] || null;
    const embedUrl = parseSafeEmbedVideoUrl(currentLesson?.videoUrl);
    const isCurrentDone = currentLesson ? completedSet.has(currentLesson.id) : false;
    const progressPercent = activeEnrollment?.progressPercent || 0;

    return (
      <div className="max-w-6xl mx-auto space-y-5 pb-16">
        {/* Player Top Header */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveCourse(null);
                setError(null);
                setNotice(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{copy.backToCatalog}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {activeCourse.linkedGroupId && onOpenGroupChat && activeCourse.isEnrolled && (
                <button
                  type="button"
                  onClick={() => onOpenGroupChat(activeCourse.linkedGroupId!)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{copy.groupChatBtn}</span>
                </button>
              )}

              {activeEnrollment?.certificateCode && (
                <button
                  type="button"
                  onClick={() => setShowCertModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  <span>{copy.viewCertBtn}</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">
              {activeCourse.visibility === 'closed' ? copy.closedBadge : copy.openBadge} ·{' '}
              {copy.teacherPrefix} <strong className="text-slate-800">{activeCourse.teacherName}</strong> ·{' '}
              {activeCourse.targetSound}
            </p>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900 mt-1">
              {activeCourse.title}
            </h1>
          </div>

          {activeEnrollment && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                <span className="text-slate-600">
                  {completedSet.size}/{activeCourse.lessonCount} {copy.lessonsProgress}
                </span>
                <span className="text-emerald-700">{progressPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(progressPercent, 2)}%` }}
                />
              </div>
            </div>
          )}

          {activeEnrollment?.certificateCode && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-amber-950 inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{copy.certUnlockedBanner}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowCertModal(true)}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold cursor-pointer"
              >
                {copy.viewCertBtn}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Main 2-Column Player Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Curriculum Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            {activeCourse.modules.map((mod, mIdx) => (
              <div key={mod.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    {mIdx + 1}. {mod.title}
                  </h3>
                  {mod.description && (
                    <p className="text-[11px] text-slate-500 mt-0.5">{mod.description}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  {mod.lessons.map((les) => {
                    const done = completedSet.has(les.id);
                    const selected = currentLesson?.id === les.id;
                    return (
                      <button
                        key={les.id}
                        type="button"
                        onClick={() => setActiveLessonId(les.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-start gap-2.5 cursor-pointer ${
                          selected
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-slate-50 border-transparent hover:border-slate-200 text-slate-700'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold leading-snug">{les.title}</p>
                          <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                            {les.durationMin} min
                            {les.targetSound ? ` · ${les.targetSound}` : ''}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Active Lesson Content */}
          <div className="lg:col-span-8 space-y-5">
            {currentLesson && (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                      {currentLesson.title}
                    </h2>
                    {currentLesson.summary && (
                      <p className="text-xs text-slate-500 mt-1">{currentLesson.summary}</p>
                    )}
                  </div>
                  {activeEnrollment && (
                    <button
                      type="button"
                      disabled={isBusyAction}
                      onClick={() => void handleToggleLessonComplete(currentLesson.id)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        isCurrentDone
                          ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isCurrentDone ? copy.completedBtn : copy.markCompleteBtn}</span>
                    </button>
                  )}
                </div>

                {/* Safe Video Player or Link */}
                {embedUrl ? (
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                    <iframe
                      src={embedUrl}
                      title={currentLesson.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : currentLesson.videoUrl ? (
                  <a
                    href={currentLesson.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                  >
                    <Play className="w-4 h-4" />
                    <span>{copy.openVideoLink}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                  </a>
                ) : null}

                {/* Teacher Audio Guidance */}
                {currentLesson.audioDataUrl && (
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <p className="text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-emerald-600" />
                      <span>{copy.teacherAudioLabel}</span>
                    </p>
                    <audio controls src={currentLesson.audioDataUrl} className="w-full h-9" />
                  </div>
                )}

                {/* Lesson Instructional Text */}
                {currentLesson.contentText && (
                  <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {currentLesson.contentText}
                  </div>
                )}

                {/* Linked Notiq-Kids Exercise CTA */}
                {currentLesson.linkedExerciseView && (() => {
                  const exMeta = findNotiqExercise(currentLesson.linkedExerciseView);
                  return (
                    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="font-bold text-xs text-amber-950">
                          {exMeta
                            ? exMeta.labels[lang] || exMeta.labels.uz
                            : 'Notiq-Kids'}{' '}
                          · {currentLesson.targetSound || activeCourse.targetSound}
                        </p>
                        {(currentLesson.targetAccuracyPct || currentLesson.targetReps) ? (
                          <p className="text-[11px] font-bold text-amber-900 tabular-nums">
                            {lang === 'ru'
                              ? 'Цель'
                              : lang === 'en'
                                ? 'Goal'
                                : lang === 'kaa'
                                  ? 'Мақсет'
                                  : 'Maqsad'}
                            :{' '}
                            {currentLesson.targetAccuracyPct
                              ? `${currentLesson.targetAccuracyPct}%`
                              : ''}
                            {currentLesson.targetAccuracyPct && currentLesson.targetReps
                              ? ' · '
                              : ''}
                            {currentLesson.targetReps
                              ? `${currentLesson.targetReps}x`
                              : ''}
                          </p>
                        ) : (
                          <p className="text-xs text-amber-900/80 mt-0.5">
                            {copy.launchExerciseBtn}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate(currentLesson.linkedExerciseView!)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{copy.launchExerciseBtn}</span>
                      </button>
                    </div>
                  );
                })()}

                {/* Homework Prompt */}
                {currentLesson.homeworkPrompt && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <p className="text-xs font-bold text-slate-800">{copy.homeworkLabel}:</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {currentLesson.homeworkPrompt}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Scheduled Sessions & Announcements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>{copy.sessionsHeading}</span>
                </h3>
                {activeCourse.sessions.length === 0 ? (
                  <p className="text-xs text-slate-500">—</p>
                ) : (
                  <div className="space-y-2.5">
                    {activeCourse.sessions.map((sess) => {
                      const myAtt = activeStudentId ? sess.attendance?.[activeStudentId] : undefined;
                      return (
                        <div
                          key={sess.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
                        >
                          <p className="font-bold text-slate-900">{sess.title}</p>
                          <p className="text-[11px] text-slate-500 inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            <span>
                              {sess.scheduledDate} · {sess.startTime} ({sess.durationMin}m)
                            </span>
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            {myAtt && (
                              <span className="text-[11px] font-bold text-emerald-700">
                                {myAtt === 'present'
                                  ? copy.presentLabel
                                  : myAtt === 'late'
                                  ? copy.lateLabel
                                  : copy.absentLabel}
                              </span>
                            )}
                            {sess.meetingUrl && (
                              <a
                                href={sess.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>{copy.joinMeetingBtn}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-amber-600" />
                  <span>{copy.announcementsHeading}</span>
                </h3>
                {activeCourse.announcements.length === 0 ? (
                  <p className="text-xs text-slate-500">—</p>
                ) : (
                  <div className="space-y-2.5">
                    {activeCourse.announcements.map((ann) => (
                      <div
                        key={ann.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                            {ann.pinned && <Pin className="w-3 h-3 text-amber-600" />}
                            <span>{ann.authorName}</span>
                          </span>
                          <span className="tabular-nums">
                            {new Date(ann.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{ann.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <CourseCertificateModal
          isOpen={showCertModal}
          onClose={() => setShowCertModal(false)}
          lang={lang}
          studentName={activeStudentName}
          courseTitle={activeCourse.title}
          teacherName={activeCourse.teacherName}
          certificateCode={activeEnrollment?.certificateCode || ''}
          issuedAt={activeEnrollment?.certificateIssuedAt}
          completedLessonsCount={completedSet.size}
          totalLessonsCount={activeCourse.lessonCount}
        />
      </div>
    );
  }

  // ==================== CATALOG & INVITE CODE VIEW ====================
  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header + Invite Code Bar */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">{copy.subtitle}</p>
          </div>

          {currentUser.role === 'parent' && childrenOverview.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-slate-600">{copy.childSelectorLabel}</span>
              <select
                value={activeStudentId || ''}
                onChange={(e) => onSelectChild?.(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
              >
                {childrenOverview.map((item) => (
                  <option key={item.child.id} value={item.child.id}>
                    {item.child.avatar} {item.child.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Invite Code Join Form */}
        <form
          onSubmit={handleJoinByCode}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-slate-100"
        >
          <div className="relative flex-1 max-w-md">
            <KeyRound className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder={copy.invitePlaceholder}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 uppercase tracking-wider"
            />
          </div>
          <button
            type="submit"
            disabled={isJoiningCode || !inviteCode.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            {isJoiningCode ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
            <span>{copy.joinByCodeBtn}</span>
          </button>
        </form>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
        {(
          [
            { id: 'my', label: copy.tabMy, count: courses.filter((c) => c.isEnrolled).length },
            { id: 'open', label: copy.tabOpen, count: courses.filter((c) => c.visibility === 'open').length },
            { id: 'closed', label: copy.tabClosed, count: courses.filter((c) => c.visibility === 'closed').length },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
              tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* Course Cards */}
      {isLoading ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600 mx-auto" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-bold text-sm text-slate-700">{copy.emptyTitle}</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">{copy.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => {
            const enr =
              course.myEnrollments?.find((e) => e.studentId === activeStudentId) ||
              course.myEnrollment;
            const isRequestingThis = requestingCourseId === course.id;

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        course.visibility === 'closed' ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {course.visibility === 'closed' ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <Globe className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {course.visibility === 'closed' ? copy.closedBadge : copy.openBadge}
                      </span>
                    </span>
                    {enr ? (
                      <span className="text-emerald-700 tabular-nums">
                        {copy.enrolledBadge} · {enr.progressPercent}%
                      </span>
                    ) : course.myPendingRequest ? (
                      <span className="text-amber-700">{copy.pendingBadge}</span>
                    ) : null}
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-900">{course.title}</h3>
                  {course.description && (
                    <p className="text-xs text-slate-600 line-clamp-2">{course.description}</p>
                  )}
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {copy.teacherPrefix} <strong className="text-slate-700">{course.teacherName}</strong> ·{' '}
                    {course.targetSound} · {course.moduleCount} {copy.modulesUnit} ·{' '}
                    {course.lessonCount} {copy.lessonsUnit}
                  </p>
                </div>

                {enr && (
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.max(enr.progressPercent, 2)}%` }}
                    />
                  </div>
                )}

                {isRequestingThis ? (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <input
                      type="text"
                      value={requestNote}
                      onChange={(e) => setRequestNote(e.target.value)}
                      placeholder={copy.requestNotePlaceholder}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusyAction}
                        onClick={() => void handleSubmitJoinRequest(course.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{copy.sendRequestBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRequestingCourseId(null)}
                        className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer"
                      >
                        {copy.cancel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    {enr ? (
                      <button
                        type="button"
                        onClick={() => void openPlayer(course.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{copy.openCourseBtn}</span>
                      </button>
                    ) : course.visibility === 'open' ? (
                      <button
                        type="button"
                        disabled={isBusyAction}
                        onClick={() => void handleEnrollOpen(course.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{copy.enrollOpenBtn}</span>
                      </button>
                    ) : course.myPendingRequest ? (
                      <span className="text-xs font-bold text-amber-700">{copy.pendingBadge}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRequestingCourseId(course.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{copy.requestJoinBtn}</span>
                      </button>
                    )}

                    {enr?.certificateCode && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                        <Award className="w-4 h-4" />
                        <span>100%</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
