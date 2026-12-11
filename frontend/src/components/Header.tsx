'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ViewMode, UserProgress, User, DeviceViewMode } from '../types';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Activity,
  BookOpen,
  Award,
  UserCheck,
  Home,
  MessageCircle,
  Mic,
  BookText,
  FolderOpen,
  Users,
  ShieldCheck,
  Smartphone,
  Monitor,
  Radio,
  Bot,
  LogOut,
  Menu,
  X,
  ChevronDown,
  LayoutGrid,
  Camera,
  Gauge,
  CalendarDays,
  Heart,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';

import { AppLanguage, useAppLanguage } from '../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { getEffectiveStreakDays, getStreakFlameVisual } from '../utils/streakAndConfetti';

interface HeaderProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  progress: UserProgress;
  soundEnabled: boolean;
  onToggleSound: () => void;
  currentUser: User;
  isGuest?: boolean;
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
  viewMode?: DeviceViewMode;
  onToggleViewMode?: (mode: DeviceViewMode) => void;
  onOpenTranscribe?: () => void;
  onOpenLiveVoice?: () => void;
  onOpenChatbot?: () => void;
  onOpenProfile?: () => void;
  onLogout?: () => void;
  unreadChatCount?: number;
}

type OpenDropdown = 'more' | 'ai' | 'streak' | 'proxy' | null;

type ProxyConnectionStatus = 'checking' | 'connected' | 'blocked_403' | 'error';

interface ProxyHealthSnapshot {
  status: ProxyConnectionStatus;
  httpStatus: number | null;
  latencyMs: number | null;
  checkedAt: string | null;
  errorKind: 'timeout' | 'network' | 'http' | null;
}

const PROXY_HEALTH_POLL_MS = 30_000;
const PROXY_HEALTH_TIMEOUT_MS = 5_000;

const PROXY_STATUS_COPY: Record<
  AppLanguage,
  {
    title: string;
    connected: string;
    checking: string;
    blocked403: string;
    error: string;
    connectedDesc: string;
    checkingDesc: string;
    blocked403Desc: string;
    timeoutDesc: string;
    networkDesc: string;
    httpErrorDesc: (code: number) => string;
    endpointLabel: string;
    statusCodeLabel: string;
    latencyLabel: string;
    lastCheckedLabel: string;
    autoPollHint: string;
    retry: string;
    retrying: string;
  }
> = {
  uz: {
    title: 'Backend proxy aloqasi',
    connected: 'Ulangan',
    checking: 'Tekshirilmoqda...',
    blocked403: 'Bloklangan (403)',
    error: 'Aloqa xatosi',
    connectedDesc: 'Frontend va backend proxy aloqasi barqaror ishlamoqda.',
    checkingDesc: 'Backend proxy holati tekshirilmoqda...',
    blocked403Desc: 'HTTP 403 Forbidden: Frontend va backend o‘rtasidagi so‘rov origin yoki proxy siyosati bilan bloklandi.',
    timeoutDesc: 'Backend proxy javob berish vaqti tugadi (5 soniya).',
    networkDesc: 'Backend proxy bilan tarmoq aloqasi o‘rnatilmadi.',
    httpErrorDesc: (code) => `Backend proxy HTTP ${code} xatosini qaytardi.`,
    endpointLabel: 'Tekshiruv manzili',
    statusCodeLabel: 'HTTP holat',
    latencyLabel: 'Javob tezligi',
    lastCheckedLabel: 'So‘nggi tekshiruv',
    autoPollHint: 'Har 30 soniyada avtomatik tekshiriladi',
    retry: 'Qayta tekshirish',
    retrying: 'Tekshirilmoqda...',
  },
  ru: {
    title: 'Связь с Backend Proxy',
    connected: 'Подключено',
    checking: 'Проверка...',
    blocked403: 'Блокировка (403)',
    error: 'Ошибка связи',
    connectedDesc: 'Прокси-соединение между фронтендом и бэкендом работает стабильно.',
    checkingDesc: 'Проверяем состояние backend proxy...',
    blocked403Desc: 'HTTP 403 Forbidden: Запрос между фронтендом и бэкендом заблокирован политикой прокси или домена.',
    timeoutDesc: 'Превышено время ожидания ответа от backend proxy (5 сек).',
    networkDesc: 'Не удалось установить сетевое соединение с backend proxy.',
    httpErrorDesc: (code) => `Backend proxy вернул ошибку HTTP ${code}.`,
    endpointLabel: 'Эндпоинт',
    statusCodeLabel: 'Код HTTP',
    latencyLabel: 'Задержка',
    lastCheckedLabel: 'Последняя проверка',
    autoPollHint: 'Автопроверка каждые 30 секунд',
    retry: 'Повторить проверку',
    retrying: 'Проверка...',
  },
  en: {
    title: 'Backend Proxy Status',
    connected: 'Connected',
    checking: 'Checking...',
    blocked403: 'Blocked (403)',
    error: 'Connection Error',
    connectedDesc: 'Frontend-to-backend proxy communication is healthy.',
    checkingDesc: 'Probing backend proxy health...',
    blocked403Desc: 'HTTP 403 Forbidden: Frontend-to-backend proxy requests are currently being blocked by origin or proxy rules.',
    timeoutDesc: 'Backend proxy health check timed out after 5 seconds.',
    networkDesc: 'Unable to reach the backend proxy over the network.',
    httpErrorDesc: (code) => `Backend proxy responded with HTTP ${code}.`,
    endpointLabel: 'Endpoint',
    statusCodeLabel: 'HTTP Status',
    latencyLabel: 'Latency',
    lastCheckedLabel: 'Last checked',
    autoPollHint: 'Auto-checks every 30 seconds',
    retry: 'Retry check',
    retrying: 'Checking...',
  },
  kaa: {
    title: 'Backend proxy байланысы',
    connected: 'Жалғанған',
    checking: 'Тексерилмекте...',
    blocked403: 'Блокланған (403)',
    error: 'Байланыс қәтеси',
    connectedDesc: 'Frontend ҳәм backend proxy байланысы турақлы ислемекте.',
    checkingDesc: 'Backend proxy жағдайы тексерилмекте...',
    blocked403Desc: 'HTTP 403 Forbidden: Frontend ҳәм backend арасындағы сораў proxy ямаса домен қағыйдасы менен блокланды.',
    timeoutDesc: 'Backend proxy жуўап бериў ўақты таўсылды (5 секунд).',
    networkDesc: 'Backend proxy менен тармақ байланысы орнатылмады.',
    httpErrorDesc: (code) => `Backend proxy HTTP ${code} қәтесин қайтарды.`,
    endpointLabel: 'Тексериў мәнзили',
    statusCodeLabel: 'HTTP коды',
    latencyLabel: 'Жуўап тезлиги',
    lastCheckedLabel: 'Соңғы тексериў',
    autoPollHint: 'Ҳәр 30 секундта автомат тексериледи',
    retry: 'Қайта тексериў',
    retrying: 'Тексерилмекте...',
  },
};

