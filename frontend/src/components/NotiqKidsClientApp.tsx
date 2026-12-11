'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { I18nextProvider } from 'react-i18next';
import {
  ViewMode,
  UserProgress,
  DiagnosticResult,
  User,
  UserRole,
  Assignment,
  NotificationItem,
  DeviceViewMode,
  MasteryCongratsRecord,
  StudentActivityEvent,
  PersonalPlan14Day,
  VirtualPetState,
} from '../types';
import {
  loadUserProgress,
  saveUserProgress,
  recordExerciseAttempt,
  recordDiagnosticResult,
  recordWarmUpSession,
  hydratePronunciationStats,
  createFreshStudentProgress,
  hydrateStudentProgressFromServer,
  computeSoundProgression,
  createFreshSoundStat,
  createMasteryBadgeRecord,
  upsertMasteryCongratsRecord,
  toggleMasteryCongratsFavorite,
  mergeMasteryCongratsHistory,
  upsertStarPathSnapshot,
  PRONUNCIATION_ROADMAP_VERSION,
  DEFAULT_USER_PROGRESS,
} from '../utils/storage';
import {
  applyDailyGoalMilestone,
  getLocalDateKey,
  launchDailyGoalConfettiBlastOnceToday,
} from '../utils/streakAndConfetti';
import {
  loadAssignments,
  saveAssignments,
  loadNotifications,
  saveNotifications,
  loadResources,
  triggerSystemNotification,
  DEFAULT_ASSIGNMENTS,
  DEFAULT_NOTIFICATIONS,
} from '../utils/appData';
import { RESOURCES_DATA } from '../data/resourcesData';
import { audioManager } from '../utils/audio';
import {
  useAppLanguage,
  AppLanguage,
  getI18nForLocale,
  syncLanguageSynchronously,
} from '../i18n';
import { getResourcesByLang } from '../data/contentRegistry';
import {
  fetchVisibleUsersApi,
  fetchActiveTeachersApi,
  fetchMyStudentDataApi,
  saveMyStudentProgressApi,
  recordStudentActivityApi,
  fetchParentChildrenOverviewApi,
  fetchTeacherStudentsOverviewApi,
  toggleStudentAssignmentApi,
  fetchChatRoomsApi,
  fetchChatGroupsApi,
  logoutApi,
  getInMemoryAuthUser,
  setInMemoryAuthSession,
  restoreSessionApi,
  ParentChildOverview,
  TeacherStudentOverview,
  TeacherDirectoryItem,
  RecordStudentActivityPayload,
} from '../services/authApi';
import { realtimeClient, RealtimeInboundEvent } from '../services/realtimeClient';
import { getHrefForView, getViewModeFromSlug } from '../lib/seo';

// Core Navigation & Home Layout (always visible on initial load)
import { Header } from './Header';
import { RoleSwitcherBar } from './RoleSwitcherBar';
import { MobileDeviceSimulator } from './MobileDeviceSimulator';
import { DeviceModeFloatingButton } from './DeviceModeFloatingButton';
import {
  MobileBottomNav,
  ParentMobileSection,
  TeacherMobileSection,
} from './MobileBottomNav';
import { HomePage } from './HomePage';
import {
  CelebrationEvent,
  CelebrationVariant,
  ExerciseCelebrationOverlay,
} from './ExerciseCelebrationOverlay';
import {
  attemptChunkRecoveryReload,
  clearChunkRecoveryGuard,
  isChunkLoadError,
  retryDynamicImport,
} from '../utils/chunkRecovery';

const ViewChunkFallback = () => (
  <div className="w-full min-h-[45vh] flex items-center justify-center py-16">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 rounded-full border-4 border-orange-200 border-t-orange-500 animate-spin" />
      <span className="text-sm font-bold text-slate-500">Notiq-Kids...</span>
    </div>
  </div>
);

// Lazy-loaded Views (SSR preserved for SEO, code-split with automatic ChunkLoadError retry)
const AuthLoginView = dynamic(
  () => retryDynamicImport(() => import('./AuthLoginView')).then((m) => m.AuthLoginView),
  { loading: ViewChunkFallback }
);
const DiagnostikaView = dynamic(
  () => retryDynamicImport(() => import('./DiagnostikaView')).then((m) => m.DiagnostikaView),
  { loading: ViewChunkFallback }
);
const TovushniTopView = dynamic(
  () => retryDynamicImport(() => import('./TovushniTopView')).then((m) => m.TovushniTopView),
  { loading: ViewChunkFallback }
);
const RasminiNomlaView = dynamic(
  () => retryDynamicImport(() => import('./RasminiNomlaView')).then((m) => m.RasminiNomlaView),
  { loading: ViewChunkFallback }
);
const SozniTuzView = dynamic(
  () => retryDynamicImport(() => import('./SozniTuzView')).then((m) => m.SozniTuzView),
  { loading: ViewChunkFallback }
);
const GapTuzView = dynamic(
  () => retryDynamicImport(() => import('./GapTuzView')).then((m) => m.GapTuzView),
  { loading: ViewChunkFallback }
);
const HikoyaTuzView = dynamic(
  () => retryDynamicImport(() => import('./HikoyaTuzView')).then((m) => m.HikoyaTuzView),
  { loading: ViewChunkFallback }
);
const NatijalarView = dynamic(
  () => retryDynamicImport(() => import('./NatijalarView')).then((m) => m.NatijalarView),
  { loading: ViewChunkFallback }
);
const LogopedView = dynamic(
  () => retryDynamicImport(() => import('./LogopedView')).then((m) => m.LogopedView),
  { loading: ViewChunkFallback }
);
const TalaffuzniRivojlantirishView = dynamic(
  () =>
    retryDynamicImport(() => import('./TalaffuzniRivojlantirishView')).then(
      (m) => m.TalaffuzniRivojlantirishView
    ),
  { loading: ViewChunkFallback }
);
const HikoyachalarView = dynamic(
  () => retryDynamicImport(() => import('./HikoyachalarView')).then((m) => m.HikoyachalarView),
  { loading: ViewChunkFallback }
);
const ResourceLibraryView = dynamic(
  () =>
    retryDynamicImport(() => import('./ResourceLibraryView')).then((m) => m.ResourceLibraryView),
  { loading: ViewChunkFallback }
);
const SuperAdminDashboard = dynamic(
  () =>
    retryDynamicImport(() => import('./role-dashboards/SuperAdminDashboard')).then(
      (m) => m.SuperAdminDashboard
    ),
  { loading: ViewChunkFallback }
);
const ParentDashboard = dynamic(
  () =>
    retryDynamicImport(() => import('./role-dashboards/ParentDashboard')).then(
      (m) => m.ParentDashboard
    ),
  { loading: ViewChunkFallback }
);
const ArticulationMirrorView = dynamic(
  () =>
    retryDynamicImport(() => import('./ArticulationMirrorView')).then(
      (m) => m.ArticulationMirrorView
    ),
  { loading: ViewChunkFallback }
);
const TongueTwistersMetronomeView = dynamic(
  () =>
    retryDynamicImport(() => import('./TongueTwistersMetronomeView')).then(
      (m) => m.TongueTwistersMetronomeView
    ),
  { loading: ViewChunkFallback }
);
const PersonalPlanView = dynamic(
  () => retryDynamicImport(() => import('./PersonalPlanView')).then((m) => m.PersonalPlanView),
  { loading: ViewChunkFallback }
);
const VirtualCompanionView = dynamic(
  () =>
    retryDynamicImport(() => import('./VirtualCompanionView')).then((m) => m.VirtualCompanionView),
  { loading: ViewChunkFallback }
);
const ChatWorkspaceView = dynamic(
  () => retryDynamicImport(() => import('./ChatWorkspaceView')).then((m) => m.ChatWorkspaceView),
  { loading: ViewChunkFallback }
);
const StudentCoursesView = dynamic(
  () =>
    retryDynamicImport(() => import('./courses/StudentCoursesView')).then(
      (m) => m.StudentCoursesView
    ),
  { loading: ViewChunkFallback }
);

// Lazy-loaded Modals (loaded on demand when opened, with automatic ChunkLoadError retry)
const NotificationCenterModal = dynamic(
  () =>
    retryDynamicImport(() => import('./NotificationCenterModal')).then(
      (m) => m.NotificationCenterModal
    ),
  { ssr: false }
);
const RewardModal = dynamic(
  () => retryDynamicImport(() => import('./RewardModal')).then((m) => m.RewardModal),
  { ssr: false }
);
const NotiqUstasiModal = dynamic(
  () => retryDynamicImport(() => import('./NotiqUstasiModal')).then((m) => m.NotiqUstasiModal),
  { ssr: false }
);
const AudioTranscriptionModal = dynamic(
  () =>
    retryDynamicImport(() => import('./AudioTranscriptionModal')).then(
      (m) => m.AudioTranscriptionModal
    ),
  { ssr: false }
);
const LiveVoiceConversationModal = dynamic(
  () =>
    retryDynamicImport(() => import('./LiveVoiceConversationModal')).then(
      (m) => m.LiveVoiceConversationModal
    ),
  { ssr: false }
);
const GeminiChatbotModal = dynamic(
  () => retryDynamicImport(() => import('./GeminiChatbotModal')).then((m) => m.GeminiChatbotModal),
  { ssr: false }
);
const UserProfileModal = dynamic(
  () => retryDynamicImport(() => import('./UserProfileModal')).then((m) => m.UserProfileModal),
  { ssr: false }
);

// Firebase & Cloud Database
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, testConnection } from '../firebase/config';
import {
  syncUserProgressToFirestore,
  loadUserProgressFromFirestore,
  saveUserProfileToFirestore,
} from '../firebase/service';

import { MessageCircle, Heart, Sparkles, Bot, Mic, Radio } from 'lucide-react';

