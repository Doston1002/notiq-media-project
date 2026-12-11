'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  Mic,
  Plus,
  UserPlus,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { StudentActivityEvent, StudentProfile, ViewMode } from '../../types';
import {
  CourseDetailView,
  reviewCourseJoinRequestApi,
  TeacherHomeworkInboxItem,
} from '../../services/coursesApi';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PresenceAvatarDot } from '../StudentPresenceIndicator';
import { formatActivityClock } from '../StudentLiveActivityFeed';
import {
  AnalyticsFilterState,
  computeStudentLeaderboard,
  computeStudioMasteryStats,
  createDefaultAnalyticsFilter,
  extractAvailableGrades,
  filterStudioDataset,
} from './courseMasteryAnalytics';
import { StudioMasteryChartsSection } from './StudioMasteryChartsSection';
import { StudentLeaderboardSection } from './StudentLeaderboardSection';
import { AnalyticsFilterToolbar } from './AnalyticsFilterToolbar';
import { PdfBrandingModal } from './PdfBrandingModal';
import {
  loadPdfBranding,
  PdfReportBranding,
  savePdfBranding,
} from './pdfBrandingStore';
import {
  exportStudioAnalyticsExcel,
  exportStudioAnalyticsPdf,
} from './studioAnalyticsExport';

interface TeacherStudioOverviewProps {
  lang: AppLanguage;
  teacherId?: string;
  teacherName: string;
  organizationName?: string;
  courses: CourseDetailView[];
  students: StudentProfile[];
  onlineStudentIds: Set<string>;
  recentActivities: StudentActivityEvent[];
  pendingHomeworkItems: TeacherHomeworkInboxItem[];
  studentsCount: number;
  onlineStudentsCount: number;
  pendingHomeworkCount: number;
  pendingRequestsCount: number;
  upcomingSessionsCount: number;
  onGoToSection: (section: 'courses' | 'students' | 'inbox' | 'schedule') => void;
  onOpenCourse: (courseId: string) => void;
  onOpenCreateWizard: () => void;
  onOpenStudent: (studentId: string) => void;
  onCoursesMutated: () => Promise<void>;
  onAddParent: () => void;
  onNavigate: (view: ViewMode) => void;
}

const OVERVIEW_COPY: Record<
  AppLanguage,
  {
    studioTag: string;
    greeting: string;
    subtitle: string;
    kpiCourses: string;
    kpiStudents: string;
    kpiInbox: string;
    kpiSessions: string;
    onlineUnit: string;
    requestsUnit: string;
    quickActionsTitle: string;
    actionNewCourse: string;
    actionCourses: string;
    actionInbox: string;
    actionAddParent: string;
    actionPronunciation: string;
    urgentTitle: string;
    urgentSub: string;
    urgentEmpty: string;
    joinReqLabel: string;
    homeworkLabel: string;
    approveBtn: string;
    rejectBtn: string;
    reviewBtn: string;
    analyticsTitle: string;
    analyticsSub: string;
    analyticsEmpty: string;
    avgProgress: string;
    attendanceRate: string;
    timelineTitle: string;
    timelineToday: string;
    timelineUpcoming: string;
    noUpcoming: string;
    joinMeeting: string;
    onlineMode: string;
    offlineMode: string;
    openCourse: string;
    onlineStudentsTitle: string;
    noOnlineNow: string;
    recentActivityTitle: string;
    noRecentActivity: string;
    viewAll: string;
    openBadge: string;
    closedBadge: string;
    lessonsUnit: string;
    studentsUnit: string;
    createFirstCourse: string;
  }
