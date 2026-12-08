'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { User, UserRole } from '../types';
import {
  AuthCodeRequestResponse,
  AuthStatusResponse,
  RecoverEmailAccountHint,
  bootstrapSuperAdminApi,
  confirmPasswordResetApi,
  fetchAuthStatus,
  loginApi,
  recoverEmailByPhoneApi,
  registerParentApi,
  requestEmailLoginCodeApi,
  requestPasswordResetApi,
  verifyEmailLoginCodeApi,
} from '../services/authApi';
import { AppLanguage, LANGUAGE_OPTIONS, useAppLanguage } from '../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { CountryPhoneInput } from './CountryPhoneInput';
import { audioManager } from '../utils/audio';
import { isSupportedLang } from '../lib/seo';
import {
  CountryDialOption,
  DEFAULT_COUNTRY_ISO2,
  PhoneLang,
  getCountryByIso2,
  validatePhoneValue,
} from '../data/countryDialCodes';
import {
  MessageCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  User as UserIcon,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Database,
  Users,
  UserPlus,
  LogIn,
  KeyRound,
  CheckCircle2,
  RefreshCw,
  Search,
  Sparkles,
  Globe,
} from 'lucide-react';

interface AuthLoginViewProps {
  onAuthenticated: (user: User) => void;
  initialTab?: 'register' | 'login';
  onBackToHome?: () => void;
  contextMessage?: string | null;
}

type LoginMethod = 'password' | 'email_code';
type RecoveryMode = null | 'forgot_password' | 'forgot_email';

const AUTH_LANG_COPY: Record<
  AppLanguage,
  {
    label: string;
    registerNote: string;
    loginNote: string;
  }
> = {
  uz: {
    label: 'Nutq va mashg‘ulotlar tili',
    registerNote:
      'Tanlangan til hisobingizga biriktiriladi — barcha mashqlar, ovozli media va logopedlar shu tilda ishlaydi. Tilni o‘zgartirish uchun tizimdan chiqish kerak.',
    loginNote:
      'Tizimga kirgach hisobingizga biriktirilgan til faollashadi va chiqish qilmaguningizcha o‘zgarmaydi.',
  },
  ru: {
    label: 'Язык речи и занятий',
    registerNote:
      'Выбранный язык закрепляется за аккаунтом — все упражнения, озвучка и логопеды работают на этом языке. Для смены языка потребуется выйти из системы.',
    loginNote:
      'После входа активируется язык, закреплённый за вашим аккаунтом, и сохраняется до выхода из системы.',
  },
  en: {
    label: 'Speech therapy language',
    registerNote:
      'Your selected language is bound to your account — all exercises, voice audio, and therapists match this language. Sign out to switch languages.',
    loginNote:
      'After signing in, your session locks to your account’s bound language until you sign out.',
  },
  kaa: {
    label: 'Сөйлеў ҳәм шынығыўлар тили',
    registerNote:
      'Таңланған тил аккаунтыңызға бириктириледи — барлық шынығыўлар, даўыслы медиа ҳәм логопедлер усы тилде ислейди. Тилди өзгертиў ушын системадан шығыў керек.',
    loginNote:
      'Киргеннен кейин аккаунтыңызға бириктирилген тил иске түседи ҳәм шықпағаныңызша өзгермейди.',
  },
};