const PUBLIC_GUEST_VIEWS: ReadonlySet<ViewMode> = new Set<ViewMode>([
  'home',
  'talaffuz',
  'diagnostika',
  'hikoyachalar',
  'kutubxona',
  'tovush',
  'rasm',
  'soz',
  'gap',
  'hikoya',
  'artikulyatsiya',
  'tez_aytish',
  'reja',
  'dost',
]);

const getDefaultViewForRole = (role: UserRole): ViewMode => {
  switch (role) {
    case 'superadmin':
      return 'superadmin_dashboard';
    case 'teacher':
      return 'logoped';
    case 'parent':
      return 'parent_dashboard';
    case 'student':
    default:
      return 'home';
  }
};

const isViewAllowedForRole = (view: ViewMode, role: UserRole): boolean => {
  if (role === 'superadmin') {
    return ['superadmin_dashboard', 'kutubxona', 'chat', 'kurslar'].includes(view);
  }
  if (role === 'teacher') {
    return [
      'logoped',
      'talaffuz',
      'hikoyachalar',
      'kutubxona',
      'diagnostika',
      'tovush',
      'rasm',
      'soz',
      'gap',
      'hikoya',
      'artikulyatsiya',
      'tez_aytish',
      'reja',
      'chat',
      'kurslar',
    ].includes(view);
  }
  if (role === 'parent') {
    return ['parent_dashboard', 'natijalar', 'hikoyachalar', 'reja', 'chat', 'kurslar'].includes(view);
  }
  return [
    'home',
    'talaffuz',
    'hikoyachalar',
    'diagnostika',
    'tovush',
    'rasm',
    'soz',
    'gap',
    'hikoya',
    'kutubxona',
    'natijalar',
    'artikulyatsiya',
    'tez_aytish',
    'reja',
    'dost',
    'chat',
    'kurslar',
  ].includes(view);
};

const GUEST_PREVIEW_USER: User = {
  id: 'guest-preview',
  name: 'Mehmon o‘quvchi',
  email: '',
  role: 'student',
  avatar: '🧒',
  status: 'active',
  createdAt: '',
};

const PROTECTED_LOGIN_HINTS: Record<AppLanguage, string> = {
  uz: 'Shaxsiy kabinet va himoyalangan bo‘limga kirish uchun hisobingiz bilan tizimga kiring.',
  ru: 'Войдите в свой аккаунт, чтобы открыть личный кабинет и защищённый раздел.',
  en: 'Sign in with your account to access this protected workspace.',
  kaa: 'Жеке кабинет ҳәм қорғалған бөлимге кириў ушын аккаунтыңыз бенен кириң.',
};

interface NotiqKidsClientAppProps {
  initialLang: AppLanguage;
}

export function NotiqKidsClientApp({ initialLang }: NotiqKidsClientAppProps) {
  const i18nInstance = useMemo(() => getI18nForLocale(initialLang), [initialLang]);
  return (
    <I18nextProvider i18n={i18nInstance}>
      <NotiqKidsAppInner initialLang={initialLang} />
    </I18nextProvider>
  );
}

