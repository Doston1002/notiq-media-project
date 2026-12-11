'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StudentProfile,
  DiagnosticArea,
  ViewMode,
  Assignment,
  NotificationItem,
  User,
  StudentActivityEvent,
  UserProgress,
  ChatGroupSummary,
} from '../types';
import { INITIAL_STUDENTS } from '../data/studentsData';
import { getDiagnosticAreasMeta, getTargetSoundsMeta } from '../data/contentRegistry';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import {
  computeSoundProgression,
  createFreshSoundStat,
  hydrateStudentProgressFromServer,
} from '../utils/storage';
import { ROADMAP_LEVELS } from './LearningRoadmap';
import { StudentLiveActivityFeed, formatActivityClock } from './StudentLiveActivityFeed';
import {
  createStudentAssignmentApi,
  createUserAccountApi,
  fetchChatGroupsApi,
  getInMemoryAccessToken,
  TeacherStudentOverview,
} from '../services/authApi';
import { realtimeClient } from '../services/realtimeClient';
import { LogopedGroupsPanel } from './LogopedGroupsPanel';
import {
  UserCheck,
  Search,
  Plus,
  FileText,
  Printer,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Save,
  Sparkles,
  BarChart2,
  Send,
  MessageSquare,
  CheckCircle2,
  Volume2,
  Users,
  X,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  GraduationCap,
  Activity,
  RefreshCw,
  Crown,
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Calendar,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Globe,
  Lock,
  ChevronRight,
} from 'lucide-react';

import { TeacherMobileSection } from './MobileBottomNav';
import { CountryPhoneInput } from './CountryPhoneInput';
import { ClinicalReportPdfModal } from './ClinicalReportPdfModal';
import { StudentChatAndHomeworkPanel } from './StudentChatAndHomeworkPanel';
import {
  PresenceAvatarDot,
  StudentPresenceIndicator,
} from './StudentPresenceIndicator';
import {
  CourseDetailView,
  fetchCoursesApi,
  fetchTeacherHomeworkInboxApi,
  TeacherHomeworkInboxItem,
} from '../services/coursesApi';
import { TeacherCoursesWorkspace } from './courses/TeacherCoursesWorkspace';
import { TeacherHomeworkInbox } from './courses/TeacherHomeworkInbox';
import {
  TeacherCourseSessionsStrip,
  TeacherStudioOverview,
} from './courses/TeacherStudioOverview';

type TeacherStudioSection = 'overview' | 'courses' | 'students' | 'inbox' | 'schedule';

const STUDIO_NAV_COPY: Record<
  AppLanguage,
  {
    brand: string;
    overview: string;
    courses: string;
    students: string;
    inbox: string;
    schedule: string;
    groupsHeading: string;
    quickCoursesTitle: string;
    quickCourseSearch: string;
    quickCoursesEmpty: string;
    newCourseBtn: string;
    collapseSidebar: string;
    expandSidebar: string;
    openMenu: string;
  }
> = {
  uz: {
    brand: 'Ustoz Studiyasi',
    overview: 'Boshqaruv paneli',
    courses: 'Kurslar (Ochiq / Yopiq)',
    students: 'O‘quvchilarim',
    inbox: 'Vazifalar tekshiruvi',
    schedule: 'Jadval va Guruhlar',
    groupsHeading: 'Logoped guruhlari',
    quickCoursesTitle: 'Tezkor kurslar',
    quickCourseSearch: 'Kurs izlash...',
    quickCoursesEmpty: 'Hali kurslar yo‘q',
    newCourseBtn: 'Yangi kurs',
    collapseSidebar: 'Menyuni yig‘ish',
    expandSidebar: 'Menyuni ochish',
    openMenu: 'Menyu',
  },
  ru: {
    brand: 'Студия педагога',
    overview: 'Обзор',
    courses: 'Курсы (Откр. / Закр.)',
    students: 'Мои ученики',
    inbox: 'Проверка заданий',
    schedule: 'Расписание и Группы',
    groupsHeading: 'Учебные группы',
    quickCoursesTitle: 'Быстрый доступ',
    quickCourseSearch: 'Поиск курса...',
    quickCoursesEmpty: 'Курсов пока нет',
    newCourseBtn: 'Новый курс',
    collapseSidebar: 'Свернуть меню',
    expandSidebar: 'Развернуть меню',
    openMenu: 'Меню',
  },
  en: {
    brand: 'Teacher Studio',
    overview: 'Overview',
    courses: 'Courses (Open / Closed)',
    students: 'My Students',
    inbox: 'Homework Inbox',
    schedule: 'Schedule & Groups',
    groupsHeading: 'Therapy Groups',
    quickCoursesTitle: 'Quick Courses',
    quickCourseSearch: 'Find course...',
    quickCoursesEmpty: 'No courses yet',
    newCourseBtn: 'New Course',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    openMenu: 'Menu',
  },
  kaa: {
    brand: 'Устаз Студиясы',
    overview: 'Басқарыў панели',
    courses: 'Курслар (Ашық / Жабық)',
    students: 'Оқыўшыларым',
    inbox: 'Ўазыйпалар тексериўи',
    schedule: 'Кесте ҳәм Топарлар',
    groupsHeading: 'Логопед топарлары',
    quickCoursesTitle: 'Тез курслар',
    quickCourseSearch: 'Курс излеў...',
    quickCoursesEmpty: 'Ҳәли курслар жоқ',
    newCourseBtn: 'Жаңа курс',
    collapseSidebar: 'Менюны жыйыў',
    expandSidebar: 'Менюны ашыў',
    openMenu: 'Меню',
  },
};