> = {
  uz: {
    studioTag: 'Ustoz Studiyasi',
    greeting: 'Xush kelibsiz,',
    subtitle:
      'Ochiq va yopiq kurslar, kirish arizalari, progress analitikasi, jonli darslar va o‘quvchilar faolligi bitta boshqaruv panelida.',
    kpiCourses: 'Faol kurslar',
    kpiStudents: 'O‘quvchilarim',
    kpiInbox: 'Tekshirilmagan vazifalar',
    kpiSessions: 'Yaqin mashg‘ulotlar',
    onlineUnit: 'onlayn',
    requestsUnit: 'ta ariza',
    quickActionsTitle: 'Tezkor amallar',
    actionNewCourse: 'Yangi kurs yaratish',
    actionCourses: 'Kurslar studiyasi',
    actionInbox: 'Vazifalarni tekshirish',
    actionAddParent: 'Ota-ona qo‘shish',
    actionPronunciation: 'Talaffuz trenajyori',
    urgentTitle: 'Shoshilinch amallar navbati',
    urgentSub: 'Yopiq kurs arizalarini 1 klikda tasdiqlang va yangi ovozli vazifalarni tekshiring.',
    urgentEmpty: 'Hozircha kutilayotgan ariza yoki tekshirilmagan vazifa yo‘q.',
    joinReqLabel: 'Yopiq kurs arizasi',
    homeworkLabel: 'Ovozli uy vazifasi',
    approveBtn: 'Tasdiqlash',
    rejectBtn: 'Rad etish',
    reviewBtn: 'Tekshirish',
    analyticsTitle: 'Kurslar bo‘yicha progress va davomat grafigi',
    analyticsSub: 'O‘quvchilarning dars bajarish foizi va mashg‘ulotlardagi davomat ko‘rsatkichi.',
    analyticsEmpty: 'Statistika ko‘rinishi uchun birinchi kursni yarating.',
    avgProgress: 'O‘rtacha progress',
    attendanceRate: 'Davomat',
    timelineTitle: 'Jonli darslar vaqt chizig‘i',
    timelineToday: 'Bugun',
    timelineUpcoming: 'Yaqin kunlar',
    noUpcoming: 'Hozircha rejalashtirilgan yaqin mashg‘ulotlar yo‘q.',
    joinMeeting: 'Uchrashuvga kirish',
    onlineMode: 'Onlayn',
    offlineMode: 'Oflayn',
    openCourse: 'Kursni ochish',
    onlineStudentsTitle: 'Onlayn o‘quvchilar',
    noOnlineNow: 'Hozir onlayn o‘quvchi yo‘q.',
    recentActivityTitle: 'So‘nggi faollik tasmasi',
    noRecentActivity: 'Hozircha yangi faollik qayd etilmagan.',
    viewAll: 'Barchasi',
    openBadge: 'Ochiq',
    closedBadge: 'Yopiq',
    lessonsUnit: 'dars',
    studentsUnit: 'o‘quvchi',
    createFirstCourse: 'Birinchi kursni yaratish',
  },
  ru: {
    studioTag: 'Студия педагога',
    greeting: 'Добро пожаловать,',
    subtitle:
      'Открытые и закрытые курсы, заявки на вход, аналитика прогресса, расписание и активность учеников в одном месте.',
    kpiCourses: 'Активные курсы',
    kpiStudents: 'Мои ученики',
    kpiInbox: 'Задания на проверке',
    kpiSessions: 'Ближайшие уроки',
    onlineUnit: 'онлайн',
    requestsUnit: 'заявок',
    quickActionsTitle: 'Быстрые действия',
    actionNewCourse: 'Создать курс',
    actionCourses: 'Студия курсов',
    actionInbox: 'Проверить задания',
    actionAddParent: 'Добавить родителя',
    actionPronunciation: 'Тренажёр звуков',
    urgentTitle: 'Очередь срочных задач',
    urgentSub: 'Одобряйте заявки в закрытые курсы в 1 клик и проверяйте голосовые ответы.',
    urgentEmpty: 'Нет ожидающих заявок или непроверенных домашних заданий.',
    joinReqLabel: 'Заявка в закрытый курс',
    homeworkLabel: 'Голосовое задание',
    approveBtn: 'Одобрить',
    rejectBtn: 'Отклонить',
    reviewBtn: 'Проверить',
    analyticsTitle: 'Прогресс и посещаемость по курсам',
    analyticsSub: 'Средний процент прохождения уроков и посещаемость по каждому курсу.',
    analyticsEmpty: 'Создайте первый курс для отображения статистики.',
    avgProgress: 'Средний прогресс',
    attendanceRate: 'Посещаемость',
    timelineTitle: 'Лента запланированных занятий',
    timelineToday: 'Сегодня',
    timelineUpcoming: 'Ближайшие дни',
    noUpcoming: 'Ближайшие занятия пока не запланированы.',
    joinMeeting: 'Подключиться',
    onlineMode: 'Онлайн',
    offlineMode: 'Офлайн',
    openCourse: 'Открыть курс',
    onlineStudentsTitle: 'Ученики онлайн',
    noOnlineNow: 'Сейчас нет учеников онлайн.',
    recentActivityTitle: 'Лента последней активности',
    noRecentActivity: 'Недавняя активность пока отсутствует.',
    viewAll: 'Все',
    openBadge: 'Открытый',
    closedBadge: 'Закрытый',
    lessonsUnit: 'ур.',
    studentsUnit: 'уч.',
    createFirstCourse: 'Создать первый курс',
  },
  en: {
    studioTag: 'Teacher Studio',
    greeting: 'Welcome back,',
    subtitle:
      'Manage open and closed courses, pending access requests, progress analytics, session timelines, and live student activity.',
    kpiCourses: 'Active Courses',
    kpiStudents: 'My Students',
    kpiInbox: 'Pending Homework',
    kpiSessions: 'Upcoming Sessions',
    onlineUnit: 'online',
    requestsUnit: 'requests',
    quickActionsTitle: 'Quick Actions',
    actionNewCourse: 'New Course',
    actionCourses: 'Courses Studio',
    actionInbox: 'Homework Inbox',
    actionAddParent: 'Add Parent',
    actionPronunciation: 'Pronunciation Trainer',
    urgentTitle: 'Urgent Action Queue',
    urgentSub: 'Approve closed-course requests in 1 click or jump straight into unreviewed voice homework.',
    urgentEmpty: 'All caught up — no pending join requests or unreviewed homework.',
    joinReqLabel: 'Closed-course request',
    homeworkLabel: 'Voice homework',
    approveBtn: 'Approve',
    rejectBtn: 'Reject',
    reviewBtn: 'Review',
    analyticsTitle: 'Course Progress & Attendance',
    analyticsSub: 'Real average lesson completion and recorded session attendance per course.',
    analyticsEmpty: 'Create your first course to track progress and attendance.',
    avgProgress: 'Avg progress',
    attendanceRate: 'Attendance',
    timelineTitle: 'Live Sessions Timeline',
    timelineToday: 'Today',
    timelineUpcoming: 'Upcoming',
    noUpcoming: 'No upcoming sessions scheduled yet.',
    joinMeeting: 'Join Meeting',
    onlineMode: 'Online',
    offlineMode: 'In-person',
    openCourse: 'Open course',
    onlineStudentsTitle: 'Online Students',
    noOnlineNow: 'No students online right now.',
    recentActivityTitle: 'Recent Activity Feed',
    noRecentActivity: 'No recent student activity recorded yet.',
    viewAll: 'View all',
    openBadge: 'Open',
    closedBadge: 'Closed',
    lessonsUnit: 'lessons',
    studentsUnit: 'students',
    createFirstCourse: 'Create First Course',
  },
  kaa: {
    studioTag: 'Устаз Студиясы',
    greeting: 'Хош келдиңиз,',
    subtitle:
      'Ашық ҳәм жабық курслар, арзалар, прогресс аналитикасы, кесте ҳәм оқыўшылар белсендилиги бир жерде.',
    kpiCourses: 'Белсенди курслар',
    kpiStudents: 'Оқыўшыларым',
    kpiInbox: 'Тексерилмеген ўазыйпа',
    kpiSessions: 'Жақын сабақлар',
    onlineUnit: 'онлайн',
    requestsUnit: 'арза',
    quickActionsTitle: 'Тез әмеллер',
    actionNewCourse: 'Жаңа курс жаратыў',
    actionCourses: 'Курслар студиясы',
    actionInbox: 'Ўазыйпаларды тексериў',
    actionAddParent: 'Ата-ана қосыў',
    actionPronunciation: 'Айтылыў тренажёры',
    urgentTitle: 'Шуғыл әмеллер гезеги',
    urgentSub: 'Жабық курс арзаларын 1 кликте тастыйықлаң ҳәм даўыслы ўазыйпаларды тексериң.',
    urgentEmpty: 'Ҳәзирше күтилип атырған арза ямаса ўазыйпа жоқ.',
    joinReqLabel: 'Жабық курс арзасы',
    homeworkLabel: 'Даўыслы ўазыйпа',
    approveBtn: 'Тастыйықлаў',
    rejectBtn: 'Бийкар етиў',
    reviewBtn: 'Тексериў',
    analyticsTitle: 'Курслар бойынша прогресс ҳәм қатнасыў',
    analyticsSub: 'Ҳәр бир курс бойынша орташа прогресс ҳәм сабаққа қатнасыў көрсеткиши.',
    analyticsEmpty: 'Статистика көриниўи ушын биринши курсты жаратың.',
    avgProgress: 'Орташа прогресс',
    attendanceRate: 'Қатнасыў',
    timelineTitle: 'Жанлы сабақлар ўақыт сызығы',
    timelineToday: 'Бүгин',
    timelineUpcoming: 'Жақын күнлер',
    noUpcoming: 'Жақын сабақлар ҳәли режелестирилмеген.',
    joinMeeting: 'Ушырасыўға кириў',
    onlineMode: 'Онлайн',
    offlineMode: 'Офлайн',
    openCourse: 'Курсты ашыў',
    onlineStudentsTitle: 'Онлайн оқыўшылар',
    noOnlineNow: 'Ҳәзир онлайн оқыўшы жоқ.',
    recentActivityTitle: 'Соңғы белсендилик лентасы',
    noRecentActivity: 'Ҳәзирше жаңа белсендилик жоқ.',
    viewAll: 'Барлығы',
    openBadge: 'Ашық',
    closedBadge: 'Жабық',
    lessonsUnit: 'сабақ',
    studentsUnit: 'оқыўшы',
    createFirstCourse: 'Биринши курсты жаратыў',
  },
};

