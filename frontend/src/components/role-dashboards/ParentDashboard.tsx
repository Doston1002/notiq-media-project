'use client';

import React, { useMemo, useState } from 'react';
import {
  User,
  Assignment,
  NotificationItem,
  ViewMode,
  LogopedLesson,
  DiagnosticArea,
  StudentActivityEvent,
} from '../../types';
import { loadScheduleLessons, saveScheduleLessons } from '../../data/scheduleData';
import { loadNotifications, saveNotifications } from '../../utils/appData';
import { getDiagnosticAreasMeta, getTargetSoundsMeta } from '../../data/contentRegistry';
import { getLanguageOption, useAppLanguage } from '../../i18n';
import type { AppLanguage } from '../../i18n/types';
import {
  computeSoundProgression,
  createFreshSoundStat,
  getMasteredSounds,
  hydrateStudentProgressFromServer,
} from '../../utils/storage';
import { ROADMAP_LEVELS } from '../LearningRoadmap';
import { MashgulotlarTaqvimi } from '../MashgulotlarTaqvimi';
import { StarPathWeeklyDynamicsPanel } from './StarPathWeeklyDynamicsPanel';
import { StudentLiveActivityFeed } from '../StudentLiveActivityFeed';
import {
  createUserAccountApi,
  ParentChildOverview,
  TeacherDirectoryItem,
} from '../../services/authApi';
import {
  BookOpen,
  TrendingUp,
  Sparkles,
  MessageCircle,
  Share2,
  Heart,
  Volume2,
  AlertCircle,
  Crown,
  UserPlus,
  X,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  GraduationCap,
  Mail,
  Phone,
  Stethoscope,
  ClipboardList,
  Flame,
  Award,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { ShareResultsModal } from '../ShareResultsModal';
import { ClinicalReportPdfModal } from '../ClinicalReportPdfModal';
import { StudentChatAndHomeworkPanel } from '../StudentChatAndHomeworkPanel';
import { CountryPhoneInput } from '../CountryPhoneInput';

import { ParentMobileSection } from '../MobileBottomNav';
import {
  PresenceAvatarDot,
  StudentPresenceIndicator,
} from '../StudentPresenceIndicator';

interface ParentDashboardProps {
  currentUser: User;
  childrenOverview: ParentChildOverview[];
  selectedChildId: string | null;
  onSelectChild: (childId: string) => void;
  teachers: TeacherDirectoryItem[];
  isLoadingChildren?: boolean;
  onRefreshParentData: () => Promise<void>;
  onToggleChildAssignment: (studentId: string, assignmentId: string) => Promise<void>;
  notifications: NotificationItem[];
  onNavigate: (view: ViewMode) => void;
  onStartLevel?: (sound: string, level: number) => void;
  onOpenMasteryModal?: (sound: string) => void;
  liveActivityToast?: StudentActivityEvent | null;
  onDismissLiveToast?: () => void;
  isMobile?: boolean;
  mobileSection?: ParentMobileSection;
}

const DIAGNOSTIC_AREA_KEYS: DiagnosticArea[] = [
  'tovush_farqlash',
  'tovush_aniqlash',
  'lugat_boyligi',
  'gap_tuzish',
  'boglanishli_nutq',
];

const PARENT_COPY: Record<AppLanguage, {
  portalLabel: string;
  monitoringLabel: string;
  welcome: string;
  selectedChild: string;
  realResultsSummary: string;
  noChildSub: string;
  addChild: string;
  resultsBtn: string;
  shareBtn: string;
  myChildren: string;
  myChildrenSub: string;
  refresh: string;
  newChild: string;
  loadingChildren: string;
  noChildrenYet: string;
  addFirstChild: string;
  selected: string;
  view: string;
  stars: string;
  accuracy: string;
  assignments: string;
  teacherPrefix: string;
  noTeacher: string;
  activeAccount: string;
  inactiveAccount: string;
  lastActivity: string;
  noActivityYet: string;
  assignedTherapist: string;
  noAssignedTherapist: string;
  completedTasks: string;
  starPath: string;
  stagesLabel: string;
  masterTitle: string;
  masteredSounds: string;
  exercisesDone: string;
  diagHeading: string;
  overall: string;
  noDiagYet: string;
  activityBadges: string;
  dayStreak: string;
  badges: string;
  warmups: string;
  practiceTime: string;
  minUnit: string;
  pronResults: string;
  fullAnalytics: string;
  soundSuffix: string;
  stagesOf8: string;
  masteredFull: string;
  messagesHeading: string;
  noMessages: string;
  guideHeading: string;
  readStoriesBtn: string;
}> = {
  uz: {
    portalLabel: 'Ota-ona kabineti',
    monitoringLabel: 'Farzandlar monitoringi',
    welcome: 'Xush kelibsiz,',
    selectedChild: 'Tanlangan farzand:',
    realResultsSummary: 'barcha real natijalar, vazifalar va nutq dinamikasi',
    noChildSub: 'Farzandlaringiz uchun alohida O‘quvchi hisobi yarating va ularning rivojlanishini kuzating',
    addChild: 'Farzand qo‘shish',
    resultsBtn: 'Natijalar',
    shareBtn: 'Ulashish',
    myChildren: 'Mening farzandlarim',
    myChildrenSub: 'Farzandni tanlang — uning barcha mashqlari, diagnostikasi, vazifalari va ustoz ma’lumotlari pastda ko‘rinadi',
    refresh: 'Yangilash',
    newChild: 'Yangi farzand',
    loadingChildren: 'Farzandlar ma’lumotlari yuklanmoqda...',
    noChildrenYet: 'Hozircha biriktirilgan farzand hisobi yo‘q',
    addFirstChild: 'Birinchi farzandni qo‘shish',
    selected: 'Tanlangan',
    view: 'Ko‘rish',
    stars: 'Yulduzlar',
    accuracy: 'Aniqlik',
    assignments: 'Vazifalar',
    teacherPrefix: 'Ustoz:',
    noTeacher: 'Ustoz biriktirilmagan',
    activeAccount: 'Faol hisob',
    inactiveAccount: 'Nofaol',
    lastActivity: 'So‘nggi faollik:',
    noActivityYet: 'Hali mashq boshlanmagan',
    assignedTherapist: 'Biriktirilgan Logoped / Ustoz',
    noAssignedTherapist: 'Hozircha logoped / ustoz biriktirilmagan.',
    completedTasks: 'Bajarilgan topshiriqlar',
    starPath: 'Yulduzli yo‘l',
    stagesLabel: 'Bosqich',
    masterTitle: 'Notiq Ustasi',
    masteredSounds: 'Yakunlangan tovushlar',
    exercisesDone: 'ta mashq bajarildi',
    diagHeading: 'Nutqiy diagnostika natijalari',
    overall: 'Umumiy:',
    noDiagYet: 'hali nutqiy diagnostika testidan o‘tmagan',
    activityBadges: 'Faollik va yutuqlar',
    dayStreak: 'kun seriya',
    badges: 'Nishonlar',
    warmups: 'Qizdirish',
    practiceTime: 'Mashq vaqti',
    minUnit: 'daq',
    pronResults: 'Talaffuz natijalari (6 ta tovush)',
    fullAnalytics: 'To‘liq analitika →',
    soundSuffix: 'tovushi',
    stagesOf8: '/8 bosqich',
    masteredFull: '8/8 bosqich to‘liq yakunlandi (Notiq Ustasi)',
    messagesHeading: 'Logoped tavsiyalari va xabarlar',
    noMessages: 'Hozircha yangi logoped xabari mavjud emas.',
    guideHeading: 'Ota-onaga qo‘llanma: Uyda qanday yordam berish kerak?',
    readStoriesBtn: 'Farzand bilan hikoyalarni o‘qish',
  },
  ru: {
    portalLabel: 'Кабинет родителя',
    monitoringLabel: 'Мониторинг детей',
    welcome: 'Добро пожаловать,',
    selectedChild: 'Выбранный ребёнок:',
    realResultsSummary: 'все реальные результаты, задания и динамика речи',
    noChildSub: 'Создайте отдельный аккаунт ученика для ребёнка и отслеживайте его прогресс',
    addChild: 'Добавить ребёнка',
    resultsBtn: 'Результаты',
    shareBtn: 'Поделиться',
    myChildren: 'Мои дети',
    myChildrenSub: 'Выберите ребёнка — ниже отобразятся его упражнения, диагностика, задания и данные логопеда',
    refresh: 'Обновить',
    newChild: 'Новый ребёнок',
    loadingChildren: 'Загрузка данных детей...',
    noChildrenYet: 'Пока нет привязанных аккаунтов детей',
    addFirstChild: 'Добавить первого ребёнка',
    selected: 'Выбран',
    view: 'Открыть',
    stars: 'Звёзды',
    accuracy: 'Точность',
    assignments: 'Задания',
    teacherPrefix: 'Логопед:',
    noTeacher: 'Логопед не назначен',
    activeAccount: 'Активный аккаунт',
    inactiveAccount: 'Неактивен',
    lastActivity: 'Последняя активность:',
    noActivityYet: 'Занятия ещё не начаты',
    assignedTherapist: 'Назначенный логопед / педагог',
    noAssignedTherapist: 'Логопед ещё не закреплён.',
    completedTasks: 'Выполненные задания',
    starPath: 'Звёздный путь',
    stagesLabel: 'Этапы',
    masterTitle: 'Мастер речи',
    masteredSounds: 'Освоенные звуки',
    exercisesDone: 'упр. выполнено',
    diagHeading: 'Результаты речевой диагностики',
    overall: 'Общий балл:',
    noDiagYet: 'ещё не проходил речевую диагностику',
    activityBadges: 'Активность и награды',
    dayStreak: 'дн. подряд',
    badges: 'Значки',
    warmups: 'Разминки',
    practiceTime: 'Время занятий',
    minUnit: 'мин',
    pronResults: 'Произношение (6 звуков)',
    fullAnalytics: 'Полная аналитика →',
    soundSuffix: 'звук',
    stagesOf8: '/8 этапов',
    masteredFull: '8/8 этапов пройдено (Мастер речи)',
    messagesHeading: 'Советы и сообщения логопеда',
    noMessages: 'Пока нет новых сообщений от логопеда.',
    guideHeading: 'Памятка родителю: как помогать дома?',
    readStoriesBtn: 'Читать сказки с ребёнком',
  },
  en: {
    portalLabel: 'Parent Portal',
    monitoringLabel: 'Child Monitoring',
    welcome: 'Welcome,',
    selectedChild: 'Selected child:',
    realResultsSummary: 'real progress, homework, and speech analytics',
    noChildSub: 'Create a student account for your child and track their speech growth',
    addChild: 'Add Child',
    resultsBtn: 'Results',
    shareBtn: 'Share',
    myChildren: 'My Children',
    myChildrenSub: 'Select a child to view their exercises, diagnostics, homework, and therapist info below',
    refresh: 'Refresh',
    newChild: 'New Child',
    loadingChildren: 'Loading children data...',
    noChildrenYet: 'No child accounts linked yet',
    addFirstChild: 'Add First Child',
    selected: 'Selected',
    view: 'View',
    stars: 'Stars',
    accuracy: 'Accuracy',
    assignments: 'Tasks',
    teacherPrefix: 'Therapist:',
    noTeacher: 'No therapist assigned',
    activeAccount: 'Active account',
    inactiveAccount: 'Inactive',
    lastActivity: 'Last activity:',
    noActivityYet: 'No practice yet',
    assignedTherapist: 'Assigned Speech Therapist',
    noAssignedTherapist: 'No speech therapist assigned yet.',
    completedTasks: 'Completed assignments',
    starPath: 'Star Path',
    stagesLabel: 'Stages',
    masterTitle: 'Speech Master',
    masteredSounds: 'Mastered sounds',
    exercisesDone: 'exercises done',
    diagHeading: 'Speech Diagnostic Results',
    overall: 'Overall:',
    noDiagYet: 'has not taken a speech diagnostic yet',
    activityBadges: 'Activity & Achievements',
    dayStreak: 'day streak',
    badges: 'Badges',
    warmups: 'Warm-ups',
    practiceTime: 'Practice time',
    minUnit: 'min',
    pronResults: 'Pronunciation Results (6 sounds)',
    fullAnalytics: 'Full Analytics →',
    soundSuffix: 'sound',
    stagesOf8: '/8 stages',
    masteredFull: '8/8 stages completed (Speech Master)',
    messagesHeading: 'Therapist Notes & Messages',
    noMessages: 'No new messages from the therapist yet.',
    guideHeading: 'Parent Guide: How to support speech at home?',
    readStoriesBtn: 'Read Stories Together',
  },
  kaa: {
    portalLabel: 'Ата-ана кабинети',
    monitoringLabel: 'Перзентлер мониторинги',
    welcome: 'Хош келипсиз,',
    selectedChild: 'Таңланған перзент:',
    realResultsSummary: 'барлық реал нәтийжелер, ўазыйпалар ҳәм сөйлеў динамикасы',
    noChildSub: 'Перзентлериңиз ушын айырым Оқыўшы аккаунтын жаратың ҳәм раўажланыўын бақлаң',
    addChild: 'Перзент қосыў',
    resultsBtn: 'Нәтийжелер',
    shareBtn: 'Бөлисиў',
    myChildren: 'Мениң перзентлерим',
    myChildrenSub: 'Перзентти таңлаң — оның шынығыўлары, диагностикасы ҳәм устаз мағлыўматлары төменде көринеди',
    refresh: 'Жаңалаў',
    newChild: 'Жаңа перзент',
    loadingChildren: 'Перзентлер мағлыўматлары жүкленбекте...',
    noChildrenYet: 'Ҳәзирше бириктирилген перзент аккаунты жоқ',
    addFirstChild: 'Биринши перзентти қосыў',
    selected: 'Таңланған',
    view: 'Көриў',
    stars: 'Жулдызлар',
    accuracy: 'Анықлық',
    assignments: 'Ўазыйпалар',
    teacherPrefix: 'Устаз:',
    noTeacher: 'Устаз бириктирилмеген',
    activeAccount: 'Белсенди аккаунт',
    inactiveAccount: 'Белсенди емес',
    lastActivity: 'Соңғы белсендилик:',
    noActivityYet: 'Ҳәзирше шынығыў басланбаған',
    assignedTherapist: 'Бириктирилген Логопед / Устаз',
    noAssignedTherapist: 'Ҳәзирше логопед / устаз бириктирилмеген.',
    completedTasks: 'Орынланған тапсырмалар',
    starPath: 'Жулдызлы жол',
    stagesLabel: 'Басқыш',
    masterTitle: 'Шешенлик Устасы',
    masteredSounds: 'Жуўмақланған сеслер',
    exercisesDone: 'шынығыў орынланды',
    diagHeading: 'Сөйлеў диагностикасы нәтийжелери',
    overall: 'Улыўма:',
    noDiagYet: 'ҳәзирше сөйлеў диагностикасынан өтпеген',
    activityBadges: 'Белсендилик ҳәм жетискенликлер',
    dayStreak: 'күн серия',
    badges: 'Белгилер',
    warmups: 'Қыздырыў',
    practiceTime: 'Шынығыў ўақты',
    minUnit: 'мин',
    pronResults: 'Айтылыў нәтийжелери (6 сес)',
    fullAnalytics: 'Толық аналитика →',
    soundSuffix: 'сеси',
    stagesOf8: '/8 басқыш',
    masteredFull: '8/8 басқыш толық жуўмақланды (Шешенлик Устасы)',
    messagesHeading: 'Логопед усыныслары ҳәм хабарлар',
    noMessages: 'Ҳәзирше жаңа логопед хабары жоқ.',
    guideHeading: 'Ата-анаға қолланба: Үйде қалай жәрдем бериў керек?',
    readStoriesBtn: 'Перзент пенен ертеклерди оқыў',
  },
};

function formatShortDate(iso: string | null | undefined, locale: string, emptyLabel: string): string {
  if (!iso) return emptyLabel;
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Date(parsed).toLocaleString(locale, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  currentUser,
  childrenOverview,
  selectedChildId,
  onSelectChild,
  teachers,
  isLoadingChildren = false,
  onRefreshParentData,
  onToggleChildAssignment,
  notifications,
  onNavigate,
  onStartLevel,
  onOpenMasteryModal,
  liveActivityToast,
  onDismissLiveToast,
  isMobile = false,
  mobileSection = 'overview',
}) => {
  const { lang, option, t } = useAppLanguage();
  const copy = PARENT_COPY[lang];
  const targetSoundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);
  const diagnosticAreasMeta = useMemo(() => getDiagnosticAreasMeta(lang), [lang]);

  const [showShareModal, setShowShareModal] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [lessons, setLessons] = useState<LogopedLesson[]>(() => loadScheduleLessons());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setIsCompactViewport(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileTabbed = isMobile || isCompactViewport;
  const showOverviewSection = !isMobileTabbed || mobileSection === 'overview';
  const showLiveSection = !isMobileTabbed || mobileSection === 'live';
  const showAnalyticsSection = !isMobileTabbed || mobileSection === 'analytics';
  const showScheduleSection = !isMobileTabbed || mobileSection === 'schedule';

  // Add Child (Student) Modal State (Parent -> Student with Logoped/Ustoz selection)
  const [showAddChildModal, setShowAddChildModal] = useState(false);
  const [childName, setChildName] = useState('');
  const [childEmail, setChildEmail] = useState('');
  const [childPassword, setChildPassword] = useState('');
  const [showChildPassword, setShowChildPassword] = useState(false);
  const [childPhone, setChildPhone] = useState('');
  const [childGrade, setChildGrade] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [isCreatingChild, setIsCreatingChild] = useState(false);
  const [childModalError, setChildModalError] = useState<string | null>(null);
  const [childCreatedNotice, setChildCreatedNotice] = useState<string | null>(null);

  const openAddChildModal = () => {
    setChildModalError(null);
    const defaultTeacherId =
      currentUser.assignedTeacherId &&
      teachers.some((t) => t.id === currentUser.assignedTeacherId)
        ? currentUser.assignedTeacherId
        : '';
    setSelectedTeacherId(defaultTeacherId);
    setShowAddChildModal(true);
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefreshParentData();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChildModalError(null);

    if (!childName.trim() || !childEmail.trim()) {
      setChildModalError('Farzandning to‘liq ismi va email manzilini kiriting');
      return;
    }
    if (childPassword.length < 6) {
      setChildModalError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      return;
    }
    if (teachers.length > 0 && !selectedTeacherId) {
      setChildModalError('Iltimos, farzandingiz uchun logoped / ustozni tanlang');
      return;
    }

    setIsCreatingChild(true);
    try {
      const created = await createUserAccountApi({
        name: childName.trim(),
        role: 'student',
        email: childEmail.trim(),
        password: childPassword,
        phone: childPhone.trim(),
        organization: childGrade.trim(),
        assignedTeacherId: selectedTeacherId || undefined,
      });
      await onRefreshParentData();
      onSelectChild(created.id);
      setShowAddChildModal(false);
      setChildName('');
      setChildEmail('');
      setChildPassword('');
      setShowChildPassword(false);
      setChildPhone('');
      setChildGrade('');
      setSelectedTeacherId('');

      const pickedTeacher = teachers.find((t) => t.id === selectedTeacherId);
      setChildCreatedNotice(
        `Farzandingiz «${created.name}» (${created.email}) muvaffaqiyatli yaratildi${
          pickedTeacher ? ` va «${pickedTeacher.name}» logopedga biriktirildi` : ''
        }. Endi u o‘z email va paroli orqali O‘quvchi roliga kirishi mumkin.`
      );
    } catch (err: any) {
      setChildModalError(err?.message || 'Farzand hisobini yaratishda xatolik yuz berdi');
    } finally {
      setIsCreatingChild(false);
    }
  };

  const selectedOverview: ParentChildOverview | null = useMemo(() => {
    if (childrenOverview.length === 0) return null;
    return (
      childrenOverview.find((item) => item.child.id === selectedChildId) || childrenOverview[0]
    );
  }, [childrenOverview, selectedChildId]);

  const selectedChildProgress = useMemo(() => {
    if (!selectedOverview) return null;
    return hydrateStudentProgressFromServer(
      selectedOverview.child.name,
      selectedOverview.child.organization,
      selectedOverview.progress,
      lang
    );
  }, [selectedOverview, lang]);

  const masteredSounds = useMemo(
    () => (selectedChildProgress ? getMasteredSounds(selectedChildProgress.pronunciationStats) : []),
    [selectedChildProgress]
  );

  const totalStarPathStars = useMemo(() => {
    if (!selectedChildProgress) return 0;
    return targetSoundsMeta.reduce((sum, meta) => {
      const stat =
        selectedChildProgress.pronunciationStats?.[meta.sound] ||
        createFreshSoundStat(meta.sound);
      return sum + computeSoundProgression(stat).totalEarnedStars;
    }, 0);
  }, [selectedChildProgress, targetSoundsMeta]);

  const totalCompletedStages = useMemo(() => {
    if (!selectedChildProgress) return 0;
    return targetSoundsMeta.reduce((sum, meta) => {
      const stat =
        selectedChildProgress.pronunciationStats?.[meta.sound] ||
        createFreshSoundStat(meta.sound);
      return sum + computeSoundProgression(stat).completedLevels.length;
    }, 0);
  }, [selectedChildProgress, targetSoundsMeta]);

  const childAssignments: Assignment[] = selectedOverview?.assignments || [];
  const completedAssignmentsCount = childAssignments.filter((a) => a.completed).length;

  const overallAccuracy = useMemo(() => {
    if (!selectedChildProgress || selectedChildProgress.totalExercisesDone <= 0) return 0;
    return Math.round(
      (selectedChildProgress.correctAnswersCount / selectedChildProgress.totalExercisesDone) * 100
    );
  }, [selectedChildProgress]);

  const latestDiagnostic = selectedChildProgress?.diagnosticHistory?.[0] || null;
  const warmUpHistory = selectedChildProgress?.warmUpHistory || [];
  const totalWarmUpMinutes = Math.round((selectedChildProgress?.totalWarmUpSeconds || 0) / 60);

  const childNotifications = notifications.filter(
    (n) =>
      n.recipientRole === 'parent' ||
      (selectedOverview && n.studentId === selectedOverview.child.id)
  );

  const handleUpdateLessons = (updated: LogopedLesson[]) => {
    setLessons(updated);
    saveScheduleLessons(updated);
  };

  const handleSendScheduleRequest = (note: string, day: string, time: string) => {
    if (!selectedOverview) return;
    const newNotif: NotificationItem = {
      id: `notif-req-${Date.now()}`,
      recipientId: selectedOverview.teacher?.id || currentUser.assignedTeacherId || 'user-teacher-1',
      recipientRole: 'teacher',
      title: `Ota-onadan yangi dars so‘rovi`,
      message: `${currentUser.name} (${selectedOverview.child.name} ning ota-onasi) ${day} soat ${time} ga mashg‘ulot so‘radi. Izoh: ${note || 'Yangi mashg‘ulot'}`,
      type: 'assignment',
      timestamp: 'Hozirgina',
      read: false,
      studentId: selectedOverview.child.id,
      studentName: selectedOverview.child.name,
    };
    try {
      const curNotifs = loadNotifications();
      saveNotifications([newNotif, ...curNotifs]);
    } catch (e) {
      console.error('Error saving schedule request notification:', e);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Real-time Incoming Child Activity Banner */}
      {liveActivityToast && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-600 text-white shadow-lg flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping shrink-0 mt-1.5 sm:mt-0" />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold leading-snug">
                {liveActivityToast.studentName}: {liveActivityToast.title}
              </p>
              {liveActivityToast.detail && (
                <p className="text-[11px] text-emerald-100 truncate">
                  {liveActivityToast.detail}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {liveActivityToast.studentId !== selectedOverview?.child.id && (
              <button
                type="button"
                onClick={() => onSelectChild(liveActivityToast.studentId)}
                className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                Ko‘rish
              </button>
            )}
            {onDismissLiveToast && (
              <button
                type="button"
                onClick={onDismissLiveToast}
                aria-label="Yopish"
                className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Child Switcher Strip on secondary mobile tabs */}
      {isMobileTabbed && !showOverviewSection && childrenOverview.length > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200/80 p-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {childrenOverview.map((item) => {
            const active = selectedOverview?.child.id === item.child.id;
            return (
              <button
                key={item.child.id}
                type="button"
                onClick={() => onSelectChild(item.child.id)}
                className={`inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-amber-50/70 text-slate-800 border-amber-200/70'
                }`}
              >
                <span>{item.child.avatar || '👦'}</span>
                <span>{item.child.name}</span>
                <span
                  title={item.isOnline ? t('dashboards.online') : t('dashboards.offline')}
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    item.isOnline
                      ? active
                        ? 'bg-emerald-300'
                        : 'bg-emerald-500'
                      : active
                      ? 'bg-white/40'
                      : 'bg-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Top Welcome Banner */}
      {showOverviewSection && (
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white p-4 sm:p-6 lg:p-8 rounded-3xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 flex items-center justify-center text-2xl sm:text-4xl shrink-0">
            👨‍👩‍👧
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-200 font-semibold">
              <span className="uppercase tracking-wider text-amber-300 font-black">
                {copy.portalLabel}
              </span>
              <span>·</span>
              <span>{copy.monitoringLabel}</span>
            </div>
            <h1 className="font-display font-black text-lg sm:text-2xl mt-1 leading-snug">
              {copy.welcome} {currentUser.name}!
            </h1>
            <p className="text-xs text-indigo-200 mt-0.5 leading-relaxed">
              {selectedOverview ? (
                <>
                  {copy.selectedChild}{' '}
                  <strong className="text-white">{selectedOverview.child.name}</strong> — {copy.realResultsSummary}
                </>
              ) : (
                copy.noChildSub
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
          <button
            type="button"
            id="btn-parent-add-child"
            onClick={openAddChildModal}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>{copy.addChild}</span>
          </button>
          {selectedOverview && (
            <div className="grid grid-cols-2 sm:contents gap-2">
              <button
                type="button"
                onClick={() => onNavigate('natijalar')}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] bg-indigo-700/70 hover:bg-indigo-700 text-white font-bold px-3 sm:px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer border border-indigo-400/40 whitespace-nowrap shrink-0"
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span className="truncate">{copy.resultsBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] bg-white text-indigo-900 hover:bg-indigo-50 font-bold px-3 sm:px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">{copy.shareBtn}</span>
              </button>
              <button
                type="button"
                id="btn-parent-pdf-report"
                onClick={() => setShowPdfModal(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 sm:px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0 col-span-2 sm:col-span-1"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span className="truncate">{t('nav.pdfReport')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Linked Children Switcher & Management */}
      {showOverviewSection && (
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-amber-200/70 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 tabular-nums">
                {copy.myChildren} ({childrenOverview.length})
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                {copy.myChildrenSub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing || isLoadingChildren}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-700 font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 shrink-0 ${isRefreshing || isLoadingChildren ? 'animate-spin' : ''}`}
              />
              <span>{copy.refresh}</span>
            </button>
            <button
              type="button"
              onClick={openAddChildModal}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span className="truncate">{copy.newChild}</span>
            </button>
          </div>
        </div>

        {childCreatedNotice && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{childCreatedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setChildCreatedNotice(null)}
              aria-label="Xabarni yopish"
              className="text-emerald-600 hover:text-emerald-800 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isLoadingChildren && childrenOverview.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            <span>Farzandlar ma’lumotlari yuklanmoqda...</span>
          </div>
        ) : childrenOverview.length === 0 ? (
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-800">
                Hozircha biriktirilgan farzand hisobi yo‘q
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Farzandingiz uchun O‘quvchi hisobini yarating va unga logoped/ustozni tanlang.
                Yaratilgach, bola o‘z email va paroli bilan mashqlarga kiradi, barcha natijalari esa
                shu yerda real vaqtda ko‘rinadi.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddChildModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>Birinchi farzandni qo‘shish</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {childrenOverview.map((item) => {
              const isSelected = selectedOverview?.child.id === item.child.id;
              const hydrated = hydrateStudentProgressFromServer(
                item.child.name,
                item.child.organization,
                item.progress,
                lang
              );
              const acc =
                hydrated.totalExercisesDone > 0
                  ? Math.round((hydrated.correctAnswersCount / hydrated.totalExercisesDone) * 100)
                  : 0;
              const doneAssign = item.assignments.filter((a) => a.completed).length;

              return (
                <button
                  key={item.child.id}
                  type="button"
                  onClick={() => onSelectChild(item.child.id)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                    isSelected
                      ? 'bg-indigo-50/90 border-indigo-500 ring-2 ring-indigo-200'
                      : 'bg-slate-50/70 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="relative w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shrink-0">
                        <span>{item.child.avatar || '👦'}</span>
                        <PresenceAvatarDot
                          isOnline={Boolean(item.isOnline)}
                          label={item.isOnline ? t('dashboards.online') : t('dashboards.offline')}
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {item.child.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{item.child.email}</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        isSelected ? 'text-indigo-700' : 'text-slate-500'
                      }`}
                    >
                      {isSelected ? copy.selected : copy.view}
                    </span>
                  </div>

                  <div className="flex items-center">
                    <StudentPresenceIndicator
                      isOnline={Boolean(item.isOnline)}
                      lastSeenAt={
                        item.lastSeenAt ||
                        item.activities?.[0]?.createdAt ||
                        item.progressUpdatedAt
                      }
                      lang={lang}
                      compact
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-200/80 text-[11px] tabular-nums">
                    <div>
                      <span className="block text-slate-400 text-[10px]">{copy.stars}</span>
                      <span className="font-black text-amber-600">{hydrated.stars} ⭐</span>
                    </div>
                    <div>
                      <span className="block text-slate-400 text-[10px]">{copy.accuracy}</span>
                      <span className="font-black text-emerald-700">{acc}%</span>
                    </div>
                    <div>
                      <span className="block text-slate-400 text-[10px]">{copy.assignments}</span>
                      <span className="font-black text-indigo-700">
                        {doneAssign}/{item.assignments.length}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">
                      {item.child.organization || t('roles.student')}
                    </span>
                    <span className="truncate font-semibold text-teal-700">
                      {item.teacher ? `${copy.teacherPrefix} ${item.teacher.name}` : copy.noTeacher}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* FULL REAL CHILD DATA SECTIONS (Shown when a child is selected) */}
      {selectedOverview && selectedChildProgress && (
        <>
          {/* Selected Child Profile & Assigned Teacher Card */}
          {showOverviewSection && (
          <div className="bg-white p-4 sm:p-6 rounded-3xl border border-amber-200/70 grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-center">
            <div className="md:col-span-7 flex items-start gap-3 sm:gap-3.5 min-w-0">
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl sm:text-3xl shrink-0">
                <span>{selectedOverview.child.avatar || '👦'}</span>
                <PresenceAvatarDot
                  isOnline={Boolean(selectedOverview.isOnline)}
                  size="md"
                  label={selectedOverview.isOnline ? t('dashboards.online') : t('dashboards.offline')}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display font-black text-base sm:text-lg text-slate-900 truncate">
                    {selectedOverview.child.name}
                  </h3>
                  <StudentPresenceIndicator
                    isOnline={Boolean(selectedOverview.isOnline)}
                    lastSeenAt={
                      selectedOverview.lastSeenAt ||
                      selectedOverview.activities?.[0]?.createdAt ||
                      selectedOverview.progressUpdatedAt
                    }
                    lang={lang}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{selectedOverview.child.email}</span>
                  </span>
                  {selectedOverview.child.phone && (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="tabular-nums">{selectedOverview.child.phone}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{selectedOverview.child.organization || t('roles.student')}</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {copy.lastActivity} {formatShortDate(selectedOverview.lastSeenAt || selectedOverview.progressUpdatedAt, option.locale, copy.noActivityYet)}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 p-3.5 sm:p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                <Stethoscope className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{copy.assignedTherapist}</span>
              </div>
              {selectedOverview.teacher ? (
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-slate-900 truncate">{selectedOverview.teacher.name}</p>
                  {selectedOverview.teacher.organization && (
                    <p className="text-slate-600 truncate">{selectedOverview.teacher.organization}</p>
                  )}
                  {selectedOverview.teacher.phone && (
                    <p className="text-teal-800 font-semibold tabular-nums">
                      {selectedOverview.teacher.phone}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {copy.noAssignedTherapist}
                </p>
              )}
            </div>
          </div>
          )}

          {/* 4 KPI Cards (Real Per-Child Metrics) */}
          {showOverviewSection && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between gap-1 text-indigo-600">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="text-[10px] font-bold text-slate-400 truncate">{copy.assignments}</span>
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-slate-900 tabular-nums">
                {completedAssignmentsCount} / {childAssignments.length}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-semibold">{copy.completedTasks}</p>
            </div>

            <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between gap-1 text-rose-600">
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="text-[10px] font-bold text-slate-400 truncate">{copy.starPath}</span>
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-slate-900 tabular-nums">
                {totalCompletedStages} / {targetSoundsMeta.length * 8}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-semibold tabular-nums">
                {copy.stagesLabel} ({totalStarPathStars} ⭐)
              </p>
            </div>

            <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between gap-1 text-emerald-600">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="text-[10px] font-bold text-emerald-600 truncate">{copy.masterTitle}</span>
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-slate-900 tabular-nums">
                {masteredSounds.length} / {targetSoundsMeta.length}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-semibold">{copy.masteredSounds}</p>
            </div>

            <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between gap-1 text-amber-500">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span className="text-[10px] font-bold text-amber-600 tabular-nums truncate">
                  {overallAccuracy}% {copy.accuracy}
                </span>
              </div>
              <div className="font-display font-black text-xl sm:text-2xl text-slate-900 tabular-nums">
                {selectedChildProgress.stars} ⭐
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-semibold tabular-nums">
                {selectedChildProgress.totalExercisesDone} {copy.exercisesDone}
              </p>
            </div>
          </div>
          )}

          {/* Real-Time Child Activity Feed (Updates Instantly via WebSocket) */}
          {showLiveSection && (
            <div className="space-y-4">
              <StudentLiveActivityFeed
                activities={selectedOverview.activities || []}
                studentName={selectedOverview.child.name}
                isOnline={Boolean(selectedOverview.isOnline)}
                maxItems={20}
              />

              {isMobileTabbed && (
                <div className="bg-white p-4 rounded-3xl border border-amber-200/70 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-slate-900">
                      Logoped vazifalari
                    </h3>
                    <span className="text-xs font-bold text-indigo-700 tabular-nums">
                      {completedAssignmentsCount}/{childAssignments.length} bajarildi
                    </span>
                  </div>
                  {childAssignments.length === 0 ? (
                    <p className="text-xs text-slate-500">Hozircha faol uyga vazifalar yo‘q.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {childAssignments.map((asg) => (
                        <button
                          key={asg.id}
                          type="button"
                          onClick={() => onToggleChildAssignment(selectedOverview.child.id, asg.id)}
                          className="w-full text-left py-2.5 min-h-[48px] flex items-center gap-3 cursor-pointer"
                        >
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              asg.completed
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {asg.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-bold truncate ${
                                asg.completed ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {asg.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              Muddat: {asg.dueDate}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Weekly 8-Stage Star Path Progress Dynamics Panel */}
          {showAnalyticsSection && (
          <StarPathWeeklyDynamicsPanel
            progress={selectedChildProgress}
            childName={selectedOverview.child.name}
            onNavigate={onNavigate}
            onStartLevel={onStartLevel}
            onOpenMasteryModal={onOpenMasteryModal}
          />
          )}

          {/* Diagnostic Results & Warm-Up / Badges Overview */}
          {showAnalyticsSection && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6">
            {/* Speech Diagnostic Card */}
            <div className="md:col-span-7 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-indigo-600 shrink-0" />
                  <span>{copy.diagHeading}</span>
                </h3>
                {latestDiagnostic && (
                  <span className="text-xs font-black text-indigo-700 tabular-nums">
                    {copy.overall} {latestDiagnostic.totalScore}% ({latestDiagnostic.date})
                  </span>
                )}
              </div>

              {latestDiagnostic ? (
                <div className="space-y-3">
                  {DIAGNOSTIC_AREA_KEYS.map((areaKey) => {
                    const meta = diagnosticAreasMeta[areaKey];
                    const score = Number(latestDiagnostic.scores?.[areaKey] || 0);
                    return (
                      <div key={areaKey} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-bold text-slate-800">{meta.title}</span>
                          <span className="font-black text-slate-700 tabular-nums shrink-0">{score}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${meta.color}`}
                            style={{ width: `${Math.max(score, 2)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-1">
                  <p className="text-xs font-bold text-slate-700">
                    {selectedOverview.child.name} {copy.noDiagYet}
                  </p>
                </div>
              )}
            </div>

            {/* Warm-Up Sessions & Unlocked Achievements Card */}
            <div className="md:col-span-5 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500 shrink-0" />
                  <span>{copy.activityBadges}</span>
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 tabular-nums">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{selectedChildProgress.streakDays} {copy.dayStreak}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
                  <div className="font-display font-black text-lg text-amber-700 tabular-nums">
                    {selectedChildProgress.unlockedBadges.length}
                  </div>
                  <div className="text-[10px] font-bold text-amber-900">{copy.badges}</div>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-100">
                  <div className="font-display font-black text-lg text-sky-700 tabular-nums">
                    {warmUpHistory.length}
                  </div>
                  <div className="text-[10px] font-bold text-sky-900">{copy.warmups}</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100">
                  <div className="font-display font-black text-lg text-emerald-700 tabular-nums">
                    {totalWarmUpMinutes} {copy.minUnit}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-900">{copy.practiceTime}</div>
                </div>
              </div>

              {warmUpHistory.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-500">
                    So‘nggi nafas va artikulyatsiya mashqlari:
                  </p>
                  {warmUpHistory.slice(0, 3).map((ses) => (
                    <div
                      key={ses.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{ses.emoji || '🎈'}</span>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">{ses.title}</p>
                          <p className="text-[10px] text-slate-500">{ses.dateFormatted}</p>
                        </div>
                      </div>
                      <span className="font-bold text-amber-600 tabular-nums shrink-0">
                        +{ses.starsEarned} ⭐
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  Hozircha qizdirish mashqlari tarixi bo‘sh. Farzandingiz nafas va lab
                  gimnastikasini bajargach, bu yerda qayd etiladi.
                </p>
              )}
            </div>
          </div>
          )}

          {/* Interactive Mashg'ulotlar Taqvimi (Real Child Assignments + Schedule) */}
          {showScheduleSection && (
          <div className="space-y-4">
            <MashgulotlarTaqvimi
              assignments={childAssignments}
              onToggleAssignment={(assignmentId) =>
                onToggleChildAssignment(selectedOverview.child.id, assignmentId)
              }
              onNavigate={onNavigate}
              lessons={lessons}
              onUpdateLessons={handleUpdateLessons}
              onSendScheduleRequest={handleSendScheduleRequest}
              studentName={selectedOverview.child.name}
            />

            <StudentChatAndHomeworkPanel
              studentId={selectedOverview.child.id}
              studentName={selectedOverview.child.name}
              viewerRole="parent"
              assignments={childAssignments}
              onRefreshData={onRefreshParentData}
              isBackendStudent
              defaultTab="homework"
            />
          </div>
          )}

          {/* Main 2-column layout: Sound Pronunciation & Guide */}
          {(showAnalyticsSection || showScheduleSection) && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6">
            {/* Left Column: Sound Progress (7 cols) */}
            {showAnalyticsSection && (
            <div className="md:col-span-7 space-y-4 lg:space-y-6">
              <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-amber-500 shrink-0" />
                    <span>{copy.pronResults}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('natijalar')}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer whitespace-nowrap"
                  >
                    {copy.fullAnalytics}
                  </button>
                </div>

                <div className="space-y-3">
                  {targetSoundsMeta.map((meta) => {
                    const stat =
                      selectedChildProgress.pronunciationStats?.[meta.sound] ||
                      createFreshSoundStat(meta.sound);
                    const prog = computeSoundProgression(stat);
                    const pct = Math.round((prog.totalEarnedStars / prog.maxStars) * 100);
                    const stageMeta =
                      ROADMAP_LEVELS.find((l) => l.level === prog.unlockedMaxLevel) ||
                      ROADMAP_LEVELS[0];

                    return (
                      <div
                        key={meta.sound}
                        className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{meta.sound} {copy.soundSuffix}</span>
                            {prog.isAllMastered && (
                              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                            )}
                          </span>
                          <span className="font-black text-slate-700 tabular-nums shrink-0">
                            {prog.completedLevels.length}{copy.stagesOf8} · {prog.totalEarnedStars}/24⭐
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              prog.isAllMastered
                                ? 'bg-amber-400'
                                : pct > 0
                                ? 'bg-indigo-600'
                                : 'bg-slate-300'
                            }`}
                            style={{ width: `${Math.max(pct, 2)}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500">
                          <span>
                            {prog.isAllMastered
                              ? copy.masteredFull
                              : `${stageMeta.level}/8 · ${meta.title}`}
                          </span>
                          {stat.accuracy > 0 && (
                            <span className="font-semibold tabular-nums">
                              {stat.accuracy}% {copy.accuracy}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            )}

            {/* Right Column: Logoped Messages & Parent Guide (5 cols) */}
            {showScheduleSection && (
            <div className="md:col-span-5 space-y-4 lg:space-y-6">
              <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 space-y-4">
                <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{copy.messagesHeading}</span>
                </h3>

                {childNotifications.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    {copy.noMessages}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {childNotifications.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-indigo-50/60 rounded-2xl border border-indigo-100 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h5 className="font-bold text-xs text-indigo-950">{item.title}</h5>
                          <span className="text-[10px] text-indigo-500 shrink-0">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-indigo-900 leading-relaxed">{item.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 sm:p-6 rounded-3xl border border-amber-200 space-y-4">
                <div className="flex items-center gap-2.5 text-amber-900">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500 shrink-0" />
                  <h3 className="font-display font-bold text-sm">
                    {copy.guideHeading}
                  </h3>
                </div>

                <ul className="text-xs text-slate-700 space-y-2.5 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{t('dashboards.parentSubtitle')}</span>
                  </li>
                </ul>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('hikoyachalar')}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer text-center"
                  >
                    {copy.readStoriesBtn}
                  </button>
                </div>
              </div>
            </div>
            )}
          </div>
          )}

          {/* Share Modal Integration */}
          <ShareResultsModal
            isOpen={showShareModal}
            onClose={() => setShowShareModal(false)}
            progress={selectedChildProgress}
          />

          {/* Clinical PDF Speech Report & Kid Certificate Modal */}
          <ClinicalReportPdfModal
            isOpen={showPdfModal}
            onClose={() => setShowPdfModal(false)}
            studentName={selectedOverview.child.name}
            grade={selectedOverview.child.organization}
            teacherName={selectedOverview.teacher?.name}
            progress={selectedChildProgress}
          />
        </>
      )}

      {/* ADD CHILD MODAL (Parent -> Student + Choose Admin-Created Logoped/Ustoz) */}
      {showAddChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Farzand (O‘quvchi) hisobi yaratish
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Farzandingiz ushbu email va parol orqali O‘quvchi kabinetiga kiradi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddChildModal(false)}
                aria-label="Oynani yopish"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {childModalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{childModalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateChildSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Farzandning to‘liq ismi:
                </label>
                <input
                  type="text"
                  required
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="Masalan: Ali Valiyev"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="font-bold text-slate-700">
                    Logoped / Ustozni tanlang:
                  </label>
                  <span className="text-[11px] font-bold text-amber-700">
                    {getLanguageOption(currentUser.preferredLang || lang).shortCode} ·{' '}
                    {getLanguageOption(currentUser.preferredLang || lang).nativeName}
                  </span>
                </div>
                {teachers.length > 0 ? (
                  <select
                    required
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    <option value="">-- Logoped / Ustozni tanlang --</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
                        {teacher.organization ? ` (${teacher.organization})` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                    Hozircha «{getLanguageOption(currentUser.preferredLang || lang).nativeName}» tili bo‘yicha faol logoped/ustoz qo‘shilmagan. Farzandni hozir yaratib, keyinroq shu tildagi logopedga biriktirish mumkin.
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email manzili:</label>
                <input
                  type="email"
                  required
                  value={childEmail}
                  onChange={(e) => setChildEmail(e.target.value)}
                  placeholder="farzand@gmail.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Parol:</label>
                <div className="relative">
                  <input
                    type={showChildPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={childPassword}
                    onChange={(e) => setChildPassword(e.target.value)}
                    placeholder="Kamida 6 ta belgi"
                    className="w-full p-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowChildPassword((prev) => !prev)}
                    aria-label={showChildPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showChildPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <CountryPhoneInput
                id="parent-add-child-phone"
                label={t('auth.phoneLabel')}
                optionalTag={t('auth.optionalLabel')}
                value={childPhone}
                onChange={setChildPhone}
                required={false}
              />

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Sinfi / Maktab (ixtiyoriy):
                </label>
                <input
                  type="text"
                  value={childGrade}
                  onChange={(e) => setChildGrade(e.target.value)}
                  placeholder="Masalan: 2-«A» sinf"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddChildModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-bold cursor-pointer whitespace-nowrap"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isCreatingChild}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold cursor-pointer whitespace-nowrap"
                >
                  {isCreatingChild && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
                  <span>Farzand yaratish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