const LOGOPED_COPY: Record<AppLanguage, {
  workspaceBadge: string;
  responsible: string;
  specialistRole: string;
  addParent: string;
  parentsBtn: string;
  pronunciationBtn: string;
  printBtn: string;
  openStudent: string;
  close: string;
  rosterTitle: string;
  refresh: string;
  peopleUnit: string;
  searchPlaceholder: string;
  exercisesShort: string;
  soundsLabel: string;
  lastSession: string;
  diagnosisLabel: string;
  tabLive: string;
  tabDiag: string;
  tabSounds: string;
  tabAssign: string;
  tabMessage: string;
  tabParents: string;
  tabGroups: string;
  tabRecs: string;
  tabCard: string;
  mobSixSounds: string;
  mobAssign: string;
  mobMessage: string;
  mobRec: string;
  starsLabel: string;
  doneExercises: string;
  accuracyLabel: string;
  assignmentsLabel: string;
  diagHeading: string;
  diagSub: string;
  needsAttention: string;
  notesHeading: string;
  saved: string;
  saveNotes: string;
  soundsHeading: string;
  soundsSub: string;
  masteredStage: string;
  stagesOf8: string;
  diagWatch: string;
  attemptsUnit: string;
  startPractice: string;
  assignHeading: string;
  assignSub: string;
  assignSuccess: string;
  assignName: string;
  assignType: string;
  assignTargetSound: string;
  assignDue: string;
  assignGuide: string;
  assignSubmit: string;
  typePron: string;
  typeStory: string;
  typeDiag: string;
  typeEx: string;
  soundSuffix: string;
  doneStatus: string;
  pendingStatus: string;
  msgHeading: string;
  msgSub: string;
  msgSuccess: string;
  sendMsg: string;
  recsHeading: string;
  openExercise: string;
  cardTitle: string;
  parentsManageTitle: string;
  createNewParent: string;
  addChild: string;
  giveTask: string;
}> = {
  uz: {
    workspaceBadge: 'Logoped va Ustoz ish maydoni',
    responsible: 'Mas’ul logoped:',
    specialistRole: 'Oliy toifali mutaxassis',
    addParent: 'Ota-ona qo‘shish',
    parentsBtn: 'Ota-onalar',
    pronunciationBtn: 'Talaffuz',
    printBtn: 'Chop etish',
    openStudent: 'O‘quvchini ochish',
    close: 'Yopish',
    rosterTitle: 'Biriktirilgan o‘quvchilar',
    refresh: 'Yangilash',
    peopleUnit: 'nafar',
    searchPlaceholder: 'Ism yoki sinf bo‘yicha izlash...',
    exercisesShort: 'mashq',
    soundsLabel: 'Tovushlar:',
    lastSession: 'Oxirgi mashg‘ulot:',
    diagnosisLabel: 'Logopedik tashxis:',
    tabLive: 'Jonli faollik',
    tabDiag: 'Diagnostika',
    tabSounds: 'Tovushlar dinamikasi',
    tabAssign: 'Topshiriq berish',
    tabMessage: 'Ota-onaga xabar',
    tabParents: 'Ota-onalar',
    tabGroups: 'Guruhlar',
    tabRecs: 'Tavsiyalar',
    tabCard: 'Karta',
    mobSixSounds: '6 tovush',
    mobAssign: 'Topshiriq',
    mobMessage: 'Xabar',
    mobRec: 'Tavsiya',
    starsLabel: 'Yulduzlar',
    doneExercises: 'Bajarilgan mashq',
    accuracyLabel: 'Aniqlik',
    assignmentsLabel: 'Vazifalar',
    diagHeading: '5 ta asosiy nutqiy ko‘nikma darajasi',
    diagSub: 'Ushbu jadval orqali qaysi sohalar korreksiyaga muhtoj ekanligini tezkor aniqlash mumkin:',
    needsAttention: 'E’tibor kerak',
    notesHeading: 'Logoped xulosasi va kuzatuv qaydlari:',
    saved: 'Saqlandi!',
    saveNotes: 'Qaydni saqlash',
    soundsHeading: 'Tovushlar bo‘yicha real vaqtdagi ko‘rsatkichlar',
    soundsSub: 'O‘quvchi bajargan talaffuz mashqlari aniqligi va 8 bosqichli dinamika',
    masteredStage: '8/8 bosqich (Notiq Ustasi)',
    stagesOf8: '/8 bosqich',
    diagWatch: 'Diagnostik kuzatuv',
    attemptsUnit: 'urinish',
    startPractice: 'Mashqni boshlash →',
    assignHeading: 'uchun individual uyga vazifa biriktirish',
    assignSub: 'Vazifa o‘quvchi va ota-ona kabinetida darhol aks etadi.',
    assignSuccess: 'Vazifa muvaffaqiyatli biriktirildi va ota-onaga bildirishnoma yuborildi!',
    assignName: 'Topshiriq nomi:',
    assignType: 'Topshiriq turi:',
    assignTargetSound: 'Maqsadli tovush:',
    assignDue: 'Topshirish muddati:',
    assignGuide: 'Ko‘rsatma va tavsiya:',
    assignSubmit: 'Topshiriqni biriktirish',
    typePron: 'Talaffuz mashqi',
    typeStory: 'Hikoyacha tinglash',
    typeDiag: 'Qayta diagnostika',
    typeEx: 'So‘z / Gap mashqi',
    soundSuffix: 'tovushi',
    doneStatus: '✓ Bajarildi',
    pendingStatus: 'Kutilmoqda',
    msgHeading: 'ning ota-onasiga bildirishnoma yuborish',
    msgSub: 'Xabar ota-ona shaxsiy kabinetida va brauzer bildirishnomasida ko‘rinadi.',
    msgSuccess: 'Xabar muvaffaqiyatli yetkazildi!',
    sendMsg: 'Xabarni yuborish',
    recsHeading: 'Individual korreksion mashg‘ulotlar rejasi',
    openExercise: 'Mashqni ochish',
    cardTitle: 'LOGOPEDIK DIAGNOSTIKA VA KORREKSION KARTA',
    parentsManageTitle: 'Ota-ona hisoblarini boshqarish',
    createNewParent: 'Yangi ota-ona yaratish',
    addChild: 'Farzand qo‘shish',
    giveTask: 'Vazifa berish',
  },
  ru: {
    workspaceBadge: 'Кабинет логопеда и педагога',
    responsible: 'Ответственный логопед:',
    specialistRole: 'Специалист высшей категории',
    addParent: 'Добавить родителя',
    parentsBtn: 'Родители',
    pronunciationBtn: 'Звуки',
    printBtn: 'Печать',
    openStudent: 'Открыть ученика',
    close: 'Закрыть',
    rosterTitle: 'Закреплённые ученики',
    refresh: 'Обновить',
    peopleUnit: 'уч.',
    searchPlaceholder: 'Поиск по имени или классу...',
    exercisesShort: 'упр.',
    soundsLabel: 'Звуки:',
    lastSession: 'Последнее занятие:',
    diagnosisLabel: 'Логопедическое заключение:',
    tabLive: 'Живая активность',
    tabDiag: 'Диагностика',
    tabSounds: 'Динамика звуков',
    tabAssign: 'Назначить задание',
    tabMessage: 'Сообщение родителю',
    tabParents: 'Родители',
    tabGroups: 'Группы',
    tabRecs: 'Рекомендации',
    tabCard: 'Карта',
    mobSixSounds: '6 звуков',
    mobAssign: 'Задание',
    mobMessage: 'Чат',
    mobRec: 'Советы',
    starsLabel: 'Звёзды',
    doneExercises: 'Выполнено упр.',
    accuracyLabel: 'Точность',
    assignmentsLabel: 'Задания',
    diagHeading: 'Уровень 5 ключевых речевых навыков',
    diagSub: 'Таблица помогает быстро определить направления для коррекционной работы:',
    needsAttention: 'Требует внимания',
    notesHeading: 'Заключение и заметки логопеда:',
    saved: 'Сохранено!',
    saveNotes: 'Сохранить заметку',
    soundsHeading: 'Показатели произношения в реальном времени',
    soundsSub: 'Точность упражнений и динамика по 8 этапам для каждого звука',
    masteredStage: '8/8 этапов (Мастер речи)',
    stagesOf8: '/8 этапов',
    diagWatch: 'Диагностическое наблюдение',
    attemptsUnit: 'попыток',
    startPractice: 'Начать занятие →',
    assignHeading: '— индивидуальное домашнее задание',
    assignSub: 'Задание сразу отобразится в кабинете ученика и родителя.',
    assignSuccess: 'Задание назначено, а родителю отправлено уведомление!',
    assignName: 'Название задания:',
    assignType: 'Тип задания:',
    assignTargetSound: 'Целевой звук:',
    assignDue: 'Срок сдачи:',
    assignGuide: 'Инструкция и рекомендация:',
    assignSubmit: 'Назначить задание',
    typePron: 'Произношение звука',
    typeStory: 'Прослушивание сказки',
    typeDiag: 'Повторная диагностика',
    typeEx: 'Упражнение на слова / фразы',
    soundSuffix: 'звук',
    doneStatus: '✓ Выполнено',
    pendingStatus: 'В ожидании',
    msgHeading: '— отправить уведомление родителю',
    msgSub: 'Сообщение появится в личном кабинете родителя.',
    msgSuccess: 'Сообщение успешно доставлено!',
    sendMsg: 'Отправить сообщение',
    recsHeading: 'Индивидуальный план коррекционных занятий',
    openExercise: 'Открыть упражнение',
    cardTitle: 'ЛОГОПЕДИЧЕСКАЯ ДИАГНОСТИЧЕСКАЯ И КОРРЕКЦИОННАЯ КАРТА',
    parentsManageTitle: 'Управление аккаунтами родителей',
    createNewParent: 'Создать родителя',
    addChild: 'Добавить ребёнка',
    giveTask: 'Дать задание',
  },
  en: {
    workspaceBadge: 'Speech Therapist Workspace',
    responsible: 'Lead therapist:',
    specialistRole: 'Certified Speech Specialist',
    addParent: 'Add Parent',
    parentsBtn: 'Parents',
    pronunciationBtn: 'Sounds',
    printBtn: 'Print',
    openStudent: 'Open student',
    close: 'Close',
    rosterTitle: 'Assigned Students',
    refresh: 'Refresh',
    peopleUnit: 'students',
    searchPlaceholder: 'Search by name or grade...',
    exercisesShort: 'ex.',
    soundsLabel: 'Sounds:',
    lastSession: 'Last session:',
    diagnosisLabel: 'Speech Assessment:',
    tabLive: 'Live Activity',
    tabDiag: 'Diagnostics',
    tabSounds: 'Sound Dynamics',
    tabAssign: 'Assign Homework',
    tabMessage: 'Message Parent',
    tabParents: 'Parents',
    tabGroups: 'Groups',
    tabRecs: 'Recommendations',
    tabCard: 'Report Card',
    mobSixSounds: '6 Sounds',
    mobAssign: 'Homework',
    mobMessage: 'Message',
    mobRec: 'Tips',
    starsLabel: 'Stars',
    doneExercises: 'Completed',
    accuracyLabel: 'Accuracy',
    assignmentsLabel: 'Homework',
    diagHeading: '5 Core Speech Skill Levels',
    diagSub: 'Quickly identify which speech areas need targeted practice:',
    needsAttention: 'Needs focus',
    notesHeading: 'Therapist Summary & Observation Notes:',
    saved: 'Saved!',
    saveNotes: 'Save Notes',
    soundsHeading: 'Real-Time Pronunciation Progress',
    soundsSub: 'Pronunciation accuracy and 8-stage star path progression per sound',
    masteredStage: '8/8 stages (Speech Master)',
    stagesOf8: '/8 stages',
    diagWatch: 'Diagnostic profile',
    attemptsUnit: 'attempts',
    startPractice: 'Start Practice →',
    assignHeading: '— Assign Individual Homework',
    assignSub: 'Homework appears immediately in the student and parent portals.',
    assignSuccess: 'Homework assigned and parent notified!',
    assignName: 'Assignment title:',
    assignType: 'Assignment type:',
    assignTargetSound: 'Target sound:',
    assignDue: 'Due date:',
    assignGuide: 'Instructions & coaching tip:',
    assignSubmit: 'Assign Homework',
    typePron: 'Pronunciation practice',
    typeStory: 'Story listening',
    typeDiag: 'Re-assessment',
    typeEx: 'Word / Sentence practice',
    soundSuffix: 'sound',
    doneStatus: '✓ Completed',
    pendingStatus: 'Pending',
    msgHeading: '— Send Notification to Parent',
    msgSub: 'The message appears directly inside the parent dashboard.',
    msgSuccess: 'Message delivered!',
    sendMsg: 'Send Message',
    recsHeading: 'Individual Speech Therapy Plan',
    openExercise: 'Open Exercise',
    cardTitle: 'SPEECH THERAPY DIAGNOSTIC & PROGRESS CARD',
    parentsManageTitle: 'Manage Parent Accounts',
    createNewParent: 'Create Parent',
    addChild: 'Add Child',
    giveTask: 'Assign Task',
  },
  kaa: {
    workspaceBadge: 'Логопед ҳәм Устаз жумыс майданы',
    responsible: 'Жуўапкер логопед:',
    specialistRole: 'Жоқары категориялы қәниге',
    addParent: 'Ата-ана қосыў',
    parentsBtn: 'Ата-аналар',
    pronunciationBtn: 'Айтылыў',
    printBtn: 'Басып шығарыў',
    openStudent: 'Оқыўшыны ашыў',
    close: 'Жабыў',
    rosterTitle: 'Бириктирилген оқыўшылар',
    refresh: 'Жаңалаў',
    peopleUnit: 'оқыўшы',
    searchPlaceholder: 'Аты ямаса классы бойынша излеў...',
    exercisesShort: 'шын.',
    soundsLabel: 'Сеслер:',
    lastSession: 'Соңғы шынығыў:',
    diagnosisLabel: 'Логопедиялық жуўмақ:',
    tabLive: 'Жанлы белсендилик',
    tabDiag: 'Диагностика',
    tabSounds: 'Сеслер динамикасы',
    tabAssign: 'Тапсырма бериў',
    tabMessage: 'Ата-анаға хабар',
    tabParents: 'Ата-аналар',
    tabGroups: 'Топарлар',
    tabRecs: 'Усыныслар',
    tabCard: 'Карта',
    mobSixSounds: '6 сес',
    mobAssign: 'Тапсырма',
    mobMessage: 'Хабар',
    mobRec: 'Усыныс',
    starsLabel: 'Жулдызлар',
    doneExercises: 'Орынланған',
    accuracyLabel: 'Анықлық',
    assignmentsLabel: 'Ўазыйпалар',
    diagHeading: '5 тийкарғы сөйлеў көнликпеси дәрежеси',
    diagSub: 'Бул кесте арқалы қайсы бағдарлар коррекцияға мүтәж екенин тез анықлаў мүмкин:',
    needsAttention: 'Итибар керек',
    notesHeading: 'Логопед жуўмағы ҳәм бақлаў жазыўлары:',
    saved: 'Сақланды!',
    saveNotes: 'Жазыўды сақлаў',
    soundsHeading: 'Сеслер бойынша жанлы көрсеткишлер',
    soundsSub: 'Оқыўшы орынлаған айтылыў шынығыўлары анықлығы ҳәм 8 басқышлы динамика',
    masteredStage: '8/8 басқыш (Шешенлик Устасы)',
    stagesOf8: '/8 басқыш',
    diagWatch: 'Диагностикалық бақлаў',
    attemptsUnit: 'урыныў',
    startPractice: 'Шынығыўды баслаў →',
    assignHeading: 'ушын индивидуал үй тапсырмасын бириктириў',
    assignSub: 'Тапсырма оқыўшы ҳәм ата-ана кабинетинде дәрҳәл көринеди.',
    assignSuccess: 'Тапсырма сәтли бириктирилди ҳәм ата-анаға хабар жиберилди!',
    assignName: 'Тапсырма аты:',
    assignType: 'Тапсырма түри:',
    assignTargetSound: 'Мақсетли сес:',
    assignDue: 'Тапсырыў мүддети:',
    assignGuide: 'Көрсетпе ҳәм усыныс:',
    assignSubmit: 'Тапсырманы бириктириў',
    typePron: 'Айтылыў шынығыўы',
    typeStory: 'Ертек тыңлаў',
    typeDiag: 'Қайта диагностика',
    typeEx: 'Сөз / Гәп шынығыўы',
    soundSuffix: 'сеси',
    doneStatus: '✓ Орынланды',
    pendingStatus: 'Күтилмекте',
    msgHeading: 'ата-анасына билдириў жибериў',
    msgSub: 'Хабар ата-ананың жеке кабинетинде көринеди.',
    msgSuccess: 'Хабар сәтли жеткерилди!',
    sendMsg: 'Хабарды жибериў',
    recsHeading: 'Индивидуал коррекциялық шынығыўлар режеси',
    openExercise: 'Шынығыўды ашыў',
    cardTitle: 'ЛОГОПЕДИЯЛЫҚ ДИАГНОСТИКА ҲӘМ КОРРЕКЦИЯЛЫҚ КАРТА',
    parentsManageTitle: 'Ата-ана аккаунтларын басқарыў',
    createNewParent: 'Жаңа ата-ана жаратыў',
    addChild: 'Перзент қосыў',
    giveTask: 'Ўазыйпа бериў',
  },
};