function NotiqKidsAppInner({ initialLang }: NotiqKidsClientAppProps) {
  const router = useRouter();
  const pathname = usePathname();
  const pathSegments = (pathname || '').split('/').filter(Boolean);
  const sectionSlug = pathSegments[1] || null;
  const routeView = getViewModeFromSlug(sectionSlug);
  const isProtectedRoute = !PUBLIC_GUEST_VIEWS.has(routeView);

  const { lang, t } = useAppLanguage();
  const activeLocale: AppLanguage = initialLang || lang;

  const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(() =>
    getInMemoryAuthUser()
  );
  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(
    () => !getInMemoryAuthUser()
  );
  const [authScreenMode, setAuthScreenMode] = useState<'register' | 'login' | null>(null);
  const [authRedirectHint, setAuthRedirectHint] = useState<string | null>(null);
  const [pendingProtectedView, setPendingProtectedView] = useState<ViewMode | null>(
    isProtectedRoute ? routeView : null
  );
  const [currentView, setCurrentView] = useState<ViewMode>(
    isProtectedRoute && !getInMemoryAuthUser() ? 'home' : routeView
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isClientMounted, setIsClientMounted] = useState(false);

  // Hydration-safe defaults on SSR, then hydrated from localStorage after mount
  const [progress, setProgress] = useState<UserProgress>(() =>
    initialLang === 'uz'
      ? DEFAULT_USER_PROGRESS
      : createFreshStudentProgress('O‘quvchi', '2', initialLang)
  );
  const progressByLangRef = useRef<Partial<Record<AppLanguage, Omit<UserProgress, 'progressByLang'>>>>({});
  const activeLangRef = useRef<AppLanguage>(initialLang);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [masteryModalSound, setMasteryModalSound] = useState<string | null>(null);

  // Firebase Auth & Cloud Sync State
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [, setIsCloudSynced] = useState(false);

  // AI Modal States
  const [showTranscribeModal, setShowTranscribeModal] = useState(false);
  const [showLiveVoiceModal, setShowLiveVoiceModal] = useState(false);
  const [showChatbotModal, setShowChatbotModal] = useState(false);
  const [showAiFabMenu, setShowAiFabMenu] = useState(false);

  // Device View Mode (Desktop vs Mobile Simulator)
  const [viewMode, setViewMode] = useState<DeviceViewMode>('desktop');

  const handleToggleViewMode = (newMode: DeviceViewMode) => {
    setViewMode(newMode);
    try {
      localStorage.setItem('notiq_kids_view_mode', newMode);
    } catch {
      // ignore
    }
  };

  const [parentMobileSection, setParentMobileSection] = useState<ParentMobileSection>('overview');
  const [teacherMobileSection, setTeacherMobileSection] = useState<TeacherMobileSection>('students');

  // Live Backend Users, Parent Children Overview, Teacher Students Overview & Teacher Directory State
  const [users, setUsers] = useState<User[]>([]);
  const [activeTeachers, setActiveTeachers] = useState<TeacherDirectoryItem[]>([]);
  const [parentChildrenOverview, setParentChildrenOverview] = useState<ParentChildOverview[]>([]);
  const [teacherStudentsOverview, setTeacherStudentsOverview] = useState<TeacherStudentOverview[]>([]);
  const [selectedParentChildId, setSelectedParentChildId] = useState<string | null>(null);
  const [isLoadingParentData, setIsLoadingParentData] = useState(false);
  const [isLoadingTeacherData, setIsLoadingTeacherData] = useState(false);
  const [isStudentDataHydrated, setIsStudentDataHydrated] = useState(false);
  const [liveActivityToast, setLiveActivityToast] = useState<StudentActivityEvent | null>(null);
  const liveToastTimerRef = useRef<number | null>(null);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [targetChatGroupId, setTargetChatGroupId] = useState<string | null>(null);
  const [activeCelebration, setActiveCelebration] = useState<CelebrationEvent | null>(null);
  const celebrationSeqRef = useRef(0);
  const triggerCelebration = useCallback(
    (payload: {
      variant: CelebrationVariant;
      starsEarned: number;
      title?: string;
      subtitle?: string;
      badgeLabel?: string;
    }) => {
      celebrationSeqRef.current += 1;
      setActiveCelebration({
        id: celebrationSeqRef.current,
        ...payload,
      });
    },
    []
  );
  const handleCelebrationComplete = useCallback((eventId: number) => {
    setActiveCelebration((prev) => (prev && prev.id === eventId ? null : prev));
  }, []);
  const currentViewRef = useRef<ViewMode>(currentView);
  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  // Recover gracefully if a stale/dropped Next.js chunk triggers a window error or rejection
  useEffect(() => {
    const clearTimer = window.setTimeout(() => clearChunkRecoveryGuard(), 8000);

    const handleWindowError = (event: ErrorEvent) => {
      if (isChunkLoadError(event.error || event.message)) {
        attemptChunkRecoveryReload();
      }
    };
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadError(event.reason)) {
        event.preventDefault();
        attemptChunkRecoveryReload();
      }
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.clearTimeout(clearTimer);
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  const [assignments, setAssignments] = useState<Assignment[]>(DEFAULT_ASSIGNMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);
  const [uzResources, setUzResources] = useState(RESOURCES_DATA);
  const resources = useMemo(
    () => (activeLocale === 'uz' ? uzResources : getResourcesByLang(activeLocale)),
    [activeLocale, uzResources]
  );
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [talaffuzTarget, setTalaffuzTarget] = useState<{ sound: string; level: number } | null>(null);

  // Hydrate browser-only localStorage state after mount (zero SSR hydration mismatch)
  useEffect(() => {
    setIsClientMounted(true);
    try {
      const savedMode = localStorage.getItem('notiq_kids_view_mode');
      if (savedMode === 'desktop' || savedMode === 'mobile') {
        setViewMode(savedMode);
      }
    } catch {
      // ignore
    }
    setProgress(loadUserProgress(initialLang));
    setAssignments(loadAssignments());
    setNotifications(loadNotifications());
    setUzResources(loadResources());
  }, []);

  // Keep active view synchronized with Next.js App Router segment changes (back/forward/direct links)
  useEffect(() => {
    if (!authenticatedUser) {
      if (isRestoringSession) {
        return;
      }
      if (PUBLIC_GUEST_VIEWS.has(routeView)) {
        setCurrentView(routeView);
        setPendingProtectedView(null);
      } else {
        setPendingProtectedView(routeView);
        setAuthRedirectHint(PROTECTED_LOGIN_HINTS[activeLocale]);
        setAuthScreenMode('login');
      }
      return;
    }
    setAuthScreenMode(null);
    setAuthRedirectHint(null);
    if (isViewAllowedForRole(routeView, authenticatedUser.role)) {
      setCurrentView(routeView);
    } else {
      setCurrentView(getDefaultViewForRole(authenticatedUser.role));
    }
  }, [routeView, authenticatedUser, activeLocale, isRestoringSession]);

  // Clear live toast timeout cleanly on unmount
  useEffect(() => {
    return () => {
      if (liveToastTimerRef.current !== null) {
        window.clearTimeout(liveToastTimerRef.current);
      }
    };
  }, []);

  // Keep i18n synchronized when navigating to a different /[lang] route
  useEffect(() => {
    syncLanguageSynchronously(initialLang);
  }, [initialLang]);

  // Session language lock: keep authenticated non-superadmin users locked to their account's preferredLang
  useEffect(() => {
    if (!authenticatedUser) return;
    if (authenticatedUser.role === 'superadmin') return;
    const boundLang = authenticatedUser.preferredLang;
    if (!boundLang || boundLang === activeLocale) return;

    audioManager.stopSpeaking();
    activeLangRef.current = boundLang;
    syncLanguageSynchronously(boundLang);
    const safeView = isViewAllowedForRole(routeView, authenticatedUser.role)
      ? routeView
      : getDefaultViewForRole(authenticatedUser.role);
    const targetHref = getHrefForView(boundLang, safeView);
    if (pathname !== targetHref) {
      router.replace(targetHref);
    }
  }, [authenticatedUser, activeLocale, routeView, pathname, router]);

  // Switch active language progress cleanly whenever user switches language
  useEffect(() => {
    if (!isClientMounted) return;
    if (activeLangRef.current === activeLocale) return;
    const prevLang = activeLangRef.current;
    const { progressByLang: _omitPrev, ...prevSlice } = progress;
    progressByLangRef.current = {
      ...progressByLangRef.current,
      [prevLang]: { ...prevSlice, activeLang: prevLang },
    };
    activeLangRef.current = activeLocale;
    audioManager.stopSpeaking();
    setTalaffuzTarget(null);
    setMasteryModalSound(null);

    if (authenticatedUser?.role === 'student') {
      const cached = progressByLangRef.current[activeLocale];
      if (cached) {
        setProgress(
          hydrateStudentProgressFromServer(
            authenticatedUser.name,
            authenticatedUser.organization,
            { ...cached, progressByLang: progressByLangRef.current },
            activeLocale
          )
        );
      } else {
        setProgress(
          createFreshStudentProgress(
            authenticatedUser.name,
            authenticatedUser.organization,
            activeLocale
          )
        );
      }
    } else {
      setProgress(loadUserProgress(activeLocale));
    }
  }, [activeLocale, authenticatedUser, isClientMounted]);

  const showTransientLiveToast = useCallback((activity: StudentActivityEvent) => {
    setLiveActivityToast(activity);
    if (liveToastTimerRef.current !== null) {
      window.clearTimeout(liveToastTimerRef.current);
    }
    liveToastTimerRef.current = window.setTimeout(() => {
      setLiveActivityToast(null);
      liveToastTimerRef.current = null;
    }, 6500);
  }, []);

  const refreshUsers = useCallback(async () => {
    try {
      const visible = await fetchVisibleUsersApi();
      setUsers(visible);
    } catch {
      // Keep current list on transient fetch error
    }
  }, []);

  const refreshParentData = useCallback(async () => {
    setIsLoadingParentData(true);
    try {
      const [overview, teachersList] = await Promise.all([
        fetchParentChildrenOverviewApi(),
        fetchActiveTeachersApi(),
      ]);
      setParentChildrenOverview(overview);
      setActiveTeachers(teachersList);
      setSelectedParentChildId((prev) => {
        if (prev && overview.some((item) => item.child.id === prev)) {
          return prev;
        }
        return overview[0]?.child.id || null;
      });
    } catch {
      // Keep current parent state on transient fetch error
    } finally {
      setIsLoadingParentData(false);
    }
  }, []);

  const refreshTeacherData = useCallback(async () => {
    setIsLoadingTeacherData(true);
    try {
      const overview = await fetchTeacherStudentsOverviewApi();
      setTeacherStudentsOverview(overview);
    } catch {
      // Keep current teacher state on transient fetch error
    } finally {
      setIsLoadingTeacherData(false);
    }
  }, []);

  const hydrateAuthenticatedStudent = useCallback(async (user: User) => {
    setIsStudentDataHydrated(false);
    const currentLang = activeLangRef.current;
    setProgress(createFreshStudentProgress(user.name, user.organization, currentLang));
    try {
      const data = await fetchMyStudentDataApi();
      const rawServer = data.progress as Partial<UserProgress> | null | undefined;
      if (rawServer?.progressByLang && typeof rawServer.progressByLang === 'object') {
        progressByLangRef.current = { ...rawServer.progressByLang };
      } else if (rawServer && typeof rawServer === 'object') {
        const { progressByLang: _omit, ...rest } = rawServer;
        const legacyLang = (rawServer.activeLang || 'uz') as AppLanguage;
        progressByLangRef.current = { [legacyLang]: rest as Omit<UserProgress, 'progressByLang'> };
      }
      setProgress(hydrateStudentProgressFromServer(user.name, user.organization, rawServer, currentLang));
      if (Array.isArray(data.assignments)) {
        setAssignments(data.assignments);
      }
    } catch {
      // Fall back to fresh progress for this student
    } finally {
      setIsStudentDataHydrated(true);
    }
  }, []);

  const emitStudentActivity = useCallback(
    (payload: RecordStudentActivityPayload) => {
      if (authenticatedUser?.role !== 'student') return;
      recordStudentActivityApi(payload).catch(() => {});
    },
    [authenticatedUser]
  );

  const openAuthScreen = useCallback((mode: 'register' | 'login', hint?: string) => {
    setAuthRedirectHint(hint || null);
    setAuthScreenMode(mode);
    setShowAiFabMenu(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const requireGuestRegistration = useCallback(
    (hint?: string) => {
      openAuthScreen(
        'register',
        hint ||
          'Mashqlarni boshlash va farzandingiz natijalarini saqlash uchun avval Ota-ona sifatida ro‘yxatdan o‘ting.'
      );
    },
    [openAuthScreen]
  );

  const hydrateRoleWorkspaceData = useCallback(
    (user: User) => {
      refreshUsers();
      if (user.role === 'student') {
        hydrateAuthenticatedStudent(user);
      } else if (user.role === 'parent') {
        refreshParentData();
      } else if (user.role === 'teacher') {
        refreshTeacherData();
      }
    },
    [refreshUsers, hydrateAuthenticatedStudent, refreshParentData, refreshTeacherData]
  );

  // Restore server-verified session on mount and on browser Back/Forward (bfcache pageshow)
  useEffect(() => {
    let cancelled = false;

    const syncSessionFromServer = async () => {
      const restored = await restoreSessionApi();
      if (cancelled) return;
      if (restored) {
        setAuthenticatedUser(restored);
        setAuthScreenMode(null);
        setAuthRedirectHint(null);
        hydrateRoleWorkspaceData(restored);
      }
      setIsRestoringSession(false);
    };

    const existing = getInMemoryAuthUser();
    if (existing) {
      setAuthenticatedUser(existing);
      setIsRestoringSession(false);
      hydrateRoleWorkspaceData(existing);
      void syncSessionFromServer();
    } else {
      void syncSessionFromServer();
    }

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void syncSessionFromServer();
      }
    };
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      cancelled = true;
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [hydrateRoleWorkspaceData]);

  const handleAuthenticated = useCallback(
    (user: User) => {
      setInMemoryAuthSession(user);
      setAuthenticatedUser(user);
      setIsRestoringSession(false);
      setAuthScreenMode(null);
      setAuthRedirectHint(null);
      const requested = pendingProtectedView;
      setPendingProtectedView(null);
      const targetView =
        requested && isViewAllowedForRole(requested, user.role)
          ? requested
          : getDefaultViewForRole(user.role);
      setCurrentView(targetView);

      const boundLang: AppLanguage =
        user.role === 'superadmin'
          ? activeLangRef.current
          : user.preferredLang || activeLangRef.current;

      if (boundLang !== activeLangRef.current) {
        audioManager.stopSpeaking();
        activeLangRef.current = boundLang;
        syncLanguageSynchronously(boundLang);
      }

      const targetHref = getHrefForView(boundLang, targetView);
      if (pathname !== targetHref) {
        router.replace(targetHref);
      }
      hydrateRoleWorkspaceData(user);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pendingProtectedView, pathname, router, hydrateRoleWorkspaceData]
  );

  const handleLogout = useCallback(async () => {
    realtimeClient.disconnect();
    await logoutApi();
    setAuthenticatedUser(null);
    setAuthScreenMode(null);
    setAuthRedirectHint(null);
    setUsers([]);
    setActiveTeachers([]);
    setParentChildrenOverview([]);
    setTeacherStudentsOverview([]);
    setSelectedParentChildId(null);
    setLiveActivityToast(null);
    setChatUnreadCount(0);
    setIsStudentDataHydrated(false);
    setShowNotificationModal(false);
    setShowProfileModal(false);
    setShowAiFabMenu(false);
    setCurrentView('home');
    router.push(getHrefForView(activeLangRef.current, 'home'));
  }, [router]);

  const handleProfileUpdated = useCallback(
    (updatedUser: User) => {
      setInMemoryAuthSession(updatedUser);
      setAuthenticatedUser(updatedUser);
      setUsers((prev) =>
        prev.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
      );
      if (updatedUser.role === 'student') {
        setProgress((prev) => ({
          ...prev,
          studentName: updatedUser.name,
          grade: updatedUser.organization || prev.grade,
        }));
      }
    },
    []
  );

  const handleAccountDeleted = useCallback(() => {
    realtimeClient.disconnect();
    setInMemoryAuthSession(null, null);
    setShowProfileModal(false);
    setAuthenticatedUser(null);
    setAuthScreenMode(null);
    setAuthRedirectHint(null);
    setUsers([]);
    setActiveTeachers([]);
    setParentChildrenOverview([]);
    setTeacherStudentsOverview([]);
    setSelectedParentChildId(null);
    setLiveActivityToast(null);
    setChatUnreadCount(0);
    setIsStudentDataHydrated(false);
    setShowNotificationModal(false);
    setShowAiFabMenu(false);
    setCurrentView('home');
    router.push(getHrefForView(activeLangRef.current, 'home'));
  }, [router]);

  // Real-time WebSocket connection & multi-role live event synchronization
  useEffect(() => {
    if (!authenticatedUser) {
      setChatUnreadCount(0);
      realtimeClient.disconnect();
      return;
    }

    realtimeClient.connect();
    Promise.all([
      fetchChatRoomsApi().catch(() => ({ rooms: [], totalUnread: 0 })),
      fetchChatGroupsApi().catch(() => ({ groups: [], totalGroupUnread: 0 })),
    ])
      .then(([roomsRes, groupsRes]) =>
        setChatUnreadCount((roomsRes.totalUnread || 0) + (groupsRes.totalGroupUnread || 0))
      )
      .catch(() => {});

    const unsubEvents = realtimeClient.subscribe((event: RealtimeInboundEvent) => {
      if (event.type === 'student:activity') {
        const { studentId, activity, progress: nextProg, progressUpdatedAt } = event;

        if (authenticatedUser.role === 'parent') {
          let matched = false;
          setParentChildrenOverview((prev) =>
            prev.map((item) => {
              if (item.child.id !== studentId) return item;
              matched = true;
              const existingActs = item.activities || [];
              const nextActs = existingActs.some((a) => a.id === activity.id)
                ? existingActs
                : [activity, ...existingActs].slice(0, 50);
              return {
                ...item,
                progress: nextProg ? nextProg : item.progress,
                progressUpdatedAt: progressUpdatedAt || activity.createdAt || item.progressUpdatedAt,
                activities: nextActs,
                isOnline: true,
                lastSeenAt: activity.createdAt || progressUpdatedAt || item.lastSeenAt,
              };
            })
          );
          if (!matched) {
            refreshParentData();
          }
          showTransientLiveToast(activity);
          setNotifications((prev) => {
            const notifId = `rt-${activity.id}`;
            if (prev.some((n) => n.id === notifId)) return prev;
            const nextNotif: NotificationItem = {
              id: notifId,
              recipientId: authenticatedUser.id,
              recipientRole: 'parent',
              title: `${activity.studentName}: ${activity.title}`,
              message: activity.detail || 'Farzandingiz yangi jarayonni bajardi.',
              type: activity.type === 'mastery' ? 'congrats' : 'progress',
              timestamp: 'Hozirgina',
              read: false,
              studentId,
              studentName: activity.studentName,
            };
            return [nextNotif, ...prev].slice(0, 60);
          });
        } else if (authenticatedUser.role === 'teacher' || authenticatedUser.role === 'superadmin') {
          let matched = false;
          setTeacherStudentsOverview((prev) =>
            prev.map((item) => {
              if (item.student.id !== studentId) return item;
              matched = true;
              const existingActs = item.activities || [];
              const nextActs = existingActs.some((a) => a.id === activity.id)
                ? existingActs
                : [activity, ...existingActs].slice(0, 50);
              return {
                ...item,
                progress: nextProg ? nextProg : item.progress,
                progressUpdatedAt: progressUpdatedAt || activity.createdAt || item.progressUpdatedAt,
                activities: nextActs,
                isOnline: true,
                lastSeenAt: activity.createdAt || progressUpdatedAt || item.lastSeenAt,
              };
            })
          );
          if (!matched) {
            refreshTeacherData();
          }
          showTransientLiveToast(activity);
          setNotifications((prev) => {
            const notifId = `rt-${activity.id}`;
            if (prev.some((n) => n.id === notifId)) return prev;
            const nextNotif: NotificationItem = {
              id: notifId,
              recipientId: authenticatedUser.id,
              recipientRole: 'teacher',
              title: `${activity.studentName}: ${activity.title}`,
              message: activity.detail || 'O‘quvchi yangi jarayonni yakunladi.',
              type: activity.type === 'mastery' ? 'congrats' : 'progress',
              timestamp: 'Hozirgina',
              read: false,
              studentId,
              studentName: activity.studentName,
            };
            return [nextNotif, ...prev].slice(0, 60);
          });
        }
      } else if (event.type === 'student:progress_updated') {
        const { studentId, progress: nextProg, updatedAt } = event;
        if (authenticatedUser.role === 'parent') {
          setParentChildrenOverview((prev) =>
            prev.map((item) =>
              item.child.id === studentId
                ? {
                    ...item,
                    progress: nextProg,
                    progressUpdatedAt: updatedAt,
                    isOnline: true,
                    lastSeenAt: updatedAt || item.lastSeenAt,
                  }
                : item
            )
          );
        } else if (authenticatedUser.role === 'teacher' || authenticatedUser.role === 'superadmin') {
          setTeacherStudentsOverview((prev) =>
            prev.map((item) =>
              item.student.id === studentId
                ? {
                    ...item,
                    progress: nextProg,
                    progressUpdatedAt: updatedAt,
                    isOnline: true,
                    lastSeenAt: updatedAt || item.lastSeenAt,
                  }
                : item
            )
          );
        }
      } else if (event.type === 'student:assignment_updated') {
        const { studentId, assignment } = event;
        const upsertAssign = (list: Assignment[]) => {
          const exists = list.some((a) => a.id === assignment.id);
          return exists
            ? list.map((a) => (a.id === assignment.id ? assignment : a))
            : [assignment, ...list];
        };

        if (authenticatedUser.role === 'parent') {
          setParentChildrenOverview((prev) =>
            prev.map((item) =>
              item.child.id === studentId
                ? { ...item, assignments: upsertAssign(item.assignments) }
                : item
            )
          );
        } else if (authenticatedUser.role === 'teacher' || authenticatedUser.role === 'superadmin') {
          setTeacherStudentsOverview((prev) =>
            prev.map((item) =>
              item.student.id === studentId
                ? { ...item, assignments: upsertAssign(item.assignments) }
                : item
            )
          );
        } else if (authenticatedUser.role === 'student' && authenticatedUser.id === studentId) {
          setAssignments((prev) => upsertAssign(prev));
        }
      } else if (event.type === 'student:presence') {
        const { studentId, online, timestamp, lastSeenAt } = event;
        const effectiveTs = lastSeenAt || timestamp;
        if (authenticatedUser.role === 'parent') {
          setParentChildrenOverview((prev) =>
            prev.map((item) =>
              item.child.id === studentId
                ? { ...item, isOnline: online, lastSeenAt: effectiveTs || item.lastSeenAt }
                : item
            )
          );
        } else if (authenticatedUser.role === 'teacher' || authenticatedUser.role === 'superadmin') {
          setTeacherStudentsOverview((prev) =>
            prev.map((item) =>
              item.student.id === studentId
                ? { ...item, isOnline: online, lastSeenAt: effectiveTs || item.lastSeenAt }
                : item
            )
          );
        }
      } else if (event.type === 'student:chat_message') {
        if (
          event.message.senderId !== authenticatedUser.id &&
          currentViewRef.current !== 'chat'
        ) {
          setChatUnreadCount((prev) => prev + 1);
        }
      } else if (event.type === 'group:message') {
        if (
          event.message.kind !== 'system' &&
          event.message.senderId !== authenticatedUser.id &&
          currentViewRef.current !== 'chat'
        ) {
          setChatUnreadCount((prev) => prev + 1);
        }
      }
    });

    const unsubReconnect = realtimeClient.onReconnect(() => {
      if (authenticatedUser.role === 'parent') {
        refreshParentData();
      } else if (authenticatedUser.role === 'teacher') {
        refreshTeacherData();
      } else if (authenticatedUser.role === 'student') {
        hydrateAuthenticatedStudent(authenticatedUser);
      }
      Promise.all([
        fetchChatRoomsApi().catch(() => ({ rooms: [], totalUnread: 0 })),
        fetchChatGroupsApi().catch(() => ({ groups: [], totalGroupUnread: 0 })),
      ])
        .then(([roomsRes, groupsRes]) =>
          setChatUnreadCount((roomsRes.totalUnread || 0) + (groupsRes.totalGroupUnread || 0))
        )
        .catch(() => {});
    });

    return () => {
      unsubEvents();
      unsubReconnect();
    };
  }, [
    authenticatedUser,
    refreshParentData,
    refreshTeacherData,
    hydrateAuthenticatedStudent,
    showTransientLiveToast,
  ]);

  // Test connection to Firestore on boot
  useEffect(() => {
    testConnection();
  }, []);

  // Sync Firebase Auth state & Firestore progress
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setIsCloudSynced(true);
        try {
          const remoteProgress = await loadUserProgressFromFirestore(user.uid);
          if (remoteProgress) {
            const hasV2Roadmap =
              (remoteProgress as any).pronunciationRoadmapVersion === PRONUNCIATION_ROADMAP_VERSION;
            setProgress((prev) => ({
              ...prev,
              ...remoteProgress,
              pronunciationRoadmapVersion: PRONUNCIATION_ROADMAP_VERSION,
              pronunciationStats: hasV2Roadmap
                ? hydratePronunciationStats(
                    {
                      ...(prev.pronunciationStats || {}),
                      ...(remoteProgress.pronunciationStats || {}),
                    },
                    PRONUNCIATION_ROADMAP_VERSION
                  )
                : prev.pronunciationStats,
              masteryBadges: hasV2Roadmap
                ? {
                    ...(prev.masteryBadges || {}),
                    ...(remoteProgress.masteryBadges || {}),
                  }
                : prev.masteryBadges || {},
              masteryCongratsHistory: hasV2Roadmap
                ? mergeMasteryCongratsHistory(
                    prev.masteryCongratsHistory,
                    remoteProgress.masteryCongratsHistory
                  )
                : prev.masteryCongratsHistory || {},
              starPathHistory:
                hasV2Roadmap &&
                Array.isArray(remoteProgress.starPathHistory) &&
                remoteProgress.starPathHistory.length > 0
                  ? remoteProgress.starPathHistory
                  : prev.starPathHistory || [],
              stars: Math.max(prev.stars, remoteProgress.stars || 0),
              totalExercisesDone: Math.max(
                prev.totalExercisesDone,
                remoteProgress.totalExercisesDone || 0
              ),
            }));
          } else {
            await syncUserProgressToFirestore(user.uid, progress);
          }

          await saveUserProfileToFirestore({
            id: user.uid,
            name: user.displayName || 'Google Foydalanuvchisi',
            email: user.email || '',
            role: authenticatedUser?.role || 'student',
            avatar: '🌟',
            status: 'active',
            createdAt: new Date().toISOString(),
          });
        } catch (err) {
          console.warn('Initial Firestore sync note:', err);
        }
      } else {
        setIsCloudSynced(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync Progress to LocalStorage and Firestore after client mount
  useEffect(() => {
    if (!isClientMounted) return;
    const activeLang = activeLangRef.current;
    const { progressByLang: _omit, ...cleanSlice } = progress;
    progressByLangRef.current = {
      ...progressByLangRef.current,
      [activeLang]: { ...cleanSlice, activeLang },
    };
    saveUserProgress(progress, activeLang);
    if (firebaseUser?.uid) {
      syncUserProgressToFirestore(firebaseUser.uid, progress).catch(() => {});
    }
  }, [progress, firebaseUser, isClientMounted]);

  useEffect(() => {
    if (authenticatedUser?.role !== 'student' || !isStudentDataHydrated) return;
    const activeLang = activeLangRef.current;
    const { progressByLang: _omit, ...cleanSlice } = progress;
    const payload: UserProgress = {
      ...cleanSlice,
      activeLang,
      progressByLang: {
        ...progressByLangRef.current,
        [activeLang]: { ...cleanSlice, activeLang },
      },
    };
    const timer = window.setTimeout(() => {
      saveMyStudentProgressApi(payload).catch(() => {});
    }, 600);
    return () => window.clearTimeout(timer);
  }, [progress, authenticatedUser, isStudentDataHydrated]);

  useEffect(() => {
    if (!isClientMounted) return;
    saveAssignments(assignments);
  }, [assignments, isClientMounted]);

  useEffect(() => {
    if (!isClientMounted) return;
    saveNotifications(notifications);
  }, [notifications, isClientMounted]);

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    audioManager.setSoundEnabled(nextState);
  };

  // SEO URL-synced navigation with role guards
  const handleNavigate = (view: ViewMode) => {
    if (!authenticatedUser) {
      if (PUBLIC_GUEST_VIEWS.has(view)) {
        setCurrentView(view);
        router.push(getHrefForView(activeLocale, view));
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      requireGuestRegistration();
      return;
    }
    const safeView = isViewAllowedForRole(view, authenticatedUser.role)
      ? view
      : getDefaultViewForRole(authenticatedUser.role);
    setCurrentView(safeView);
    router.push(getHrefForView(activeLocale, safeView));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isGuest = !authenticatedUser;
  const currentUser = authenticatedUser || { ...GUEST_PREVIEW_USER, name: t('app.guestStudent') };

  const handleEarnStars = (
    amount: number,
    source: 'talaffuz' | 'story' | 'ai_transcribe' | 'general' = 'general'
  ) => {
    const todayStr = getLocalDateKey();
    const isSameDay = progress.todayDate === todayStr;
    const currentToday = (isSameDay ? (progress.todayExercisesDone ?? 0) : 0) + 1;
    const milestone = applyDailyGoalMilestone(progress, currentToday);

    const updatedHistory = progress.activityHistory
      ? progress.activityHistory.map((p) => ({ ...p }))
      : [];
    const todayIdx = updatedHistory.findIndex((p) => p.date === todayStr);
    if (todayIdx >= 0) {
      updatedHistory[todayIdx].stars += amount + milestone.bonusStars;
      updatedHistory[todayIdx].exercisesDone += 1;
    }

    const updated: UserProgress = {
      ...progress,
      stars: progress.stars + amount + milestone.bonusStars,
      streakDays: milestone.streakDays,
      todayDate: todayStr,
      todayExercisesDone: currentToday,
      dailyStarsCount: milestone.dailyStarsCount,
      dailyStarClaimedDate: milestone.dailyStarClaimedDate,
      totalExercisesDone: progress.totalExercisesDone + 1,
      correctAnswersCount: progress.correctAnswersCount + 1,
      moduleProgress:
        source === 'story'
          ? {
              ...progress.moduleProgress,
              hikoyachalar: (progress.moduleProgress.hikoyachalar || 0) + 1,
            }
          : progress.moduleProgress,
      activityHistory: updatedHistory.length > 0 ? updatedHistory : progress.activityHistory,
    };

    setProgress(updated);

    if (source === 'story') {
      emitStudentActivity({
        type: 'story',
        moduleKey: 'hikoyachalar',
        title: 'Interaktiv hikoyacha mashqi bajarildi',
        detail: `O‘quvchi hikoya tinglash va savol-javob bosqichini muvaffaqiyatli yakunladi (+${amount} yulduz).`,
        isSuccess: true,
        starsEarned: amount,
        progress: updated,
      });
    } else if (source === 'ai_transcribe') {
      emitStudentActivity({
        type: 'ai_practice',
        moduleKey: 'ai_transcribe',
        title: 'AI Ovoz Transkripsiyasi mashqi',
        detail: `O‘quvchi AI ovoz tahlilida muvaffaqiyatli nutq mashqini bajardi (+${amount} yulduz).`,
        isSuccess: true,
        starsEarned: amount,
        progress: updated,
      });
    } else if (source === 'general') {
      emitStudentActivity({
        type: 'exercise',
        title: 'Nutq mashqi muvaffaqiyatli bajarildi',
        detail: `O‘quvchi mashqni yakunlab +${amount} yulduz to‘pladi.`,
        isSuccess: true,
        starsEarned: amount,
        progress: updated,
      });
    }

    if (milestone.unlockedDailyGoalToday) {
      launchDailyGoalConfettiBlastOnceToday(currentUser.id);
      setShowRewardModal(true);
    } else if (source !== 'talaffuz') {
      triggerCelebration({
        variant: 'exercise',
        starsEarned: amount,
        subtitle:
          source === 'story'
            ? t('nav.hikoyachalar')
            : source === 'ai_transcribe'
              ? t('nav.transcribe')
              : undefined,
      });
    }
  };

  const handleInteractiveLabStars = (
    amount: number,
    activityMeta?: { title: string; detail: string; targetSound?: string }
  ) => {
    const todayStr = getLocalDateKey();
    const isSameDay = progress.todayDate === todayStr;
    const currentToday = (isSameDay ? (progress.todayExercisesDone ?? 0) : 0) + 1;
    const milestone = applyDailyGoalMilestone(progress, currentToday);

    const updatedHistory = progress.activityHistory
      ? progress.activityHistory.map((p) => ({ ...p }))
      : [];
    const todayIdx = updatedHistory.findIndex((p) => p.date === todayStr);
    if (todayIdx >= 0) {
      updatedHistory[todayIdx].stars += amount + milestone.bonusStars;
      updatedHistory[todayIdx].exercisesDone += 1;
    }

    const updated: UserProgress = {
      ...progress,
      stars: progress.stars + amount + milestone.bonusStars,
      streakDays: milestone.streakDays,
      todayDate: todayStr,
      todayExercisesDone: currentToday,
      dailyStarsCount: milestone.dailyStarsCount,
      dailyStarClaimedDate: milestone.dailyStarClaimedDate,
      totalExercisesDone: progress.totalExercisesDone + 1,
      correctAnswersCount: progress.correctAnswersCount + 1,
      activityHistory: updatedHistory.length > 0 ? updatedHistory : progress.activityHistory,
    };

    setProgress(updated);

    emitStudentActivity({
      type: 'exercise',
      title: activityMeta?.title || 'Interaktiv nutq mashqi bajarildi',
      detail:
        activityMeta?.detail ||
        `O‘quvchi mashqni muvaffaqiyatli yakunlab +${amount} yulduz to‘pladi.`,
      isSuccess: true,
      starsEarned: amount,
      targetSound: activityMeta?.targetSound,
      progress: updated,
    });

    if (milestone.unlockedDailyGoalToday) {
      launchDailyGoalConfettiBlastOnceToday(currentUser.id);
      setShowRewardModal(true);
    } else {
      triggerCelebration({
        variant: 'exercise',
        starsEarned: amount,
        subtitle: activityMeta?.title,
      });
    }
  };

  const handleSavePersonalPlan = (plan: PersonalPlan14Day) => {
    setProgress((prev) => ({
      ...prev,
      personalPlan14Day: plan,
    }));
  };

  const handleUpdateVirtualPet = (pet: VirtualPetState) => {
    setProgress((prev) => ({
      ...prev,
      virtualPet: pet,
    }));
  };

  const handleRecordAttempt = (
    moduleKey: 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya',
    isCorrect: boolean,
    stars: number = 1
  ) => {
    const { updated, unlockedDailyStar } = recordExerciseAttempt(
      progress,
      moduleKey,
      isCorrect,
      stars,
      activeLocale
    );
    setProgress(updated);

    const moduleTitles: Record<'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya', string> = {
      tovush: t('nav.tovush'),
      rasm: t('nav.rasm'),
      soz: t('nav.soz'),
      gap: t('nav.gap'),
      hikoya: t('nav.hikoya'),
    };
    const accuracyNow =
      updated.totalExercisesDone > 0
        ? Math.round((updated.correctAnswersCount / updated.totalExercisesDone) * 100)
        : 0;

    emitStudentActivity({
      type: 'exercise',
      moduleKey,
      title: `${moduleTitles[moduleKey]} (${accuracyNow}%)`,
      detail: `${moduleTitles[moduleKey]} · ${t('common.accuracy')}: ${accuracyNow}%`,
      isSuccess: isCorrect,
      score: accuracyNow,
      starsEarned: isCorrect ? stars : 0,
      progress: updated,
    });

    if (unlockedDailyStar) {
      launchDailyGoalConfettiBlastOnceToday(currentUser.id);
      setShowRewardModal(true);
    } else if (isCorrect) {
      triggerCelebration({
        variant: 'exercise',
        starsEarned: stars,
        subtitle: moduleTitles[moduleKey],
      });
    }
  };

  const handleWarmUpCompleted = (exercise: any) => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const todayLabel = t('common.today');
    const updated = recordWarmUpSession(
      progress,
      {
        exerciseId: exercise.id,
        title: exercise.title,
        category: exercise.category,
        categoryLabel: exercise.categoryLabel,
        emoji: exercise.emoji,
        durationSeconds: exercise.durationSeconds || 30,
        completedAt: now.toISOString(),
        dateFormatted: `${todayLabel}, ${hours}:${minutes}`,
        dayName: todayLabel,
        starsEarned: 5,
      },
      activeLocale
    );
    setProgress(updated);

    emitStudentActivity({
      type: 'warmup',
      moduleKey: 'warmup',
      title: `${t('warmup.title')}: ${exercise.title}`,
      detail: `${exercise.categoryLabel || t('warmup.breathing')} (${exercise.durationSeconds || 30}s)`,
      isSuccess: true,
      starsEarned: 5,
      progress: updated,
    });

    triggerCelebration({
      variant: 'exercise',
      starsEarned: 5,
      subtitle: exercise.title || t('warmup.title'),
    });
  };

  const handleSaveDiagnosticResult = (result: DiagnosticResult) => {
    const updated = recordDiagnosticResult(progress, result, activeLocale);
    setProgress(updated);

    emitStudentActivity({
      type: 'diagnostic',
      moduleKey: 'diagnostika',
      title: `${t('diagnostika.title')} (${result.totalScore}%)`,
      detail: `${t('diagnostika.totalScore')}: ${result.totalScore}%`,
      isSuccess: result.totalScore >= 60,
      score: result.totalScore,
      starsEarned: 10,
      progress: updated,
    });
  };

  const handleUpdateName = (newName: string, newGrade: string) => {
    const updated = { ...progress, studentName: newName, grade: newGrade };
    setProgress(updated);
    saveUserProgress(updated, activeLocale);
  };

  const handleResetProgress = () => {
    const fresh =
      activeLocale === 'uz'
        ? DEFAULT_USER_PROGRESS
        : createFreshStudentProgress(progress.studentName, progress.grade, activeLocale);
    setProgress(fresh);
    saveUserProgress(fresh, activeLocale);
  };

  const handleAddAssignment = (newAssignment: Assignment) => {
    setAssignments((prev) => [newAssignment, ...prev]);
  };

  const handleToggleParentChildAssignment = useCallback(
    async (studentId: string, assignmentId: string) => {
      setParentChildrenOverview((prev) =>
        prev.map((item) => {
          if (item.child.id !== studentId) return item;
          return {
            ...item,
            assignments: item.assignments.map((a) =>
              a.id === assignmentId
                ? {
                    ...a,
                    completed: !a.completed,
                    completedDate: !a.completed ? 'Bugun' : undefined,
                  }
                : a
            ),
          };
        })
      );
      try {
        await toggleStudentAssignmentApi(studentId, assignmentId);
      } catch {
        await refreshParentData();
      }
    },
    [refreshParentData]
  );

  const selectedParentChildProgress = useMemo<UserProgress | null>(() => {
    if (authenticatedUser?.role !== 'parent') return null;
    const target =
      parentChildrenOverview.find((item) => item.child.id === selectedParentChildId) ||
      parentChildrenOverview[0];
    if (!target) {
      return createFreshStudentProgress(t('roles.student'), '—', activeLocale);
    }
    return hydrateStudentProgressFromServer(
      target.child.name,
      target.child.organization,
      target.progress,
      activeLocale
    );
  }, [authenticatedUser, parentChildrenOverview, selectedParentChildId, activeLocale, t]);

  const handleSendNotification = (newNotif: NotificationItem) => {
    setNotifications((prev) => [newNotif, ...prev]);
    triggerSystemNotification(newNotif.title, newNotif.message);
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  if (!authenticatedUser && authScreenMode !== null) {
    return (
      <AuthLoginView
        initialTab={authScreenMode}
        contextMessage={authRedirectHint}
        onBackToHome={() => {
          setAuthScreenMode(null);
          setAuthRedirectHint(null);
          setPendingProtectedView(null);
          setCurrentView('home');
          if (!PUBLIC_GUEST_VIEWS.has(routeView)) {
            router.push(getHrefForView(activeLocale, 'home'));
          }
        }}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const effectiveProgress = isGuest
    ? progress
    : currentUser.role === 'parent' && selectedParentChildProgress
    ? selectedParentChildProgress
    : progress;

  const handleGuardedAiOpen = (modal: 'transcribe' | 'live' | 'chatbot') => {
    if (isGuest) {
      requireGuestRegistration(
        'AI Logoped yordamchilaridan foydalanish uchun avval Ota-ona sifatida ro‘yxatdan o‘ting.'
      );
      return;
    }
    if (modal === 'transcribe') setShowTranscribeModal(true);
    if (modal === 'live') setShowLiveVoiceModal(true);
    if (modal === 'chatbot') setShowChatbotModal(true);
  };

  const unreadNotificationCount = isGuest
    ? 0
    : notifications.filter(
        (n) => !n.read && (n.recipientRole === currentUser.role || n.recipientId === currentUser.id)
      ).length;

  const renderMainContent = () => (
    <>
      {currentView === 'home' && (
        <HomePage
          onNavigate={handleNavigate}
          progress={effectiveProgress}
          viewMode={viewMode}
          onOpenRewardModal={() => {
            if (isGuest) {
              requireGuestRegistration();
              return;
            }
            setShowRewardModal(true);
          }}
          currentUser={currentUser}
          onStartLevel={(sound, level) => {
            const prog = computeSoundProgression(progress.pronunciationStats?.[sound]);
            const safeLevel = Math.max(1, Math.min(level, prog.unlockedMaxLevel));
            setTalaffuzTarget({ sound, level: safeLevel });
            handleNavigate('talaffuz');
          }}
          onOpenTranscribe={() => handleGuardedAiOpen('transcribe')}
          onOpenLiveVoice={() => handleGuardedAiOpen('live')}
          onOpenChatbot={() => handleGuardedAiOpen('chatbot')}
          onEarnStars={handleEarnStars}
          onWarmUpCompleted={handleWarmUpCompleted}
          onOpenMasteryModal={(sound) => {
            if (isGuest) {
              requireGuestRegistration();
              return;
            }
            setMasteryModalSound(sound);
          }}
          onRequireAuth={undefined}
        />
      )}

      {currentView === 'talaffuz' && (
        <TalaffuzniRivojlantirishView
          onNavigate={handleNavigate}
          onEarnStars={(amount) => handleEarnStars(amount, 'talaffuz')}
          initialSound={talaffuzTarget?.sound}
          initialLevel={talaffuzTarget?.level}
          soundProgress={progress.pronunciationStats}
          starPathHistory={progress.starPathHistory}
          isMobile={viewMode === 'mobile'}
          onOpenMasteryModal={(sound) => setMasteryModalSound(sound)}
          onUpdateSoundProgress={(sound, isCorrect, level, exerciseId, attemptScore) => {
            const existing =
              progress.pronunciationStats?.[sound] || createFreshSoundStat(sound, activeLocale);
            const prevProgression = computeSoundProgression(existing);
            const total = existing.totalAttempts + 1;
            const correct = existing.correctAttempts + (isCorrect ? 1 : 0);

            const completedExercisesByLevel: Record<string, string[]> = {
              ...(existing.completedExercisesByLevel || {}),
            };

            if (isCorrect && level >= 1 && level <= 8) {
              const lvlKey = String(level);
              const prevIds = Array.isArray(completedExercisesByLevel[lvlKey])
                ? completedExercisesByLevel[lvlKey]
                : [];
              const targetExId =
                exerciseId ||
                `pron-${activeLocale}-${sound.toLowerCase()}-${level}-${prevIds.length + 1}`;
              completedExercisesByLevel[lvlKey] = Array.from(new Set([...prevIds, targetExId]));
            }

            const nextProgression = computeSoundProgression({
              ...existing,
              completedExercisesByLevel,
            });

            const nextAccuracy = Math.round((correct / total) * 100);
            const updatedSoundStat = {
              ...existing,
              totalAttempts: total,
              correctAttempts: correct,
              accuracy: nextAccuracy,
              currentLevel: nextProgression.unlockedMaxLevel,
              completedLevels: nextProgression.completedLevels,
              completedExercisesByLevel,
              lastPracticed: t('common.today'),
            };

            const updatedStats = {
              ...(progress.pronunciationStats || {}),
              [sound]: updatedSoundStat,
            };

            const nextMasteryBadges = { ...(progress.masteryBadges || {}) };
            const nextBadges = new Set(progress.unlockedBadges || []);
            const unlockedSoundMastery =
              isCorrect && !prevProgression.isAllMastered && nextProgression.isAllMastered;
            const bonusMasteryStars = unlockedSoundMastery ? 10 : 0;

            if (nextProgression.isAllMastered) {
              nextMasteryBadges[sound] = createMasteryBadgeRecord(
                sound,
                updatedSoundStat,
                nextMasteryBadges[sound],
                activeLocale
              );
              nextBadges.add('notiq_ustasi');
            }

            const nextStarPathHistory = upsertStarPathSnapshot(
              progress.starPathHistory,
              sound,
              updatedSoundStat,
              undefined,
              attemptScore,
              isCorrect
            );

            const nextProgressSnapshot: UserProgress = {
              ...progress,
              stars: progress.stars + bonusMasteryStars,
              pronunciationRoadmapVersion: PRONUNCIATION_ROADMAP_VERSION,
              masteryBadges: nextMasteryBadges,
              starPathHistory: nextStarPathHistory,
              unlockedBadges: Array.from(nextBadges),
              moduleProgress: {
                ...progress.moduleProgress,
                talaffuz: (progress.moduleProgress.talaffuz || 0) + (isCorrect ? 1 : 0),
              },
              pronunciationStats: updatedStats,
            };

            setProgress(nextProgressSnapshot);

            emitStudentActivity({
              type: 'pronunciation',
              moduleKey: 'talaffuz',
              title: `«${sound}» tovushi (${level}-bosqich) ${isCorrect ? 'muvaffaqiyatli aytildi' : 'mashq qilindi'}`,
              detail: `Aniqlik: ${nextAccuracy}% · Yakunlangan bosqichlar: ${nextProgression.completedLevels.length}/8 · Yulduzlar: ${nextProgression.totalEarnedStars}/24.`,
              isSuccess: isCorrect,
              score: nextAccuracy,
              starsEarned: isCorrect ? 2 + bonusMasteryStars : 0,
              targetSound: sound,
              level,
              progress: nextProgressSnapshot,
            });

            if (unlockedSoundMastery) {
              emitStudentActivity({
                type: 'mastery',
                moduleKey: 'talaffuz',
                title: `Notiq Ustasi: «${sound}» tovushi to‘liq zabt etildi!`,
                detail: `Barcha 8/8 bosqich va 24/24 yulduz yakunlandi (${nextAccuracy}% aniqlik).`,
                isSuccess: true,
                score: nextAccuracy,
                starsEarned: 10,
                targetSound: sound,
                level: 8,
                progress: nextProgressSnapshot,
              });

              handleSendNotification({
                id: `notif-mastery-${sound}-${Date.now()}`,
                recipientId: currentUser.id,
                recipientRole: currentUser.role,
                title: `Notiq Ustasi: «${sound}» tovushi!`,
                message: `Tabriklaymiz! «${sound}» tovushining barcha 8/8 bosqichi yakunlandi va raqamli nishon taqdim etildi.`,
                type: 'congrats',
                timestamp: 'Hozirgina',
                read: false,
                actionView: 'natijalar',
              });
              window.setTimeout(() => {
                setMasteryModalSound(sound);
              }, 350);
            } else if (isCorrect) {
              const newlyCompletedLevel =
                !prevProgression.isLevelCompleted(level) &&
                nextProgression.isLevelCompleted(level);
              triggerCelebration({
                variant: newlyCompletedLevel ? 'level' : 'exercise',
                starsEarned: newlyCompletedLevel ? 3 : 2,
                badgeLabel: newlyCompletedLevel ? `${sound} · ${level}/8` : `${sound}`,
                subtitle: `${nextAccuracy}%`,
              });
            }
          }}
        />
      )}

      {currentView === 'hikoyachalar' && (
        <HikoyachalarView
          onNavigate={handleNavigate}
          onEarnStars={(amount) => handleEarnStars(amount, 'story')}
          isMobile={viewMode === 'mobile'}
        />
      )}

      {currentView === 'kutubxona' && (
        <ResourceLibraryView
          resources={resources}
          onNavigate={handleNavigate}
          currentUserRole={currentUser.role}
        />
      )}

      {currentView === 'superadmin_dashboard' && currentUser.role === 'superadmin' && (
        <SuperAdminDashboard
          users={users}
          currentUser={currentUser}
          onRefreshUsers={refreshUsers}
          resources={resources}
          onNavigate={handleNavigate}
        />
      )}

      {currentView === 'parent_dashboard' && currentUser.role === 'parent' && (
        <ParentDashboard
          currentUser={currentUser}
          childrenOverview={parentChildrenOverview}
          selectedChildId={selectedParentChildId}
          onSelectChild={setSelectedParentChildId}
          teachers={activeTeachers}
          isLoadingChildren={isLoadingParentData}
          onRefreshParentData={refreshParentData}
          onToggleChildAssignment={handleToggleParentChildAssignment}
          notifications={notifications}
          onNavigate={handleNavigate}
          liveActivityToast={liveActivityToast}
          onDismissLiveToast={() => setLiveActivityToast(null)}
          isMobile={viewMode === 'mobile'}
          mobileSection={parentMobileSection}
          onStartLevel={(sound, level) => {
            const prog = computeSoundProgression(effectiveProgress.pronunciationStats?.[sound]);
            const safeLevel = Math.max(1, Math.min(level, prog.unlockedMaxLevel));
            setTalaffuzTarget({ sound, level: safeLevel });
            handleNavigate('talaffuz');
          }}
          onOpenMasteryModal={(sound) => setMasteryModalSound(sound)}
        />
      )}

      {currentView === 'logoped' && currentUser.role === 'teacher' && (
        <LogopedView
          onNavigate={handleNavigate}
          onAddAssignment={handleAddAssignment}
          onSendNotification={handleSendNotification}
          currentUser={currentUser}
          users={users}
          onRefreshUsers={refreshUsers}
          teacherStudentsOverview={teacherStudentsOverview}
          isLoadingTeacherData={isLoadingTeacherData}
          onRefreshTeacherData={refreshTeacherData}
          liveActivityToast={liveActivityToast}
          onDismissLiveToast={() => setLiveActivityToast(null)}
          isMobile={viewMode === 'mobile'}
          mobileSection={teacherMobileSection}
          onOpenGroupChat={(groupId) => {
            setTargetChatGroupId(groupId);
            handleNavigate('chat');
          }}
        />
      )}

      {currentView === 'diagnostika' && (
        <DiagnostikaView
          onNavigate={handleNavigate}
          onSaveResult={handleSaveDiagnosticResult}
          lastResult={progress.diagnosticHistory[0]}
        />
      )}

      {currentView === 'tovush' && (
        <TovushniTopView
          onNavigate={handleNavigate}
          onRecordAttempt={handleRecordAttempt}
          progress={progress}
          isMobile={viewMode === 'mobile'}
        />
      )}

      {currentView === 'rasm' && (
        <RasminiNomlaView
          onNavigate={handleNavigate}
          onRecordAttempt={handleRecordAttempt}
          progress={progress}
          isMobile={viewMode === 'mobile'}
        />
      )}

      {currentView === 'soz' && (
        <SozniTuzView
          onNavigate={handleNavigate}
          onRecordAttempt={handleRecordAttempt}
          progress={progress}
        />
      )}

      {currentView === 'gap' && (
        <GapTuzView
          onNavigate={handleNavigate}
          onRecordAttempt={handleRecordAttempt}
          progress={progress}
        />
      )}

      {currentView === 'hikoya' && (
        <HikoyaTuzView
          onNavigate={handleNavigate}
          onRecordAttempt={handleRecordAttempt}
          progress={progress}
        />
      )}

      {currentView === 'natijalar' && (
        <NatijalarView
          progress={effectiveProgress}
          onNavigate={handleNavigate}
          onUpdateName={handleUpdateName}
          onResetProgress={handleResetProgress}
          onStartLevel={(sound, level) => {
            const prog = computeSoundProgression(effectiveProgress.pronunciationStats?.[sound]);
            const safeLevel = Math.max(1, Math.min(level, prog.unlockedMaxLevel));
            setTalaffuzTarget({ sound, level: safeLevel });
            handleNavigate('talaffuz');
          }}
          onOpenMasteryModal={(sound) => setMasteryModalSound(sound)}
        />
      )}

      {currentView === 'artikulyatsiya' && (
        <ArticulationMirrorView
          onBack={() => handleNavigate(getDefaultViewForRole(currentUser.role))}
          onAddStars={handleInteractiveLabStars}
        />
      )}

      {currentView === 'tez_aytish' && (
        <TongueTwistersMetronomeView
          onBack={() => handleNavigate(getDefaultViewForRole(currentUser.role))}
          onAddStars={handleInteractiveLabStars}
        />
      )}

      {currentView === 'reja' && (
        <PersonalPlanView
          progress={effectiveProgress}
          onBack={() => handleNavigate(getDefaultViewForRole(currentUser.role))}
          onNavigate={handleNavigate}
          onSavePlan={handleSavePersonalPlan}
          onAddStars={handleInteractiveLabStars}
        />
      )}

      {currentView === 'dost' && (
        <VirtualCompanionView
          progress={effectiveProgress}
          onBack={() => handleNavigate(getDefaultViewForRole(currentUser.role))}
          onUpdatePet={handleUpdateVirtualPet}
        />
      )}

      {currentView === 'chat' && (
        <ChatWorkspaceView
          currentUser={currentUser}
          onUnreadChange={setChatUnreadCount}
          onBack={() => handleNavigate(getDefaultViewForRole(currentUser.role))}
          isMobile={viewMode === 'mobile'}
          initialGroupId={targetChatGroupId}
          onInitialGroupHandled={() => setTargetChatGroupId(null)}
        />
      )}

      {currentView === 'kurslar' && (
        <StudentCoursesView
          lang={activeLocale}
          currentUser={currentUser}
          childrenOverview={parentChildrenOverview}
          selectedChildId={selectedParentChildId}
          onSelectChild={setSelectedParentChildId}
          onNavigate={handleNavigate}
          onOpenGroupChat={(groupId) => {
            setTargetChatGroupId(groupId);
            handleNavigate('chat');
          }}
        />
      )}
    </>
  );

  const renderFooter = (isCompact: boolean = false) => (
    <footer
      className={`bg-white border-t border-amber-100 mt-auto ${
        isCompact ? 'py-5 px-3 text-center' : 'py-8 px-4 sm:px-6 lg:px-8'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto flex flex-col ${
          isCompact
            ? 'gap-3 text-center items-center'
            : 'sm:flex-row items-center justify-between gap-4 text-center sm:text-left'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-orange-200">
            <MessageCircle className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className={isCompact ? 'text-center' : ''}>
            <span className="font-display font-black text-sm text-slate-800 block">
              Notiq<span className="text-orange-600">-Kids</span>
            </span>
            <span className="text-xs text-amber-800/80 font-semibold">
              {t('app.tagline')}
            </span>
          </div>
        </div>

        <div className="text-xs text-slate-500 max-w-md">{t('app.footerDesc')}</div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <span>{t('app.motto')}</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
        </div>
      </div>
    </footer>
  );

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip flex flex-col text-slate-800 antialiased font-sans ${
        viewMode === 'mobile' ? 'bg-slate-950' : 'bg-amber-50/40'
      }`}
    >
      <RoleSwitcherBar
        currentUser={currentUser}
        isGuest={isGuest}
        onOpenLogin={() => openAuthScreen('login')}
        onOpenRegister={() => openAuthScreen('register')}
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenNotifications={() => setShowNotificationModal(true)}
        unreadNotificationCount={unreadNotificationCount}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        onOpenProfile={!isGuest ? () => setShowProfileModal(true) : undefined}
        onLogout={handleLogout}
      />

      {viewMode === 'mobile' ? (
        <MobileDeviceSimulator
          viewMode={viewMode}
          onChangeViewMode={handleToggleViewMode}
          currentView={currentView}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          parentMobileSection={parentMobileSection}
          onSelectParentMobileSection={(sec) => {
            setParentMobileSection(sec);
            const scroller = document.getElementById('mobile-viewport-scroll');
            scroller?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          teacherMobileSection={teacherMobileSection}
          onSelectTeacherMobileSection={(sec) => {
            setTeacherMobileSection(sec);
            const scroller = document.getElementById('mobile-viewport-scroll');
            scroller?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          unreadChatCount={chatUnreadCount}
        >
          <Header
            currentView={currentView}
            onNavigate={handleNavigate}
            progress={effectiveProgress}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            currentUser={currentUser}
            isGuest={isGuest}
            onOpenLogin={() => openAuthScreen('login')}
            onOpenRegister={() => openAuthScreen('register')}
            viewMode={viewMode}
            onToggleViewMode={handleToggleViewMode}
            onOpenTranscribe={() => handleGuardedAiOpen('transcribe')}
            onOpenLiveVoice={() => handleGuardedAiOpen('live')}
            onOpenChatbot={() => handleGuardedAiOpen('chatbot')}
            onOpenProfile={!isGuest ? () => setShowProfileModal(true) : undefined}
            onLogout={handleLogout}
            unreadChatCount={chatUnreadCount}
          />
          <main className="flex-1 w-full min-w-0 overflow-x-clip bg-[#FFFDF7] px-3 py-3.5">
            {renderMainContent()}
          </main>
          {renderFooter(true)}
        </MobileDeviceSimulator>
      ) : (
        <>
          <Header
            currentView={currentView}
            onNavigate={handleNavigate}
            progress={effectiveProgress}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            currentUser={currentUser}
            isGuest={isGuest}
            onOpenLogin={() => openAuthScreen('login')}
            onOpenRegister={() => openAuthScreen('register')}
            viewMode={viewMode}
            onToggleViewMode={handleToggleViewMode}
            onOpenTranscribe={() => handleGuardedAiOpen('transcribe')}
            onOpenLiveVoice={() => handleGuardedAiOpen('live')}
            onOpenChatbot={() => handleGuardedAiOpen('chatbot')}
            onOpenProfile={!isGuest ? () => setShowProfileModal(true) : undefined}
            onLogout={handleLogout}
            unreadChatCount={chatUnreadCount}
          />

          <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 lg:pt-8 pb-24 md:pb-12">
            {renderMainContent()}
          </main>

          <div className="pb-16 md:pb-0">{renderFooter(false)}</div>

          <div className="block md:hidden fixed bottom-0 left-0 right-0 z-40">
            <MobileBottomNav
              currentView={currentView}
              onNavigate={handleNavigate}
              currentUser={currentUser}
              parentMobileSection={parentMobileSection}
              onSelectParentMobileSection={(sec) => {
                setParentMobileSection(sec);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              teacherMobileSection={teacherMobileSection}
              onSelectTeacherMobileSection={(sec) => {
                setTeacherMobileSection(sec);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              unreadChatCount={chatUnreadCount}
            />
          </div>
        </>
      )}

      <DeviceModeFloatingButton
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
      />

      <div className="fixed bottom-[72px] left-3 sm:left-4 md:bottom-5 md:left-5 z-40 flex flex-col items-start gap-2">
        {showAiFabMenu && (
          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-2 shadow-2xl border border-indigo-200 flex flex-col gap-1.5 mb-1 max-w-[calc(100vw-1.5rem)] w-64">
            <button
              onClick={() => {
                setShowAiFabMenu(false);
                handleGuardedAiOpen('transcribe');
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-amber-50 text-amber-900 font-bold text-xs transition-colors text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <span className="block font-bold">{t('nav.transcribe')}</span>
                <span className="block text-[10px] text-amber-700/80">
                  {t('nav.transcribeDesc')}
                </span>
              </div>
            </button>

            <button
              onClick={() => {
                setShowAiFabMenu(false);
                handleGuardedAiOpen('live');
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-emerald-50 text-emerald-900 font-bold text-xs transition-colors text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                <Radio className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <span className="block font-bold">{t('nav.liveVoice')}</span>
                <span className="block text-[10px] text-emerald-700/80">
                  {t('nav.liveVoiceDesc')}
                </span>
              </div>
            </button>

            <button
              onClick={() => {
                setShowAiFabMenu(false);
                handleGuardedAiOpen('chatbot');
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-indigo-50 text-indigo-900 font-bold text-xs transition-colors text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <span className="block font-bold">{t('nav.aiChat')}</span>
                <span className="block text-[10px] text-indigo-700/80">
                  {t('nav.aiChatDesc')}
                </span>
              </div>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowAiFabMenu(!showAiFabMenu)}
          aria-label={t('nav.aiHelper')}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs shadow-xl shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border-2 border-white/50 whitespace-nowrap"
        >
          <Bot className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{t('nav.aiHelper')}</span>
          <span className="inline sm:hidden">AI</span>
          <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300 shrink-0" />
        </button>
      </div>

      <AudioTranscriptionModal
        isOpen={showTranscribeModal}
        onClose={() => setShowTranscribeModal(false)}
        onAwardStars={(count) => handleEarnStars(count, 'ai_transcribe')}
      />

      <LiveVoiceConversationModal
        isOpen={showLiveVoiceModal}
        onClose={() => setShowLiveVoiceModal(false)}
      />

      <GeminiChatbotModal
        isOpen={showChatbotModal}
        onClose={() => setShowChatbotModal(false)}
      />

      <RewardModal
        isOpen={showRewardModal}
        onClose={() => setShowRewardModal(false)}
        progress={progress}
        onNavigate={handleNavigate}
      />

      <NotiqUstasiModal
        isOpen={Boolean(masteryModalSound)}
        sound={masteryModalSound}
        progress={effectiveProgress}
        onClose={() => setMasteryModalSound(null)}
        onSaveCongratsHistory={(record: MasteryCongratsRecord) => {
          setProgress((prev) => ({
            ...prev,
            masteryCongratsHistory: upsertMasteryCongratsRecord(
              prev.masteryCongratsHistory,
              record
            ),
          }));
        }}
        onToggleFavoriteCongrats={(params) => {
          setProgress((prev) => ({
            ...prev,
            masteryCongratsHistory: toggleMasteryCongratsFavorite(
              prev.masteryCongratsHistory,
              params
            ),
          }));
        }}
        onStartNextSound={(nextSound) => {
          setMasteryModalSound(null);
          const nextProg = computeSoundProgression(
            effectiveProgress.pronunciationStats?.[nextSound]
          );
          setTalaffuzTarget({ sound: nextSound, level: nextProg.unlockedMaxLevel });
          handleNavigate('talaffuz');
        }}
        onNavigate={handleNavigate}
      />

      <NotificationCenterModal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationAsRead}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        onClearAll={handleClearAllNotifications}
        currentUserRole={currentUser.role}
      />

      <ExerciseCelebrationOverlay
        event={!showRewardModal && !masteryModalSound ? activeCelebration : null}
        onComplete={handleCelebrationComplete}
      />

      {!isGuest && (
        <UserProfileModal
          isOpen={showProfileModal}
          currentUser={currentUser}
          onClose={() => setShowProfileModal(false)}
          onProfileUpdated={handleProfileUpdated}
          onAccountDeleted={handleAccountDeleted}
        />
      )}
    </div>
  );
}
