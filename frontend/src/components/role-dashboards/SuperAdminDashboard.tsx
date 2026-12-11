'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { User, UserRole, ViewMode, ResourceItem } from '../../types';
import {
  createUserAccountApi,
  deleteUserApi,
  toggleUserStatusApi,
} from '../../services/authApi';
import {
  fetchLiveSeoAuditApi,
  type FullSeoAuditReport,
} from '../../services/seoAuditApi';
import {
  Users,
  UserCheck,
  GraduationCap,
  Activity,
  Plus,
  Trash2,
  Search,
  X,
  BookOpen,
  TrendingUp,
  BarChart2,
  Link as LinkIcon,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Globe,
} from 'lucide-react';

import { LANGUAGE_OPTIONS, getLanguageOption, useAppLanguage } from '../../i18n';
import type { AppLanguage } from '../../i18n/types';
import { getResourcesByLang, getTargetSoundsMeta } from '../../data/contentRegistry';
import { CountryPhoneInput } from '../CountryPhoneInput';
import { LogopedRelationsWorkspace } from './LogopedRelationsWorkspace';
import { LivePulseDot, SeoMonitorPanel, SeoSummaryCard } from './SeoMonitorWidget';

interface SuperAdminDashboardProps {
  users: User[];
  currentUser: User;
  onRefreshUsers: () => Promise<void>;
  resources: ResourceItem[];
  onNavigate: (view: ViewMode) => void;
}