const STREAK_POPOVER_COPY: Record<
  AppLanguage,
  {
    title: string;
    daysUnit: (n: number) => string;
    goalDoneToday: string;
    goalPendingToday: (left: number) => string;
    nextFlame: (target: number) => string;
    maxFlame: string;
    openResults: string;
    todayProgress: string;
  }
> = {
  uz: {
    title: 'Kunlik seriya',
    daysUnit: (n) => `${n} kun ketma-ket`,
    goalDoneToday: 'Bugungi kunlik maqsad bajarildi — olov yonmoqda!',
    goalPendingToday: (left) => `Seriyani uzaytirish uchun bugun yana ${left} ta mashq bajaring.`,
    nextFlame: (target) => `Keyingi olov darajasi: ${target} kun`,
    maxFlame: 'Eng yuqori chempion oloviga yetdingiz!',
    openResults: 'Natijalarni ko‘rish',
    todayProgress: 'Bugungi maqsad',
  },
  ru: {
    title: 'Ежедневная серия',
    daysUnit: (n) => `${n} дн. подряд`,
    goalDoneToday: 'Дневная цель выполнена — огонёк горит!',
    goalPendingToday: (left) => `Выполните ещё ${left} упр. сегодня, чтобы продлить серию.`,
    nextFlame: (target) => `Следующий рост огонька: ${target} дн.`,
    maxFlame: 'Достигнут максимальный огонёк чемпиона!',
    openResults: 'Открыть результаты',
    todayProgress: 'Цель на сегодня',
  },
  en: {
    title: 'Daily Streak',
    daysUnit: (n) => (n === 1 ? '1 day in a row' : `${n} days in a row`),
    goalDoneToday: "Today's daily goal is met — your streak is locked in!",
    goalPendingToday: (left) => `Complete ${left} more today to keep your flame growing.`,
    nextFlame: (target) => `Next flame boost: ${target} days`,
    maxFlame: 'Maximum champion flame unlocked!',
    openResults: 'View Results',
    todayProgress: "Today's goal",
  },
  kaa: {
    title: 'Күнлик серия',
    daysUnit: (n) => `${n} күн избе-из`,
    goalDoneToday: 'Бүгинги күнлик мақсет орынланды — жалын жанбақта!',
    goalPendingToday: (left) => `Серияны даўам етиў ушын бүгин және ${left} шынығыў орынлаң.`,
    nextFlame: (target) => `Кейинги жалын дәрежеси: ${target} күн`,
    maxFlame: 'Ең жоқары чемпион жалынына жеттиңиз!',
    openResults: 'Нәтийжелерди көриў',
    todayProgress: 'Бүгинги мақсет',
  },
};

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  progress,
  soundEnabled,
  onToggleSound,
  currentUser,
  isGuest = false,
  onOpenLogin,
  onOpenRegister,
  viewMode = 'desktop',
  onToggleViewMode,
  onOpenTranscribe,
  onOpenLiveVoice,
  onOpenChatbot,
  onOpenProfile,
  onLogout,
  unreadChatCount = 0,
}) => {
  const { lang, t } = useAppLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const headerRef = useRef<HTMLElement>(null);
  const proxyAbortRef = useRef<AbortController | null>(null);
  const proxyInFlightRef = useRef(false);
  const [proxyHealth, setProxyHealth] = useState<ProxyHealthSnapshot>({
    status: 'checking',
    httpStatus: null,
    latencyMs: null,
    checkedAt: null,
    errorKind: null,
  });
  const [isRetryingProxy, setIsRetryingProxy] = useState(false);

  const checkBackendProxy = useCallback(async (manual = false) => {
    if (proxyInFlightRef.current && !manual) {
      return;
    }
    if (manual && proxyAbortRef.current) {
      proxyAbortRef.current.abort();
    }

    const controller = new AbortController();
    proxyAbortRef.current = controller;
    proxyInFlightRef.current = true;

    if (manual) {
      setIsRetryingProxy(true);
    }

    const startedAt = Date.now();
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, PROXY_HEALTH_TIMEOUT_MS);

    const formatNow = () =>
      new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });

    try {
      const response = await fetch('/api/health', {
        method: 'GET',
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      const latencyMs = Math.max(1, Date.now() - startedAt);
      const checkedAt = formatNow();

      if (response.status === 403) {
        setProxyHealth({
          status: 'blocked_403',
          httpStatus: 403,
          latencyMs,
          checkedAt,
          errorKind: 'http',
        });
      } else if (response.ok) {
        setProxyHealth({
          status: 'connected',
          httpStatus: response.status,
          latencyMs,
          checkedAt,
          errorKind: null,
        });
      } else {
        setProxyHealth({
          status: 'error',
          httpStatus: response.status,
          latencyMs,
          checkedAt,
          errorKind: 'http',
        });
      }
    } catch (err: any) {
      if (err?.name === 'AbortError' && !didTimeout) {
        return;
      }
      setProxyHealth({
        status: 'error',
        httpStatus: null,
        latencyMs: Math.max(1, Date.now() - startedAt),
        checkedAt: formatNow(),
        errorKind: didTimeout ? 'timeout' : 'network',
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (proxyAbortRef.current === controller) {
        proxyAbortRef.current = null;
        proxyInFlightRef.current = false;
      }
      if (manual) {
        setIsRetryingProxy(false);
      }
    }
  }, []);

  useEffect(() => {
    void checkBackendProxy(false);
    const intervalId = window.setInterval(() => {
      void checkBackendProxy(false);
    }, PROXY_HEALTH_POLL_MS);
    const handleOnline = () => {
      void checkBackendProxy(false);
    };
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
      if (proxyAbortRef.current) {
        proxyAbortRef.current.abort();
        proxyAbortRef.current = null;
      }
      proxyInFlightRef.current = false;
    };
  }, [checkBackendProxy]);

  const effectiveStreakDays = isGuest
    ? Math.max(0, Math.round(progress.streakDays || 0))
    : getEffectiveStreakDays(progress.streakDays, progress.dailyStarClaimedDate);
  const flameVisual = getStreakFlameVisual(effectiveStreakDays);
  const dailyGoalTarget = Math.max(1, progress.dailyGoal || 3);
  const todayExercisesDone = Math.max(0, progress.todayExercisesDone ?? 0);
  const remainingExercises = Math.max(0, dailyGoalTarget - todayExercisesDone);
  const isGoalMetToday = todayExercisesDone >= dailyGoalTarget;
  const streakCopy = STREAK_POPOVER_COPY[lang] || STREAK_POPOVER_COPY.uz;
  const proxyCopy = PROXY_STATUS_COPY[lang] || PROXY_STATUS_COPY.uz;

  const proxyStatusLabel =
    proxyHealth.status === 'connected'
      ? proxyCopy.connected
      : proxyHealth.status === 'blocked_403'
        ? proxyCopy.blocked403
        : proxyHealth.status === 'error'
          ? proxyCopy.error
          : proxyCopy.checking;

  const proxyStatusDescription =
    proxyHealth.status === 'connected'
      ? proxyCopy.connectedDesc
      : proxyHealth.status === 'blocked_403'
        ? proxyCopy.blocked403Desc
        : proxyHealth.status === 'checking'
          ? proxyCopy.checkingDesc
          : proxyHealth.errorKind === 'timeout'
            ? proxyCopy.timeoutDesc
            : proxyHealth.httpStatus !== null
              ? proxyCopy.httpErrorDesc(proxyHealth.httpStatus)
              : proxyCopy.networkDesc;

  const isProxyError = proxyHealth.status === 'blocked_403' || proxyHealth.status === 'error';

  const roleLabels: Record<User['role'], string> = {
    superadmin: t('roles.superadmin'),
    teacher: t('roles.teacher'),
    parent: t('roles.parent'),
    student: t('roles.student'),
  };

  const role = currentUser.role;
  const isSimulatedMobile = viewMode === 'mobile';
  const isExerciseView = ['tovush', 'rasm', 'soz', 'gap', 'hikoya'].includes(currentView);
  const isStudentSecondary = [
    'kutubxona',
    'natijalar',
    'artikulyatsiya',
    'tez_aytish',
    'reja',
    'dost',
  ].includes(currentView);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = (view: ViewMode) => {
    onNavigate(view);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const getRoleHomeView = (): ViewMode => {
    if (role === 'superadmin') return 'superadmin_dashboard';
    if (role === 'teacher') return 'logoped';
    if (role === 'parent') return 'parent_dashboard';
    return 'home';
  };

  const getProfileTargetView = (): ViewMode => {
    if (role === 'superadmin') return 'superadmin_dashboard';
    if (role === 'teacher') return 'logoped';
    if (role === 'parent') return 'parent_dashboard';
    return 'natijalar';
  };

  const hasAiActions = Boolean(onOpenChatbot || onOpenLiveVoice || onOpenTranscribe);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-amber-100 shadow-xs"
    >
      <div
        className={`max-w-7xl mx-auto ${
          isSimulatedMobile ? 'px-2.5' : 'px-2.5 sm:px-4 lg:px-5 xl:px-6'
        }`}
      >
        <div
          className={`flex items-center justify-between min-w-0 ${
            isSimulatedMobile ? 'gap-1.5 h-14' : 'gap-1.5 sm:gap-2 xl:gap-3 h-14 sm:h-16'
          }`}
        >
          {/* Zone 1: Brand Wordmark routed strictly to user's role home */}
          <button
            type="button"
            id="brand-logo"
            onClick={() => handleNavClick(getRoleHomeView())}
            className={`flex items-center cursor-pointer group shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl ${
              isSimulatedMobile ? 'gap-1.5' : 'gap-1.5 sm:gap-2.5'
            }`}
          >
            <div
              className={`${
                isSimulatedMobile
                  ? 'w-8 h-8 rounded-xl'
                  : 'w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl'
              } bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-white shadow-sm shadow-orange-200 group-hover:scale-105 transition-transform shrink-0`}
            >
              <MessageCircle
                className={`${
                  isSimulatedMobile ? 'w-4 h-4' : 'w-4 h-4 sm:w-5 sm:h-5'
                } stroke-[2.5]`}
              />
            </div>
            <span
              className={`font-display font-extrabold text-slate-900 tracking-tight whitespace-nowrap shrink-0 leading-none ${
                isSimulatedMobile ? 'text-[15px]' : 'text-[15px] sm:text-xl'
              }`}
            >
              Notiq<span className="text-orange-600">-Kids</span>
            </span>
          </button>

          {/* Zone 2: Strict Role-Scoped Desktop Navigation */}
          {!isSimulatedMobile && (
            <nav
              aria-label={t('nav.home')}
              className="hidden lg:flex items-center gap-0.5 2xl:gap-1 bg-amber-50/70 p-1 rounded-2xl border border-amber-100/80 shrink-0 relative z-20"
            >
              {role === 'superadmin' && (
                <>
                  <button
                    type="button"
                    id="nav-superadmin"
                    onClick={() => handleNavClick('superadmin_dashboard')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'superadmin_dashboard'
                        ? 'bg-white text-rose-700 shadow-xs'
                        : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>{t('nav.superadmin')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-kutubxona"
                    onClick={() => handleNavClick('kutubxona')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'kutubxona'
                        ? 'bg-white text-amber-800 shadow-xs'
                        : 'text-slate-600 hover:text-amber-800 hover:bg-amber-100/60'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{t('nav.kutubxona')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-chat"
                    onClick={() => handleNavClick('chat')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'chat'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{t('nav.chat')}</span>
                    {unreadChatCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                        {unreadChatCount > 99 ? '99+' : unreadChatCount}
                      </span>
                    )}
                  </button>
                </>
              )}

              {role === 'teacher' && (
                <>
                  <button
                    type="button"
                    id="nav-teacher"
                    onClick={() => handleNavClick('logoped')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'logoped'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{t('nav.logoped')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-talaffuz"
                    onClick={() => handleNavClick('talaffuz')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'talaffuz'
                        ? 'bg-white text-rose-700 shadow-xs'
                        : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{t('nav.talaffuz')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-kutubxona"
                    onClick={() => handleNavClick('kutubxona')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'kutubxona'
                        ? 'bg-white text-amber-800 shadow-xs'
                        : 'text-slate-600 hover:text-amber-800 hover:bg-amber-100/60'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{t('nav.kutubxona')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-chat"
                    onClick={() => handleNavClick('chat')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'chat'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{t('nav.chat')}</span>
                    {unreadChatCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                        {unreadChatCount > 99 ? '99+' : unreadChatCount}
                      </span>
                    )}
                  </button>
                </>
              )}

              {role === 'parent' && (
                <>
                  <button
                    type="button"
                    id="nav-parent"
                    onClick={() => handleNavClick('parent_dashboard')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'parent_dashboard'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>{t('nav.parent')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-results"
                    onClick={() => handleNavClick('natijalar')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'natijalar'
                        ? 'bg-white text-purple-700 shadow-xs'
                        : 'text-slate-600 hover:text-purple-700 hover:bg-purple-50'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span>{t('nav.natijalar')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-hikoyachalar"
                    onClick={() => handleNavClick('hikoyachalar')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'hikoyachalar'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    <BookText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>{t('nav.hikoyachalar')}</span>
                  </button>
                  <button
                    type="button"
                    id="nav-parent-courses"
                    onClick={() => handleNavClick('kurslar')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'kurslar'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {lang === 'ru'
                        ? 'Курсы'
                        : lang === 'en'
                        ? 'Courses'
                        : lang === 'kaa'
                        ? 'Курслар'
                        : 'Kurslar'}
                    </span>
                  </button>
                  <button
                    type="button"
                    id="nav-chat"
                    onClick={() => handleNavClick('chat')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'chat'
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{t('nav.chat')}</span>
                    {unreadChatCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                        {unreadChatCount > 99 ? '99+' : unreadChatCount}
                      </span>
                    )}
                  </button>
                </>
              )}

              {role === 'student' && (
                <>
                  <button
                    type="button"
                    id="nav-home"
                    onClick={() => handleNavClick('home')}
                    className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'home'
                        ? 'bg-white text-amber-800 shadow-xs'
                        : 'text-slate-600 hover:text-amber-800 hover:bg-amber-100/60'
                    }`}
                  >
                    <Home className="hidden 2xl:inline-block w-3.5 h-3.5 shrink-0" />
                    <span>{t('nav.home')}</span>
                  </button>

                  <button
                    type="button"
                    id="nav-talaffuz"
                    onClick={() => handleNavClick('talaffuz')}
                    className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'talaffuz'
                        ? 'bg-white text-rose-700 shadow-xs'
                        : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <Mic className="hidden 2xl:inline-block w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{t('nav.talaffuz')}</span>
                  </button>

                  <button
                    type="button"
                    id="nav-hikoyachalar"
                    onClick={() => handleNavClick('hikoyachalar')}
                    className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'hikoyachalar'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-indigo-700 hover:bg-indigo-50'
                    }`}
                  >
                    <BookText className="hidden 2xl:inline-block w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>{t('nav.hikoyachalar')}</span>
                  </button>

                  <button
                    type="button"
                    id="nav-diagnostic"
                    onClick={() => handleNavClick('diagnostika')}
                    className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentView === 'diagnostika'
                        ? 'bg-white text-sky-700 shadow-xs'
                        : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50'
                    }`}
                  >
                    <Activity className="hidden 2xl:inline-block w-3.5 h-3.5 text-sky-500 shrink-0" />
                    <span>{t('nav.diagnostika')}</span>
                  </button>

                  <button
                    type="button"
                    id="nav-exercises"
                    onClick={() => handleNavClick('tovush')}
                    className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isExerciseView
                        ? 'bg-white text-emerald-700 shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <BookOpen className="hidden 2xl:inline-block w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{t('nav.mashqlar')}</span>
                  </button>

                  {!isGuest && (
                    <button
                      type="button"
                      id="nav-student-courses"
                      onClick={() => handleNavClick('kurslar')}
                      className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        currentView === 'kurslar'
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <BookOpen className="hidden 2xl:inline-block w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {lang === 'ru'
                          ? 'Курсы'
                          : lang === 'en'
                          ? 'Courses'
                          : lang === 'kaa'
                          ? 'Курслар'
                          : 'Kurslar'}
                      </span>
                    </button>
                  )}

                  {!isGuest && (
                    <button
                      type="button"
                      id="nav-chat"
                      onClick={() => handleNavClick('chat')}
                      className={`inline-flex items-center gap-1 2xl:gap-1.5 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        currentView === 'chat'
                          ? 'bg-white text-emerald-700 shadow-xs'
                          : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <MessageSquare className="hidden 2xl:inline-block w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{t('nav.chat')}</span>
                      {unreadChatCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold leading-none tabular-nums">
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </span>
                      )}
                    </button>
                  )}

                  {/* Student-only secondary links (Yana dropdown — always visible for guest & logged-in student) */}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      id="nav-more-dropdown-btn"
                      aria-expanded={openDropdown === 'more'}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenDropdown((prev) => (prev === 'more' ? null : 'more'))
                      }
                      className={`inline-flex items-center gap-1 px-2 2xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isStudentSecondary || openDropdown === 'more'
                          ? 'bg-white text-slate-900 shadow-xs ring-1 ring-amber-200'
                          : 'text-slate-700 bg-white/60 hover:text-slate-900 hover:bg-white'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{t('nav.more')}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-400 transition-transform shrink-0 ${
                          openDropdown === 'more' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {openDropdown === 'more' && (
                      <div
                        role="menu"
                        className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 space-y-0.5"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          id="nav-artikulyatsiya"
                          onClick={() => handleNavClick('artikulyatsiya')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                            currentView === 'artikulyatsiya'
                              ? 'bg-sky-50 text-sky-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Camera className="w-4 h-4 text-sky-600 shrink-0" />
                          <span>{t('nav.artikulyatsiya')}</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          id="nav-tez-aytish"
                          onClick={() => handleNavClick('tez_aytish')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                            currentView === 'tez_aytish'
                              ? 'bg-emerald-50 text-emerald-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Gauge className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{t('nav.tezAytish')}</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          id="nav-reja"
                          onClick={() => handleNavClick('reja')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                            currentView === 'reja'
                              ? 'bg-indigo-50 text-indigo-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <CalendarDays className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>{t('nav.reja')}</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          id="nav-dost"
                          onClick={() => handleNavClick('dost')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                            currentView === 'dost'
                              ? 'bg-rose-50 text-rose-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>{t('nav.dost')}</span>
                        </button>

                        <div className="my-1 border-t border-slate-100" />

                        <button
                          type="button"
                          role="menuitem"
                          id="nav-kutubxona"
                          onClick={() => handleNavClick('kutubxona')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                            currentView === 'kutubxona'
                              ? 'bg-amber-50 text-amber-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <FolderOpen className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>{t('nav.kutubxona')}</span>
                        </button>

                        <button
                          type="button"
                          role="menuitem"
                          id="nav-results"
                          onClick={() => handleNavClick('natijalar')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                            currentView === 'natijalar'
                              ? 'bg-purple-50 text-purple-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Award className="w-4 h-4 text-purple-600 shrink-0" />
                          <span>{t('nav.natijalar')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </nav>
          )}

          {/* Zone 3: Compact Right Actions */}
          <div
            className={`flex items-center shrink-0 ${
              isSimulatedMobile ? 'gap-1' : 'gap-1 sm:gap-1.5'
            }`}
          >
            {!isSimulatedMobile && hasAiActions && (
              <div className="relative hidden md:block">
                <button
                  type="button"
                  id="header-ai-menu-btn"
                  aria-expanded={openDropdown === 'ai'}
                  aria-haspopup="menu"
                  onClick={() => setOpenDropdown((prev) => (prev === 'ai' ? null : 'ai'))}
                  className="inline-flex items-center gap-1.5 px-2.5 2xl:px-3 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Bot className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden 2xl:inline">{t('nav.aiHelper')}</span>
                  <span className="2xl:hidden">AI</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-indigo-200 transition-transform ${
                      openDropdown === 'ai' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openDropdown === 'ai' && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 space-y-1"
                  >
                    {onOpenChatbot && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onOpenChatbot();
                          setOpenDropdown(null);
                        }}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-indigo-50 text-left transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900">{t('nav.aiChat')}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {t('nav.aiChatDesc')}
                          </div>
                        </div>
                      </button>
                    )}

                    {onOpenLiveVoice && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onOpenLiveVoice();
                          setOpenDropdown(null);
                        }}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-emerald-50 text-left transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <Radio className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900">{t('nav.liveVoice')}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {t('nav.liveVoiceDesc')}
                          </div>
                        </div>
                      </button>
                    )}

                    {onOpenTranscribe && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onOpenTranscribe();
                          setOpenDropdown(null);
                        }}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-amber-50 text-left transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                          <Mic className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900">{t('nav.transcribe')}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {t('nav.transcribeDesc')}
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 4-Language Switcher — visible strictly before sign-in; hidden once authenticated */}
            {isGuest && <LanguageSwitcher compact={isSimulatedMobile} />}

            {/* Daily Streak Counter with Dynamically Growing Fire Emoji (student & parent) */}
            {(role === 'student' || role === 'parent') && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  id="header-daily-streak-btn"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'streak' ? null : 'streak'))
                  }
                  aria-expanded={openDropdown === 'streak'}
                  aria-haspopup="dialog"
                  aria-label={`${streakCopy.title}: ${streakCopy.daysUnit(effectiveStreakDays)}`}
                  title={`${streakCopy.title} · ${streakCopy.daysUnit(effectiveStreakDays)}`}
                  className={`inline-flex items-center rounded-xl border font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                    isSimulatedMobile
                      ? 'gap-0.5 text-[11px] px-1.5 h-8'
                      : 'gap-0.5 sm:gap-1 text-[11px] sm:text-xs px-1.5 sm:px-2.5 h-8 sm:h-9'
                  } ${
                    effectiveStreakDays > 0
                      ? 'bg-orange-50 hover:bg-orange-100 text-orange-950 border-orange-200'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-flex items-center justify-center leading-none select-none transition-transform duration-200 max-sm:!text-[13px] ${
                      flameVisual.muted ? 'opacity-50 grayscale-[45%]' : flameVisual.glowClass
                    }`}
                    style={{
                      fontSize: `${
                        isSimulatedMobile
                          ? Math.min(flameVisual.fontSize, 13)
                          : flameVisual.fontSize
                      }px`,
                      lineHeight: 1,
                    }}
                  >
                    🔥
                  </span>
                  <span>{effectiveStreakDays}</span>
                </button>

                {openDropdown === 'streak' && (
                  <div
                    role="dialog"
                    aria-label={streakCopy.title}
                    className={`absolute right-0 mt-2 ${
                      isSimulatedMobile ? 'w-64' : 'w-64 sm:w-72'
                    } max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl border border-orange-200/90 shadow-xl p-4 z-50`}
                  >
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/80 flex items-center justify-center shrink-0">
                          <span
                            aria-hidden="true"
                            className={flameVisual.muted ? 'opacity-50 grayscale-[45%]' : flameVisual.glowClass}
                            style={{ fontSize: `${flameVisual.fontSize + 8}px`, lineHeight: 1 }}
                          >
                            🔥
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-slate-500">
                            {streakCopy.title}
                          </div>
                          <div className="text-base font-black text-slate-900 tabular-nums leading-tight">
                            {streakCopy.daysUnit(effectiveStreakDays)}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-black text-orange-700 tabular-nums shrink-0">
                        {Math.min(todayExercisesDone, dailyGoalTarget)}/{dailyGoalTarget}
                      </span>
                    </div>

                    <div className="py-3 space-y-2">
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                        {isGoalMetToday
                          ? streakCopy.goalDoneToday
                          : streakCopy.goalPendingToday(remainingExercises)}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pt-1">
                        <span>{streakCopy.todayProgress}</span>
                        <span className="text-orange-700 tabular-nums">
                          {flameVisual.nextMilestone
                            ? streakCopy.nextFlame(flameVisual.nextMilestone)
                            : streakCopy.maxFlame}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleNavClick('natijalar')}
                      className="w-full min-h-[38px] rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      {streakCopy.openResults}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Stars Counter (shown for student & parent) */}
            {(role === 'student' || role === 'parent') && (
              <button
                type="button"
                id="header-stars-pill"
                onClick={() => handleNavClick('natijalar')}
                title={t('results.totalStars')}
                className={`inline-flex items-center bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  isSimulatedMobile
                    ? 'gap-0.5 text-[11px] px-1.5 h-8'
                    : 'gap-0.5 sm:gap-1 text-[11px] sm:text-xs px-1.5 sm:px-2.5 h-8 sm:h-9'
                }`}
              >
                <Sparkles
                  className={`${
                    isSimulatedMobile ? 'w-3 h-3' : 'w-3 h-3 sm:w-3.5 sm:h-3.5'
                  } text-amber-500 fill-amber-400 shrink-0`}
                />
                <span>{progress.stars}</span>
                {!isSimulatedMobile && (
                  <span className="hidden 2xl:inline text-[11px] text-amber-700 font-semibold">
                    {t('common.stars')}
                  </span>
                )}
              </button>
            )}

            {/* Sound Toggle (sm+ top bar; available inside mobile drawer on small screens) */}
            <button
              id="header-sound-toggle"
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}
              aria-label={soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}
              className={`${
                isSimulatedMobile ? 'hidden' : 'hidden sm:inline-flex'
              } items-center justify-center w-9 h-9 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                soundEnabled
                  ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Backend Proxy Connection Status Indicator (sm+ top bar) */}
            <div className={`relative shrink-0 ${isSimulatedMobile ? 'hidden' : 'hidden sm:block'}`}>
              <button
                type="button"
                id="header-proxy-status-btn"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'proxy' ? null : 'proxy'))
                }
                aria-expanded={openDropdown === 'proxy'}
                aria-haspopup="dialog"
                aria-label={`${proxyCopy.title}: ${proxyStatusLabel}${
                  proxyHealth.httpStatus ? ` (HTTP ${proxyHealth.httpStatus})` : ''
                }`}
                title={`${proxyCopy.title}: ${proxyStatusLabel}${
                  proxyHealth.httpStatus ? ` (HTTP ${proxyHealth.httpStatus})` : ''
                }`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  proxyHealth.status === 'connected'
                    ? 'bg-emerald-50/80 hover:bg-emerald-100 border-emerald-200 focus-visible:ring-emerald-400'
                    : isProxyError
                      ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 focus-visible:ring-rose-400'
                      : 'bg-amber-50/70 hover:bg-amber-100 border-amber-200 focus-visible:ring-amber-400'
                }`}
              >
                <span className="relative flex h-2.5 w-2.5">
                  {isProxyError && (
                    <span
                      aria-hidden="true"
                      className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                      proxyHealth.status === 'connected'
                        ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]'
                        : isProxyError
                          ? 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.55)]'
                          : 'bg-amber-400 animate-pulse'
                    }`}
                  />
                </span>
              </button>

              {openDropdown === 'proxy' && (
                <div
                  id="header-proxy-status-popover"
                  role="dialog"
                  aria-label={proxyCopy.title}
                  className={`absolute right-0 mt-2 w-72 bg-white rounded-2xl border shadow-xl p-4 z-50 ${
                    isProxyError ? 'border-rose-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          proxyHealth.status === 'connected'
                            ? 'bg-emerald-500'
                            : isProxyError
                              ? 'bg-rose-500'
                              : 'bg-amber-400 animate-pulse'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-slate-500 truncate">
                          {proxyCopy.title}
                        </div>
                        <div
                          className={`text-sm font-black leading-tight ${
                            proxyHealth.status === 'connected'
                              ? 'text-emerald-700'
                              : isProxyError
                                ? 'text-rose-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {proxyStatusLabel}
                        </div>
                      </div>
                    </div>

                    {proxyHealth.httpStatus !== null && (
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold tabular-nums shrink-0 ${
                          proxyHealth.status === 'connected'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        HTTP {proxyHealth.httpStatus}
                      </span>
                    )}
                  </div>

                  <div className="py-3 space-y-2.5">
                    <p
                      className={`text-xs font-semibold leading-relaxed ${
                        proxyHealth.status === 'blocked_403'
                          ? 'text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-2.5'
                          : 'text-slate-600'
                      }`}
                    >
                      {proxyStatusDescription}
                    </p>

                    <div className="space-y-1.5 text-[11px] bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500">{proxyCopy.endpointLabel}</span>
                        <code className="font-mono font-bold text-slate-800">/api/health</code>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500">{proxyCopy.statusCodeLabel}</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {proxyHealth.httpStatus !== null
                            ? `HTTP ${proxyHealth.httpStatus}`
                            : proxyHealth.errorKind === 'timeout'
                              ? 'TIMEOUT'
                              : proxyHealth.errorKind === 'network'
                                ? 'NETWORK_ERR'
                                : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500">{proxyCopy.latencyLabel}</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {proxyHealth.latencyMs !== null ? `${proxyHealth.latencyMs} ms` : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-500">{proxyCopy.lastCheckedLabel}</span>
                        <span className="font-bold text-slate-800 tabular-nums">
                          {proxyHealth.checkedAt ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] font-medium text-slate-400 text-center">
                      {proxyCopy.autoPollHint}
                    </div>
                  </div>

                  <button
                    type="button"
                    id="header-proxy-retry-btn"
                    disabled={isRetryingProxy}
                    onClick={() => void checkBackendProxy(true)}
                    className={`w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-60 ${
                      isProxyError
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRetryingProxy ? 'animate-spin' : ''}`} />
                    <span>{isRetryingProxy ? proxyCopy.retrying : proxyCopy.retry}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Authenticated User Profile Button (Desktop lg+) */}
            {!isSimulatedMobile && !isGuest && (
              <button
                type="button"
                id="header-user-profile-btn"
                onClick={() => {
                  setOpenDropdown(null);
                  if (onOpenProfile) {
                    onOpenProfile();
                  } else {
                    handleNavClick(getProfileTargetView());
                  }
                }}
                title={`${currentUser.name} — ${roleLabels[role]}`}
                aria-label={`${currentUser.name} — ${roleLabels[role]}`}
                className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 cursor-pointer shrink-0 text-left group"
              >
                <div className="w-8 h-8 rounded-full bg-sky-100 border border-sky-300 group-hover:border-amber-400 group-hover:bg-amber-50 flex items-center justify-center text-sm font-bold text-sky-700 shrink-0 transition-colors">
                  {currentUser.avatar}
                </div>
                <div className="hidden 2xl:block max-w-[120px]">
                  <span className="font-bold text-slate-800 block leading-tight text-xs truncate group-hover:text-amber-700">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] text-slate-500 block truncate">
                    {roleLabels[role]}
                  </span>
                </div>
              </button>
            )}

            {/* Authenticated Mobile / Simulated-Mobile Profile Avatar Trigger */}
            {!isGuest && (
              <button
                type="button"
                id="header-mobile-profile-btn"
                onClick={() => {
                  setOpenDropdown(null);
                  setMobileMenuOpen(false);
                  if (onOpenProfile) {
                    onOpenProfile();
                  } else {
                    handleNavClick(getProfileTargetView());
                  }
                }}
                title={`${currentUser.name} — ${roleLabels[role]}`}
                aria-label={`${currentUser.name} — ${roleLabels[role]}`}
                className={`${
                  isSimulatedMobile
                    ? 'inline-flex w-8 h-8 text-sm'
                    : 'inline-flex lg:hidden w-8 h-8 sm:w-10 sm:h-10 text-sm sm:text-base'
                } items-center justify-center rounded-full bg-sky-100 hover:bg-amber-50 border border-sky-300 hover:border-amber-400 shrink-0 cursor-pointer transition-colors`}
              >
                {currentUser.avatar}
              </button>
            )}

            {/* Hamburger Menu Button */}
            <button
              type="button"
              id="header-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t('common.close') : t('nav.more')}
              className={`inline-flex items-center justify-center rounded-xl transition-colors cursor-pointer border shrink-0 ${
                isSimulatedMobile
                  ? 'w-9 h-9'
                  : 'lg:hidden w-9 h-9 sm:min-w-[42px] sm:min-h-[42px]'
              } ${
                mobileMenuOpen
                  ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
              }`}
            >
              {mobileMenuOpen ? (
                <X className={isSimulatedMobile ? 'w-4 h-4' : 'w-4 h-4 sm:w-5 sm:h-5'} />
              ) : (
                <Menu className={isSimulatedMobile ? 'w-4 h-4' : 'w-4 h-4 sm:w-5 sm:h-5'} />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile & Tablet Drawer */}
        {mobileMenuOpen && (
          <div
            className={`${
              isSimulatedMobile ? '' : 'lg:hidden'
            } border-t border-amber-100 py-4 space-y-4 max-h-[calc(100dvh-7.5rem)] overflow-y-auto`}
          >
            {/* Mobile Account Row */}
            <div className="flex items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
              {isGuest ? (
                <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">{t('app.guestStudent')}</div>
                    <div className="text-[11px] text-slate-500">
                      {t('auth.welcomeSubtitle')}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onOpenLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenLogin();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        {t('nav.login')}
                      </button>
                    )}
                    {onOpenRegister && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenRegister();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        {t('nav.register')}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    id="mobile-drawer-profile-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (onOpenProfile) {
                        onOpenProfile();
                      } else {
                        handleNavClick(getProfileTargetView());
                      }
                    }}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-full bg-sky-100 border border-sky-300 group-hover:border-amber-400 flex items-center justify-center text-base shrink-0">
                      {currentUser.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate group-hover:text-amber-700">
                        {currentUser.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {roleLabels[role]} · {currentUser.email}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {onLogout && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onLogout();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-rose-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    )}

                    {onToggleViewMode && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleViewMode(viewMode === 'desktop' ? 'mobile' : 'desktop');
                          setMobileMenuOpen(false);
                        }}
                        className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-amber-100 text-amber-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        {viewMode === 'mobile' ? (
                          <>
                            <Monitor className="w-3.5 h-3.5" />
                            <span>{t('nav.desktopView')}</span>
                          </>
                        ) : (
                          <>
                            <Smartphone className="w-3.5 h-3.5" />
                            <span>{t('nav.mobileView')}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Mobile Drawer Sound Toggle (replaces top-bar sound button on narrow mobile screens) */}
            <div className={`${isSimulatedMobile ? 'flex' : 'flex sm:hidden'} items-center gap-2`}>
              <button
                type="button"
                id="mobile-drawer-sound-toggle"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                className={`flex-1 flex items-center justify-between gap-2.5 min-h-[44px] px-3.5 py-2 rounded-2xl border text-xs font-bold transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="truncate">
                    {soundEnabled ? t('nav.soundOn') : t('nav.soundOff')}
                  </span>
                </span>
                <span
                  className={`inline-flex items-center w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
                    soundEnabled ? 'bg-amber-500 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            </div>

            {/* AI Tools Section */}
            {hasAiActions && (
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 block px-0.5">
                  {t('nav.aiHelper')}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {onOpenChatbot && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenChatbot();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2.5 min-h-[44px] p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors text-left cursor-pointer"
                    >
                      <Bot className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold truncate">{t('nav.aiChat')}</div>
                        <div className="text-[10px] text-indigo-100 truncate">{t('nav.aiChatDesc')}</div>
                      </div>
                    </button>
                  )}
                  {onOpenLiveVoice && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenLiveVoice();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2.5 min-h-[44px] p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors text-left cursor-pointer"
                    >
                      <Radio className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold truncate">{t('nav.liveVoice')}</div>
                        <div className="text-[10px] text-emerald-100 truncate">
                          {t('nav.liveVoiceDesc')}
                        </div>
                      </div>
                    </button>
                  )}
                  {onOpenTranscribe && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenTranscribe();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2.5 min-h-[44px] p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-colors text-left cursor-pointer"
                    >
                      <Mic className="w-4 h-4 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold truncate">{t('nav.transcribe')}</div>
                        <div className="text-[10px] text-amber-950/80 truncate">
                          {t('nav.transcribeDesc')}
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Role-Scoped Drawer Navigation */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {role === 'superadmin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('superadmin_dashboard')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'superadmin_dashboard'
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('roles.superadmin')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('kutubxona')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'kutubxona'
                          ? 'bg-amber-700 text-white border-amber-800'
                          : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      <FolderOpen className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.kutubxona')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('chat')}
                      className={`flex items-center justify-between gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'chat'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        <span className="truncate">{t('nav.chat')}</span>
                      </span>
                      {unreadChatCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums shrink-0">
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </span>
                      )}
                    </button>
                  </>
                )}

                {role === 'teacher' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('logoped')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'logoped'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.logoped')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('talaffuz')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'talaffuz'
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                      }`}
                    >
                      <Mic className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.talaffuz')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('kutubxona')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'kutubxona'
                          ? 'bg-amber-700 text-white border-amber-800'
                          : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      <FolderOpen className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.kutubxona')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('chat')}
                      className={`flex items-center justify-between gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'chat'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        <span className="truncate">{t('nav.chat')}</span>
                      </span>
                      {unreadChatCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums shrink-0">
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </span>
                      )}
                    </button>
                  </>
                )}

                {role === 'parent' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('parent_dashboard')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'parent_dashboard'
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                      }`}
                    >
                      <Users className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('roles.parent')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('natijalar')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'natijalar'
                          ? 'bg-purple-600 text-white border-purple-700'
                          : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-50'
                      }`}
                    >
                      <Award className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.natijalar')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('hikoyachalar')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'hikoyachalar'
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                      }`}
                    >
                      <BookText className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.hikoyachalar')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('chat')}
                      className={`flex items-center justify-between gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'chat'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        <span className="truncate">{t('nav.chat')}</span>
                      </span>
                      {unreadChatCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums shrink-0">
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </span>
                      )}
                    </button>
                  </>
                )}

                {role === 'student' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavClick('home')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'home'
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                      }`}
                    >
                      <Home className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.home')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('talaffuz')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'talaffuz'
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                      }`}
                    >
                      <Mic className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.talaffuz')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('hikoyachalar')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'hikoyachalar'
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                      }`}
                    >
                      <BookText className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.hikoyachalar')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('diagnostika')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'diagnostika'
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50'
                      }`}
                    >
                      <Activity className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.diagnostika')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('tovush')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        isExerciseView
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.mashqlar')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('kutubxona')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'kutubxona'
                          ? 'bg-amber-700 text-white border-amber-800'
                          : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                      }`}
                    >
                      <FolderOpen className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.kutubxona')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('natijalar')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'natijalar'
                          ? 'bg-purple-600 text-white border-purple-700'
                          : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-50'
                      }`}
                    >
                      <Award className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.natijalar')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('artikulyatsiya')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'artikulyatsiya'
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50'
                      }`}
                    >
                      <Camera className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.artikulyatsiya')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('tez_aytish')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'tez_aytish'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <Gauge className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.tezAytish')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('reja')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'reja'
                          ? 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                      }`}
                    >
                      <CalendarDays className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.reja')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('dost')}
                      className={`flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'dost'
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                      }`}
                    >
                      <Heart className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t('nav.dost')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('chat')}
                      className={`flex items-center justify-between gap-2 min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold transition-colors text-left border cursor-pointer ${
                        currentView === 'chat'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        <span className="truncate">{t('nav.chat')}</span>
                      </span>
                      {unreadChatCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums shrink-0">
                          {unreadChatCount > 99 ? '99+' : unreadChatCount}
                        </span>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