export const AuthLoginView: React.FC<AuthLoginViewProps> = ({
  onAuthenticated,
  initialTab = 'register',
  onBackToHome,
  contextMessage,
}) => {
  const { t, lang, setLanguage } = useAppLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const phoneLang: PhoneLang =
    lang === 'ru' || lang === 'en' || lang === 'kaa' ? lang : 'uz';
  const authLangCopy = AUTH_LANG_COPY[lang] || AUTH_LANG_COPY.uz;

  const handleSelectAuthLanguage = (nextLang: AppLanguage) => {
    if (nextLang === lang) return;
    audioManager.stopSpeaking();
    setLanguage(nextLang);
    const parts = (pathname || '').split('/').filter(Boolean);
    if (parts.length > 0 && isSupportedLang(parts[0])) {
      parts[0] = nextLang;
      router.replace(`/${parts.join('/')}`, { scroll: false });
    } else {
      router.replace(`/${nextLang}`, { scroll: false });
    }
  };

  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [activeTab, setActiveTab] = useState<'register' | 'login'>(initialTab);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password');
  const [recoveryMode, setRecoveryMode] = useState<RecoveryMode>(null);

  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Email 6-Digit Code Login State
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpRequested, setOtpRequested] = useState<AuthCodeRequestResponse | null>(null);
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetRequested, setResetRequested] = useState<AuthCodeRequestResponse | null>(null);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [resetDone, setResetDone] = useState(false);

  // Forgot Email (Phone Lookup) State
  const [recoverPhone, setRecoverPhone] = useState('');
  const [recoverCountry, setRecoverCountry] = useState<CountryDialOption>(() =>
    getCountryByIso2(DEFAULT_COUNTRY_ISO2)
  );
  const [recoveredAccounts, setRecoveredAccounts] = useState<RecoverEmailAccountHint[] | null>(
    null
  );

  // Parent Self-Registration Form State (Strictly Parent role)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCountry, setRegCountry] = useState<CountryDialOption>(() =>
    getCountryByIso2(DEFAULT_COUNTRY_ISO2)
  );
  const [showRegPassword, setShowRegPassword] = useState(false);

  // First-Run One-Time SuperAdmin Bootstrap Form State
  const [setupName, setSetupName] = useState('Doston (SuperAdmin)');
  const [setupEmail, setSetupEmail] = useState('doston0210@gmail.com');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [setupCountry, setSetupCountry] = useState<CountryDialOption>(() =>
    getCountryByIso2(DEFAULT_COUNTRY_ISO2)
  );
  const [showSetupPassword, setShowSetupPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    setRecoveryMode(null);
    setErrorMsg(null);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    fetchAuthStatus()
      .then((res) => {
        if (!active) return;
        setStatus(res);
      })
      .catch(() => {
        if (!active) return;
        setStatus({
          needsSuperAdminSetup: false,
          dbMode: 'local-fallback',
          hasEnvSuperAdmin: false,
        });
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Countdown timers for OTP & password reset resend buttons
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResetCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resetCooldown]);

  const getRoleLabel = (role: UserRole): string => {
    if (role === 'superadmin') return t('roles.superadmin');
    if (role === 'teacher') return t('roles.teacher');
    if (role === 'parent') return t('roles.parent');
    return t('roles.student');
  };

  const handleSwitchTab = (tab: 'register' | 'login') => {
    setActiveTab(tab);
    setRecoveryMode(null);
    setErrorMsg(null);
  };

  const handleOpenEmailCodeLogin = (prefillEmail?: string) => {
    setActiveTab('login');
    setRecoveryMode(null);
    setLoginMethod('email_code');
    setErrorMsg(null);
    if (prefillEmail) {
      setOtpEmail(prefillEmail);
    }
  };

  const handleOpenForgotPassword = (prefillEmail?: string) => {
    setActiveTab('login');
    setRecoveryMode('forgot_password');
    setResetDone(false);
    setResetRequested(null);
    setResetCode('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setErrorMsg(null);
    if (prefillEmail) {
      setResetEmail(prefillEmail);
    } else if (email.trim()) {
      setResetEmail(email.trim());
    }
  };

  const handleOpenForgotEmail = () => {
    setActiveTab('login');
    setRecoveryMode('forgot_email');
    setRecoveredAccounts(null);
    setErrorMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const { user } = await loginApi(email.trim(), password, lang);
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kirishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await requestEmailLoginCodeApi(otpEmail.trim(), lang);
      setOtpRequested(res);
      setOtpCooldown(res.cooldownSeconds || 60);
      setOtpCode('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kod yuborishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanCode = otpCode.replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) {
      setErrorMsg(t('auth.invalidCodeError'));
      return;
    }
    setSubmitting(true);
    try {
      const { user } = await verifyEmailLoginCodeApi(otpEmail.trim(), cleanCode, lang);
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kodni tasdiqlashda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestPasswordReset = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await requestPasswordResetApi(resetEmail.trim(), lang);
      setResetRequested(res);
      setResetCooldown(res.cooldownSeconds || 60);
      setResetCode('');
      setResetDone(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Tiklash kodini yuborishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanCode = resetCode.replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) {
      setErrorMsg(t('auth.invalidCodeError'));
      return;
    }
    if (resetNewPassword.length < 6) {
      setErrorMsg(t('auth.passwordMinError'));
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setErrorMsg(t('auth.passwordMismatch'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await confirmPasswordResetApi(
        resetEmail.trim(),
        cleanCode,
        resetNewPassword
      );
      setResetDone(true);
      setEmail(res.email || resetEmail.trim());
    } catch (err: any) {
      setErrorMsg(err?.message || 'Parolni yangilashda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const phoneValidation = validatePhoneValue(recoverPhone, recoverCountry, {
      required: true,
      lang: phoneLang,
    });
    if (!phoneValidation.valid) {
      setErrorMsg(phoneValidation.error);
      return;
    }

    setSubmitting(true);
    try {
      const res = await recoverEmailByPhoneApi(recoverPhone.trim());
      setRecoveredAccounts(res.accounts || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Hisobni qidirishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (regName.trim().length < 2) {
      setErrorMsg(t('auth.nameMinError'));
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg(t('auth.passwordMinError'));
      return;
    }

    // Optional phone: blank is valid, but if entered validate against selected country code
    const phoneValidation = validatePhoneValue(regPhone, regCountry, {
      required: false,
      lang: phoneLang,
    });
    if (!phoneValidation.valid) {
      setErrorMsg(phoneValidation.error);
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await registerParentApi({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        phone: regPhone.trim(),
        preferredLang: lang,
      });
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Ro‘yxatdan o‘tishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const phoneValidation = validatePhoneValue(setupPhone, setupCountry, {
      required: false,
      lang: phoneLang,
    });
    if (!phoneValidation.valid) {
      setErrorMsg(phoneValidation.error);
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await bootstrapSuperAdminApi({
        name: setupName.trim(),
        email: setupEmail.trim(),
        password: setupPassword,
        phone: setupPhone.trim(),
        preferredLang: lang,
      });
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'SuperAdmin hisobini yaratishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const isFirstRunSetup = Boolean(status?.needsSuperAdminSetup);

  const renderDeliveryNotice = (
    delivery: AuthCodeRequestResponse,
    onFillCode: (code: string) => void
  ) => {
    if (delivery.deliveryMode === 'preview' && delivery.previewCode) {
      return (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              {t('auth.previewCodeTitle')}
            </span>
            <span className="text-[11px] font-bold text-amber-700 tabular-nums">
              {delivery.maskedEmail}
            </span>
          </div>
          <p className="text-[11px] font-medium text-amber-800 leading-relaxed">
            {t('auth.previewCodeDesc')}
          </p>
          <div className="flex items-center justify-between gap-3 bg-white border border-amber-200 rounded-xl px-3.5 py-2.5">
            <span className="text-lg font-black tracking-[0.3em] text-amber-900 tabular-nums">
              {delivery.previewCode}
            </span>
            <button
              type="button"
              onClick={() => onFillCode(delivery.previewCode || '')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('auth.fillPreviewCode')}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
        <div>
          <p>{t('auth.codeSentSmtp')}</p>
          <p className="text-[11px] text-emerald-700 mt-0.5 tabular-nums">
            {delivery.maskedEmail}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col justify-center items-center px-3 sm:px-6 py-5 sm:py-10 lg:py-12">
      <div className="w-full max-w-4xl space-y-3.5 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          {onBackToHome ? (
            <button
              type="button"
              id="btn-auth-back-home"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{t('common.backHome')}</span>
            </button>
          ) : (
            <div />
          )}
          <LanguageSwitcher />
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Left Editorial Brand & Role Overview Column */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-5 sm:p-6 lg:p-10 flex flex-col justify-between gap-5 lg:gap-8">
            <div className="space-y-4 lg:space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 flex items-center justify-center text-white shadow-sm shrink-0">
                  <MessageCircle className="w-5 h-5 stroke-[2.5]" />
                </div>
                <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white">
                  Notiq<span className="text-amber-400">-Kids</span>
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="font-display font-black text-xl sm:text-2xl lg:text-3xl leading-tight text-white text-balance">
                  {t('auth.welcomeTitle')}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {t('auth.welcomeSubtitle')}
                </p>
              </div>

              <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-1 gap-3 pt-3 border-t border-slate-800 text-xs">
                <div className="flex items-start gap-2">
                  <span className="text-indigo-400 font-extrabold shrink-0">01.</span>
                  <div>
                    <span className="font-bold text-white block">
                      {t('auth.overviewParentTitle')}
                    </span>
                    <span className="text-slate-400">
                      {t('auth.overviewParentDesc')}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <span className="text-amber-400 font-extrabold shrink-0">02.</span>
                  <div>
                    <span className="font-bold text-white block">
                      {t('auth.overviewStudentTitle')}
                    </span>
                    <span className="text-slate-400">
                      {t('auth.overviewStudentDesc')}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <span className="text-emerald-400 font-extrabold shrink-0">03.</span>
                  <div>
                    <span className="font-bold text-white block">
                      {t('auth.overviewStaffTitle')}
                    </span>
                    <span className="text-slate-400">
                      {t('auth.overviewStaffDesc')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 lg:pt-4 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-400">
              <Database className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>
                NestJS API ·{' '}
                {status?.dbMode === 'mongodb'
                  ? 'MongoDB ulangan'
                  : 'MongoDB / lokal zaxira faol'}
              </span>
            </div>
          </div>

          {/* Right Interactive Auth Form Column */}
          <div className="lg:col-span-7 p-5 sm:p-7 lg:p-10 flex flex-col justify-center">
            {loadingStatus ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
                <span className="text-xs font-semibold">
                  {t('common.loading')}
                </span>
              </div>
            ) : isFirstRunSetup ? (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Birinchi ishga tushirish sozlamasi</span>
                  </div>
                  <h2 className="font-display font-black text-2xl text-slate-900">
                    SuperAdmin hisobini faollashtirish
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Tizimda hali SuperAdmin hisobi yaratilmagan. Bir martalik boshlang‘ich SuperAdmin email va parolingizni belgilab darhol kiring.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleBootstrapSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="setup-fullname"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      {t('auth.nameLabel')}
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="setup-fullname"
                        type="text"
                        required
                        autoComplete="name"
                        value={setupName}
                        onChange={(e) => setSetupName(e.target.value)}
                        placeholder={t('auth.nameLabel')}
                        className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="setup-email"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      {t('auth.emailLabel')}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="setup-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={setupEmail}
                        onChange={(e) => setSetupEmail(e.target.value)}
                        placeholder="doston0210@gmail.com"
                        className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="setup-password"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      {t('auth.passwordLabel')}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="setup-password"
                        type={showSetupPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={setupPassword}
                        onChange={(e) => setSetupPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full min-h-[42px] pl-10 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSetupPassword((v) => !v)}
                        aria-label={showSetupPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                      >
                        {showSetupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <CountryPhoneInput
                    id="setup-phone"
                    label={t('auth.phoneLabel')}
                    optionalTag={t('auth.optionalLabel')}
                    value={setupPhone}
                    onChange={setSetupPhone}
                    onCountryChange={setSetupCountry}
                    required={false}
                  />

                  <button
                    type="submit"
                    id="btn-bootstrap-superadmin"
                    disabled={submitting}
                    className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>SuperAdmin yaratish va kirish</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : recoveryMode === 'forgot_password' ? (
              <div className="space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryMode(null);
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('auth.backToLogin')}</span>
                </button>

                <div className="space-y-1">
                  <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-amber-600 shrink-0" />
                    <span>{t('auth.resetTitle')}</span>
                  </h2>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {t('auth.resetSubtitle')}
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {resetDone ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1.5">
                      <div className="flex items-center gap-2 font-extrabold text-sm">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span>{t('auth.resetSuccessTitle')}</span>
                      </div>
                      <p className="text-xs text-emerald-800">
                        {t('auth.resetSuccessDesc')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryMode(null);
                        setActiveTab('login');
                        setLoginMethod('password');
                        setPassword('');
                        setErrorMsg(null);
                      }}
                      className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>{t('auth.goToLogin')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : !resetRequested ? (
                  <form onSubmit={handleRequestPasswordReset} className="space-y-4">
                    <div>
                      <label
                        htmlFor="reset-email"
                        className="block text-xs font-bold text-slate-700 mb-1.5"
                      >
                        {t('auth.emailLabel')}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reset-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="btn-request-password-reset"
                      disabled={submitting}
                      className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>{t('auth.sendResetCodeButton')}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleConfirmPasswordReset} className="space-y-3.5">
                    {renderDeliveryNotice(resetRequested, (code) => setResetCode(code))}

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="reset-code"
                          className="block text-xs font-bold text-slate-700"
                        >
                          {t('auth.codeLabel')}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setResetRequested(null);
                            setResetCode('');
                            setErrorMsg(null);
                          }}
                          className="text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer"
                        >
                          {t('auth.changeEmail')}
                        </button>
                      </div>
                      <input
                        id="reset-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        required
                        maxLength={6}
                        value={resetCode}
                        onChange={(e) =>
                          setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                        placeholder={t('auth.codePlaceholder')}
                        className="w-full min-h-[44px] px-4 py-2.5 text-center text-lg font-extrabold tracking-[0.35em] tabular-nums bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reset-new-password"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        {t('auth.newPasswordLabel')}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reset-new-password"
                          type={showResetPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete="new-password"
                          value={resetNewPassword}
                          onChange={(e) => setResetNewPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full min-h-[42px] pl-10 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetPassword((v) => !v)}
                          aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                        >
                          {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reset-confirm-password"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        {t('auth.confirmPasswordLabel')}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="reset-confirm-password"
                          type={showResetPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete="new-password"
                          value={resetConfirmPassword}
                          onChange={(e) => setResetConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="btn-confirm-password-reset"
                      disabled={submitting}
                      className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>{t('auth.saveNewPasswordButton')}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        disabled={resetCooldown > 0 || submitting}
                        onClick={() => handleRequestPasswordReset()}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed tabular-nums"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        {resetCooldown > 0
                          ? `${t('auth.resendIn')} ${resetCooldown}s`
                          : t('auth.resendCode')}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : recoveryMode === 'forgot_email' ? (
              <div className="space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryMode(null);
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('auth.backToLogin')}</span>
                </button>

                <div className="space-y-1">
                  <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900 flex items-center gap-2">
                    <Search className="w-5 h-5 text-indigo-600 shrink-0" />
                    <span>{t('auth.recoverEmailTitle')}</span>
                  </h2>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {t('auth.recoverEmailSubtitle')}
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleRecoverEmailSubmit} className="space-y-4">
                  <CountryPhoneInput
                    id="recover-email-phone"
                    label={t('auth.phoneLabel')}
                    value={recoverPhone}
                    onChange={setRecoverPhone}
                    onCountryChange={setRecoverCountry}
                    required={true}
                  />

                  <button
                    type="submit"
                    id="btn-recover-email-submit"
                    disabled={submitting}
                    className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>{t('auth.findAccountButton')}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {recoveredAccounts !== null && (
                  <div className="space-y-3 pt-1">
                    {recoveredAccounts.length === 0 ? (
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600">
                        {t('auth.noAccountFoundByPhone')}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <p className="text-xs font-extrabold text-slate-700">
                          {t('auth.foundAccountsTitle')} ({recoveredAccounts.length})
                        </p>
                        {recoveredAccounts.map((acc, index) => (
                          <div
                            key={`${acc.maskedEmail}-${index}`}
                            className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-black text-slate-900 truncate tabular-nums">
                                {acc.maskedEmail}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-600">
                                {acc.maskedName} · {getRoleLabel(acc.role)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleOpenEmailCodeLogin()}
                                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-[11px] font-bold text-indigo-700 cursor-pointer"
                              >
                                {t('auth.useEmailCodeAction')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenForgotPassword()}
                                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-amber-300 text-[11px] font-bold text-amber-700 cursor-pointer"
                              >
                                {t('auth.useResetPasswordAction')}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {/* Pre-Login / Registration 4-Language Selector (bound to account on sign-up/sign-in) */}
                <div className="space-y-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <Globe className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{authLangCopy.label}</span>
                    </span>
                    <span className="text-[11px] font-bold text-amber-700 tabular-nums">
                      {LANGUAGE_OPTIONS.find((item) => item.code === lang)?.shortCode || 'O‘Z'}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label={authLangCopy.label}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200"
                  >
                    {LANGUAGE_OPTIONS.map((item) => {
                      const active = item.code === lang;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          role="radio"
                          id={`auth-lang-${item.code}`}
                          aria-checked={active}
                          onClick={() => handleSelectAuthLanguage(item.code)}
                          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
                            active
                              ? 'bg-white text-slate-900 shadow-xs border border-amber-300/90'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span className="text-[11px] font-extrabold text-amber-700 shrink-0">
                            {item.shortCode}
                          </span>
                          <span className="truncate">{item.nativeName}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {activeTab === 'register'
                      ? authLangCopy.registerNote
                      : authLangCopy.loginNote}
                  </p>
                </div>

                {/* Primary Segmented Tab Switcher: Sign Up (Parent) | Sign In */}
                <div
                  role="tablist"
                  aria-label={`${t('auth.registerTab')} / ${t('auth.loginTab')}`}
                  className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200"
                >
                  <button
                    type="button"
                    role="tab"
                    id="tab-auth-register"
                    aria-selected={activeTab === 'register'}
                    onClick={() => handleSwitchTab('register')}
                    className={`flex items-center justify-center gap-1.5 min-h-[42px] py-2 px-2 sm:px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      activeTab === 'register'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {t('auth.registerTab')}{' '}
                      <span className="hidden sm:inline">({t('roles.parent')})</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-auth-login"
                    aria-selected={activeTab === 'login'}
                    onClick={() => handleSwitchTab('login')}
                    className={`flex items-center justify-center gap-1.5 min-h-[42px] py-2 px-2 sm:px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      activeTab === 'login'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('auth.loginTab')}</span>
                  </button>
                </div>

                {contextMessage && activeTab === 'register' && (
                  <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-semibold leading-relaxed">
                    {contextMessage}
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {activeTab === 'register' ? (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                        {t('auth.registerTitle')}
                      </h2>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{t('auth.registerRoleHint')}</span>
                      </p>
                    </div>

                    <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                      <div>
                        <label
                          htmlFor="register-fullname"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          {t('auth.nameLabel')}
                        </label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="register-fullname"
                            type="text"
                            required
                            autoComplete="name"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="Dilnoza Karimova"
                            className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="register-email"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          {t('auth.emailLabel')}
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="register-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="otaona@gmail.com"
                            className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="register-password"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          {t('auth.passwordLabel')}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="register-password"
                            type={showRegPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[42px] pl-10 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPassword((v) => !v)}
                            aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                          >
                            {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <CountryPhoneInput
                        id="register-phone"
                        label={t('auth.phoneLabel')}
                        optionalTag={t('auth.optionalLabel')}
                        value={regPhone}
                        onChange={setRegPhone}
                        onCountryChange={setRegCountry}
                        required={false}
                      />

                      <button
                        type="submit"
                        id="btn-register-parent-submit"
                        disabled={submitting}
                        className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <span>{t('auth.registerButton')}</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </form>

                    <div className="pt-1 space-y-2 text-center">
                      <button
                        type="button"
                        id="btn-register-switch-email-code"
                        onClick={() => handleOpenEmailCodeLogin(regEmail.trim())}
                        className="w-full min-h-[40px] py-2 px-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-xs font-bold text-slate-700 hover:text-indigo-700 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>{t('auth.quickEmailCodeFromRegister')}</span>
                      </button>

                      <p className="text-xs text-slate-500">
                        {t('auth.alreadyHaveAccount')}{' '}
                        <button
                          type="button"
                          onClick={() => handleSwitchTab('login')}
                          className="font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
                        >
                          {t('auth.goToLogin')}
                        </button>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                        {t('auth.loginTitle')}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {t('auth.loginSubtitle')}
                      </p>
                    </div>

                    {/* Sub-toggle: Password Login vs 6-Digit Email Code Login */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-50 rounded-xl border border-slate-200">
                      <button
                        type="button"
                        id="btn-login-method-password"
                        onClick={() => {
                          setLoginMethod('password');
                          setErrorMsg(null);
                        }}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                          loginMethod === 'password'
                            ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t('auth.passwordMethodTab')}</span>
                      </button>
                      <button
                        type="button"
                        id="btn-login-method-email-code"
                        onClick={() => {
                          setLoginMethod('email_code');
                          if (!otpEmail && email.trim()) {
                            setOtpEmail(email.trim());
                          }
                          setErrorMsg(null);
                        }}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                          loginMethod === 'email_code'
                            ? 'bg-white text-amber-700 shadow-xs border border-amber-200/80'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t('auth.emailCodeMethodTab')}</span>
                      </button>
                    </div>

                    {loginMethod === 'password' ? (
                      <form onSubmit={handleLoginSubmit} className="space-y-4">
                        <div>
                          <label
                            htmlFor="login-email"
                            className="block text-xs font-bold text-slate-700 mb-1.5"
                          >
                            {t('auth.emailLabel')}
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="login-email"
                              type="email"
                              required
                              autoComplete="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@example.com"
                              className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="login-password"
                            className="block text-xs font-bold text-slate-700 mb-1.5"
                          >
                            {t('auth.passwordLabel')}
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="login-password"
                              type={showPassword ? 'text' : 'password'}
                              required
                              autoComplete="current-password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="••••••••"
                              className="w-full min-h-[42px] pl-10 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((v) => !v)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          id="btn-login-submit"
                          disabled={submitting}
                          className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          {submitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <span>{t('auth.loginButton')}</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </form>
                    ) : !otpRequested ? (
                      <form onSubmit={handleRequestOtp} className="space-y-4">
                        <div>
                          <label
                            htmlFor="otp-login-email"
                            className="block text-xs font-bold text-slate-700 mb-1.5"
                          >
                            {t('auth.emailLabel')}
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="otp-login-email"
                              type="email"
                              required
                              autoComplete="email"
                              value={otpEmail}
                              onChange={(e) => setOtpEmail(e.target.value)}
                              placeholder="name@example.com"
                              className="w-full min-h-[42px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          id="btn-send-email-otp"
                          disabled={submitting}
                          className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          {submitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <span>{t('auth.sendCodeButton')}</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                        {renderDeliveryNotice(otpRequested, (code) => setOtpCode(code))}

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label
                              htmlFor="otp-login-code"
                              className="block text-xs font-bold text-slate-700"
                            >
                              {t('auth.codeLabel')}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setOtpRequested(null);
                                setOtpCode('');
                                setErrorMsg(null);
                              }}
                              className="text-[11px] font-bold text-indigo-700 hover:underline cursor-pointer"
                            >
                              {t('auth.changeEmail')}
                            </button>
                          </div>
                          <input
                            id="otp-login-code"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) =>
                              setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            placeholder={t('auth.codePlaceholder')}
                            className="w-full min-h-[44px] px-4 py-2.5 text-center text-lg font-extrabold tracking-[0.35em] tabular-nums bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                          />
                        </div>

                        <button
                          type="submit"
                          id="btn-verify-email-otp"
                          disabled={submitting}
                          className="w-full min-h-[44px] py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          {submitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <span>{t('auth.verifyCodeLoginButton')}</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>

                        <div className="flex justify-center pt-1">
                          <button
                            type="button"
                            disabled={otpCooldown > 0 || submitting}
                            onClick={() => handleRequestOtp()}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed tabular-nums"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            {otpCooldown > 0
                              ? `${t('auth.resendIn')} ${otpCooldown}s`
                              : t('auth.resendCode')}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Account Recovery Links */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                      <button
                        type="button"
                        id="btn-forgot-password"
                        onClick={() => handleOpenForgotPassword()}
                        className="font-bold text-amber-700 hover:text-amber-900 hover:underline cursor-pointer"
                      >
                        {t('auth.forgotPasswordLink')}
                      </button>
                      <button
                        type="button"
                        id="btn-forgot-email"
                        onClick={handleOpenForgotEmail}
                        className="font-bold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer"
                      >
                        {t('auth.forgotEmailLink')}
                      </button>
                    </div>

                    <p className="text-xs text-slate-500 text-center">
                      <button
                        type="button"
                        onClick={() => handleSwitchTab('register')}
                        className="font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
                      >
                        {t('auth.registerTab')} ({t('roles.parent')})
                      </button>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