const ADMIN_COPY: Record<AppLanguage, {
  refresh: string;
  addUser: string;
  tabUsers: string;
  tabStats: string;
  tabRelations: string;
  tabResources: string;
  tabSeo: string;
  searchPlaceholder: string;
  allRoles: string;
  noUsersFound: string;
  youTag: string;
  phone: string;
  orgGrade: string;
  active: string;
  inactive: string;
  confirm: string;
  cancel: string;
  delete: string;
  colUser: string;
  colRole: string;
  colPhone: string;
  colOrg: string;
  colStatus: string;
  colActions: string;
  studentsCount: string;
  teachersCount: string;
  parentsCount: string;
  adminsCount: string;
  hierarchyTitle: string;
  soundMasteryTitle: string;
  linkHeading: string;
  linkSub: string;
  selectStudent: string;
  selectTeacher: string;
  chooseOption: string;
  saveLink: string;
  currentLinks: string;
  assignedStudentsLabel: string;
  peopleUnit: string;
  resourcesHeading: string;
  resourcesSub: string;
  openLibrary: string;
  soundSuffix: string;
  modalTitle: string;
  modalSub: string;
  fullName: string;
  selectRole: string;
  email: string;
  password: string;
  createBtn: string;
}> = {
  uz: {
    refresh: 'Yangilash',
    addUser: 'Foydalanuvchi qo‘shish',
    tabUsers: 'Foydalanuvchilar',
    tabStats: 'Statistika',
    tabRelations: 'Biriktirishlar (Logoped - O‘quvchi)',
    tabResources: 'O‘quv Resurslari',
    tabSeo: 'SEO Monitor',
    searchPlaceholder: 'Ism, email yoki telefon bo‘yicha qidirish...',
    allRoles: 'Barchasi',
    noUsersFound: 'Hozircha bu filtr bo‘yicha foydalanuvchi topilmadi.',
    youTag: '(Siz)',
    phone: 'Telefon',
    orgGrade: 'Muassasa / Sinf',
    active: 'Faol',
    inactive: 'Nofaol',
    confirm: 'Tasdiqlash',
    cancel: 'Bekor',
    delete: 'O‘chirish',
    colUser: 'Foydalanuvchi',
    colRole: 'Rol',
    colPhone: 'Telefon raqami',
    colOrg: 'Muassasa / Sinf',
    colStatus: 'Holat',
    colActions: 'Amallar',
    studentsCount: 'O‘quvchilar soni',
    teachersCount: 'Logoped va Ustozlar',
    parentsCount: 'Ota-onalar',
    adminsCount: 'SuperAdminlar',
    hierarchyTitle: 'Rollar iyerarxiyasi qoidalari',
    soundMasteryTitle: 'Tovushlar bo‘yicha umumiy o‘zlashtirish',
    linkHeading: 'O‘quvchini Logopedga biriktirish',
    linkSub: 'O‘quvchilar o‘zlariga biriktirilgan logoped tomonidan nazorat qilinadi.',
    selectStudent: 'O‘quvchini tanlang:',
    selectTeacher: 'Logoped / Ustozni tanlang:',
    chooseOption: 'Tanlang...',
    saveLink: 'Biriktirishni saqlash',
    currentLinks: 'Hozirgi biriktirishlar:',
    assignedStudentsLabel: 'Biriktirilgan o‘quvchilar:',
    peopleUnit: 'nafar',
    resourcesHeading: 'O‘quv bazasi resurslari',
    resourcesSub: 'Tizimdagi barcha rasmli, audioli va interaktiv mashqlar',
    openLibrary: 'Kutubxonani ochish',
    soundSuffix: 'tovushi',
    modalTitle: 'Yangi foydalanuvchi qo‘shish',
    modalSub: 'Yaratilgan email va parol orqali foydalanuvchi o‘z roliga kiradi',
    fullName: 'To‘liq ismi:',
    selectRole: 'Rolni tanlang:',
    email: 'Email manzili:',
    password: 'Parol:',
    createBtn: 'Yaratish',
  },
  ru: {
    refresh: 'Обновить',
    addUser: 'Добавить пользователя',
    tabUsers: 'Пользователи',
    tabStats: 'Статистика',
    tabRelations: 'Привязки (Логопед — Ученик)',
    tabResources: 'Учебные ресурсы',
    tabSeo: 'SEO Монитор',
    searchPlaceholder: 'Поиск по имени, email или телефону...',
    allRoles: 'Все',
    noUsersFound: 'По этому фильтру пользователи не найдены.',
    youTag: '(Вы)',
    phone: 'Телефон',
    orgGrade: 'Школа / Класс',
    active: 'Активен',
    inactive: 'Неактивен',
    confirm: 'Подтвердить',
    cancel: 'Отмена',
    delete: 'Удалить',
    colUser: 'Пользователь',
    colRole: 'Роль',
    colPhone: 'Телефон',
    colOrg: 'Учреждение / Класс',
    colStatus: 'Статус',
    colActions: 'Действия',
    studentsCount: 'Учеников',
    teachersCount: 'Логопеды и педагоги',
    parentsCount: 'Родители',
    adminsCount: 'Суперадмины',
    hierarchyTitle: 'Иерархия ролей системы',
    soundMasteryTitle: 'Общее освоение звуков',
    linkHeading: 'Привязка ученика к логопеду',
    linkSub: 'Каждый ученик наблюдается своим закреплённым логопедом.',
    selectStudent: 'Выберите ученика:',
    selectTeacher: 'Выберите логопеда / педагога:',
    chooseOption: 'Выбрать...',
    saveLink: 'Сохранить привязку',
    currentLinks: 'Текущие привязки:',
    assignedStudentsLabel: 'Закреплённые ученики:',
    peopleUnit: 'уч.',
    resourcesHeading: 'Учебная база ресурсов',
    resourcesSub: 'Все карточки, аудио-сказки и интерактивные упражнения',
    openLibrary: 'Открыть библиотеку',
    soundSuffix: 'звук',
    modalTitle: 'Добавить нового пользователя',
    modalSub: 'Пользователь сможет войти в свой кабинет по email и паролю',
    fullName: 'Полное имя:',
    selectRole: 'Выберите роль:',
    email: 'Email адрес:',
    password: 'Пароль:',
    createBtn: 'Создать',
  },
  en: {
    refresh: 'Refresh',
    addUser: 'Add User',
    tabUsers: 'Users',
    tabStats: 'Statistics',
    tabRelations: 'Assignments (Therapist - Student)',
    tabResources: 'Learning Resources',
    tabSeo: 'SEO Monitor',
    searchPlaceholder: 'Search by name, email, or phone...',
    allRoles: 'All',
    noUsersFound: 'No users found matching this filter.',
    youTag: '(You)',
    phone: 'Phone',
    orgGrade: 'School / Grade',
    active: 'Active',
    inactive: 'Inactive',
    confirm: 'Confirm',
    cancel: 'Cancel',
    delete: 'Delete',
    colUser: 'User',
    colRole: 'Role',
    colPhone: 'Phone',
    colOrg: 'School / Grade',
    colStatus: 'Status',
    colActions: 'Actions',
    studentsCount: 'Total Students',
    teachersCount: 'Therapists & Teachers',
    parentsCount: 'Parents',
    adminsCount: 'SuperAdmins',
    hierarchyTitle: 'Role Hierarchy Rules',
    soundMasteryTitle: 'Overall Sound Mastery',
    linkHeading: 'Link Student to Therapist',
    linkSub: 'Students are monitored in real time by their assigned therapist.',
    selectStudent: 'Select student:',
    selectTeacher: 'Select therapist / teacher:',
    chooseOption: 'Select...',
    saveLink: 'Save Link',
    currentLinks: 'Current Assignments:',
    assignedStudentsLabel: 'Assigned students:',
    peopleUnit: 'students',
    resourcesHeading: 'Learning Resource Library',
    resourcesSub: 'All visual cards, audio stories, and interactive speech exercises',
    openLibrary: 'Open Library',
    soundSuffix: 'sound',
    modalTitle: 'Add New User',
    modalSub: 'The user can sign in with this email and password',
    fullName: 'Full name:',
    selectRole: 'Select role:',
    email: 'Email address:',
    password: 'Password:',
    createBtn: 'Create',
  },
  kaa: {
    refresh: 'Жаңалаў',
    addUser: 'Пайдаланыўшы қосыў',
    tabUsers: 'Пайдаланыўшылар',
    tabStats: 'Статистика',
    tabRelations: 'Бириктириўлер (Логопед - Оқыўшы)',
    tabResources: 'Оқыў ресурслары',
    tabSeo: 'SEO Монитор',
    searchPlaceholder: 'Аты, email ямаса телефон бойынша излеў...',
    allRoles: 'Барлығы',
    noUsersFound: 'Бул фильтр бойынша пайдаланыўшы табылмады.',
    youTag: '(Сиз)',
    phone: 'Телефон',
    orgGrade: 'Мәкеме / Класс',
    active: 'Белсенди',
    inactive: 'Белсенди емес',
    confirm: 'Тастыйықлаў',
    cancel: 'Бийкар',
    delete: 'Өшириў',
    colUser: 'Пайдаланыўшы',
    colRole: 'Роль',
    colPhone: 'Телефон номери',
    colOrg: 'Мәкеме / Класс',
    colStatus: 'Жағдай',
    colActions: 'Әмеллер',
    studentsCount: 'Оқыўшылар саны',
    teachersCount: 'Логопед ҳәм Устазлар',
    parentsCount: 'Ата-аналар',
    adminsCount: 'SuperAdminлер',
    hierarchyTitle: 'Роллер иерархиясы қағыйдалары',
    soundMasteryTitle: 'Сеслер бойынша улыўма өзлестириў',
    linkHeading: 'Оқыўшыны Логопедке бириктириў',
    linkSub: 'Оқыўшылар өзлерине бириктирилген логопед тәрепинен қадағаланады.',
    selectStudent: 'Оқыўшыны таңлаң:',
    selectTeacher: 'Логопед / Устазды таңлаң:',
    chooseOption: 'Таңлаң...',
    saveLink: 'Бириктириўди сақлаў',
    currentLinks: 'Ҳәзирги бириктириўлер:',
    assignedStudentsLabel: 'Бириктирилген оқыўшылар:',
    peopleUnit: 'оқыўшы',
    resourcesHeading: 'Оқыў базасы ресурслары',
    resourcesSub: 'Системадағы барлық сүўретли, аудиолы ҳәм интерактив шынығыўлар',
    openLibrary: 'Китапхананы ашыў',
    soundSuffix: 'сеси',
    modalTitle: 'Жаңа пайдаланыўшы қосыў',
    modalSub: 'Жаратылған email ҳәм пароль арқалы пайдаланыўшы өз ролине киреди',
    fullName: 'Толық аты:',
    selectRole: 'Рольди таңлаң:',
    email: 'Email мәнзили:',
    password: 'Пароль:',
    createBtn: 'Жаратыў',
  },
};

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  users,
  currentUser,
  onRefreshUsers,
  resources,
  onNavigate,
}) => {
  const { lang, t } = useAppLanguage();
  const copy = ADMIN_COPY[lang];
  const targetSoundsMeta = getTargetSoundsMeta(lang);
  const localizedResources = lang === 'uz' && resources.length > 0 ? resources : getResourcesByLang(lang);
  const ROLE_LABELS: Record<UserRole, string> = {
    superadmin: t('roles.superadmin'),
    teacher: t('roles.teacher'),
    student: t('roles.student'),
    parent: t('roles.parent'),
  };

  const LANG_UI_COPY: Record<
    AppLanguage,
    {
      allLanguages: string;
      colLang: string;
      speechLangLabel: string;
      speechLangHint: string;
      langFilterLabel: string;
      matchingTeachersHint: (langName: string) => string;
    }
  > = {
    uz: {
      allLanguages: 'Barcha tillar',
      colLang: 'Nutq tili',
      speechLangLabel: 'Nutq va faoliyat tili:',
      speechLangHint:
        'Logoped va o‘quvchilar shu tilda ishlaydi; ota-onalar faqat o‘z tilidagi logopedlarni ko‘radi.',
      langFilterLabel: 'Til bo‘yicha filtrlash',
      matchingTeachersHint: (langName) => `Faqat ${langName} tilidagi logopedlar ko‘rsatilmoqda`,
    },
    ru: {
      allLanguages: 'Все языки',
      colLang: 'Язык речи',
      speechLangLabel: 'Язык речи и работы:',
      speechLangHint:
        'Логопеды и ученики работают на этом языке; родители видят только логопедов своего языка.',
      langFilterLabel: 'Фильтр по языку',
      matchingTeachersHint: (langName) => `Показаны логопеды для языка: ${langName}`,
    },
    en: {
      allLanguages: 'All languages',
      colLang: 'Language',
      speechLangLabel: 'Speech therapy language:',
      speechLangHint:
        'Therapists and students operate in this language; parents see only therapists matching their language.',
      langFilterLabel: 'Filter by language',
      matchingTeachersHint: (langName) => `Showing therapists matching ${langName}`,
    },
    kaa: {
      allLanguages: 'Барлық тиллер',
      colLang: 'Сөйлеў тили',
      speechLangLabel: 'Сөйлеў ҳәм жумыс тили:',
      speechLangHint:
        'Логопедлер ҳәм оқыўшылар усы тилде ислейди; ата-аналар тек өз тилиндеги логопедлерди көреди.',
      langFilterLabel: 'Тил бойынша фильтр',
      matchingTeachersHint: (langName) => `Тек ${langName} тилиндеги логопедлер көрсетилмекте`,
    },
  };
  const langCopy = LANG_UI_COPY[lang] || LANG_UI_COPY.uz;

  const [activeTab, setActiveTab] = useState<'users' | 'stats' | 'relations' | 'resources' | 'seo'>('users');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<'all' | AppLanguage>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Real-Time 4-Language SEO Monitor state
  const [seoReport, setSeoReport] = useState<FullSeoAuditReport | null>(null);
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoError, setSeoError] = useState<string | null>(null);
  const [seoAutoRefresh, setSeoAutoRefresh] = useState(true);
  const [seoCountdown, setSeoCountdown] = useState(30);
  const seoInFlightRef = useRef(false);

  const runLiveSeoCheck = useCallback(async () => {
    if (seoInFlightRef.current) return;
    seoInFlightRef.current = true;
    setSeoLoading(true);
    setSeoError(null);
    try {
      const data = await fetchLiveSeoAuditApi();
      setSeoReport(data);
      setSeoCountdown(30);
    } catch (err: any) {
      setSeoError(err?.message || 'SEO audit request failed');
    } finally {
      setSeoLoading(false);
      seoInFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    if ((activeTab === 'stats' || activeTab === 'seo') && !seoReport && !seoLoading) {
      void runLiveSeoCheck();
    }
  }, [activeTab, seoReport, seoLoading, runLiveSeoCheck]);

  useEffect(() => {
    if (!seoAutoRefresh || activeTab !== 'seo') return;
    const timer = window.setInterval(() => {
      setSeoCountdown((prev) => {
        if (prev <= 1) {
          void runLiveSeoCheck();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [seoAutoRefresh, activeTab, runLiveSeoCheck]);

  // Feedback banner
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // Add User Modal State (SuperAdmin can create: teacher, student, superadmin)
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<'teacher' | 'student' | 'superadmin'>('teacher');
  const [newUserLang, setNewUserLang] = useState<AppLanguage>(lang);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserOrg, setNewUserOrg] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Derived counts
  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalTeachers = users.filter((u) => u.role === 'teacher').length;
  const totalParents = users.filter((u) => u.role === 'parent').length;
  const totalAdmins = users.filter((u) => u.role === 'superadmin').length;

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefreshUsers();
    } catch (err: any) {
      showNotice('error', err?.message || 'Ro‘yxatni yangilab bo‘lmadi');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggleUserStatus = async (id: string) => {
    setBusyUserId(id);
    setFeedback(null);
    try {
      const updated = await toggleUserStatusApi(id);
      await onRefreshUsers();
      showNotice(
        'success',
        `${updated.name} holati «${updated.status === 'active' ? 'Faol' : 'Nofaol'}» qilib o‘zgartirildi.`
      );
    } catch (err: any) {
      showNotice('error', err?.message || 'Foydalanuvchi holatini o‘zgartirishda xatolik');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setBusyUserId(id);
    setFeedback(null);
    try {
      await deleteUserApi(id);
      setConfirmDeleteId(null);
      await onRefreshUsers();
      showNotice('success', 'Foydalanuvchi bazadan o‘chirildi.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Foydalanuvchini o‘chirishda xatolik');
    } finally {
      setBusyUserId(null);
    }
  };

  const resetModalForm = () => {
    setNewUserName('');
    setNewUserRole('teacher');
    setNewUserLang(lang);
    setNewUserEmail('');
    setNewUserPassword('');
    setShowNewPassword(false);
    setNewUserPhone('');
    setNewUserOrg('');
    setModalError(null);
  };

  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!newUserName.trim()) {
      setModalError('To‘liq ismni kiriting');
      return;
    }
    if (!newUserEmail.trim()) {
      setModalError('Email manzilini kiriting');
      return;
    }
    if (newUserPassword.length < 6) {
      setModalError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      return;
    }

    setIsCreating(true);
    try {
      const created = await createUserAccountApi({
        name: newUserName.trim(),
        role: newUserRole,
        preferredLang: newUserLang,
        email: newUserEmail.trim(),
        password: newUserPassword,
        phone: newUserPhone.trim(),
        organization: newUserOrg.trim(),
      });
      await onRefreshUsers();
      setShowAddUserModal(false);
      resetModalForm();
      if (activeTab !== 'relations') {
        setActiveTab('users');
      }
      const createdLangOpt = getLanguageOption(created.preferredLang || newUserLang);
      showNotice(
        'success',
        `«${created.name}» (${ROLE_LABELS[created.role]} · ${createdLangOpt.nativeName}) yaratildi. Endi ${created.email} orqali o‘z roliga kirishi mumkin.`
      );
    } catch (err: any) {
      setModalError(err?.message || 'Foydalanuvchi yaratishda xatolik yuz berdi');
    } finally {
      setIsCreating(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (langFilter !== 'all') {
      const userLang: AppLanguage = u.preferredLang || 'uz';
      if (userLang !== langFilter) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-4 sm:p-6 lg:p-8 rounded-3xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-rose-600/30 border border-rose-500/40 text-rose-400 flex items-center justify-center text-2xl sm:text-3xl shrink-0">
            👑
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shrink-0">
                SuperAdmin
              </span>
              <span className="text-xs text-rose-200 truncate max-w-full">{currentUser.email}</span>
            </div>
            <h1 className="font-display font-black text-lg sm:text-xl lg:text-2xl mt-1 leading-snug">
              {t('dashboards.superadminTitle')}
            </h1>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              {t('dashboards.superadminSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer border border-white/20 whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{copy.refresh}</span>
          </button>
          <button
            type="button"
            id="btn-superadmin-add-user"
            onClick={() => {
              resetModalForm();
              setShowAddUserModal(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[40px] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">{copy.addUser}</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 p-3.5 rounded-2xl border text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-start gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Xabarni yopish"
            className="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 flex items-center gap-1 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'users' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>{copy.tabUsers} ({users.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'stats' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BarChart2 className="w-4 h-4 shrink-0" />
          <span>{copy.tabStats}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('relations')}
          className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'relations' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <LinkIcon className="w-4 h-4 shrink-0" />
          <span>{copy.tabRelations}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('resources')}
          className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'resources' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>{copy.tabResources} ({localizedResources.length})</span>
        </button>
        <button
          type="button"
          id="tab-superadmin-seo"
          onClick={() => setActiveTab('seo')}
          className={`px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'seo' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe className="w-4 h-4 shrink-0" />
          <span>{copy.tabSeo}</span>
          {seoReport && (
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-black px-1.5 py-0.5 rounded-md tabular-nums ${
                seoReport.overallStatus === 'pass'
                  ? activeTab === 'seo'
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'bg-emerald-100 text-emerald-800'
                  : seoReport.overallStatus === 'warn'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}
            >
              <LivePulseDot status={seoReport.overallStatus} size="xs" />
              <span>{seoReport.overallScore}%</span>
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="bg-white p-4 sm:p-5 lg:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 sm:space-y-5">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative w-full md:w-72 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto pb-0.5">
              {(['all', 'superadmin', 'teacher', 'student', 'parent'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    roleFilter === r ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r === 'all' ? copy.allRoles : ROLE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>

          {/* Language Cohort Filter Bar */}
          <div
            role="group"
            aria-label={langCopy.langFilterLabel}
            className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100"
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
              <Globe className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{langCopy.colLang}:</span>
            </span>
            <button
              type="button"
              onClick={() => setLangFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                langFilter === 'all'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {langCopy.allLanguages} ({users.length})
            </button>
            {LANGUAGE_OPTIONS.map((opt) => {
              const count = users.filter((u) => (u.preferredLang || 'uz') === opt.code).length;
              const active = langFilter === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLangFilter(opt.code)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {opt.shortCode} · {opt.nativeName} ({count})
                </button>
              );
            })}
          </div>

          {/* Mobile & sm Card View (<md) — zero horizontal overflow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
            {filteredUsers.length === 0 ? (
              <div className="col-span-full p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                Hozircha bu filtr bo‘yicha foydalanuvchi topilmadi. «Foydalanuvchi qo‘shish» tugmasini bosing.
              </div>
            ) : (
              filteredUsers.map((u) => {
                const isSelf = u.id === currentUser.id;
                const isBusy = busyUserId === u.id;
                return (
                  <div
                    key={u.id}
                    className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0" aria-hidden="true">
                          {u.avatar}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-slate-900 truncate">
                            {u.name}
                            {isSelf && (
                              <span className="ml-1 text-[10px] font-bold text-rose-600">(Siz)</span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] whitespace-nowrap shrink-0 ${
                          u.role === 'superadmin'
                            ? 'bg-rose-100 text-rose-800'
                            : u.role === 'teacher'
                              ? 'bg-emerald-100 text-emerald-800'
                              : u.role === 'student'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {ROLE_LABELS[u.role]}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100">
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-semibold">{langCopy.colLang}</span>
                        <span className="font-bold text-slate-800 truncate block">
                          {getLanguageOption(u.preferredLang || 'uz').shortCode} · {getLanguageOption(u.preferredLang || 'uz').nativeName}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-semibold">Telefon</span>
                        <span className="font-semibold tabular-nums truncate block">{u.phone || '—'}</span>
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] text-slate-400 font-semibold">Muassasa / Sinf</span>
                        <span className="font-semibold truncate block">{u.organization || '—'}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isSelf || isBusy}
                        onClick={() => handleToggleUserStatus(u.id)}
                        className={`px-3 py-1.5 min-h-[36px] rounded-xl font-bold text-[11px] transition-colors ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        } ${isSelf ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {u.status === 'active' ? '● Faol' : '○ Nofaol'}
                      </button>

                      {!isSelf &&
                        (confirmDeleteId === u.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleConfirmDelete(u.id)}
                              className="px-3 py-1.5 min-h-[36px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                            >
                              Tasdiqlash
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 min-h-[36px] rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[11px] cursor-pointer"
                            >
                              Bekor
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(u.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>O‘chirish</span>
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Tablet (md) & Desktop (lg) Table View */}
          <div className="hidden md:block overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-black">
                <tr>
                  <th className="p-2.5 lg:p-3">{copy.colUser}</th>
                  <th className="p-2.5 lg:p-3">{copy.colRole}</th>
                  <th className="p-2.5 lg:p-3">{langCopy.colLang}</th>
                  <th className="p-2.5 lg:p-3">{copy.colPhone}</th>
                  <th className="p-2.5 lg:p-3 hidden lg:table-cell">{copy.colOrg}</th>
                  <th className="p-2.5 lg:p-3">{copy.colStatus}</th>
                  <th className="p-2.5 lg:p-3 text-right">{copy.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      {copy.noUsersFound}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    const isBusy = busyUserId === u.id;
                    const userLangOpt = getLanguageOption(u.preferredLang || 'uz');
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-2.5 lg:p-3">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl shrink-0" aria-hidden="true">
                              {u.avatar}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[180px] lg:max-w-none">
                                {u.name}
                                {isSelf && (
                                  <span className="ml-1.5 text-[10px] font-bold text-rose-600">
                                    (Siz)
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate max-w-[190px] lg:max-w-none">
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-2.5 lg:p-3">
                          <span
                            className={`px-2 py-0.5 rounded-md font-bold text-[10px] whitespace-nowrap ${
                              u.role === 'superadmin'
                                ? 'bg-rose-100 text-rose-800'
                                : u.role === 'teacher'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : u.role === 'student'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {ROLE_LABELS[u.role]}
                          </span>
                        </td>
                        <td className="p-2.5 lg:p-3 text-slate-700 font-semibold whitespace-nowrap">
                          <span className="font-extrabold text-amber-700">{userLangOpt.shortCode}</span>
                          <span className="text-slate-400 mx-1">·</span>
                          <span>{userLangOpt.nativeName}</span>
                        </td>
                        <td className="p-2.5 lg:p-3 text-slate-600 tabular-nums whitespace-nowrap">
                          {u.phone || '—'}
                        </td>
                        <td className="p-2.5 lg:p-3 text-slate-600 hidden lg:table-cell">
                          {u.organization || '—'}
                        </td>
                        <td className="p-2.5 lg:p-3">
                          <button
                            type="button"
                            disabled={isSelf || isBusy}
                            onClick={() => handleToggleUserStatus(u.id)}
                            className={`px-2.5 py-1 rounded-full font-bold text-[10px] transition-colors whitespace-nowrap ${
                              u.status === 'active'
                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            } ${isSelf ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            {u.status === 'active' ? 'Faol' : 'Nofaol'}
                          </button>
                        </td>
                        <td className="p-2.5 lg:p-3 text-right">
                          {!isSelf &&
                            (confirmDeleteId === u.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleConfirmDelete(u.id)}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                                >
                                  Tasdiqlash
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[11px] cursor-pointer"
                                >
                                  Bekor
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(u.id)}
                                className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                                title="Foydalanuvchini o‘chirish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ))}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SYSTEM STATISTICS */}
      {activeTab === 'stats' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-amber-600">
                <GraduationCap className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase text-slate-400">{ROLE_LABELS.student}</span>
              </div>
              <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {totalStudents}
              </div>
              <div className="text-xs text-slate-500 font-semibold">{copy.studentsCount}</div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-emerald-600">
                <UserCheck className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase text-slate-400">{ROLE_LABELS.teacher}</span>
              </div>
              <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {totalTeachers}
              </div>
              <div className="text-xs text-slate-500 font-semibold">{copy.teachersCount}</div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-indigo-600">
                <Users className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase text-slate-400">{ROLE_LABELS.parent}</span>
              </div>
              <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {totalParents}
              </div>
              <div className="text-xs text-slate-500 font-semibold">{copy.parentsCount}</div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-rose-600">
                <TrendingUp className="w-5 h-5" />
                <span className="text-[10px] font-black uppercase text-rose-600">Admin</span>
              </div>
              <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                {totalAdmins}
              </div>
              <div className="text-xs text-slate-500 font-semibold">{copy.adminsCount}</div>
            </div>
          </div>

          <SeoSummaryCard
            lang={lang}
            report={seoReport}
            loading={seoLoading}
            error={seoError}
            onRefresh={() => void runLiveSeoCheck()}
            onOpenMonitor={() => setActiveTab('seo')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
            <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{copy.hierarchyTitle}</span>
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <li className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="text-slate-900">{ROLE_LABELS.superadmin}:</strong> {t('dashboards.superadminSubtitle')}
                </li>
                <li className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="text-slate-900">{ROLE_LABELS.teacher}:</strong> {t('dashboards.logopedSubtitle')}
                </li>
                <li className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="text-slate-900">{ROLE_LABELS.parent}:</strong> {t('dashboards.parentSubtitle')}
                </li>
              </ul>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-sm text-slate-800 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{copy.soundMasteryTitle}</span>
              </h3>
              <div className="space-y-3">
                {targetSoundsMeta.slice(0, 5).map((meta, i) => {
                  const pcts = [70, 85, 75, 60, 80];
                  const colors = ['bg-rose-500', 'bg-sky-500', 'bg-amber-500', 'bg-emerald-500', 'bg-purple-500'];
                  const percent = pcts[i % pcts.length];
                  const color = colors[i % colors.length];
                  return (
                    <div key={meta.sound} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-slate-800 truncate">{meta.title}</span>
                        <span className="font-black text-slate-700 tabular-nums shrink-0">{percent}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RELATIONAL LINKING */}
      {activeTab === 'relations' && (
        <LogopedRelationsWorkspace
          users={users}
          onRefreshUsers={onRefreshUsers}
          onNotice={showNotice}
          onQuickAddTeacher={(defaultLang) => {
            resetModalForm();
            setNewUserRole('teacher');
            setNewUserLang(defaultLang);
            setShowAddUserModal(true);
          }}
        />
      )}

      {/* TAB 4: RESOURCES VIEW */}
      {activeTab === 'resources' && (
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900">
                {copy.resourcesHeading}
              </h3>
              <p className="text-xs text-slate-500">
                {copy.resourcesSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kutubxona')}
              className="w-full sm:w-auto text-center text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 min-h-[38px] rounded-xl border border-amber-200 cursor-pointer whitespace-nowrap"
            >
              {copy.openLibrary}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {localizedResources.map((res) => (
              <div
                key={res.id}
                className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3"
              >
                <span className="text-2xl shrink-0">{res.icon}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate">{res.title}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{res.description}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-slate-500">
                    <span>{res.grade}</span>
                    <span>•</span>
                    <span>{res.targetSound} {copy.soundSuffix}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: REAL-TIME 4-LANGUAGE SEO & INDEXING MONITOR */}
      {activeTab === 'seo' && (
        <SeoMonitorPanel
          lang={lang}
          report={seoReport}
          loading={seoLoading}
          error={seoError}
          autoRefresh={seoAutoRefresh}
          countdownSec={seoCountdown}
          onToggleAutoRefresh={() => {
            setSeoAutoRefresh((prev) => {
              const next = !prev;
              if (next) setSeoCountdown(30);
              return next;
            });
          }}
          onRunCheck={() => void runLiveSeoCheck()}
        />
      )}

      {/* ADD USER MODAL — Exact Requested Fields */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Yangi foydalanuvchi qo‘shish
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Yaratilgan email va parol orqali foydalanuvchi o‘z roliga kiradi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                aria-label="Oynani yopish"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleAddUserSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">To‘liq ismi:</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Masalan: Feruza Usmonova"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Rolni tanlang:</label>
                <select
                  value={newUserRole}
                  onChange={(e) =>
                    setNewUserRole(e.target.value as 'teacher' | 'student' | 'superadmin')
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400"
                >
                  <option value="teacher">Logoped / Ustoz</option>
                  <option value="student">O‘quvchi</option>
                  <option value="superadmin">SuperAdmin</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {langCopy.speechLangLabel}
                </label>
                <div
                  role="radiogroup"
                  aria-label={langCopy.speechLangLabel}
                  className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = newUserLang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setNewUserLang(opt.code)}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs border border-amber-300'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span className="text-[11px] font-extrabold text-amber-700">
                          {opt.shortCode}
                        </span>
                        <span className="truncate">{opt.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  {langCopy.speechLangHint}
                </p>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email manzili:</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@maktab.uz"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Parol:</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Kamida 6 ta belgi"
                    className="w-full p-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <CountryPhoneInput
                id="superadmin-new-user-phone"
                label={t('auth.phoneLabel')}
                optionalTag={t('auth.optionalLabel')}
                value={newUserPhone}
                onChange={setNewUserPhone}
                required={false}
              />

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Muassasa / Maktab (ixtiyoriy):
                </label>
                <input
                  type="text"
                  value={newUserOrg}
                  onChange={(e) => setNewUserOrg(e.target.value)}
                  placeholder="12-sonli maktab, 2-«B»"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[40px] rounded-xl text-slate-600 bg-slate-100 sm:bg-transparent hover:bg-slate-100 font-bold cursor-pointer text-center"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold cursor-pointer shadow-xs"
                >
                  {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Yaratish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