export const TeacherStudioOverview: React.FC<TeacherStudioOverviewProps> = ({
  lang,
  teacherId,
  teacherName,
  organizationName,
  courses,
  students,
  onlineStudentIds,
  recentActivities,
  pendingHomeworkItems,
  studentsCount,
  onlineStudentsCount,
  pendingHomeworkCount,
  pendingRequestsCount,
  upcomingSessionsCount,
  onGoToSection,
  onOpenCourse,
  onOpenCreateWizard,
  onOpenStudent,
  onCoursesMutated,
  onAddParent,
  onNavigate,
}) => {
  const copy = OVERVIEW_COPY[lang] || OVERVIEW_COPY.uz;
  const todayStr = new Date().toISOString().slice(0, 10);
  const [busyReqId, setBusyReqId] = useState<string | null>(null);
  const [studioFilter, setStudioFilter] = useState<AnalyticsFilterState>(() =>
    createDefaultAnalyticsFilter('7d')
  );
  const [pdfBranding, setPdfBranding] = useState<PdfReportBranding>(() =>
    loadPdfBranding(lang, teacherId, organizationName)
  );
  const [showBrandingModal, setShowBrandingModal] = useState(false);

  useEffect(() => {
    setPdfBranding(loadPdfBranding(lang, teacherId, organizationName));
  }, [lang, teacherId, organizationName]);

  // 1. Collect pending closed-course join requests across all courses
  const pendingJoinRequests = useMemo(() => {
    const list: Array<{
      id: string;
      courseId: string;
      courseTitle: string;
      studentName: string;
      requesterName: string;
      note?: string;
      createdAt: string;
    }> = [];
    for (const c of courses) {
      for (const req of c.joinRequests || []) {
        if (req.status === 'pending') {
          list.push({
            id: req.id,
            courseId: c.id,
            courseTitle: c.title,
            studentName: req.studentName,
            requesterName: req.requesterName,
            note: req.note,
            createdAt: req.createdAt,
          });
        }
      }
    }
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  }, [courses]);

  const urgentHomeworks = useMemo(
    () => pendingHomeworkItems.filter((h) => h.status === 'submitted').slice(0, 4),
    [pendingHomeworkItems]
  );

  // 2. Filter options (Grades + Students including course-enrolled students)
  const availableGrades = useMemo(() => extractAvailableGrades(students), [students]);

  const filterStudentOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; grade?: string }>();
    for (const s of students) {
      map.set(s.id, { id: s.id, name: s.name, grade: s.grade });
    }
    for (const c of courses) {
      for (const e of c.enrollments || []) {
        if (!map.has(e.studentId)) {
          map.set(e.studentId, { id: e.studentId, name: e.studentName });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [students, courses]);

  // 3. Filtered Studio Dataset (Drives ALL charts + Excel/PDF exports)
  const filteredDataset = useMemo(
    () => filterStudioDataset(courses, students, recentActivities, studioFilter),
    [courses, students, recentActivities, studioFilter]
  );

  const courseAnalytics = useMemo(
    () => filteredDataset.courseAnalyticsRows.slice(0, 6),
    [filteredDataset.courseAnalyticsRows]
  );

  // 4. Today & Upcoming Sessions Timeline
  const timelineSessions = useMemo(() => {
    return courses
      .flatMap((c) =>
        (c.sessions || [])
          .filter((s) => s.scheduledDate >= todayStr)
          .map((s) => ({
            ...s,
            courseTitle: c.title,
            courseId: c.id,
            isToday: s.scheduledDate === todayStr,
            presentCount: Object.values(s.attendance || {}).filter(
              (st) => st === 'present' || st === 'late'
            ).length,
          }))
      )
      .sort((a, b) =>
        `${a.scheduledDate} ${a.startTime}`.localeCompare(`${b.scheduledDate} ${b.startTime}`)
      )
      .slice(0, 6);
  }, [courses, todayStr]);

  // 5. Online assigned students
  const onlineStudents = useMemo(
    () => students.filter((s) => onlineStudentIds.has(s.id)).slice(0, 8),
    [students, onlineStudentIds]
  );

  // 6. Studio-wide Student Mastery Visual Analytics (Filtered)
  const studioMasteryStats = useMemo(
    () =>
      computeStudioMasteryStats(
        filteredDataset.courses,
        filteredDataset.students,
        filteredDataset.activities,
        lang,
        new Date(),
        {
          preset: studioFilter.datePreset,
          from: studioFilter.dateFrom,
          to: studioFilter.dateTo,
        }
      ),
    [filteredDataset, lang, studioFilter.datePreset, studioFilter.dateFrom, studioFilter.dateTo]
  );

  const selectedStudentName = useMemo(
    () => filterStudentOptions.find((s) => s.id === studioFilter.studentId)?.name,
    [filterStudentOptions, studioFilter.studentId]
  );

  const periodDisplayLabel = useMemo(() => {
    if (studioFilter.datePreset === '7d') {
      return lang === 'ru' ? '7 дней' : lang === 'en' ? '7d' : lang === 'kaa' ? '7 күн' : '7 kun';
    }
    if (studioFilter.datePreset === '30d') {
      return lang === 'ru' ? '30 дней' : lang === 'en' ? '30d' : lang === 'kaa' ? '30 күн' : '30 kun';
    }
    if (studioFilter.datePreset === '90d') {
      return lang === 'ru' ? '90 дней' : lang === 'en' ? '90d' : lang === 'kaa' ? '90 күн' : '90 kun';
    }
    if (studioFilter.datePreset === 'all') {
      return lang === 'ru'
        ? 'Весь период'
        : lang === 'en'
          ? 'All time'
          : lang === 'kaa'
            ? 'Барлық ўақыт'
            : 'Barcha vaqt';
    }
    return `${studioFilter.dateFrom || '...'} — ${studioFilter.dateTo || '...'}`;
  }, [studioFilter.datePreset, studioFilter.dateFrom, studioFilter.dateTo, lang]);

  // 7. Student Stars & Activity Leaderboard (Live-synced with active filters)
  const leaderboardEntries = useMemo(
    () =>
      computeStudentLeaderboard(
        filteredDataset.students,
        filteredDataset.courses,
        filteredDataset.activities,
        studioFilter,
        onlineStudentIds
      ),
    [filteredDataset.students, filteredDataset.courses, filteredDataset.activities, studioFilter, onlineStudentIds]
  );

  const handleSaveBranding = (nextBranding: PdfReportBranding) => {
    setPdfBranding(nextBranding);
    savePdfBranding(nextBranding, teacherId);
    setShowBrandingModal(false);
  };

  const handleResetStudioFilter = () => {
    setStudioFilter(createDefaultAnalyticsFilter('7d'));
  };

  const handleExportStudioExcel = () =>
    exportStudioAnalyticsExcel({
      lang,
      teacherName,
      filter: studioFilter,
      selectedStudentName,
      stats: studioMasteryStats,
      students: filteredDataset.students,
      courseRows: filteredDataset.courseAnalyticsRows,
      leaderboard: leaderboardEntries,
      branding: pdfBranding,
    });

  const handleExportStudioPdf = () =>
    exportStudioAnalyticsPdf({
      lang,
      teacherName,
      filter: studioFilter,
      selectedStudentName,
      stats: studioMasteryStats,
      students: filteredDataset.students,
      courseRows: filteredDataset.courseAnalyticsRows,
      leaderboard: leaderboardEntries,
      branding: pdfBranding,
    });

  const handleQuickDecision = async (
    courseId: string,
    requestId: string,
    decision: 'approved' | 'rejected'
  ) => {
    setBusyReqId(requestId);
    try {
      await reviewCourseJoinRequestApi(courseId, requestId, decision);
      await onCoursesMutated();
    } catch {
      // handled silently; user can open course for details
    } finally {
      setBusyReqId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Welcome Header */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">{copy.studioTag}</p>
          <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900 mt-0.5">
            {copy.greeting} {teacherName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">{copy.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateWizard}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer self-start sm:self-auto shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{copy.actionNewCourse}</span>
        </button>
      </div>

      {/* 4 Crisp KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => onGoToSection('courses')}
          className="text-left bg-white hover:border-emerald-300 rounded-2xl p-4 border border-slate-200 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{copy.kpiCourses}</span>
            <BookOpen className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display font-black text-2xl text-slate-900 mt-2 tabular-nums">
            {courses.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {pendingRequestsCount > 0 ? `${pendingRequestsCount} ${copy.requestsUnit}` : '—'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGoToSection('students')}
          className="text-left bg-white hover:border-emerald-300 rounded-2xl p-4 border border-slate-200 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{copy.kpiStudents}</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="font-display font-black text-2xl text-slate-900 mt-2 tabular-nums">
            {studentsCount}
          </p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1 tabular-nums">
            {onlineStudentsCount} {copy.onlineUnit}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGoToSection('inbox')}
          className="text-left bg-white hover:border-amber-300 rounded-2xl p-4 border border-slate-200 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{copy.kpiInbox}</span>
            <ClipboardCheck className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-display font-black text-2xl text-slate-900 mt-2 tabular-nums">
            {pendingHomeworkCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{copy.actionInbox}</p>
        </button>

        <button
          type="button"
          onClick={() => onGoToSection('schedule')}
          className="text-left bg-white hover:border-sky-300 rounded-2xl p-4 border border-slate-200 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{copy.kpiSessions}</span>
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <p className="font-display font-black text-2xl text-slate-900 mt-2 tabular-nums">
            {upcomingSessionsCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">{copy.timelineToday}</p>
        </button>
      </div>

      {/* Quick Actions Strip */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 mr-1">{copy.quickActionsTitle}:</span>
        <button
          type="button"
          onClick={() => onGoToSection('courses')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{copy.actionCourses}</span>
        </button>
        <button
          type="button"
          onClick={() => onGoToSection('inbox')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          <span>{copy.actionInbox}</span>
        </button>
        <button
          type="button"
          onClick={onAddParent}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{copy.actionAddParent}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('talaffuz')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>{copy.actionPronunciation}</span>
        </button>
      </div>

      {/* Overall Student Mastery Visual Charts Suite + Live Filters & Export */}
      <StudioMasteryChartsSection
        lang={lang}
        stats={studioMasteryStats}
        periodLabel={periodDisplayLabel}
        isFiltered={filteredDataset.isFiltered}
        onResetFilter={handleResetStudioFilter}
        onOpenStudentsSection={() => onGoToSection('students')}
        filterSlot={
          <AnalyticsFilterToolbar
            lang={lang}
            filter={studioFilter}
            defaultPreset="7d"
            grades={availableGrades}
            students={filterStudentOptions}
            matchedCount={studioMasteryStats.totalStudentsEvaluated}
            totalCount={filterStudentOptions.length}
            variant="studio"
            onChange={setStudioFilter}
            onReset={handleResetStudioFilter}
            onExportExcel={handleExportStudioExcel}
            onExportPdf={handleExportStudioPdf}
            onOpenBranding={() => setShowBrandingModal(true)}
            hasCustomLogo={Boolean(pdfBranding.logoDataUrl)}
          />
        }
      />

      {/* Student Stars & Activity Leaderboard (Top-3 Podium + Full Sortable Table) */}
      <StudentLeaderboardSection
        lang={lang}
        entries={leaderboardEntries}
        periodLabel={periodDisplayLabel}
        isFiltered={filteredDataset.isFiltered}
        onResetFilter={handleResetStudioFilter}
        onOpenStudent={onOpenStudent}
      />

      {/* Main 2-Column Analytics Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 cols): Urgent Action Queue + Progress & Attendance Chart */}
        <div className="xl:col-span-7 space-y-5">
          {/* WIDGET 1: URGENT ACTION QUEUE */}
          <section className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-sm text-slate-900">
                  {copy.urgentTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{copy.urgentSub}</p>
              </div>
              <span className="text-xs font-extrabold text-amber-700 tabular-nums shrink-0">
                {pendingJoinRequests.length + urgentHomeworks.length}
              </span>
            </div>

            {pendingJoinRequests.length === 0 && urgentHomeworks.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                {copy.urgentEmpty}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {/* Pending Closed Course Requests with 1-Click Approve/Reject */}
                {pendingJoinRequests.map((req) => {
                  const isBusy = busyReqId === req.id;
                  return (
                    <div
                      key={req.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-amber-700 flex items-center gap-1.5">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>
                            {copy.joinReqLabel} · {req.courseTitle}
                          </span>
                        </p>
                        <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                          {req.studentName}
                          {req.requesterName !== req.studentName ? ` (${req.requesterName})` : ''}
                        </p>
                        {req.note && (
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{req.note}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleQuickDecision(req.courseId, req.id, 'approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                          <span>{copy.approveBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleQuickDecision(req.courseId, req.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                        >
                          <X className="w-3 h-3" />
                          <span>{copy.rejectBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Pending Voice Homework Submissions */}
                {urgentHomeworks.map((hw) => (
                  <div
                    key={hw.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-indigo-700 flex items-center gap-1.5">
                        <Mic className="w-3 h-3 shrink-0" />
                        <span>
                          {copy.homeworkLabel}
                          {hw.targetSound ? ` · ${hw.targetSound}` : ''}
                        </span>
                      </p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                        {hw.studentName} — {hw.assignmentTitle}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                        {new Date(hw.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onGoToSection('inbox')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <span>{copy.reviewBtn}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* WIDGET 2: COURSE PROGRESS & ATTENDANCE BAR CHART */}
          <section className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                  <span>{copy.analyticsTitle}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{copy.analyticsSub}</p>
              </div>
              <button
                type="button"
                onClick={() => onGoToSection('courses')}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                {copy.viewAll}
              </button>
            </div>

            {courseAnalytics.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
                <p className="text-xs text-slate-600">{copy.analyticsEmpty}</p>
                <button
                  type="button"
                  onClick={onOpenCreateWizard}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{copy.createFirstCourse}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" />
                    {copy.avgProgress}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-sky-500" />
                    {copy.attendanceRate}
                  </span>
                </div>

                {/* Interactive Grouped Course Bar Chart */}
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={courseAnalytics.map((c, idx) => ({
                        ...c,
                        shortName:
                          c.title.length > 14 ? `${c.title.slice(0, 12)}…` : c.title || `#${idx + 1}`,
                        attendanceVal: c.attendancePct ?? 0,
                      }))}
                      margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis
                        dataKey="shortName"
                        tick={{ fontSize: 10, fill: '#475569', fontWeight: 600 }}
                        axisLine={{ stroke: '#E2E8F0' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        ticks={[0, 50, 100]}
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof courseAnalytics)[number];
                          return (
                            <div className="rounded-xl bg-slate-900 text-white px-3 py-2 text-xs shadow-xl border border-slate-700 space-y-0.5 tabular-nums">
                              <p className="font-bold max-w-[200px] truncate">{d.title}</p>
                              <p className="text-emerald-300 font-bold">
                                {copy.avgProgress}: {d.avgProgress}%
                              </p>
                              <p className="text-sky-300 font-semibold">
                                {copy.attendanceRate}:{' '}
                                {d.attendancePct !== null ? `${d.attendancePct}%` : '—'}
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Bar
                        dataKey="avgProgress"
                        fill="#059669"
                        radius={[6, 6, 2, 2]}
                        maxBarSize={22}
                        className="cursor-pointer"
                        onClick={(entry) => {
                          if (entry && 'id' in entry) onOpenCourse(String(entry.id));
                        }}
                      />
                      <Bar
                        dataKey="attendanceVal"
                        fill="#0284C7"
                        radius={[6, 6, 2, 2]}
                        maxBarSize={22}
                        className="cursor-pointer"
                        onClick={(entry) => {
                          if (entry && 'id' in entry) onOpenCourse(String(entry.id));
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="divide-y divide-slate-100">
                  {courseAnalytics.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => onOpenCourse(row.id)}
                      className="w-full text-left py-3 first:pt-0 last:pb-0 hover:bg-slate-50/80 transition-colors cursor-pointer space-y-2 rounded-lg px-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex items-center gap-1.5">
                          {row.visibility === 'closed' ? (
                            <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <Globe className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {row.title}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                          {row.enrolledCount} {copy.studentsUnit} · {row.lessonCount}{' '}
                          {copy.lessonsUnit}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full transition-all"
                              style={{ width: `${row.avgProgress}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-[11px] font-bold text-emerald-800 tabular-nums">
                            {row.avgProgress}%
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-sky-500 rounded-full transition-all"
                              style={{ width: `${row.attendancePct ?? 0}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-[11px] font-semibold text-sky-700 tabular-nums">
                            {row.attendancePct !== null ? `${row.attendancePct}%` : '—'}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols): Today's Sessions Timeline + Online Students & Recent Activity */}
        <div className="xl:col-span-5 space-y-5">
          {/* WIDGET 3: LIVE SESSIONS TIMELINE */}
          <section className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-600" />
                <span>{copy.timelineTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => onGoToSection('schedule')}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                {copy.viewAll}
              </button>
            </div>

            {timelineSessions.length === 0 ? (
              <div className="p-5 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                {copy.noUpcoming}
              </div>
            ) : (
              <div className="space-y-3">
                {timelineSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <div className="w-16 shrink-0 text-right pt-0.5 tabular-nums">
                      <p className="text-xs font-extrabold text-slate-900">{sess.startTime}</p>
                      <p className="text-[10px] font-semibold text-slate-500">
                        {sess.isToday ? copy.timelineToday : sess.scheduledDate.slice(5)}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{sess.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {sess.courseTitle} ·{' '}
                        {sess.mode === 'online' ? copy.onlineMode : copy.offlineMode} ·{' '}
                        <span className="tabular-nums">{sess.durationMin}m</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {sess.meetingUrl && (
                          <a
                            href={sess.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                          >
                            <Video className="w-3 h-3" />
                            <span>{copy.joinMeeting}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenCourse(sess.courseId)}
                          className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          {copy.openCourse}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* WIDGET 4: ONLINE STUDENTS & RECENT ACTIVITY FEED */}
          <section className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-sm text-slate-900">
                  {copy.onlineStudentsTitle} ({onlineStudents.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onGoToSection('students')}
                  className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {copy.viewAll}
                </button>
              </div>

              {onlineStudents.length === 0 ? (
                <p className="text-xs text-slate-500">{copy.noOnlineNow}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {onlineStudents.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onOpenStudent(st.id)}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer transition-colors"
                    >
                      <span className="relative inline-flex items-center">
                        <span>{st.avatar || '👦'}</span>
                        <PresenceAvatarDot isOnline={true} />
                      </span>
                      <span className="truncate max-w-[120px]">{st.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <h3 className="font-display font-bold text-xs text-slate-700 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.recentActivityTitle}</span>
              </h3>

              {recentActivities.length === 0 ? (
                <p className="text-xs text-slate-500">{copy.noRecentActivity}</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentActivities.slice(0, 5).map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onOpenStudent(ev.studentId)}
                      className="w-full text-left py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2 hover:bg-slate-50/70 rounded-lg px-1 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {ev.studentName} · {ev.title}
                        </p>
                        {ev.detail && (
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{ev.detail}</p>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400 tabular-nums shrink-0 pt-0.5">
                        {formatActivityClock(ev.createdAt)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Institutional PDF Report Branding & Logo Modal */}
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {showBrandingModal && (
            <PdfBrandingModal
              lang={lang}
              teacherName={teacherName}
              initialBranding={pdfBranding}
              fallbackOrgName={organizationName}
              onSave={handleSaveBranding}
              onClose={() => setShowBrandingModal(false)}
            />
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
};

interface TeacherCourseSessionsStripProps {
  lang: AppLanguage;
  courses: CourseDetailView[];
  onOpenCourse: (courseId: string) => void;
}

export const TeacherCourseSessionsStrip: React.FC<TeacherCourseSessionsStripProps> = ({
  lang,
  courses,
  onOpenCourse,
}) => {
  const copy = OVERVIEW_COPY[lang] || OVERVIEW_COPY.uz;
  const allSessions = courses
    .flatMap((c) =>
      (c.sessions || []).map((s) => ({
        ...s,
        courseTitle: c.title,
        courseId: c.id,
        attendedCount: Object.values(s.attendance || {}).filter(
          (st) => st === 'present' || st === 'late'
        ).length,
      }))
    )
    .sort((a, b) =>
      `${a.scheduledDate} ${a.startTime}`.localeCompare(`${b.scheduledDate} ${b.startTime}`)
    );

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          <span>{copy.timelineTitle}</span>
        </h2>
        <span className="text-xs font-bold text-slate-500 tabular-nums">({allSessions.length})</span>
      </div>

      {allSessions.length === 0 ? (
        <p className="text-xs text-slate-500">{copy.noUpcoming}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {allSessions.map((sess) => (
            <div
              key={sess.id}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-bold text-xs text-slate-900 truncate">{sess.title}</p>
                <p className="text-[11px] text-slate-500 truncate">{sess.courseTitle}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-600 mt-1 tabular-nums">
                  <span className="font-semibold text-emerald-700">
                    {sess.scheduledDate} · {sess.startTime}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-slate-500">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {sess.attendedCount}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenCourse(sess.courseId)}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 text-xs font-bold text-emerald-800 cursor-pointer shrink-0"
              >
                {copy.openCourse}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