interface LogopedViewProps {
  onNavigate: (view: ViewMode) => void;
  onOpenGroupChat?: (groupId: string) => void;
  onAddAssignment?: (assignment: Assignment) => void;
  onSendNotification?: (notif: NotificationItem) => void;
  currentUser?: User;
  users?: User[];
  onRefreshUsers?: () => Promise<void>;
  teacherStudentsOverview?: TeacherStudentOverview[];
  isLoadingTeacherData?: boolean;
  onRefreshTeacherData?: () => Promise<void>;
  liveActivityToast?: StudentActivityEvent | null;
  onDismissLiveToast?: () => void;
  isMobile?: boolean;
  mobileSection?: TeacherMobileSection;
}

export const LogopedView: React.FC<LogopedViewProps> = ({
  onNavigate,
  onOpenGroupChat,
  onAddAssignment,
  onSendNotification,
  currentUser,
  users = [],
  onRefreshUsers,
  teacherStudentsOverview = [],
  isLoadingTeacherData = false,
  onRefreshTeacherData,
  liveActivityToast,
  onDismissLiveToast,
  isMobile = false,
  mobileSection = 'students',
}) => {
  const { lang, t } = useAppLanguage();
  const copy = LOGOPED_COPY[lang];
  const targetSoundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);
  const diagnosticAreasMeta = useMemo(() => getDiagnosticAreasMeta(lang), [lang]);

  const [demoStudents, setDemoStudents] = useState<StudentProfile[]>(INITIAL_STUDENTS);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    teacherStudentsOverview[0]?.student.id || INITIAL_STUDENTS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<
    'faollik' | 'tahlil' | 'talaffuz' | 'topshiriq' | 'xabar' | 'ota_onalar' | 'guruhlar' | 'tavsiyalar' | 'hujjat'
  >('faollik');
  const [teacherGroups, setTeacherGroups] = useState<ChatGroupSummary[]>([]);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);

  const loadTeacherGroups = useCallback(async (silent = false) => {
    if (!getInMemoryAccessToken()) return;
    if (!silent) setIsLoadingGroups(true);
    try {
      const res = await fetchChatGroupsApi();
      setTeacherGroups(res.groups || []);
    } catch {
      // non-fatal
    } finally {
      if (!silent) setIsLoadingGroups(false);
    }
  }, []);

  useEffect(() => {
    loadTeacherGroups(false);
    const unsub = realtimeClient.subscribe((event) => {
      if (
        event.type === 'group:created' ||
        event.type === 'group:updated' ||
        event.type === 'group:member_changed' ||
        event.type === 'group:message' ||
        event.type === 'group:deleted'
      ) {
        loadTeacherGroups(true);
      }
    });
    return unsub;
  }, [loadTeacherGroups]);

  const totalGroupUnread = useMemo(
    () => teacherGroups.reduce((sum, g) => sum + (g.unreadCount || 0), 0),
    [teacherGroups]
  );

  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsCompactViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobileTabbed = isMobile || isCompactViewport;

  const [studioSection, setStudioSection] = useState<TeacherStudioSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('notiq_teacher_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCourseSearch, setSidebarCourseSearch] = useState('');
  const [activeCourseCrumb, setActiveCourseCrumb] = useState<{ id: string; title: string } | null>(
    null
  );
  const [openWizardNonce, setOpenWizardNonce] = useState(0);
  const [resetCourseListNonce, setResetCourseListNonce] = useState(0);

  const [teacherCourses, setTeacherCourses] = useState<CourseDetailView[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [courseSummary, setCourseSummary] = useState({
    total: 0,
    openCount: 0,
    closedCount: 0,
    enrolledCount: 0,
    pendingRequestsCount: 0,
    upcomingSessionsCount: 0,
  });
  const [pendingHomeworkCount, setPendingHomeworkCount] = useState(0);
  const [pendingHomeworkItems, setPendingHomeworkItems] = useState<TeacherHomeworkInboxItem[]>([]);
  const [targetCourseId, setTargetCourseId] = useState<string | null>(null);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('notiq_teacher_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const triggerCreateCourseWizard = () => {
    setStudioSection('courses');
    setMobileDrawerOpen(false);
    setOpenWizardNonce((n) => n + 1);
  };

  const jumpToCourse = (courseId: string) => {
    setTargetCourseId(courseId);
    setStudioSection('courses');
    setMobileDrawerOpen(false);
  };

  const loadTeacherCourses = useCallback(async (silent = false) => {
    if (!getInMemoryAccessToken()) return;
    if (!silent) setIsLoadingCourses(true);
    try {
      const res = await fetchCoursesApi();
      setTeacherCourses(res.courses || []);
      if (res.summary) setCourseSummary(res.summary);
    } catch {
      // non-fatal
    } finally {
      if (!silent) setIsLoadingCourses(false);
    }
  }, []);

  const loadPendingHomeworkCount = useCallback(async () => {
    if (!getInMemoryAccessToken()) return;
    try {
      const res = await fetchTeacherHomeworkInboxApi();
      setPendingHomeworkCount(res.pendingCount || 0);
      setPendingHomeworkItems(res.items || []);
    } catch {
      // non-fatal
    }
  }, []);

  useEffect(() => {
    void loadTeacherCourses(false);
    void loadPendingHomeworkCount();
  }, [loadTeacherCourses, loadPendingHomeworkCount]);

  useEffect(() => {
    if (!isMobileTabbed) return;
    if (mobileSection === 'courses') {
      setStudioSection('courses');
    } else if (mobileSection === 'inbox') {
      setStudioSection('inbox');
    } else if (mobileSection === 'students') {
      setStudioSection('students');
      setActiveTab('faollik');
    } else if (mobileSection === 'analytics') {
      setStudioSection('students');
      setActiveTab((prev) => (prev === 'tahlil' || prev === 'talaffuz' ? prev : 'talaffuz'));
    } else if (mobileSection === 'assignments') {
      setStudioSection('students');
      setActiveTab((prev) =>
        prev === 'topshiriq' || prev === 'xabar' || prev === 'tavsiyalar' ? prev : 'topshiriq'
      );
    } else if (mobileSection === 'parents') {
      setStudioSection('students');
      setActiveTab('ota_onalar');
    }
  }, [isMobileTabbed, mobileSection]);

  // Note editing
  const [currentNotes, setCurrentNotes] = useState(INITIAL_STUDENTS[0].notes);
  const [isSavedNotes, setIsSavedNotes] = useState(false);

  // New Assignment Modal / Form State
  const [assignTitle, setAssignTitle] = useState('');
  const [assignType, setAssignType] = useState<'pronunciation' | 'story' | 'diagnostic' | 'exercise'>('pronunciation');
  const [assignSound, setAssignSound] = useState(targetSoundsMeta[0]?.sound || 'R');
  const [assignDesc, setAssignDesc] = useState('');
  const [assignDueDate, setAssignDueDate] = useState('18:00');
  const [assignmentCreatedSuccess, setAssignmentCreatedSuccess] = useState(false);
  const [isSavingAssignment, setIsSavingAssignment] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);

  useEffect(() => {
    if (targetSoundsMeta.length > 0 && !targetSoundsMeta.some((m) => m.sound === assignSound)) {
      setAssignSound(targetSoundsMeta[0].sound);
    }
  }, [targetSoundsMeta, assignSound]);

  // Send Notification to Parent State
  const [parentMsgText, setParentMsgText] = useState('');
  const [notificationSentSuccess, setNotificationSentSuccess] = useState(false);

  // Create Parent Account Modal State (Teacher -> Parent)
  const [showAddParentModal, setShowAddParentModal] = useState(false);
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPassword, setParentPassword] = useState('');
  const [showParentPassword, setShowParentPassword] = useState(false);
  const [parentPhone, setParentPhone] = useState('');
  const [parentLinkedStudentId, setParentLinkedStudentId] = useState('');
  const [isCreatingParent, setIsCreatingParent] = useState(false);
  const [parentModalError, setParentModalError] = useState<string | null>(null);
  const [parentCreatedNotice, setParentCreatedNotice] = useState<string | null>(null);

  // Create Child Account under a Parent Modal State (Teacher -> Parent's Child)
  const [targetParentForChild, setTargetParentForChild] = useState<User | null>(null);
  const [childName, setChildName] = useState('');
  const [childEmail, setChildEmail] = useState('');
  const [childPassword, setChildPassword] = useState('');
  const [showChildPassword, setShowChildPassword] = useState(false);
  const [childPhone, setChildPhone] = useState('');
  const [childGrade, setChildGrade] = useState('');
  const [isCreatingChild, setIsCreatingChild] = useState(false);
  const [childModalError, setChildModalError] = useState<string | null>(null);

  const parentUsers = users.filter((u) => u.role === 'parent');
  const backendStudentUsers = users.filter((u) => u.role === 'student');

  const overviewByStudentId = useMemo(() => {
    const map = new Map<string, TeacherStudentOverview>();
    for (const item of teacherStudentsOverview) {
      map.set(item.student.id, item);
    }
    return map;
  }, [teacherStudentsOverview]);

  // Auto-select first real backend student when overview first arrives
  useEffect(() => {
    if (
      teacherStudentsOverview.length > 0 &&
      !overviewByStudentId.has(selectedStudentId) &&
      INITIAL_STUDENTS.some((d) => d.id === selectedStudentId)
    ) {
      setSelectedStudentId(teacherStudentsOverview[0].student.id);
    }
  }, [teacherStudentsOverview, overviewByStudentId, selectedStudentId]);

  const hydratedRealStudentsMap = useMemo(() => {
    const map = new Map<string, { overview: TeacherStudentOverview | null; progress: UserProgress }>();
    const allRealUsers =
      teacherStudentsOverview.length > 0
        ? teacherStudentsOverview.map((o) => o.student)
        : backendStudentUsers;

    for (const u of allRealUsers) {
      const ov = overviewByStudentId.get(u.id) || null;
      const hydrated = hydrateStudentProgressFromServer(u.name, u.organization, ov?.progress || null, lang);
      map.set(u.id, { overview: ov, progress: hydrated });
    }
    return map;
  }, [teacherStudentsOverview, backendStudentUsers, overviewByStudentId, lang]);

  // Merge real MongoDB students with live server progress into the Logoped roster
  const realStudentProfiles: StudentProfile[] = useMemo(() => {
    const sourceUsers =
      teacherStudentsOverview.length > 0
        ? teacherStudentsOverview.map((o) => o.student)
        : backendStudentUsers;

    return sourceUsers.map((u) => {
      const entry = hydratedRealStudentsMap.get(u.id);
      const ov = entry?.overview || null;
      const prog = entry?.progress;
      const latestDiag = prog?.diagnosticHistory?.[0];
      const totalDone = prog?.totalExercisesDone || 0;
      const correctCount = prog?.correctAnswersCount || 0;
      const acc = totalDone > 0 ? Math.round((correctCount / totalDone) * 100) : 0;

      const soundScores: Record<string, number> = {};
      for (const meta of targetSoundsMeta) {
        const stat = prog?.pronunciationStats?.[meta.sound] || createFreshSoundStat(meta.sound);
        const computed = computeSoundProgression(stat);
        soundScores[meta.sound] =
          stat.accuracy > 0
            ? stat.accuracy
            : Math.round((computed.totalEarnedStars / computed.maxStars) * 100);
      }

      const weakSounds = targetSoundsMeta.map((m) => m.sound).filter(
        (snd) => (soundScores[snd] || 0) < 70
      );

      const lastActivityTs = ov?.activities?.[0]?.createdAt || ov?.progressUpdatedAt || null;

      return {
        id: u.id,
        name: u.name,
        grade: u.organization || prog?.grade || t('roles.student'),
        age: 8,
        avatar: u.avatar || '👦',
        logopedicDiagnosis:
          latestDiag && latestDiag.totalScore > 0
            ? `${copy.tabDiag}: ${latestDiag.totalScore}% (${totalDone} ${copy.exercisesShort})`
            : totalDone > 0
            ? `${totalDone} ${copy.exercisesShort}, ${prog?.stars || 0} ⭐`
            : copy.diagWatch,
        soundDifficulties:
          weakSounds.length > 0
            ? weakSounds.slice(0, 3)
            : targetSoundsMeta.slice(0, 3).map((m) => m.sound),
        diagnosticScores: latestDiag?.scores || {
          tovush_farqlash: 0,
          tovush_aniqlash: 0,
          lugat_boyligi: 0,
          gap_tuzish: 0,
          boglanishli_nutq: 0,
        },
        pronunciationScores: soundScores,
        totalExercisesCompleted: totalDone,
        accuracyRate: acc,
        lastSession: lastActivityTs ? formatActivityClock(lastActivityTs) : '—',
        notes: `Email: ${u.email}${u.phone ? ` · Tel: ${u.phone}` : ''}`,
        recommendedModules:
          latestDiag?.recommendations && latestDiag.recommendations.length > 0
            ? latestDiag.recommendations.map((r) => r.moduleId)
            : ['talaffuz', 'diagnostika'],
        assignedTeacherId: u.assignedTeacherId,
        parentId: u.parentIds?.[0],
      };
    });
  }, [teacherStudentsOverview, backendStudentUsers, hydratedRealStudentsMap, targetSoundsMeta, copy, t]);

  const students: StudentProfile[] = [...realStudentProfiles, ...demoStudents];
  const backendStudentIdSet = new Set(realStudentProfiles.map((s) => s.id));

  const getChildrenForParent = (parent: User): User[] => {
    const childIdSet = new Set(parent.childrenIds || []);
    return backendStudentUsers.filter(
      (st) => childIdSet.has(st.id) || (st.parentIds || []).includes(parent.id)
    );
  };

  const openAddChildForParent = (parent: User) => {
    setTargetParentForChild(parent);
    setChildName('');
    setChildEmail('');
    setChildPassword('');
    setShowChildPassword(false);
    setChildPhone('');
    setChildGrade('');
    setChildModalError(null);
  };

  const handleCreateChildForParentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetParentForChild) return;
    setChildModalError(null);

    if (!childName.trim() || !childEmail.trim()) {
      setChildModalError('Farzandning to‘liq ismi va email manzilini kiriting');
      return;
    }
    if (childPassword.length < 6) {
      setChildModalError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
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
        linkedParentId: targetParentForChild.id,
      });
      if (onRefreshUsers) {
        await onRefreshUsers();
      }
      if (onRefreshTeacherData) {
        await onRefreshTeacherData();
      }
      const parentFullName = targetParentForChild.name;
      setTargetParentForChild(null);
      setActiveTab('ota_onalar');
      setSelectedStudentId(created.id);
      setParentCreatedNotice(
        `Farzand «${created.name}» (${created.email}) muvaffaqiyatli yaratildi va «${parentFullName}» ga biriktirildi. Endi bola o‘z email va paroli bilan O‘quvchi roliga kirishi mumkin, barcha natijalari esa ota-ona kabinetida ko‘rinadi.`
      );
    } catch (err: any) {
      setChildModalError(err?.message || 'Farzand hisobini yaratishda xatolik yuz berdi');
    } finally {
      setIsCreatingChild(false);
    }
  };

  const handleCreateParentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setParentModalError(null);

    if (!parentName.trim() || !parentEmail.trim()) {
      setParentModalError('Ota-ona ismi va email manzilini kiriting');
      return;
    }
    if (parentPassword.length < 6) {
      setParentModalError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      return;
    }

    setIsCreatingParent(true);
    try {
      const created = await createUserAccountApi({
        name: parentName.trim(),
        role: 'parent',
        email: parentEmail.trim(),
        password: parentPassword,
        phone: parentPhone.trim(),
        linkedStudentId: parentLinkedStudentId || undefined,
      });
      if (onRefreshUsers) {
        await onRefreshUsers();
      }
      setShowAddParentModal(false);
      setParentName('');
      setParentEmail('');
      setParentPassword('');
      setShowParentPassword(false);
      setParentPhone('');
      setParentLinkedStudentId('');
      setActiveTab('ota_onalar');
      setParentCreatedNotice(
        `Ota-ona «${created.name}» (${created.email}) muvaffaqiyatli yaratildi. Endi ushbu karta ichidan farzandlari uchun O‘quvchi hisoblarini qo‘shishingiz mumkin.`
      );
    } catch (err: any) {
      setParentModalError(err?.message || 'Ota-ona yaratishda xatolik yuz berdi');
    } finally {
      setIsCreatingParent(false);
    }
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
  const selectedRealEntry = hydratedRealStudentsMap.get(selectedStudent.id) || null;
  const selectedRealOverview = selectedRealEntry?.overview || null;
  const selectedRealProgress = selectedRealEntry?.progress || null;
  const selectedActivities = selectedRealOverview?.activities || [];
  const selectedAssignments = selectedRealOverview?.assignments || [];
  const isSelectedStudentOnline = Boolean(selectedRealOverview?.isOnline);
  const selectedLastSeenAt =
    selectedRealOverview?.lastSeenAt ||
    selectedActivities[0]?.createdAt ||
    selectedRealOverview?.progressUpdatedAt ||
    null;
  const onlineStudentIds = useMemo(
    () =>
      new Set(
        teacherStudentsOverview.filter((item) => Boolean(item.isOnline)).map((item) => item.student.id)
      ),
    [teacherStudentsOverview]
  );
  const onlineStudentCount = onlineStudentIds.size;

  const recentTeacherActivities = useMemo(() => {
    return teacherStudentsOverview
      .flatMap((item) => item.activities || [])
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 8);
  }, [teacherStudentsOverview]);

  const quickFilteredCourses = useMemo(() => {
    const q = sidebarCourseSearch.trim().toLowerCase();
    return teacherCourses
      .filter((c) => !q || c.title.toLowerCase().includes(q) || c.targetSound.toLowerCase().includes(q))
      .slice(0, 6);
  }, [teacherCourses, sidebarCourseSearch]);

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    const st = students.find((s) => s.id === id);
    if (st) {
      setCurrentNotes(st.notes);
      setIsSavedNotes(false);
      setAssignmentCreatedSuccess(false);
      setNotificationSentSuccess(false);
    }
  };

  const handleSaveNotes = () => {
    setDemoStudents((prev) =>
      prev.map((s) =>
        s.id === selectedStudent.id ? { ...s, notes: currentNotes } : s
      )
    );
    setIsSavedNotes(true);
    setTimeout(() => setIsSavedNotes(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  // Submit Homework Assignment (persists to NestJS + MongoDB for real backend students)
  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) return;

    const payload = {
      title: assignTitle.trim(),
      description: assignDesc.trim() || 'Topshiriqni ilova orqali bajaring.',
      type: assignType,
      targetSound: assignType === 'pronunciation' ? assignSound : undefined,
      dueDate: assignDueDate,
    };

    setIsSavingAssignment(true);
    try {
      if (backendStudentIdSet.has(selectedStudent.id)) {
        const persisted = await createStudentAssignmentApi(selectedStudent.id, payload);
        if (onAddAssignment) {
          onAddAssignment(persisted);
        }
      } else {
        const newAssignment: Assignment = {
          id: `asg-${Date.now()}`,
          studentId: selectedStudent.id,
          teacherId: currentUser?.id || 'user-teacher-1',
          ...payload,
          completed: false,
        };
        if (onAddAssignment) {
          onAddAssignment(newAssignment);
        }
      }

      if (onSendNotification) {
        onSendNotification({
          id: `notif-${Date.now()}`,
          recipientId: selectedStudent.parentId || 'user-parent-1',
          recipientRole: 'parent',
          title: `Yangi vazifa: ${assignTitle.trim()} 📝`,
          message: `Logoped ${currentUser?.name || 'Logoped'} ${selectedStudent.name} uchun yangi topshiriq biriktirdi.`,
          type: 'assignment',
          timestamp: 'Hozirgina',
          read: false,
          studentId: selectedStudent.id,
          studentName: selectedStudent.name,
        });
      }

      setAssignmentCreatedSuccess(true);
      setAssignTitle('');
      setAssignDesc('');
      setTimeout(() => setAssignmentCreatedSuccess(false), 3000);
    } catch (err) {
      console.error('Assignment save error:', err);
    } finally {
      setIsSavingAssignment(false);
    }
  };

  // Send Direct Message to Parent
  const handleSendNotificationToParent = (presetText?: string) => {
    const textToSend = presetText || parentMsgText;
    if (!textToSend.trim()) return;

    if (onSendNotification) {
      onSendNotification({
        id: `notif-${Date.now()}`,
        recipientId: 'user-parent-1',
        recipientRole: 'parent',
        title: `Logoped xabari (${selectedStudent.name}) 💬`,
        message: textToSend.trim(),
        type: 'progress',
        timestamp: 'Hozirgina',
        read: false,
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
      });
    }

    setNotificationSentSuccess(true);
    setParentMsgText('');
    setTimeout(() => setNotificationSentSuccess(false), 3000);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.grade.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.logopedicDiagnosis.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const studioNav = STUDIO_NAV_COPY[lang] || STUDIO_NAV_COPY.uz;
  const studioNavItems: Array<{
    id: TeacherStudioSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: studioNav.overview, icon: LayoutDashboard },
    {
      id: 'courses',
      label: studioNav.courses,
      icon: BookOpen,
      badge: courseSummary.pendingRequestsCount > 0 ? courseSummary.pendingRequestsCount : teacherCourses.length || undefined,
    },
    { id: 'students', label: studioNav.students, icon: UserCheck, badge: students.length },
    {
      id: 'inbox',
      label: studioNav.inbox,
      icon: ClipboardCheck,
      badge: pendingHomeworkCount > 0 ? pendingHomeworkCount : undefined,
    },
    {
      id: 'schedule',
      label: studioNav.schedule,
      icon: Calendar,
      badge: totalGroupUnread > 0 ? totalGroupUnread : undefined,
    },
  ];

  const activeSectionLabel =
    studioNavItems.find((i) => i.id === studioSection)?.label || studioNav.overview;

  const renderSidebarQuickCourses = () => (
    <div className="pt-3 border-t border-slate-100 space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold text-slate-500">{studioNav.quickCoursesTitle}</span>
        <span className="text-[11px] font-bold text-slate-400 tabular-nums">
          {teacherCourses.length}
        </span>
      </div>
      {teacherCourses.length > 3 && (
        <div className="relative">
          <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={sidebarCourseSearch}
            onChange={(e) => setSidebarCourseSearch(e.target.value)}
            placeholder={studioNav.quickCourseSearch}
            className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700"
          />
        </div>
      )}
      {quickFilteredCourses.length === 0 ? (
        <p className="text-[11px] text-slate-400 px-1">{studioNav.quickCoursesEmpty}</p>
      ) : (
        <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
          {quickFilteredCourses.map((c) => {
            const isActiveCourse = studioSection === 'courses' && activeCourseCrumb?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => jumpToCourse(c.id)}
                className={`w-full text-left px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                  isActiveCourse
                    ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  {c.visibility === 'closed' ? (
                    <Lock className="w-3 h-3 text-amber-600 shrink-0" />
                  ) : (
                    <Globe className="w-3 h-3 text-emerald-600 shrink-0" />
                  )}
                  <span className="truncate">{c.title}</span>
                </span>
                {c.pendingRequestsCount > 0 && (
                  <span className="text-[10px] font-extrabold text-amber-700 tabular-nums shrink-0">
                    +{c.pendingRequestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto pb-16">
      <div className="flex flex-col lg:flex-row items-start gap-5">
        {/* Left Sidebar — Collapsible Desktop Ustoz Studiyasi (260px ↔ 76px) */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 sticky top-20 bg-white rounded-2xl border border-slate-200 transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-[76px] p-2.5 items-center' : 'w-[260px] p-4'
          } space-y-4`}
        >
          <div
            className={`w-full flex items-center pb-3 border-b border-slate-100 ${
              sidebarCollapsed ? 'justify-center flex-col gap-2' : 'justify-between gap-2'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-base shrink-0">
                {currentUser?.avatar || '👩‍⚕️'}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-emerald-700 truncate">
                    {studioNav.brand}
                  </p>
                  <p className="font-display font-bold text-xs text-slate-900 truncate">
                    {currentUser?.name || 'Dilnoza Karimova'}
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              title={sidebarCollapsed ? studioNav.expandSidebar : studioNav.collapseSidebar}
              aria-label={sidebarCollapsed ? studioNav.expandSidebar : studioNav.collapseSidebar}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="w-full space-y-1" aria-label={studioNav.brand}>
            {studioNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = studioSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={sidebarCollapsed ? item.label : undefined}
                  onClick={() => setStudioSection(item.id)}
                  className={`w-full flex items-center rounded-xl text-xs font-bold transition-colors cursor-pointer relative ${
                    sidebarCollapsed
                      ? 'justify-center p-2.5'
                      : 'justify-between gap-2 px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && item.badge !== undefined && (
                    <span
                      className={`text-[11px] font-extrabold tabular-nums shrink-0 ${
                        isActive
                          ? 'text-emerald-100'
                          : item.id === 'inbox' && pendingHomeworkCount > 0
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute top-1 right-1 text-[9px] font-extrabold text-amber-600 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Course Switcher inside expanded sidebar */}
          {!sidebarCollapsed && renderSidebarQuickCourses()}

          {/* Utility Buttons */}
          <div className="w-full pt-3 border-t border-slate-100 space-y-2">
            <button
              type="button"
              id="btn-logoped-add-parent"
              title={sidebarCollapsed ? copy.addParent : undefined}
              onClick={() => {
                setParentModalError(null);
                setShowAddParentModal(true);
              }}
              className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer transition-colors ${
                sidebarCollapsed ? 'px-2' : 'px-3'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{copy.addParent}</span>}
            </button>
            <button
              type="button"
              id="btn-logoped-pdf-report"
              title={sidebarCollapsed ? t('nav.pdfReport') : undefined}
              onClick={() => setShowPdfModal(true)}
              className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition-colors ${
                sidebarCollapsed ? 'px-2' : 'px-3'
              }`}
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{t('nav.pdfReport')}</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Slide-Over Studio Drawer */}
        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 flex"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <div
              className="w-72 max-w-[85vw] bg-white h-full p-4 flex flex-col gap-4 overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-base shrink-0">
                    {currentUser?.avatar || '👩‍⚕️'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-emerald-700">{studioNav.brand}</p>
                    <p className="font-display font-bold text-xs text-slate-900 truncate">
                      {currentUser?.name || 'Dilnoza Karimova'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1">
                {studioNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = studioSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setStudioSection(item.id);
                        setMobileDrawerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span className="tabular-nums text-[11px]">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {renderSidebarQuickCourses()}

              <div className="pt-3 border-t border-slate-100 space-y-2 mt-auto">
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    setParentModalError(null);
                    setShowAddParentModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{copy.addParent}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    setShowPdfModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{t('nav.pdfReport')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Studio Workspace Area */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Contextual Studio Top Bar: Breadcrumb Trail + Single Primary CTA */}
          <div className="bg-white rounded-2xl px-4 py-3 border border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
                <span>{studioNav.openMenu}</span>
              </button>

              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 min-w-0"
              >
                <button
                  type="button"
                  onClick={() => setStudioSection('overview')}
                  className="hover:text-slate-900 cursor-pointer whitespace-nowrap hidden sm:inline"
                >
                  {studioNav.brand}
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0 hidden sm:inline" />
                <button
                  type="button"
                  onClick={() => {
                    if (studioSection === 'courses' && activeCourseCrumb) {
                      setActiveCourseCrumb(null);
                      setResetCourseListNonce((n) => n + 1);
                    }
                  }}
                  className={`truncate ${
                    studioSection === 'courses' && activeCourseCrumb
                      ? 'hover:text-slate-900 cursor-pointer'
                      : 'text-slate-900 font-bold'
                  }`}
                >
                  {activeSectionLabel}
                </button>
                {studioSection === 'courses' && activeCourseCrumb && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    <span className="text-slate-900 font-bold truncate">
                      {activeCourseCrumb.title}
                    </span>
                  </>
                )}
              </nav>
            </div>

            <button
              type="button"
              onClick={triggerCreateCourseWizard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{studioNav.newCourseBtn}</span>
            </button>
          </div>

          {/* Real-time Incoming Student Activity Banner */}
          {liveActivityToast && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-700 text-white shadow-lg flex items-start sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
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
                <button
                  type="button"
                  onClick={() => {
                    setStudioSection('students');
                    handleSelectStudent(liveActivityToast.studentId);
                    setActiveTab('faollik');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                >
                  {copy.openStudent}
                </button>
                {onDismissLiveToast && (
                  <button
                    type="button"
                    onClick={onDismissLiveToast}
                    aria-label={copy.close}
                    className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SECTION 1: ANALYTICS OVERVIEW DASHBOARD */}
          {studioSection === 'overview' && (
            <TeacherStudioOverview
              lang={lang}
              teacherId={currentUser?.id}
              teacherName={currentUser?.name || 'Dilnoza Karimova'}
              organizationName={currentUser?.organization}
              courses={teacherCourses}
              students={students}
              onlineStudentIds={onlineStudentIds}
              recentActivities={recentTeacherActivities}
              pendingHomeworkItems={pendingHomeworkItems}
              studentsCount={students.length}
              onlineStudentsCount={onlineStudentCount}
              pendingHomeworkCount={pendingHomeworkCount}
              pendingRequestsCount={courseSummary.pendingRequestsCount}
              upcomingSessionsCount={courseSummary.upcomingSessionsCount}
              onGoToSection={(sec) => setStudioSection(sec)}
              onOpenCourse={jumpToCourse}
              onOpenCreateWizard={triggerCreateCourseWizard}
              onOpenStudent={(studentId) => {
                setStudioSection('students');
                handleSelectStudent(studentId);
                setActiveTab('faollik');
              }}
              onCoursesMutated={() => loadTeacherCourses(true)}
              onAddParent={() => {
                setParentModalError(null);
                setShowAddParentModal(true);
              }}
              onNavigate={onNavigate}
            />
          )}

          {/* SECTION 2: COURSES STUDIO (OPEN & CLOSED COURSES + CONSTRUCTOR + WIZARD) */}
          {studioSection === 'courses' && (
            <TeacherCoursesWorkspace
              lang={lang}
              teacherId={currentUser?.id}
              teacherName={currentUser?.name || 'Dilnoza Karimova'}
              organizationName={currentUser?.organization}
              courses={teacherCourses}
              isLoading={isLoadingCourses}
              assignedStudents={backendStudentUsers}
              studentProfiles={students}
              initialSelectedCourseId={targetCourseId}
              openWizardNonce={openWizardNonce}
              resetListNonce={resetCourseListNonce}
              onClearInitialSelected={() => setTargetCourseId(null)}
              onActiveCourseChange={setActiveCourseCrumb}
              onCoursesChanged={() => loadTeacherCourses(false)}
              onOpenGroupChat={onOpenGroupChat}
              onNavigate={onNavigate}
            />
          )}

          {/* SECTION 4: UNIFIED HOMEWORK REVIEW INBOX */}
          {studioSection === 'inbox' && (
            <TeacherHomeworkInbox
              lang={lang}
              onReviewed={() => {
                void loadPendingHomeworkCount();
                if (onRefreshTeacherData) void onRefreshTeacherData();
              }}
              onCountChange={setPendingHomeworkCount}
            />
          )}

          {/* SECTION 5: SCHEDULE & GROUPS */}
          {studioSection === 'schedule' && (
            <div className="space-y-6">
              <TeacherCourseSessionsStrip
                lang={lang}
                courses={teacherCourses}
                onOpenCourse={(courseId) => {
                  setTargetCourseId(courseId);
                  setStudioSection('courses');
                }}
              />
              <LogopedGroupsPanel
                lang={lang}
                groups={teacherGroups}
                isLoading={isLoadingGroups}
                onRefresh={() => loadTeacherGroups(false)}
                onGroupUpdated={(updated) => {
                  setTeacherGroups((prev) =>
                    prev.map((g) => (g.id === updated.id ? updated : g))
                  );
                }}
                onGroupCreated={(created) => {
                  setTeacherGroups((prev) =>
                    prev.some((g) => g.id === created.id) ? prev : [created, ...prev]
                  );
                }}
                onOpenGroupChat={(groupId) => {
                  if (onOpenGroupChat) {
                    onOpenGroupChat(groupId);
                  } else {
                    onNavigate('chat');
                  }
                }}
              />
            </div>
          )}

          {/* SECTION 3: STUDENTS (100% PRESERVED LOGOPED WORKSPACE) */}
          {studioSection === 'students' && (
            <div className="space-y-5">
              {/* Compact Header Strip for Students Section */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-slate-900">
                    {copy.rosterTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {copy.responsible} <strong>{currentUser?.name || 'Dilnoza Karimova'}</strong> · {copy.specialistRole}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setParentModalError(null);
                      setShowAddParentModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{copy.addParent}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ota_onalar')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{copy.parentsBtn} ({parentUsers.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPdfModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{t('nav.pdfReport')}</span>
                  </button>
                </div>
              </div>

      {/* Compact Horizontal Student Strip on Mobile Secondary Tabs (Tahlil / Vazifalar) */}
      {isMobileTabbed && (mobileSection === 'analytics' || mobileSection === 'assignments') && (
        <div className="bg-white rounded-2xl border border-amber-200/80 p-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {students.map((st) => {
            const active = st.id === selectedStudent.id;
            const stOv = overviewByStudentId.get(st.id);
            const stOnline = Boolean(stOv?.isOnline);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleSelectStudent(st.id)}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-amber-50/70 text-slate-800 border-amber-200/70'
                }`}
              >
                <span>{st.avatar}</span>
                <span>{st.name}</span>
                <span
                  title={stOnline ? t('dashboards.online') : t('dashboards.offline')}
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    stOnline
                      ? active
                        ? 'bg-emerald-200'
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

      {/* Main Grid: Student List on Left, Detailed Dashboard on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        
        {/* Left Column: Student Roster (hidden on mobile secondary tabs so content is immediate) */}
        {(!isMobileTabbed || mobileSection === 'students') && (
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-amber-200/70 shadow-xs space-y-3">
            
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-slate-800 text-sm sm:text-base">
                {copy.rosterTitle}
              </h3>
              <div className="flex items-center gap-1.5 shrink-0">
                {onRefreshTeacherData && (
                  <button
                    type="button"
                    onClick={() => onRefreshTeacherData()}
                    disabled={isLoadingTeacherData}
                    title={copy.refresh}
                    className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isLoadingTeacherData ? 'animate-spin' : ''}`}
                    />
                  </button>
                )}
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full whitespace-nowrap tabular-nums">
                  {students.length} {copy.peopleUnit}
                </span>
              </div>
            </div>

            {teacherStudentsOverview.length > 0 && (
              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      onlineStudentCount > 0 ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  <span className={onlineStudentCount > 0 ? 'text-emerald-700' : 'text-slate-500'}>
                    {t('dashboards.online')}: <span className="tabular-nums font-bold">{onlineStudentCount}</span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>
                    {t('dashboards.offline')}:{' '}
                    <span className="tabular-nums font-bold">
                      {Math.max(0, teacherStudentsOverview.length - onlineStudentCount)}
                    </span>
                  </span>
                </span>
              </div>
            )}

            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={copy.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-emerald-500"
              />
            </div>

            {/* Student Cards List */}
            <div className={isMobileTabbed ? 'flex items-stretch gap-2.5 overflow-x-auto pb-1.5 no-scrollbar' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[260px] md:max-h-[300px] lg:max-h-[560px] overflow-y-auto pr-1'}>
              {filteredStudents.map((st) => {
                const isSelected = st.id === selectedStudent.id;
                const stOverview = overviewByStudentId.get(st.id);
                const isOnline = Boolean(stOverview?.isOnline);
                const lastSeenAt =
                  stOverview?.lastSeenAt ||
                  stOverview?.activities?.[0]?.createdAt ||
                  stOverview?.progressUpdatedAt ||
                  null;
                const topThreeSounds = targetSoundsMeta.slice(0, 3);

                return (
                  <div
                    key={st.id}
                    onClick={() => handleSelectStudent(st.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isMobileTabbed ? 'w-[244px] shrink-0' : ''
                    } ${
                      isSelected
                        ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-200/50 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1.5 gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-2xl shrink-0">
                          <span>{st.avatar}</span>
                          <PresenceAvatarDot
                            isOnline={isOnline}
                            label={isOnline ? t('dashboards.online') : t('dashboards.offline')}
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-sm text-slate-800 truncate leading-tight block">
                            {st.name}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium block truncate">
                            {st.grade} • {st.totalExercisesCompleted} {copy.exercisesShort}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-display font-black text-emerald-700 tabular-nums shrink-0">
                        {st.accuracyRate}%
                      </span>
                    </div>

                    <div className="mb-1.5 flex items-center">
                      <StudentPresenceIndicator
                        isOnline={isOnline}
                        lastSeenAt={lastSeenAt}
                        lang={lang}
                        compact
                      />
                    </div>

                    <div className="text-[11px] text-slate-500 truncate">
                      🩺 {st.logopedicDiagnosis}
                    </div>

                    {/* Live Sound Pills */}
                    <div className="flex items-center gap-1.5 mt-2 pt-1 border-t border-slate-100 text-[10px] tabular-nums">
                      <span className="font-semibold text-slate-400">{copy.soundsLabel}</span>
                      {topThreeSounds.map((sndMeta, idx) => (
                        <span
                          key={sndMeta.sound}
                          className={`px-1.5 py-0.2 rounded font-bold ${
                            idx === 0
                              ? 'bg-rose-100 text-rose-800'
                              : idx === 1
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {sndMeta.sound}: {st.pronunciationScores?.[sndMeta.sound] ?? 0}%
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
        )}

        {/* Right Column: Selected Student's Logopedic Dashboard (8 cols) */}
        <div className={`${isMobileTabbed && mobileSection !== 'students' ? 'lg:col-span-12' : 'lg:col-span-8'} space-y-4 sm:space-y-6 min-w-0`}>
          
          {/* Student Header Summary Card */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 sm:gap-4">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="relative w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-2xl sm:text-3xl lg:text-4xl shadow-2xs shrink-0">
                  <span>{selectedStudent.avatar}</span>
                  <PresenceAvatarDot
                    isOnline={isSelectedStudentOnline}
                    size="md"
                    label={isSelectedStudentOnline ? t('dashboards.online') : t('dashboards.offline')}
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display font-black text-lg sm:text-xl lg:text-2xl text-slate-800 truncate">
                      {selectedStudent.name}
                    </h2>
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                      {selectedStudent.grade}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <StudentPresenceIndicator
                      isOnline={isSelectedStudentOnline}
                      lastSeenAt={selectedLastSeenAt}
                      lang={lang}
                    />
                    <span className="text-xs text-slate-400">
                      {copy.lastSession} <span className="font-semibold text-slate-600">{selectedStudent.lastSession}</span>
                    </span>
                    {selectedRealProgress && (
                      <span className="text-xs font-bold text-amber-600 tabular-nums">
                        · {selectedRealProgress.stars} ⭐ · {selectedRealProgress.totalExercisesDone} {copy.exercisesShort}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Diagnosis Tag */}
              <div className="bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-2xl text-left md:text-right w-full md:w-auto md:max-w-[260px] shrink-0">
                <span className="text-[10px] uppercase font-bold text-amber-800 block">
                  {copy.diagnosisLabel}
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {selectedStudent.logopedicDiagnosis}
                </span>
              </div>
            </div>

            {/* Sub-Tabs: focused segmented pills on mobile, full tab bar on desktop */}
            {isMobileTabbed ? (
              mobileSection === 'analytics' ? (
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setActiveTab('talaffuz')}
                    className={`min-h-[42px] px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeTab === 'talaffuz' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>{copy.mobSixSounds}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tahlil')}
                    className={`min-h-[42px] px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeTab === 'tahlil' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    <BarChart2 className="w-4 h-4 shrink-0" />
                    <span>{copy.tabDiag}</span>
                  </button>
                </div>
              ) : mobileSection === 'assignments' ? (
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setActiveTab('topshiriq')}
                    className={`min-h-[42px] px-2 rounded-lg text-xs font-bold cursor-pointer truncate ${
                      activeTab === 'topshiriq' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    {copy.mobAssign}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('xabar')}
                    className={`min-h-[42px] px-2 rounded-lg text-xs font-bold cursor-pointer truncate ${
                      activeTab === 'xabar' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    {copy.mobMessage}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tavsiyalar')}
                    className={`min-h-[42px] px-2 rounded-lg text-xs font-bold cursor-pointer truncate ${
                      activeTab === 'tavsiyalar' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    {copy.mobRec}
                  </button>
                </div>
              ) : null
            ) : (
            <div className="flex border-b border-slate-100 gap-2 sm:gap-3 lg:gap-4 pt-1 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab('faollik')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'faollik'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Activity className="w-4 h-4 shrink-0" />
                <span>{copy.tabLive} ({selectedActivities.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('tahlil')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'tahlil'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BarChart2 className="w-4 h-4 shrink-0" />
                {copy.tabDiag}
              </button>

              <button
                onClick={() => setActiveTab('talaffuz')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'talaffuz'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                {copy.tabSounds}
              </button>

              <button
                onClick={() => setActiveTab('topshiriq')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'topshiriq'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Plus className="w-4 h-4 shrink-0" />
                {copy.tabAssign}
              </button>

              <button
                onClick={() => setActiveTab('xabar')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'xabar'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                {copy.tabMessage}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('guruhlar')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 tabular-nums transition-all cursor-pointer ${
                  activeTab === 'guruhlar'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>{copy.tabGroups} ({teacherGroups.length})</span>
                {totalGroupUnread > 0 && (
                  <span className="px-1.5 py-0.2 rounded-md bg-rose-600 text-white text-[10px] font-bold">
                    {totalGroupUnread}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ota_onalar')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'ota_onalar'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                {copy.tabParents} ({parentUsers.length})
              </button>

              <button
                onClick={() => setActiveTab('tavsiyalar')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'tavsiyalar'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                {copy.tabRecs}
              </button>

              <button
                onClick={() => setActiveTab('hujjat')}
                className={`pb-2.5 px-1 min-h-[40px] text-xs font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  activeTab === 'hujjat'
                    ? 'border-emerald-600 text-emerald-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                {copy.tabCard}
              </button>
            </div>
            )}

          </div>

          {/* TAB 0: REAL-TIME LIVE ACTIVITY FEED & LIVE METRICS */}
          {activeTab === 'faollik' && (
            <div className="space-y-4">
              {selectedRealProgress && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block">{copy.starsLabel}</span>
                    <span className="font-display font-black text-lg sm:text-xl text-amber-600 tabular-nums">
                      {selectedRealProgress.stars} ⭐
                    </span>
                  </div>
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block">{copy.doneExercises}</span>
                    <span className="font-display font-black text-lg sm:text-xl text-slate-900 tabular-nums">
                      {selectedRealProgress.totalExercisesDone}
                    </span>
                  </div>
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block">{copy.accuracyLabel}</span>
                    <span className="font-display font-black text-lg sm:text-xl text-emerald-700 tabular-nums">
                      {selectedStudent.accuracyRate}%
                    </span>
                  </div>
                  <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block">{copy.assignmentsLabel}</span>
                    <span className="font-display font-black text-lg sm:text-xl text-indigo-700 tabular-nums">
                      {selectedAssignments.filter((a) => a.completed).length}/{selectedAssignments.length}
                    </span>
                  </div>
                </div>
              )}

              <StudentLiveActivityFeed
                activities={selectedActivities}
                studentName={selectedStudent.name}
                isOnline={isSelectedStudentOnline}
                maxItems={30}
                emptyHint={
                  backendStudentIdSet.has(selectedStudent.id)
                    ? `${selectedStudent.name} o‘z hisobiga kirib talaffuz, diagnostika, hikoya yoki so‘z mashqini bajargani zahoti natija shu yerda real vaqtda ko‘rinadi.`
                    : 'Namuna profili tanlangan. Real vaqt monitoringi uchun ro‘yxatdagi haqiqiy o‘quvchi hisobini tanlang.'
                }
              />
            </div>
          )}

          {/* TAB 1: DIAGNOSTIC SKILLS BREAKDOWN */}
          {activeTab === 'tahlil' && (
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-5 sm:space-y-6">
              <div>
                <h3 className="font-display font-bold text-base text-slate-800 mb-1">
                  {copy.diagHeading}
                </h3>
                <p className="text-xs text-slate-500">
                  {copy.diagSub}
                </p>
              </div>

              <div className="space-y-4">
                {(Object.keys(selectedStudent.diagnosticScores) as DiagnosticArea[]).map((area) => {
                  const meta = diagnosticAreasMeta[area];
                  const score = selectedStudent.diagnosticScores[area];
                  const isCritical = score < 60;

                  return (
                    <div key={area} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800 flex items-center gap-2">
                          {meta.title}
                          {isCritical && (
                            <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                              {copy.needsAttention}
                            </span>
                          )}
                        </span>
                        <span className={`font-display font-black text-sm ${
                          score >= 70 ? 'text-emerald-600' : score >= 60 ? 'text-amber-600' : 'text-rose-600'
                        }`}>
                          {score}%
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            score >= 70 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400">{meta.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Logoped Notes editor */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-800">
                    {copy.notesHeading}
                  </h4>
                  {isSavedNotes && (
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> {copy.saved}
                    </span>
                  )}
                </div>

                <textarea
                  rows={3}
                  value={currentNotes}
                  onChange={(e) => setCurrentNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs sm:text-sm text-slate-700 leading-relaxed focus:outline-emerald-500"
                />

                <div className="text-right">
                  <button
                    onClick={handleSaveNotes}
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {copy.saveNotes}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SOUNDS PROGRESS DYNAMICS (LIVE 6 SOUNDS) */}
          {activeTab === 'talaffuz' && (
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-5">
              <div>
                <h3 className="font-display font-bold text-base text-slate-800">
                  {copy.soundsHeading}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {copy.soundsSub}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {targetSoundsMeta.map((meta) => {
                  const realStat = selectedRealProgress
                    ? selectedRealProgress.pronunciationStats?.[meta.sound] ||
                      createFreshSoundStat(meta.sound)
                    : null;
                  const prog = realStat ? computeSoundProgression(realStat) : null;
                  const percent = realStat
                    ? realStat.accuracy > 0
                      ? realStat.accuracy
                      : Math.round(((prog?.totalEarnedStars || 0) / (prog?.maxStars || 24)) * 100)
                    : selectedStudent.pronunciationScores?.[meta.sound] ?? 0;
                  const stageMeta = prog
                    ? ROADMAP_LEVELS.find((l) => l.level === prog.unlockedMaxLevel) ||
                      ROADMAP_LEVELS[0]
                    : null;
                  const barColor =
                    percent >= 80
                      ? 'bg-emerald-500'
                      : percent >= 50
                      ? 'bg-sky-500'
                      : percent > 0
                      ? 'bg-amber-500'
                      : 'bg-slate-300';

                  return (
                    <div key={meta.sound} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>{meta.title}</span>
                          {prog?.isAllMastered && (
                            <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                          )}
                        </span>
                        <span className="font-black text-xs text-slate-800 tabular-nums shrink-0">
                          {percent}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(percent, 2)}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                          {prog
                            ? prog.isAllMastered
                              ? copy.masteredStage
                              : `${prog.completedLevels.length}${copy.stagesOf8}`
                            : copy.diagWatch}
                        </span>
                        {realStat && (
                          <span className="text-[10px] font-semibold text-slate-500 tabular-nums">
                            {realStat.correctAttempts}/{realStat.totalAttempts} {copy.attemptsUnit}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed pt-0.5">
                        {meta.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-emerald-900 font-medium leading-relaxed">
                  🎯 <strong>{selectedStudent.soundDifficulties[0] || targetSoundsMeta[0]?.sound || 'R'}</strong> ({copy.soundSuffix})
                </span>
                <button
                  onClick={() => onNavigate('talaffuz')}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[40px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer whitespace-nowrap shrink-0 text-center"
                >
                  {copy.startPractice}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: ASSIGN HOMEWORK */}
          {activeTab === 'topshiriq' && (
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-5">
              <div>
                <h3 className="font-display font-bold text-base text-slate-800">
                  {selectedStudent.name} {copy.assignHeading}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {copy.assignSub}
                </p>
              </div>

              {assignmentCreatedSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{copy.assignSuccess}</span>
                </div>
              )}

              <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{copy.assignName}</label>
                  <input
                    type="text"
                    required
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                    placeholder={`${targetSoundsMeta[0]?.sound || 'R'} ${copy.soundSuffix}`}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">{copy.assignType}</label>
                    <select
                      value={assignType}
                      onChange={(e) => setAssignType(e.target.value as any)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="pronunciation">{copy.typePron}</option>
                      <option value="story">{copy.typeStory}</option>
                      <option value="diagnostic">{copy.typeDiag}</option>
                      <option value="exercise">{copy.typeEx}</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">{copy.assignTargetSound}</label>
                    <select
                      value={assignSound}
                      onChange={(e) => setAssignSound(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {targetSoundsMeta.map((m) => (
                        <option key={m.sound} value={m.sound}>
                          {m.sound} — {m.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">{copy.assignDue}</label>
                    <input
                      type="text"
                      value={assignDueDate}
                      onChange={(e) => setAssignDueDate(e.target.value)}
                      placeholder="18:00"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">{copy.assignGuide}</label>
                  <textarea
                    rows={2}
                    value={assignDesc}
                    onChange={(e) => setAssignDesc(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSavingAssignment}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                >
                  {isSavingAssignment && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                  <span>{copy.assignSubmit}</span>
                </button>
              </form>

              {selectedAssignments.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-700">
                    Biriktirilgan vazifalar holati ({selectedAssignments.filter((a) => a.completed).length}/{selectedAssignments.length} bajarildi)
                  </h4>
                  <div className="space-y-2">
                    {selectedAssignments.map((asg) => (
                      <div
                        key={asg.id}
                        className={`p-3 rounded-2xl border flex items-start justify-between gap-2.5 text-xs ${
                          asg.completed
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">{asg.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {asg.description} · Muddat: {asg.dueDate}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap ${
                            asg.completed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {asg.completed ? '✓ Bajarildi' : 'Kutilmoqda'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <StudentChatAndHomeworkPanel
                  studentId={selectedStudent.id}
                  studentName={selectedStudent.name}
                  viewerRole="teacher"
                  assignments={selectedAssignments}
                  onRefreshData={onRefreshTeacherData}
                  isBackendStudent={backendStudentIdSet.has(selectedStudent.id)}
                  defaultTab="homework"
                />
              </div>
            </div>
          )}

          {/* TAB 4: SEND NOTIFICATION TO PARENT */}
          {activeTab === 'xabar' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div>
                <h3 className="font-display font-bold text-base text-slate-800">
                  {selectedStudent.name} ning ota-onasiga bildirishnoma yuborish
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Xabar ota-ona shaxsiy kabinetida va brauzer bildirishnomasida ko‘rinadi.
                </p>
              </div>

              {notificationSentSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Xabar muvaffaqiyatli yetkazildi!</span>
                </div>
              )}

              {/* Quick Preset Buttons */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-600 block">Tezkor namunaviy xabarlar:</span>
                <div className="flex flex-col gap-2">
                  {[
                    `Farzandingiz ${selectedStudent.name} bugun R tovushini muvaffaqiyatli talaffuz qildi (85% aniqlik)!`,
                    `Iltimos, bugun uyda «Rasmlar kuni» hikoyasini 10 daqiqa birga tinglab takrorlang.`,
                    `Farzandingiz haftalik topshiriqlarni to‘liq yakunladi. O‘sish sur’ati juda ijobiy!`,
                  ].map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => handleSendNotificationToParent(preset)}
                      className="text-left p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs text-slate-700 transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span>💬 {preset}</span>
                      <Send className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom message */}
              <div className="pt-2 space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Yoki o‘zingiz xabar yozing:</label>
                <textarea
                  rows={3}
                  value={parentMsgText}
                  onChange={(e) => setParentMsgText(e.target.value)}
                  placeholder="Hurmatli ota-ona, bugungi darsimizda..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleSendNotificationToParent()}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Xabarni yuborish
                </button>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <StudentChatAndHomeworkPanel
                  studentId={selectedStudent.id}
                  studentName={selectedStudent.name}
                  viewerRole="teacher"
                  assignments={selectedAssignments}
                  onRefreshData={onRefreshTeacherData}
                  isBackendStudent={backendStudentIdSet.has(selectedStudent.id)}
                  defaultTab="chat"
                />
              </div>
            </div>
          )}

          {/* TAB 5: RECOMMENDED ACTIVITIES */}
          {activeTab === 'tavsiyalar' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-slate-800 mb-1">
                  Individual korreksion mashg‘ulotlar rejasi
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedStudent.name} uchun diagnostika natijasiga binoan tavsiya etilgan faoliyatlar:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {selectedStudent.recommendedModules.map((mod) => (
                  <div key={mod} className="p-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 flex flex-col justify-between">
                    <div>
                      <div className="text-3xl mb-2">🎯</div>
                      <h4 className="font-bold text-sm text-slate-800 mb-1">Korreksion mashq</h4>
                      <p className="text-xs text-slate-500">Fonematik eshitish va nutqiy rivojlanish moduli</p>
                    </div>

                    <button
                      onClick={() => onNavigate(mod)}
                      className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold bg-white hover:bg-emerald-100 text-emerald-800 py-2 px-3 rounded-xl border border-emerald-200 transition-colors cursor-pointer"
                    >
                      <span>Mashqni ochish</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PRINTABLE CARD */}
          {activeTab === 'hujjat' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="border-b-2 border-slate-800 pb-4 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  O‘zbekiston Respublikasi Maktabgacha va maktab ta’limi vazirligi
                </span>
                <h3 className="font-display font-black text-xl text-slate-900 mt-1">
                  {copy.cardTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">F.I.Sh / Name:</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedStudent.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Grade / Age:</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedStudent.grade} ({selectedStudent.age})</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.diagnosisLabel}</span>
                  <span className="font-bold text-slate-900">{selectedStudent.logopedicDiagnosis}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.soundsLabel}</span>
                  <span className="font-bold text-rose-700">{selectedStudent.soundDifficulties.join(', ')}</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-2xl p-3.5 sm:p-4 bg-slate-50/50 space-y-2">
                <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wider">
                  {copy.tabDiag} (%):
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-center text-xs">
                  {(Object.keys(selectedStudent.diagnosticScores) as DiagnosticArea[]).map((k) => (
                    <div key={k} className="bg-white p-2 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 block leading-tight truncate">
                        {diagnosticAreasMeta[k].title}
                      </span>
                      <span className="font-black text-sm text-slate-900 tabular-nums">
                        {selectedStudent.diagnosticScores[k]}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-xs space-y-1">
                <span className="font-bold text-slate-700 block">Mutaxassis tavsiyasi:</span>
                <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 italic leading-relaxed">
                  "{selectedStudent.notes}"
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 pt-4 border-t border-slate-200 text-xs text-slate-500">
                <span suppressHydrationWarning>Sana: {new Date().toLocaleDateString('uz-UZ')}</span>
                <span>Mas’ul logoped: {currentUser?.name || 'Dilnoza Karimova'} (imzo)</span>
              </div>
            </div>
          )}

          {/* TAB: OTA-ONALAR (PARENT ACCOUNTS MANAGEMENT) */}
          {activeTab === 'ota_onalar' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    Ota-ona hisoblarini boshqarish
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Logoped sifatida siz ota-ona hisobini yaratasiz; ota-ona esa tizimga kirib o‘z farzandini qo‘shishi mumkin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setParentModalError(null);
                    setShowAddParentModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>Yangi ota-ona yaratish</span>
                </button>
              </div>

              {parentCreatedNotice && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{parentCreatedNotice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setParentCreatedNotice(null)}
                    className="text-emerald-600 hover:text-emerald-800 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {parentUsers.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-700">
                    Hozircha ota-ona hisoblari yaratilmagan
                  </p>
                  <p className="text-xs text-slate-500">
                    «Yangi ota-ona yaratish» tugmasini bosib ota-ona uchun email va parol yarating, so‘ng uning farzandlarini qo‘shing.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {parentUsers.map((p) => {
                    const pChildren = getChildrenForParent(p);
                    return (
                      <div
                        key={p.id}
                        className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-2xl shrink-0">{p.avatar}</span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-bold text-sm text-slate-900 truncate">{p.name}</p>
                                <span className="text-[11px] font-semibold text-emerald-700">
                                  · {p.status === 'active' ? 'Faol' : 'Nofaol'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 truncate">
                                {p.email}
                                {p.phone ? ` · ${p.phone}` : ''}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openAddChildForParent(p)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0"
                          >
                            <UserPlus className="w-3.5 h-3.5 shrink-0" />
                            <span>Farzand qo‘shish</span>
                          </button>
                        </div>

                        {/* Parent's linked children list */}
                        <div className="pt-3 border-t border-slate-200/80 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-500">
                            <span className="font-bold text-slate-700 flex items-center gap-1.5">
                              <GraduationCap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                              <span>Farzandlari ({pChildren.length} nafar)</span>
                            </span>
                            <span className="leading-snug">Har bir farzand o‘z email va paroli bilan O‘quvchi roliga kiradi</span>
                          </div>

                          {pChildren.length === 0 ? (
                            <p className="text-xs text-slate-500 italic">
                              Hali farzand qo‘shilmagan. Yuqoridagi «Farzand qo‘shish» tugmasini bosing.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {pChildren.map((child) => (
                                <div
                                  key={child.id}
                                  className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-lg shrink-0">{child.avatar}</span>
                                    <div className="min-w-0">
                                      <p className="font-bold text-xs text-slate-900 truncate">
                                        {child.name}
                                      </p>
                                      <p className="text-[11px] text-slate-500 truncate">
                                        {child.email}
                                        {child.organization ? ` · ${child.organization}` : ''}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedStudentId(child.id);
                                      setActiveTab('topshiriq');
                                    }}
                                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer py-1"
                                  >
                                    Vazifa berish
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* DEDICATED GROUPS TAB WITH GRADE TAG SELECTOR & STATUS FILTERS */}
          {activeTab === 'guruhlar' && (
            <LogopedGroupsPanel
              lang={lang}
              groups={teacherGroups}
              isLoading={isLoadingGroups}
              onRefresh={() => loadTeacherGroups(false)}
              onGroupUpdated={(updated) => {
                setTeacherGroups((prev) =>
                  prev.map((g) => (g.id === updated.id ? updated : g))
                );
              }}
              onGroupCreated={(created) => {
                setTeacherGroups((prev) =>
                  prev.some((g) => g.id === created.id) ? prev : [created, ...prev]
                );
              }}
              onOpenGroupChat={(groupId) => {
                if (onOpenGroupChat) {
                  onOpenGroupChat(groupId);
                } else {
                  onNavigate('chat');
                }
              }}
            />
          )}

        </div>

      </div>
            </div>
          )}
        </div>
      </div>

      {/* ADD CHILD FOR PARENT MODAL (Logoped -> Parent's Child Student Account) */}
      {targetParentForChild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Farzand (O‘quvchi) hisobi yaratish
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Ota-ona: <strong className="text-slate-800">{targetParentForChild.name}</strong> ({targetParentForChild.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTargetParentForChild(null)}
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

            <form onSubmit={handleCreateChildForParentSubmit} className="space-y-3 text-xs">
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
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email manzili:</label>
                <input
                  type="email"
                  required
                  value={childEmail}
                  onChange={(e) => setChildEmail(e.target.value)}
                  placeholder="farzand@gmail.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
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
                    className="w-full p-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowChildPassword((prev) => !prev)}
                    aria-label={showChildPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showChildPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <CountryPhoneInput
                id="logoped-add-child-phone"
                label={t('auth.phoneLabel')}
                optionalTag={t('auth.optionalLabel')}
                value={childPhone}
                onChange={setChildPhone}
                required={false}
              />

              <div>
                <label className="font-bold text-slate-700 block mb-1">Sinfi / Maktab (ixtiyoriy):</label>
                <input
                  type="text"
                  value={childGrade}
                  onChange={(e) => setChildGrade(e.target.value)}
                  placeholder="Masalan: 2-«A» sinf"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTargetParentForChild(null)}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[40px] rounded-xl text-slate-600 bg-slate-100 sm:bg-transparent hover:bg-slate-100 font-bold cursor-pointer text-center"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isCreatingChild}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold cursor-pointer shadow-xs"
                >
                  {isCreatingChild && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Farzand yaratish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD PARENT MODAL (Logoped -> Parent) */}
      {showAddParentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white max-w-md w-full rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">
                  Yangi ota-ona yaratish
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Ota-ona ushbu email va parol orqali kirib, o‘z farzandini yarata oladi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddParentModal(false)}
                aria-label="Oynani yopish"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {parentModalError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{parentModalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateParentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Ota-onaning to‘liq ismi:</label>
                <input
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder="Masalan: Botir Valiyev"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email manzili:</label>
                <input
                  type="email"
                  required
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="otaona@gmail.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Parol:</label>
                <div className="relative">
                  <input
                    type={showParentPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={parentPassword}
                    onChange={(e) => setParentPassword(e.target.value)}
                    placeholder="Kamida 6 ta belgi"
                    className="w-full p-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowParentPassword((prev) => !prev)}
                    aria-label={showParentPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showParentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <CountryPhoneInput
                id="logoped-add-parent-phone"
                label={t('auth.phoneLabel')}
                optionalTag={t('auth.optionalLabel')}
                value={parentPhone}
                onChange={setParentPhone}
                required={false}
              />

              {backendStudentUsers.length > 0 && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Mavjud o‘quvchini biriktirish (ixtiyoriy):
                  </label>
                  <select
                    value={parentLinkedStudentId}
                    onChange={(e) => setParentLinkedStudentId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    <option value="">Keyinroq ota-ona o‘zi farzand yaratadi</option>
                    {backendStudentUsers.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddParentModal(false)}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[40px] rounded-xl text-slate-600 bg-slate-100 sm:bg-transparent hover:bg-slate-100 font-bold cursor-pointer text-center"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isCreatingParent}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold cursor-pointer shadow-xs"
                >
                  {isCreatingParent && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Ota-ona yaratish</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ClinicalReportPdfModal
        isOpen={showPdfModal}
        onClose={() => setShowPdfModal(false)}
        studentName={selectedStudent.name}
        grade={selectedStudent.grade}
        teacherName={currentUser?.name}
        progress={selectedRealEntry?.progress || null}
      />
    </div>
  );
};
