'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  CopyPlus,
  Eye,
  FlaskConical,
  Globe,
  GripVertical,
  Layers,
  Link2,
  Loader2,
  Lock,
  Megaphone,
  MessageSquare,
  Mic,
  MoveRight,
  Pin,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Sparkles,
  Square,
  Target,
  Trash2,
  Undo2,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { StudentProfile, User, ViewMode } from '../../types';
import {
  addCourseMembersApi,
  CourseAttendanceStatus,
  CourseCoverAccent,
  CourseDetailView,
  CourseLessonRecord,
  CourseLevel,
  CourseLinkedExerciseView,
  CourseModuleRecord,
  CourseSessionMode,
  CourseStatus,
  CourseTemplateDefinition,
  CourseVisibility,
  createCourseAnnouncementApi,
  createCourseFromTemplateApi,
  createCourseSessionApi,
  deleteCourseApi,
  deleteCourseSessionApi,
  fetchCourseDetailApi,
  fetchCourseTemplatesApi,
  regenerateCourseInviteCodeApi,
  removeCourseMemberApi,
  reviewCourseJoinRequestApi,
  sendCourseProgressReportApi,
  updateCourseApi,
  updateSessionAttendanceApi,
} from '../../services/coursesApi';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { CourseCertificateModal } from './CourseCertificateModal';
import { CourseExercisePickerModal, findNotiqExercise } from './CourseExercisePickerModal';
import { CourseExerciseSandboxModal } from './CourseExerciseSandboxModal';
import { CourseStudentPreviewModal } from './CourseStudentPreviewPanel';
import { CourseCreationWizardModal } from './CourseCreationWizardModal';
import { CourseMasteryAnalyticsPanel } from './CourseMasteryAnalyticsPanel';
import { AnalyticsFilterToolbar } from './AnalyticsFilterToolbar';
import { PdfBrandingModal } from './PdfBrandingModal';
import {
  loadPdfBranding,
  PdfReportBranding,
  savePdfBranding,
} from './pdfBrandingStore';
import {
  AnalyticsFilterState,
  computeCourseMasteryStats,
  createDefaultAnalyticsFilter,
  extractAvailableGrades,
  filterCourseEnrollments,
  isFilterActive,
} from './courseMasteryAnalytics';
import {
  exportCourseAnalyticsExcel,
  exportCourseAnalyticsPdf,
} from './studioAnalyticsExport';
import {
  moveLessonsWithPosition,
  reorderModulesWithPosition,
} from './courseDndUtils';
import { useCoursePointerDnd } from './useCoursePointerDnd';
import {
  SPRING_GHOST,
  SPRING_INSERTION,
  SPRING_LAYOUT,
  SPRING_PANEL,
} from './studioMotionPresets';

interface TeacherCoursesWorkspaceProps {
  lang: AppLanguage;
  teacherId?: string;
  teacherName?: string;
  organizationName?: string;
  courses: CourseDetailView[];
  isLoading: boolean;
  assignedStudents: User[];
  studentProfiles?: StudentProfile[];
  initialSelectedCourseId?: string | null;
  openWizardNonce?: number;
  resetListNonce?: number;
  onClearInitialSelected?: () => void;
  onActiveCourseChange?: (course: { id: string; title: string } | null) => void;
  onCoursesChanged: () => Promise<void>;
  onOpenGroupChat?: (groupId: string) => void;
  onNavigate?: (view: ViewMode) => void;
}

const LINKED_EXERCISES: Array<{ value: CourseLinkedExerciseView; labels: Record<AppLanguage, string> }> = [
  { value: 'talaffuz', labels: { uz: 'Talaffuz trenajyori', ru: 'Тренажёр звуков', en: 'Pronunciation Trainer', kaa: 'Айтылыў тренажёры' } },
  { value: 'artikulyatsiya', labels: { uz: 'Artikulyatsiya oynasi', ru: 'Артикуляционное зеркало', en: 'Articulation Mirror', kaa: 'Артикуляция айнасы' } },
  { value: 'tovush', labels: { uz: 'Tovushni top', ru: 'Найди звук', en: 'Find the Sound', kaa: 'Сести тап' } },
  { value: 'rasm', labels: { uz: 'Rasmini nomla', ru: 'Назови картинку', en: 'Name the Picture', kaa: 'Сүўретти ата' } },
  { value: 'soz', labels: { uz: 'So‘zni tuz', ru: 'Собери слово', en: 'Build the Word', kaa: 'Сөзди дүз' } },
  { value: 'gap', labels: { uz: 'Gap tuz', ru: 'Составь предложение', en: 'Build a Sentence', kaa: 'Гәп дүз' } },
  { value: 'hikoya', labels: { uz: 'Hikoya tuz', ru: 'Составь рассказ', en: 'Create a Story', kaa: 'Ертек дүз' } },
  { value: 'hikoyachalar', labels: { uz: 'Audio hikoyachalar', ru: 'Аудиосказки', en: 'Audio Stories', kaa: 'Аудио ертеклер' } },
  { value: 'tez_aytish', labels: { uz: 'Tez aytishlar va metronom', ru: 'Скороговорки и метроном', en: 'Tongue Twisters & Metronome', kaa: 'Жаңылтпашлар ҳәм метроном' } },
  { value: 'diagnostika', labels: { uz: 'Logopedik diagnostika', ru: 'Диагностика речи', en: 'Speech Diagnostic', kaa: 'Логопедиялық диагностика' } },
];

const SOUNDS_LIST = ['ALL', 'R', 'L', 'S', 'SH', 'CH', 'Q'];

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    newCourse: string;
    templatesTitle: string;
    templatesSub: string;
    launchOpen: string;
    launchClosed: string;
    filterAll: string;
    filterOpen: string;
    filterClosed: string;
    filterDraft: string;
    searchPlaceholder: string;
    openLabel: string;
    closedLabel: string;
    publishedLabel: string;
    draftLabel: string;
    archivedLabel: string;
    modulesUnit: string;
    lessonsUnit: string;
    studentsUnit: string;
    requestsPending: string;
    emptyCourses: string;
    emptyCoursesDesc: string;
    backToList: string;
    openGroupChat: string;
    tabCurriculum: string;
    tabMembers: string;
    tabSchedule: string;
    tabAnnouncements: string;
    addModule: string;
    addLesson: string;
    saveCurriculum: string;
    saving: string;
    savedMsg: string;
    inviteCodeTitle: string;
    copyCode: string;
    copied: string;
    regenerateCode: string;
    joinRequestsTitle: string;
    noJoinRequests: string;
    approve: string;
    reject: string;
    directAddTitle: string;
    directAddBtn: string;
    enrolledTitle: string;
    noEnrolled: string;
    sendParentReport: string;
    reportNotePlaceholder: string;
    reportSent: string;
    viewCertificate: string;
    removeMember: string;
    addSessionTitle: string;
    sessionTitlePlaceholder: string;
    sessionOnline: string;
    sessionOffline: string;
    meetingUrlPlaceholder: string;
    addSessionBtn: string;
    noSessions: string;
    present: string;
    late: string;
    absent: string;
    announcementTitle: string;
    announcementPlaceholder: string;
    pinAnnouncement: string;
    broadcastGroup: string;
    publishAnnouncement: string;
    noAnnouncements: string;
    deleteCourse: string;
    confirmDelete: string;
    cancel: string;
    createModalTitle: string;
    courseTitleLabel: string;
    courseDescLabel: string;
    visibilityLabel: string;
    targetSoundLabel: string;
    levelLabel: string;
    autoGroupLabel: string;
    createBtn: string;
    recordAudio: string;
    stopAudio: string;
    videoUrlLabel: string;
    linkedExerciseLabel: string;
    homeworkPromptLabel: string;
    lessonContentLabel: string;
  }
> = {
  uz: {
    title: 'Ochiq va yopiq kurslar studiyasi',
    subtitle: 'O‘quvchilar uchun ochiq kurslar yoki taklif kodi va ariza orqali kiriladigan yopiq intensiv kurslar yarating.',
    newCourse: 'Yangi kurs',
    templatesTitle: 'Tayyor kurs shablonlaridan 1 klikda yaratish',
    templatesSub: 'Modullar, darslar va Notiq-Kids mashqlari oldindan ulangan logopedik dasturlar.',
    launchOpen: 'Ochiq kurs sifatida',
    launchClosed: 'Yopiq kurs sifatida',
    filterAll: 'Barchasi',
    filterOpen: 'Ochiq',
    filterClosed: 'Yopiq',
    filterDraft: 'Qoralama',
    searchPlaceholder: 'Kurs nomi yoki tovush bo‘yicha qidirish...',
    openLabel: 'Ochiq kurs',
    closedLabel: 'Yopiq kurs',
    publishedLabel: 'Faol',
    draftLabel: 'Qoralama',
    archivedLabel: 'Arxiv',
    modulesUnit: 'modul',
    lessonsUnit: 'dars',
    studentsUnit: 'o‘quvchi',
    requestsPending: 'ta ariza kutmoqda',
    emptyCourses: 'Hali kurslar yaratilmagan',
    emptyCoursesDesc: 'Yuqoridagi tayyor shablonlardan birini 1 klikda ishga tushiring yoki «Yangi kurs» tugmasini bosing.',
    backToList: 'Barcha kurslar',
    openGroupChat: 'Kurs guruh chati',
    tabCurriculum: 'Dastur va Darslar',
    tabMembers: 'Ishtirokchilar va Kirish',
    tabSchedule: 'Jadval va Davomat',
    tabAnnouncements: 'E’lonlar va Chat',
    addModule: 'Modul qo‘shish',
    addLesson: 'Dars qo‘shish',
    saveCurriculum: 'Dasturni saqlash',
    saving: 'Saqlanmoqda...',
    savedMsg: 'O‘zgarishlar saqlandi!',
    inviteCodeTitle: 'Yopiq kurs taklif kodi',
    copyCode: 'Nusxalash',
    copied: 'Nusxalandi',
    regenerateCode: 'Kodni yangilash',
    joinRequestsTitle: 'Kirish arizalari',
    noJoinRequests: 'Hozircha kutilayotgan arizalar yo‘q.',
    approve: 'Tasdiqlash',
    reject: 'Rad etish',
    directAddTitle: 'O‘quvchini kursga bevosita qo‘shish',
    directAddBtn: 'Kursga qo‘shish',
    enrolledTitle: 'Kurs ishtirokchilari va progress',
    noEnrolled: 'Hali kursga yozilgan o‘quvchilar yo‘q.',
    sendParentReport: 'Ota-onaga hisobot',
    reportNotePlaceholder: 'Ota-ona uchun qo‘shimcha logoped tavsiyasi (ixtiyoriy)...',
    reportSent: 'Progress hisoboti ota-ona chatiga muvaffaqiyatli yuborildi!',
    viewCertificate: 'Sertifikat',
    removeMember: 'Chiqarish',
    addSessionTitle: 'Yangi mashg‘ulot rejalashtirish',
    sessionTitlePlaceholder: 'Masalan: 1-jonli mashg‘ulot — R tovushi tebranishi',
    sessionOnline: 'Onlayn',
    sessionOffline: 'Oflayn (xonada)',
    meetingUrlPlaceholder: 'https://meet.google.com/... (ixtiyoriy)',
    addSessionBtn: 'Jadvalga qo‘shish',
    noSessions: 'Hali rejalashtirilgan mashg‘ulotlar yo‘q.',
    present: 'Keldi',
    late: 'Kechikdi',
    absent: 'Kelmadi',
    announcementTitle: 'Yangi e’lon joylash',
    announcementPlaceholder: 'O‘quvchilar va ota-onalar uchun muhim e’lon yoki dars eslatmasi yozing...',
    pinAnnouncement: 'Yuqoriga mahkamlash',
    broadcastGroup: 'Kurs guruh chatiga ham yuborish',
    publishAnnouncement: 'E’lonni joylash',
    noAnnouncements: 'Hali e’lonlar joylanmagan.',
    deleteCourse: 'Kursni o‘chirish',
    confirmDelete: 'Haqiqatan ham o‘chirilsinmi?',
    cancel: 'Bekor qilish',
    createModalTitle: 'Yangi logopedik kurs yaratish',
    courseTitleLabel: 'Kurs nomi',
    courseDescLabel: 'Qisqacha tavsif',
    visibilityLabel: 'Kirish turi',
    targetSoundLabel: 'Maqsadli tovush',
    levelLabel: 'Daraja',
    autoGroupLabel: 'Kurs uchun guruh chatini avtomatik yaratish',
    createBtn: 'Kurs yaratish',
    recordAudio: 'Audio yo‘riqnoma yozish',
    stopAudio: 'To‘xtatish',
    videoUrlLabel: 'Video havola (https://)',
    linkedExerciseLabel: 'Ulangan Notiq-Kids mashqi',
    homeworkPromptLabel: 'Uyga vazifa ko‘rsatmasi',
    lessonContentLabel: 'Dars matni va metodik yo‘riqnoma',
  },
  ru: {
    title: 'Студия открытых и закрытых курсов',
    subtitle: 'Создавайте открытые курсы или закрытые интенсивы с инвайт-кодом и подтверждением заявок.',
    newCourse: 'Новый курс',
    templatesTitle: 'Создание из готовых шаблонов в 1 клик',
    templatesSub: 'Программы с модулями, уроками и привязанными упражнениями Notiq-Kids.',
    launchOpen: 'Как открытый',
    launchClosed: 'Как закрытый',
    filterAll: 'Все',
    filterOpen: 'Открытые',
    filterClosed: 'Закрытые',
    filterDraft: 'Черновики',
    searchPlaceholder: 'Поиск по названию или звуку...',
    openLabel: 'Открытый курс',
    closedLabel: 'Закрытый курс',
    publishedLabel: 'Активен',
    draftLabel: 'Черновик',
    archivedLabel: 'Архив',
    modulesUnit: 'мод.',
    lessonsUnit: 'ур.',
    studentsUnit: 'уч.',
    requestsPending: 'заявок ждут',
    emptyCourses: 'Курсы ещё не созданы',
    emptyCoursesDesc: 'Запустите готовый шаблон в 1 клик выше или нажмите «Новый курс».',
    backToList: 'Все курсы',
    openGroupChat: 'Групповой чат курса',
    tabCurriculum: 'Программа и Уроки',
    tabMembers: 'Участники и Доступ',
    tabSchedule: 'Расписание и Посещаемость',
    tabAnnouncements: 'Объявления и Чат',
    addModule: 'Добавить модуль',
    addLesson: 'Добавить урок',
    saveCurriculum: 'Сохранить программу',
    saving: 'Сохранение...',
    savedMsg: 'Изменения сохранены!',
    inviteCodeTitle: 'Инвайт-код закрытого курса',
    copyCode: 'Копировать',
    copied: 'Скопировано',
    regenerateCode: 'Обновить код',
    joinRequestsTitle: 'Заявки на вступление',
    noJoinRequests: 'Нет ожидающих заявок.',
    approve: 'Одобрить',
    reject: 'Отклонить',
    directAddTitle: 'Добавить ученика напрямую',
    directAddBtn: 'Добавить в курс',
    enrolledTitle: 'Участники и прогресс',
    noEnrolled: 'Пока нет записанных учеников.',
    sendParentReport: 'Отчёт родителю',
    reportNotePlaceholder: 'Дополнительная рекомендация логопеда (необязательно)...',
    reportSent: 'Отчёт о прогрессе отправлен в чат с родителем!',
    viewCertificate: 'Сертификат',
    removeMember: 'Исключить',
    addSessionTitle: 'Запланировать занятие',
    sessionTitlePlaceholder: 'Например: Живой урок 1 — постановка звука Р',
    sessionOnline: 'Онлайн',
    sessionOffline: 'Офлайн',
    meetingUrlPlaceholder: 'https://meet.google.com/... (необязательно)',
    addSessionBtn: 'Добавить в расписание',
    noSessions: 'Занятий пока нет.',
    present: 'Был',
    late: 'Опоздал',
    absent: 'Не был',
    announcementTitle: 'Новое объявление',
    announcementPlaceholder: 'Напишите объявление для учеников и родителей...',
    pinAnnouncement: 'Закрепить сверху',
    broadcastGroup: 'Отправить также в чат группы',
    publishAnnouncement: 'Опубликовать',
    noAnnouncements: 'Объявлений пока нет.',
    deleteCourse: 'Удалить курс',
    confirmDelete: 'Точно удалить курс?',
    cancel: 'Отмена',
    createModalTitle: 'Создать логопедический курс',
    courseTitleLabel: 'Название курса',
    courseDescLabel: 'Описание',
    visibilityLabel: 'Тип доступа',
    targetSoundLabel: 'Целевой звук',
    levelLabel: 'Уровень',
    autoGroupLabel: 'Автоматически создать групповой чат для курса',
    createBtn: 'Создать курс',
    recordAudio: 'Записать аудио-инструкцию',
    stopAudio: 'Остановить',
    videoUrlLabel: 'Видео-ссылка (https://)',
    linkedExerciseLabel: 'Связанное упражнение Notiq-Kids',
    homeworkPromptLabel: 'Домашнее задание',
    lessonContentLabel: 'Текст урока и методические указания',
  },
  en: {
    title: 'Open & Closed Courses Studio',
    subtitle: 'Create open speech courses or closed cohort programs with invite codes and join approvals.',
    newCourse: 'New Course',
    templatesTitle: '1-Click Starter Templates',
    templatesSub: 'Ready-made speech therapy curricula linked to Notiq-Kids exercises.',
    launchOpen: 'Launch Open',
    launchClosed: 'Launch Closed',
    filterAll: 'All',
    filterOpen: 'Open',
    filterClosed: 'Closed',
    filterDraft: 'Draft',
    searchPlaceholder: 'Search by title or target sound...',
    openLabel: 'Open course',
    closedLabel: 'Closed course',
    publishedLabel: 'Published',
    draftLabel: 'Draft',
    archivedLabel: 'Archived',
    modulesUnit: 'modules',
    lessonsUnit: 'lessons',
    studentsUnit: 'students',
    requestsPending: 'pending requests',
    emptyCourses: 'No courses created yet',
    emptyCoursesDesc: 'Start from a 1-click starter template above or create a custom course.',
    backToList: 'All courses',
    openGroupChat: 'Course Group Chat',
    tabCurriculum: 'Curriculum & Lessons',
    tabMembers: 'Members & Access',
    tabSchedule: 'Schedule & Attendance',
    tabAnnouncements: 'Announcements & Chat',
    addModule: 'Add Module',
    addLesson: 'Add Lesson',
    saveCurriculum: 'Save Curriculum',
    saving: 'Saving...',
    savedMsg: 'Changes saved!',
    inviteCodeTitle: 'Closed Course Invite Code',
    copyCode: 'Copy',
    copied: 'Copied',
    regenerateCode: 'Regenerate',
    joinRequestsTitle: 'Join Requests',
    noJoinRequests: 'No pending join requests.',
    approve: 'Approve',
    reject: 'Reject',
    directAddTitle: 'Enroll Assigned Student Directly',
    directAddBtn: 'Add to Course',
    enrolledTitle: 'Enrolled Students & Progress',
    noEnrolled: 'No students enrolled yet.',
    sendParentReport: 'Send Parent Report',
    reportNotePlaceholder: 'Optional therapist note for the parent...',
    reportSent: 'Progress report sent to the parent chat!',
    viewCertificate: 'Certificate',
    removeMember: 'Remove',
    addSessionTitle: 'Schedule New Session',
    sessionTitlePlaceholder: 'e.g. Live Session 1 — R Sound Articulation',
    sessionOnline: 'Online',
    sessionOffline: 'In-person',
    meetingUrlPlaceholder: 'https://meet.google.com/... (optional)',
    addSessionBtn: 'Add Session',
    noSessions: 'No sessions scheduled yet.',
    present: 'Present',
    late: 'Late',
    absent: 'Absent',
    announcementTitle: 'Post Announcement',
    announcementPlaceholder: 'Write an update or reminder for learners and parents...',
    pinAnnouncement: 'Pin to top',
    broadcastGroup: 'Also broadcast to course group chat',
    publishAnnouncement: 'Publish',
    noAnnouncements: 'No announcements yet.',
    deleteCourse: 'Delete Course',
    confirmDelete: 'Confirm permanent deletion?',
    cancel: 'Cancel',
    createModalTitle: 'Create Speech Therapy Course',
    courseTitleLabel: 'Course title',
    courseDescLabel: 'Description',
    visibilityLabel: 'Access type',
    targetSoundLabel: 'Target sound',
    levelLabel: 'Level',
    autoGroupLabel: 'Automatically create linked course group chat',
    createBtn: 'Create Course',
    recordAudio: 'Record voice guide',
    stopAudio: 'Stop',
    videoUrlLabel: 'Video URL (https://)',
    linkedExerciseLabel: 'Linked Notiq-Kids Exercise',
    homeworkPromptLabel: 'Homework prompt',
    lessonContentLabel: 'Lesson notes & instructions',
  },
  kaa: {
    title: 'Ашық ҳәм жабық курслар студиясы',
    subtitle: 'Оқыўшылар ушын ашық курслар ямаса мирәт коды ҳәм арза арқалы кирилетуғын жабық курслар жаратың.',
    newCourse: 'Жаңа курс',
    templatesTitle: 'Таяр курс шаблонларынан 1 кликте жаратыў',
    templatesSub: 'Модуллер, сабақлар ҳәм Notiq-Kids шынығыўлары алдыннан жалғанған бағдарламалар.',
    launchOpen: 'Ашық курс етип',
    launchClosed: 'Жабық курс етип',
    filterAll: 'Барлығы',
    filterOpen: 'Ашық',
    filterClosed: 'Жабық',
    filterDraft: 'Қаралама',
    searchPlaceholder: 'Курс аты ямаса сес бойынша излеў...',
    openLabel: 'Ашық курс',
    closedLabel: 'Жабық курс',
    publishedLabel: 'Белсенди',
    draftLabel: 'Қаралама',
    archivedLabel: 'Архив',
    modulesUnit: 'модуль',
    lessonsUnit: 'сабақ',
    studentsUnit: 'оқыўшы',
    requestsPending: 'арза күтпекте',
    emptyCourses: 'Ҳәли курслар жаратылмаған',
    emptyCoursesDesc: 'Жоқарыдағы таяр шаблонлардан бирин 1 кликте баслаң ямаса «Жаңа курс»ты басың.',
    backToList: 'Барлық курслар',
    openGroupChat: 'Курс топар чаты',
    tabCurriculum: 'Бағдарлама ҳәм Сабақлар',
    tabMembers: 'Қатнасыўшылар ҳәм Кириў',
    tabSchedule: 'Кесте ҳәм Қатнасыў',
    tabAnnouncements: 'Дағазалар ҳәм Чат',
    addModule: 'Модуль қосыў',
    addLesson: 'Сабақ қосыў',
    saveCurriculum: 'Бағдарламаны сақлаў',
    saving: 'Сақланбақта...',
    savedMsg: 'Өзгерислер сақланды!',
    inviteCodeTitle: 'Жабық курс мирәт коды',
    copyCode: 'Көшириў',
    copied: 'Көширилди',
    regenerateCode: 'Кодты жаңалаў',
    joinRequestsTitle: 'Кириў арзалары',
    noJoinRequests: 'Күтилип турған арзалар жоқ.',
    approve: 'Тастыйықлаў',
    reject: 'Бийкар етиў',
    directAddTitle: 'Оқыўшыны тиккелей қосыў',
    directAddBtn: 'Курсқа қосыў',
    enrolledTitle: 'Курс қатнасыўшылары ҳәм прогресс',
    noEnrolled: 'Ҳәли жазылған оқыўшы жоқ.',
    sendParentReport: 'Ата-анаға есабат',
    reportNotePlaceholder: 'Ата-ана ушын қосымша усыныс (ықтыярый)...',
    reportSent: 'Прогресс есабаты ата-ана чатына жиберилди!',
    viewCertificate: 'Сертификат',
    removeMember: 'Шығарыў',
    addSessionTitle: 'Жаңа шынығыў режелестириў',
    sessionTitlePlaceholder: 'Мысалы: 1-жанлы сабақ — Р сеси',
    sessionOnline: 'Онлайн',
    sessionOffline: 'Офлайн',
    meetingUrlPlaceholder: 'https://meet.google.com/... (ықтыярый)',
    addSessionBtn: 'Кестеге қосыў',
    noSessions: 'Режелестирилген сабақ жоқ.',
    present: 'Келди',
    late: 'Кешикти',
    absent: 'Келмеди',
    announcementTitle: 'Жаңа дағаза жариялаў',
    announcementPlaceholder: 'Оқыўшылар ҳәм ата-аналар ушын дағаза жазың...',
    pinAnnouncement: 'Жоқарыға бекитиў',
    broadcastGroup: 'Топар чатына да жибериў',
    publishAnnouncement: 'Жариялаў',
    noAnnouncements: 'Дағазалар жоқ.',
    deleteCourse: 'Курсты өшириў',
    confirmDelete: 'Шынымен өширилсин бе?',
    cancel: 'Бийкар етиў',
    createModalTitle: 'Жаңа логопедиялық курс жаратыў',
    courseTitleLabel: 'Курс аты',
    courseDescLabel: 'Қысқаша сыпатлама',
    visibilityLabel: 'Кириў түри',
    targetSoundLabel: 'Мақсетли сес',
    levelLabel: 'Дәреже',
    autoGroupLabel: 'Курс ушын топар чатын автомат жаратыў',
    createBtn: 'Курс жаратыў',
    recordAudio: 'Аудио көрсетпе жазыў',
    stopAudio: 'Тоқтатыў',
    videoUrlLabel: 'Видео силтеме (https://)',
    linkedExerciseLabel: 'Жалғанған Notiq-Kids шынығыўы',
    homeworkPromptLabel: 'Үй тапсырмасы',
    lessonContentLabel: 'Сабақ мәтини ҳәм көрсетпе',
  },
};

export const TeacherCoursesWorkspace: React.FC<TeacherCoursesWorkspaceProps> = ({
  lang,
  teacherId,
  teacherName,
  organizationName,
  courses,
  isLoading,
  assignedStudents,
  studentProfiles = [],
  initialSelectedCourseId,
  openWizardNonce,
  resetListNonce,
  onClearInitialSelected,
  onActiveCourseChange,
  onCoursesChanged,
  onOpenGroupChat,
  onNavigate,
}) => {
  const copy = COPY[lang] || COPY.uz;

  const [templates, setTemplates] = useState<CourseTemplateDefinition[]>([]);
  const [launchingTemplateKey, setLaunchingTemplateKey] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'closed' | 'draft'>('all');
  const [search, setSearch] = useState('');

  const [selectedCourse, setSelectedCourse] = useState<CourseDetailView | null>(null);
  const [activeStudioTab, setActiveStudioTab] = useState<
    'curriculum' | 'members' | 'schedule' | 'announcements'
  >('curriculum');
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // 3-Step Course Creation Wizard Modal
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Curriculum editor draft & enhanced constructor controls
  const [draftModules, setDraftModules] = useState<CourseModuleRecord[]>([]);
  const [collapsedModuleIds, setCollapsedModuleIds] = useState<string[]>([]);
  const [previewModalState, setPreviewModalState] = useState<{
    open: boolean;
    initialLessonId?: string;
    autoStartExercise?: boolean;
  } | null>(null);
  const [exercisePickerTarget, setExercisePickerTarget] = useState<{
    modId: string;
    lessonId: string;
    lessonTitle?: string;
    exercise?: CourseLinkedExerciseView;
    sound?: string;
    targetAccuracyPct?: number;
    targetReps?: number;
  } | null>(null);
  const [sandboxLessonTarget, setSandboxLessonTarget] = useState<{
    exerciseView: CourseLinkedExerciseView;
    lessonTitle: string;
    targetSound?: string;
    targetAccuracyPct?: number;
    targetReps?: number;
  } | null>(null);
  const [undoHistory, setUndoHistory] = useState<CourseModuleRecord[][]>([]);
  const [undoToast, setUndoToast] = useState<string | null>(null);
  const undoToastTimerRef = useRef<number | null>(null);
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>([]);
  const [bulkTargetModuleId, setBulkTargetModuleId] = useState<string>('');
  const [isSavingCurriculum, setIsSavingCurriculum] = useState(false);
  const [recordingLessonId, setRecordingLessonId] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Members & Reports state
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState('');
  const [reportTargetStudentId, setReportTargetStudentId] = useState<string | null>(null);
  const [reportNote, setReportNote] = useState('');
  const [isSendingReport, setIsSendingReport] = useState(false);
  const [certPreview, setCertPreview] = useState<{
    studentName: string;
    code: string;
    issuedAt?: string;
    completedCount: number;
    totalLessons: number;
  } | null>(null);

  // Schedule state
  const [sessTitle, setSessTitle] = useState('');
  const [sessDate, setSessDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sessTime, setSessTime] = useState('16:00');
  const [sessDuration, setSessDuration] = useState(40);
  const [sessMode, setSessMode] = useState<CourseSessionMode>('online');
  const [sessUrl, setSessUrl] = useState('');
  const [isSavingSession, setIsSavingSession] = useState(false);

  // Announcement state
  const [annText, setAnnText] = useState('');
  const [annPinned, setAnnPinned] = useState(true);
  const [annBroadcast, setAnnBroadcast] = useState(true);
  const [isSavingAnn, setIsSavingAnn] = useState(false);

  // Delete confirm
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Course Mastery Analytics Filters (Class, Cascading Student, Date Range)
  const [courseAnalyticsFilter, setCourseAnalyticsFilter] = useState<AnalyticsFilterState>(() =>
    createDefaultAnalyticsFilter('all')
  );

  // Shared School/Center PDF Report Branding
  const [pdfBranding, setPdfBranding] = useState<PdfReportBranding>(() =>
    loadPdfBranding(lang, teacherId, organizationName)
  );
  const [showBrandingModal, setShowBrandingModal] = useState(false);

  useEffect(() => {
    setPdfBranding(loadPdfBranding(lang, teacherId, organizationName));
  }, [lang, teacherId, organizationName]);

  useEffect(() => {
    fetchCourseTemplatesApi(lang)
      .then(setTemplates)
      .catch(() => {});
  }, [lang]);

  const openCourseDetail = useCallback(async (courseId: string) => {
    setIsLoadingDetail(true);
    setError(null);
    setNotice(null);
    setConfirmingDelete(false);
    setPreviewModalState(null);
    setCollapsedModuleIds([]);
    setUndoHistory([]);
    setUndoToast(null);
    setSelectedLessonIds([]);
    setBulkTargetModuleId('');
    setCourseAnalyticsFilter(createDefaultAnalyticsFilter('all'));
    try {
      const detail = await fetchCourseDetailApi(courseId);
      setSelectedCourse(detail);
      setDraftModules(detail.modules || []);
    } catch (err: any) {
      setError(err?.message || 'Kursni yuklashda xatolik');
    } finally {
      setIsLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (initialSelectedCourseId) {
      void openCourseDetail(initialSelectedCourseId);
      onClearInitialSelected?.();
    }
  }, [initialSelectedCourseId, openCourseDetail, onClearInitialSelected]);

  useEffect(() => {
    if (openWizardNonce && openWizardNonce > 0) {
      setShowCreateModal(true);
    }
  }, [openWizardNonce]);

  useEffect(() => {
    if (resetListNonce && resetListNonce > 0) {
      setSelectedCourse(null);
      setPreviewModalState(null);
      setSelectedLessonIds([]);
      setUndoHistory([]);
      setUndoToast(null);
    }
  }, [resetListNonce]);

  useEffect(() => {
    if (onActiveCourseChange) {
      onActiveCourseChange(
        selectedCourse ? { id: selectedCourse.id, title: selectedCourse.title } : null
      );
    }
  }, [selectedCourse, onActiveCourseChange]);

  const isCurriculumDirty = useMemo(() => {
    if (!selectedCourse) return false;
    return JSON.stringify(draftModules) !== JSON.stringify(selectedCourse.modules || []);
  }, [draftModules, selectedCourse]);

  const studentGradeMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const sp of studentProfiles) {
      if (sp.grade) map[sp.id] = sp.grade;
    }
    return map;
  }, [studentProfiles]);

  const courseStudentOptions = useMemo(() => {
    const raw = selectedCourse?.enrollments || [];
    return raw
      .map((enr) => ({
        id: enr.studentId,
        name: enr.studentName,
        grade: studentGradeMap[enr.studentId],
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedCourse?.enrollments, studentGradeMap]);

  const courseAvailableGrades = useMemo(
    () =>
      extractAvailableGrades(
        courseStudentOptions,
        studentProfiles.map((sp) => sp.grade)
      ),
    [courseStudentOptions, studentProfiles]
  );

  const filteredCourseEnrollments = useMemo(
    () =>
      filterCourseEnrollments(
        selectedCourse?.enrollments || [],
        courseAnalyticsFilter,
        studentGradeMap
      ),
    [selectedCourse?.enrollments, courseAnalyticsFilter, studentGradeMap]
  );

  const isCourseAnalyticsFiltered = useMemo(
    () => isFilterActive(courseAnalyticsFilter, 'all'),
    [courseAnalyticsFilter]
  );

  const courseMasteryStats = useMemo(
    () => computeCourseMasteryStats(draftModules, filteredCourseEnrollments),
    [draftModules, filteredCourseEnrollments]
  );

  const selectedCourseFilterStudentName = useMemo(
    () => courseStudentOptions.find((s) => s.id === courseAnalyticsFilter.studentId)?.name,
    [courseStudentOptions, courseAnalyticsFilter.studentId]
  );

  const handleResetCourseAnalyticsFilter = useCallback(() => {
    setCourseAnalyticsFilter(createDefaultAnalyticsFilter('all'));
  }, []);

  const handleSavePdfBranding = useCallback(
    (nextBranding: PdfReportBranding) => {
      setPdfBranding(nextBranding);
      savePdfBranding(nextBranding, teacherId);
      setShowBrandingModal(false);
    },
    [teacherId]
  );

  const handleExportCourseExcel = useCallback(() => {
    if (!selectedCourse) return;
    return exportCourseAnalyticsExcel({
      lang,
      teacherName: teacherName || selectedCourse.teacherName,
      course: selectedCourse,
      modules: draftModules,
      enrollments: filteredCourseEnrollments,
      studentGradeMap,
      filter: courseAnalyticsFilter,
      selectedStudentName: selectedCourseFilterStudentName,
      stats: courseMasteryStats,
      branding: pdfBranding,
    });
  }, [
    selectedCourse,
    lang,
    teacherName,
    draftModules,
    filteredCourseEnrollments,
    studentGradeMap,
    courseAnalyticsFilter,
    selectedCourseFilterStudentName,
    courseMasteryStats,
    pdfBranding,
  ]);

  const handleExportCoursePdf = useCallback(() => {
    if (!selectedCourse) return;
    return exportCourseAnalyticsPdf({
      lang,
      teacherName: teacherName || selectedCourse.teacherName,
      course: selectedCourse,
      modules: draftModules,
      enrollments: filteredCourseEnrollments,
      studentGradeMap,
      filter: courseAnalyticsFilter,
      selectedStudentName: selectedCourseFilterStudentName,
      stats: courseMasteryStats,
      branding: pdfBranding,
    });
  }, [
    selectedCourse,
    lang,
    teacherName,
    draftModules,
    filteredCourseEnrollments,
    studentGradeMap,
    courseAnalyticsFilter,
    selectedCourseFilterStudentName,
    courseMasteryStats,
    pdfBranding,
  ]);

  const handleFocusModuleFromChart = useCallback((moduleId: string) => {
    setCollapsedModuleIds((prev) => prev.filter((id) => id !== moduleId));
    if (typeof document !== 'undefined') {
      window.setTimeout(() => {
        const el = document.querySelector(
          `[data-dnd-scope="teacher-curriculum"][data-dnd-module="${moduleId}"]`
        );
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }, []);

  const handleLaunchTemplate = async (templateKey: string, visibility: CourseVisibility) => {
    setLaunchingTemplateKey(`${templateKey}:${visibility}`);
    setError(null);
    setNotice(null);
    try {
      const created = await createCourseFromTemplateApi({
        templateKey,
        lang,
        visibility,
        createLinkedGroup: true,
      });
      await onCoursesChanged();
      setSelectedCourse(created);
      setDraftModules(created.modules || []);
      setActiveStudioTab('curriculum');
      setPreviewModalState(null);
      setUndoHistory([]);
      setSelectedLessonIds([]);
      setNotice(copy.savedMsg);
    } catch (err: any) {
      setError(err?.message || 'Shablondan kurs yaratishda xatolik');
    } finally {
      setLaunchingTemplateKey(null);
    }
  };

  const handleWizardCreated = async (created: CourseDetailView) => {
    setShowCreateModal(false);
    await onCoursesChanged();
    setSelectedCourse(created);
    setDraftModules(created.modules || []);
    setActiveStudioTab('curriculum');
    setPreviewModalState(null);
    setUndoHistory([]);
    setSelectedLessonIds([]);
    setNotice(copy.savedMsg);
  };

  const handleQuickPatchCourse = async (
    patch: Partial<{ visibility: CourseVisibility; status: CourseStatus }>
  ) => {
    if (!selectedCourse) return;
    setError(null);
    try {
      const updated = await updateCourseApi(selectedCourse.id, patch);
      setSelectedCourse(updated);
      setNotice(copy.savedMsg);
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'Yangilashda xatolik');
    }
  };

  const handleSaveCurriculum = async () => {
    if (!selectedCourse) return;
    setIsSavingCurriculum(true);
    setError(null);
    setNotice(null);
    try {
      const normalized = draftModules.map((m, mIdx) => ({
        ...m,
        order: mIdx,
        lessons: m.lessons.map((l, lIdx) => ({ ...l, order: lIdx })),
      }));
      const updated = await updateCourseApi(selectedCourse.id, { modules: normalized });
      setSelectedCourse(updated);
      setDraftModules(updated.modules || []);
      setUndoHistory([]);
      setUndoToast(null);
      setSelectedLessonIds([]);
      setNotice(copy.savedMsg);
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'Dasturni saqlashda xatolik');
    } finally {
      setIsSavingCurriculum(false);
    }
  };

  const discardDraftModules = () => {
    if (!selectedCourse) return;
    setDraftModules(selectedCourse.modules || []);
    setUndoHistory([]);
    setUndoToast(null);
    setSelectedLessonIds([]);
    setError(null);
  };

  const addModule = () => {
    const idx = draftModules.length + 1;
    setDraftModules((prev) => [
      ...prev,
      {
        id: `mod-${Date.now()}-${idx}`,
        title: `${idx}-modul`,
        description: '',
        order: prev.length,
        lessons: [],
      },
    ]);
  };

  const showUndoToast = useCallback((message: string) => {
    setUndoToast(message);
    if (undoToastTimerRef.current !== null) {
      window.clearTimeout(undoToastTimerRef.current);
    }
    undoToastTimerRef.current = window.setTimeout(() => {
      setUndoToast(null);
      undoToastTimerRef.current = null;
    }, 7000);
  }, []);

  useEffect(() => {
    return () => {
      if (undoToastTimerRef.current !== null) {
        window.clearTimeout(undoToastTimerRef.current);
      }
    };
  }, []);

  const applyModulesWithUndo = useCallback(
    (updater: (prev: CourseModuleRecord[]) => CourseModuleRecord[], toastLabel: string) => {
      setDraftModules((prev) => {
        const next = updater(prev);
        if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
        setUndoHistory((hist) => [...hist.slice(-14), prev]);
        showUndoToast(toastLabel);
        return next;
      });
    },
    [showUndoToast]
  );

  const handleUndoReorder = useCallback(() => {
    setUndoHistory((hist) => {
      if (hist.length === 0) return hist;
      const previous = hist[hist.length - 1];
      setDraftModules(previous);
      setUndoToast(null);
      return hist.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    if (!selectedCourse || activeStudioTab !== 'curriculum' || previewModalState?.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (undoHistory.length > 0) {
        e.preventDefault();
        handleUndoReorder();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCourse, activeStudioTab, previewModalState?.open, undoHistory.length, handleUndoReorder]);

  const moveModule = (index: number, direction: -1 | 1) => {
    const label =
      lang === 'ru'
        ? 'Порядок модулей обновлён'
        : lang === 'en'
          ? 'Module order updated'
          : lang === 'kaa'
            ? 'Модуллер тәртиби жаңаланды'
            : 'Modullar tartibi o‘zgartirildi';
    applyModulesWithUndo((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((m, idx) => ({ ...m, order: idx }));
    }, label);
  };

  const duplicateModule = (modId: string) => {
    setDraftModules((prev) => {
      const idx = prev.findIndex((m) => m.id === modId);
      if (idx === -1) return prev;
      const source = prev[idx];
      const clone: CourseModuleRecord = {
        ...source,
        id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title: `${source.title} (nusxa)`,
        lessons: source.lessons.map((l, lIdx) => ({
          ...l,
          id: `les-${Date.now()}-${lIdx}-${Math.random().toString(36).slice(2, 5)}`,
          order: lIdx,
        })),
      };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next.map((m, i) => ({ ...m, order: i }));
    });
  };

  const toggleModuleCollapse = (modId: string) => {
    setCollapsedModuleIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const addLessonToModule = (modId: string) => {
    setCollapsedModuleIds((prev) => prev.filter((id) => id !== modId));
    setDraftModules((prev) =>
      prev.map((m) => {
        if (m.id !== modId) return m;
        const lIdx = m.lessons.length + 1;
        return {
          ...m,
          lessons: [
            ...m.lessons,
            {
              id: `les-${Date.now()}-${lIdx}`,
              title: `${lIdx}-dars`,
              summary: '',
              contentText: '',
              durationMin: 15,
              order: m.lessons.length,
            },
          ],
        };
      })
    );
  };

  const moveLesson = (modId: string, lessonIndex: number, direction: -1 | 1) => {
    const label =
      lang === 'ru'
        ? 'Порядок уроков обновлён'
        : lang === 'en'
          ? 'Lesson order updated'
          : lang === 'kaa'
            ? 'Сабақлар тәртиби жаңаланды'
            : 'Darslar tartibi o‘zgartirildi';
    applyModulesWithUndo(
      (prev) =>
        prev.map((m) => {
          if (m.id !== modId) return m;
          const target = lessonIndex + direction;
          if (target < 0 || target >= m.lessons.length) return m;
          const nextLessons = [...m.lessons];
          const [moved] = nextLessons.splice(lessonIndex, 1);
          nextLessons.splice(target, 0, moved);
          return { ...m, lessons: nextLessons.map((l, idx) => ({ ...l, order: idx })) };
        }),
      label
    );
  };

  const duplicateLesson = (modId: string, lessonId: string) => {
    setDraftModules((prev) =>
      prev.map((m) => {
        if (m.id !== modId) return m;
        const idx = m.lessons.findIndex((l) => l.id === lessonId);
        if (idx === -1) return m;
        const src = m.lessons[idx];
        const clone: CourseLessonRecord = {
          ...src,
          id: `les-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          title: `${src.title} (nusxa)`,
        };
        const nextLessons = [...m.lessons];
        nextLessons.splice(idx + 1, 0, clone);
        return { ...m, lessons: nextLessons.map((l, i) => ({ ...l, order: i })) };
      })
    );
  };

  const moveLessonToModule = (fromModId: string, lessonId: string, toModId: string) => {
    if (fromModId === toModId) return;
    setCollapsedModuleIds((prev) => prev.filter((id) => id !== toModId));
    const label =
      lang === 'ru'
        ? 'Урок перенесён в другой модуль'
        : lang === 'en'
          ? 'Lesson moved to another module'
          : lang === 'kaa'
            ? 'Сабақ басқа модулға көширилди'
            : 'Dars boshqa modulga ko‘chirildi';
    applyModulesWithUndo((prev) => moveLessonsWithPosition(prev, [lessonId], toModId), label);
  };

  const toggleLessonSelection = (lessonId: string) => {
    setSelectedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const handleBulkMoveLessons = () => {
    const targetModId = bulkTargetModuleId || draftModules[0]?.id;
    if (!targetModId || selectedLessonIds.length === 0) return;
    const count = selectedLessonIds.length;
    setCollapsedModuleIds((prev) => prev.filter((id) => id !== targetModId));
    const label =
      lang === 'ru'
        ? `Перенесено уроков: ${count}`
        : lang === 'en'
          ? `Moved ${count} lessons`
          : lang === 'kaa'
            ? `${count} сабақ көширилди`
            : `${count} ta dars boshqa modulga ko‘chirildi`;
    applyModulesWithUndo(
      (prev) => moveLessonsWithPosition(prev, selectedLessonIds, targetModId),
      label
    );
    setSelectedLessonIds([]);
  };

  const { activeDrag, dropTarget, startPointerDrag } = useCoursePointerDnd({
    scopeId: 'teacher-curriculum',
    onAutoExpandModule: (modId) => {
      setCollapsedModuleIds((prev) => prev.filter((id) => id !== modId));
    },
    onDrop: (drag, target) => {
      if (drag.kind === 'module' && target.kind === 'module') {
        const label =
          lang === 'ru'
            ? 'Порядок модулей обновлён'
            : lang === 'en'
              ? 'Module order updated'
              : lang === 'kaa'
                ? 'Модуллер тәртиби жаңаланды'
                : 'Modullar tartibi o‘zgartirildi';
        applyModulesWithUndo(
          (prev) =>
            reorderModulesWithPosition(prev, drag.moduleId, target.targetModuleId, target.position),
          label
        );
      } else if (drag.kind === 'lesson') {
        const count = drag.lessonIds.length;
        const label =
          count > 1
            ? lang === 'ru'
              ? `Перемещено уроков: ${count}`
              : lang === 'en'
                ? `Reordered ${count} lessons`
                : lang === 'kaa'
                  ? `${count} сабақ тәртипленди`
                  : `${count} ta dars ko‘chirildi`
            : lang === 'ru'
              ? 'Порядок уроков обновлён'
              : lang === 'en'
                ? 'Lesson order updated'
                : lang === 'kaa'
                  ? 'Сабақлар тәртиби жаңаланды'
                  : 'Dars tartibi o‘zgartirildi';

        if (target.kind === 'lesson') {
          applyModulesWithUndo(
            (prev) =>
              moveLessonsWithPosition(
                prev,
                drag.lessonIds,
                target.targetModuleId,
                target.targetLessonId,
                target.position
              ),
            label
          );
        } else if (target.kind === 'module-end') {
          setCollapsedModuleIds((prev) => prev.filter((id) => id !== target.targetModuleId));
          applyModulesWithUndo(
            (prev) => moveLessonsWithPosition(prev, drag.lessonIds, target.targetModuleId),
            label
          );
        }
        if (count > 1) {
          setSelectedLessonIds([]);
        }
      }
    },
  });

  const updateLessonField = (
    modId: string,
    lessonId: string,
    patch: Partial<CourseLessonRecord>
  ) => {
    setDraftModules((prev) =>
      prev.map((m) =>
        m.id !== modId
          ? m
          : {
              ...m,
              lessons: m.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)),
            }
      )
    );
  };

  const removeLesson = (modId: string, lessonId: string) => {
    setDraftModules((prev) =>
      prev.map((m) =>
        m.id !== modId
          ? m
          : {
              ...m,
              lessons: m.lessons
                .filter((l) => l.id !== lessonId)
                .map((l, idx) => ({ ...l, order: idx })),
            }
      )
    );
  };

  const removeModule = (modId: string) => {
    setDraftModules((prev) =>
      prev.filter((m) => m.id !== modId).map((m, idx) => ({ ...m, order: idx }))
    );
  };

  const stopLessonRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingLessonId(null);
  };

  const startLessonRecording = async (modId: string, lessonId: string) => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      const startedAt = Date.now();
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (dataUrl) {
            updateLessonField(modId, lessonId, {
              audioDataUrl: dataUrl,
              audioDurationSec: durationSec,
            });
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingLessonId(lessonId);
    } catch {
      setError('Mikrofonga ruxsat berilmadi');
    }
  };

  const handleCopyInviteCode = async () => {
    if (!selectedCourse?.inviteCode) return;
    try {
      await navigator.clipboard.writeText(selectedCourse.inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRegenerateCode = async () => {
    if (!selectedCourse) return;
    try {
      const res = await regenerateCourseInviteCodeApi(selectedCourse.id);
      setSelectedCourse((prev) => (prev ? { ...prev, inviteCode: res.inviteCode } : prev));
      setNotice(copy.savedMsg);
    } catch (err: any) {
      setError(err?.message || 'Kodni yangilashda xatolik');
    }
  };

  const handleReviewRequest = async (requestId: string, decision: 'approved' | 'rejected') => {
    if (!selectedCourse) return;
    setError(null);
    try {
      const updated = await reviewCourseJoinRequestApi(selectedCourse.id, requestId, decision);
      setSelectedCourse(updated);
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'Arizani ko‘rib chiqishda xatolik');
    }
  };

  const handleDirectEnroll = async () => {
    if (!selectedCourse || !selectedStudentToAdd) return;
    setError(null);
    try {
      const updated = await addCourseMembersApi(selectedCourse.id, [selectedStudentToAdd]);
      setSelectedCourse(updated);
      setSelectedStudentToAdd('');
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'O‘quvchini qo‘shishda xatolik');
    }
  };

  const handleRemoveMember = async (studentId: string) => {
    if (!selectedCourse) return;
    try {
      const updated = await removeCourseMemberApi(selectedCourse.id, studentId);
      setSelectedCourse(updated);
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'O‘quvchini chiqarishda xatolik');
    }
  };

  const handleSendParentReport = async (studentId: string) => {
    if (!selectedCourse) return;
    setIsSendingReport(true);
    setError(null);
    setNotice(null);
    try {
      await sendCourseProgressReportApi(selectedCourse.id, studentId, reportNote.trim());
      setReportTargetStudentId(null);
      setReportNote('');
      setNotice(copy.reportSent);
    } catch (err: any) {
      setError(err?.message || 'Hisobot yuborishda xatolik');
    } finally {
      setIsSendingReport(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !sessTitle.trim()) return;
    setIsSavingSession(true);
    setError(null);
    try {
      const updated = await createCourseSessionApi(selectedCourse.id, {
        title: sessTitle.trim(),
        scheduledDate: sessDate,
        startTime: sessTime,
        durationMin: sessDuration,
        mode: sessMode,
        meetingUrl: sessMode === 'online' && sessUrl.trim() ? sessUrl.trim() : undefined,
      });
      setSelectedCourse(updated);
      setSessTitle('');
      setSessUrl('');
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'Mashg‘ulot yaratishda xatolik');
    } finally {
      setIsSavingSession(false);
    }
  };

  const handleMarkAttendance = async (
    sessionId: string,
    studentId: string,
    status: CourseAttendanceStatus
  ) => {
    if (!selectedCourse) return;
    try {
      const updated = await updateSessionAttendanceApi(selectedCourse.id, sessionId, {
        [studentId]: status,
      });
      setSelectedCourse(updated);
    } catch (err: any) {
      setError(err?.message || 'Davomatni saqlashda xatolik');
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!selectedCourse) return;
    try {
      const updated = await deleteCourseSessionApi(selectedCourse.id, sessionId);
      setSelectedCourse(updated);
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'O‘chirishda xatolik');
    }
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !annText.trim()) return;
    setIsSavingAnn(true);
    setError(null);
    try {
      const updated = await createCourseAnnouncementApi(selectedCourse.id, {
        text: annText.trim(),
        pinned: annPinned,
        broadcastToGroup: annBroadcast,
      });
      setSelectedCourse(updated);
      setAnnText('');
      setNotice(copy.savedMsg);
    } catch (err: any) {
      setError(err?.message || 'E’lon joylashda xatolik');
    } finally {
      setIsSavingAnn(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourse) return;
    try {
      await deleteCourseApi(selectedCourse.id);
      setSelectedCourse(null);
      setConfirmingDelete(false);
      await onCoursesChanged();
    } catch (err: any) {
      setError(err?.message || 'Kursni o‘chirishda xatolik');
    }
  };

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (filter === 'open' && c.visibility !== 'open') return false;
      if (filter === 'closed' && c.visibility !== 'closed') return false;
      if (filter === 'draft' && c.status !== 'draft') return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.targetSound.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [courses, filter, search]);

  const availableStudentsToEnroll = useMemo(() => {
    if (!selectedCourse) return [];
    const enrolledIds = new Set((selectedCourse.enrollments || []).map((e) => e.studentId));
    return assignedStudents.filter((s) => !enrolledIds.has(s.id));
  }, [selectedCourse, assignedStudents]);

  // ==================== COURSE STUDIO DETAIL VIEW ====================
  if (selectedCourse) {
    const pendingRequests = (selectedCourse.joinRequests || []).filter((r) => r.status === 'pending');
    const enrollments = selectedCourse.enrollments || [];

    return (
      <MotionConfig reducedMotion="user">
      <div className="space-y-5">
        {/* Studio Header */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedCourse(null);
                setError(null);
                setNotice(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{copy.backToList}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewModalState({ open: true })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors whitespace-nowrap bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ru'
                    ? 'Глазами ученика'
                    : lang === 'en'
                      ? 'Student Preview'
                      : lang === 'kaa'
                        ? 'Оқыўшы көриниси'
                        : 'O‘quvchi ko‘rinishi'}
                </span>
              </button>

              <select
                value={selectedCourse.visibility}
                onChange={(e) =>
                  void handleQuickPatchCourse({ visibility: e.target.value as CourseVisibility })
                }
                className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="open">{copy.openLabel}</option>
                <option value="closed">{copy.closedLabel}</option>
              </select>

              <select
                value={selectedCourse.status}
                onChange={(e) =>
                  void handleQuickPatchCourse({ status: e.target.value as CourseStatus })
                }
                className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="published">{copy.publishedLabel}</option>
                <option value="draft">{copy.draftLabel}</option>
                <option value="archived">{copy.archivedLabel}</option>
              </select>

              {selectedCourse.linkedGroupId && onOpenGroupChat && (
                <button
                  type="button"
                  onClick={() => onOpenGroupChat(selectedCourse.linkedGroupId!)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{copy.openGroupChat}</span>
                </button>
              )}

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : (
                <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-xl text-xs">
                  <span className="font-bold text-rose-800">{copy.confirmDelete}</span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCourse()}
                    className="px-2 py-0.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-2 py-0.5 rounded-lg bg-white text-slate-600 font-bold cursor-pointer"
                  >
                    {copy.cancel}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              {selectedCourse.visibility === 'closed' ? (
                <Lock className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span>
                {selectedCourse.visibility === 'closed' ? copy.closedLabel : copy.openLabel} ·{' '}
                {selectedCourse.targetSound} · {selectedCourse.moduleCount} {copy.modulesUnit} ·{' '}
                {selectedCourse.lessonCount} {copy.lessonsUnit} · {selectedCourse.enrolledCount}{' '}
                {copy.studentsUnit}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl text-slate-900 mt-1">
              {selectedCourse.title}
            </h2>
            {selectedCourse.description && (
              <p className="text-xs text-slate-600 mt-1 max-w-3xl">{selectedCourse.description}</p>
            )}
          </div>

          {/* 4 Studio Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            {(
              [
                { id: 'curriculum', label: copy.tabCurriculum, icon: BookOpen, count: selectedCourse.lessonCount },
                { id: 'members', label: copy.tabMembers, icon: Users, count: selectedCourse.enrolledCount, alert: pendingRequests.length },
                { id: 'schedule', label: copy.tabSchedule, icon: Calendar, count: selectedCourse.sessions.length },
                { id: 'announcements', label: copy.tabAnnouncements, icon: Megaphone, count: selectedCourse.announcements.length },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = activeStudioTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveStudioTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                  <span className={active ? 'text-emerald-100' : 'text-slate-500'}>({t.count})</span>
                  {'alert' in t && t.alert > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black">
                      +{t.alert}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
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

        {isLoadingDetail && (
          <div className="p-8 text-center text-xs text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-600" />
          </div>
        )}

        {/* TAB 1: CURRICULUM BUILDER */}
        {activeStudioTab === 'curriculum' && (
          <div className="space-y-4">
            {/* Collapsible Course Mastery Analytics Panel + Live Filters & Export */}
            <CourseMasteryAnalyticsPanel
              lang={lang}
              stats={courseMasteryStats}
              totalCourseEnrolled={(selectedCourse.enrollments || []).length}
              isFiltered={isCourseAnalyticsFiltered}
              onResetFilter={handleResetCourseAnalyticsFilter}
              onFocusModule={handleFocusModuleFromChart}
              onOpenMembersTab={() => setActiveStudioTab('members')}
              filterSlot={
                <AnalyticsFilterToolbar
                  lang={lang}
                  filter={courseAnalyticsFilter}
                  defaultPreset="all"
                  grades={courseAvailableGrades}
                  students={courseStudentOptions}
                  matchedCount={filteredCourseEnrollments.length}
                  totalCount={(selectedCourse.enrollments || []).length}
                  variant="course"
                  onChange={setCourseAnalyticsFilter}
                  onReset={handleResetCourseAnalyticsFilter}
                  onExportExcel={handleExportCourseExcel}
                  onExportPdf={handleExportCoursePdf}
                  onOpenBranding={() => setShowBrandingModal(true)}
                  hasCustomLogo={Boolean(pdfBranding.logoDataUrl)}
                />
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-3.5 border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={addModule}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{copy.addModule}</span>
                </button>
                {draftModules.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedModuleIds((prev) =>
                        prev.length === draftModules.length ? [] : draftModules.map((m) => m.id)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {collapsedModuleIds.length === draftModules.length
                        ? lang === 'ru'
                          ? 'Развернуть все'
                          : lang === 'en'
                            ? 'Expand all'
                            : lang === 'kaa'
                              ? 'Бәршесин ашыў'
                              : 'Barchasini ochish'
                        : lang === 'ru'
                          ? 'Свернуть все'
                          : lang === 'en'
                            ? 'Collapse all'
                            : lang === 'kaa'
                              ? 'Бәршесин жыйыў'
                              : 'Barchasini yig‘ish'}
                    </span>
                  </button>
                )}
                {undoHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={handleUndoReorder}
                    title="Ctrl+Z"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer tabular-nums"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'ru'
                        ? `Отменить (${undoHistory.length})`
                        : lang === 'en'
                          ? `Undo (${undoHistory.length})`
                          : lang === 'kaa'
                            ? `Бийкарлаў (${undoHistory.length})`
                            : `Bekor qilish (${undoHistory.length})`}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isCurriculumDirty && (
                  <button
                    type="button"
                    onClick={discardDraftModules}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{copy.cancel}</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isSavingCurriculum}
                  onClick={() => void handleSaveCurriculum()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {isSavingCurriculum ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isSavingCurriculum ? copy.saving : copy.saveCurriculum}</span>
                </button>
              </div>
            </div>

            {/* Bulk Multi-Lesson Move Action Bar */}
            <AnimatePresence initial={false}>
              {selectedLessonIds.length > 0 && (
                <motion.div
                  key="bulk-move-bar"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={SPRING_PANEL}
                  className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-950 text-white border border-emerald-800"
                >
                  <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      {lang === 'ru'
                        ? `Выбрано уроков: ${selectedLessonIds.length}`
                        : lang === 'en'
                          ? `${selectedLessonIds.length} lessons selected`
                          : lang === 'kaa'
                            ? `${selectedLessonIds.length} сабақ таңланды`
                            : `${selectedLessonIds.length} ta dars tanlandi`}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {draftModules.length > 1 && (
                      <>
                        <select
                          value={bulkTargetModuleId || draftModules[0]?.id || ''}
                          onChange={(e) => setBulkTargetModuleId(e.target.value)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-emerald-700 text-xs font-bold text-white max-w-[200px]"
                        >
                          {draftModules.map((mOpt, optIdx) => (
                            <option key={mOpt.id} value={mOpt.id}>
                              {optIdx + 1}. {mOpt.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={handleBulkMoveLessons}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                        >
                          <MoveRight className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'ru'
                              ? 'Перенести'
                              : lang === 'en'
                                ? 'Move here'
                                : lang === 'kaa'
                                  ? 'Көшириў'
                                  : 'Ko‘chirish'}
                          </span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedLessonIds([])}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      {lang === 'ru'
                        ? 'Снять выбор'
                        : lang === 'en'
                          ? 'Clear'
                          : lang === 'kaa'
                            ? 'Тазалаў'
                            : 'Tozalash'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {draftModules.length > 0 && (
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5 px-1">
                <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {lang === 'ru'
                    ? 'Перетаскивайте модули и уроки (поддерживаются сенсорные экраны); удерживайте урок над свёрнутым модулем для авто-открытия'
                    : lang === 'en'
                      ? 'Drag modules and lessons by their handle (touch & mouse supported); hover over a collapsed module to auto-expand'
                      : lang === 'kaa'
                        ? 'Модул ҳәм сабақларды тутқыштан услап сүйрең (сенсор ҳәм тышқанда ислейди); жыйылған модул үстинде услап турсаңыз автомат ашылады'
                        : 'Modullar va darslarni tutqichdan ushlab sudrang (sichqoncha va sensorli ekranda ishlaydi); yig‘ilgan modul ustida ushlab tursangiz avtomatik ochiladi'}
                </span>
              </p>
            )}

            {draftModules.map((mod, mIdx) => {
              const isCollapsed = collapsedModuleIds.includes(mod.id);
              const isDraggingThisMod =
                activeDrag?.kind === 'module' && activeDrag.moduleId === mod.id;
              const isModInsertBefore =
                dropTarget?.kind === 'module' &&
                dropTarget.targetModuleId === mod.id &&
                dropTarget.position === 'before';
              const isModInsertAfter =
                dropTarget?.kind === 'module' &&
                dropTarget.targetModuleId === mod.id &&
                dropTarget.position === 'after';
              const isModEndDrop =
                dropTarget?.kind === 'module-end' && dropTarget.targetModuleId === mod.id;

              return (
                <motion.div
                  key={mod.id}
                  layout={activeDrag ? false : 'position'}
                  transition={SPRING_LAYOUT}
                  data-dnd-scope="teacher-curriculum"
                  data-dnd-module={mod.id}
                  data-dnd-collapsed={isCollapsed ? 'true' : 'false'}
                  className={`relative rounded-2xl p-5 border transition-colors space-y-4 ${
                    isDraggingThisMod
                      ? 'opacity-45 border-dashed border-slate-400 bg-slate-100'
                      : isModEndDrop
                        ? 'bg-emerald-50/40 border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'bg-white border-slate-200'
                  }`}
                >
                  {isModInsertBefore && (
                    <motion.div
                      initial={{ scaleX: 0.3, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={SPRING_INSERTION}
                      className="pointer-events-none absolute -top-2 left-3 right-3 h-1 rounded-full bg-emerald-500 flex items-center origin-left"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 -ml-1 ring-2 ring-white" />
                    </motion.div>
                  )}
                  {isModInsertAfter && (
                    <motion.div
                      initial={{ scaleX: 0.3, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      transition={SPRING_INSERTION}
                      className="pointer-events-none absolute -bottom-2 left-3 right-3 h-1 rounded-full bg-emerald-500 flex items-center origin-left"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 -ml-1 ring-2 ring-white" />
                    </motion.div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <button
                        type="button"
                        onPointerDown={(e) =>
                          startPointerDrag(e, {
                            kind: 'module',
                            moduleId: mod.id,
                            lessonIds: [],
                            label: mod.title || `${mIdx + 1}-modul`,
                          })
                        }
                        title="Drag module"
                        aria-label="Drag module"
                        className="mt-1.5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-grab active:cursor-grabbing shrink-0 touch-none"
                      >
                        <GripVertical className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleModuleCollapse(mod.id)}
                        className="mt-1.5 p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer shrink-0"
                        aria-label="Toggle module"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      <div className="flex-1 space-y-2 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-emerald-700 tabular-nums shrink-0">
                            {mIdx + 1}.
                          </span>
                          <input
                            type="text"
                            value={mod.title}
                            onChange={(e) =>
                              setDraftModules((prev) =>
                                prev.map((m) =>
                                  m.id === mod.id ? { ...m, title: e.target.value } : m
                                )
                              )
                            }
                            placeholder={`${mIdx + 1}-modul`}
                            className="w-full font-display font-bold text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                          />
                        </div>
                        {!isCollapsed && (
                          <input
                            type="text"
                            value={mod.description}
                            onChange={(e) =>
                              setDraftModules((prev) =>
                                prev.map((m) =>
                                  m.id === mod.id ? { ...m, description: e.target.value } : m
                                )
                              )
                            }
                            placeholder={copy.courseDescLabel}
                            className="w-full text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5"
                          />
                        )}
                        {isCollapsed && (
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {mod.lessons.length} {copy.lessonsUnit}
                            {isModEndDrop && (
                              <span className="ml-2 font-bold text-emerald-700">
                                ·{' '}
                                {lang === 'ru'
                                  ? 'Отпустите или удерживайте для раскрытия...'
                                  : lang === 'en'
                                    ? 'Drop or hold to auto-expand...'
                                    : lang === 'kaa'
                                      ? 'Таслаң ямаса ашылыўы ушын услап турың...'
                                      : 'Qo‘ying yoki ochilishi uchun ushlab turing...'}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={mIdx === 0}
                        onClick={() => moveModule(mIdx, -1)}
                        title="Move up"
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={mIdx === draftModules.length - 1}
                        onClick={() => moveModule(mIdx, 1)}
                        title="Move down"
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateModule(mod.id)}
                        title="Duplicate module"
                        className="p-2 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      >
                        <CopyPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => addLessonToModule(mod.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{copy.addLesson}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeModule(mod.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Lessons inside module */}
                  {!isCollapsed && (
                    <div className="space-y-3">
                      {mod.lessons.length === 0 ? (
                        <div
                          className={`p-4 rounded-xl border border-dashed text-center text-xs font-semibold transition-colors ${
                            isModEndDrop
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : 'border-slate-300 bg-slate-50/70 text-slate-400'
                          }`}
                        >
                          {lang === 'ru'
                            ? 'Перетащите урок сюда или нажмите «Добавить урок»'
                            : lang === 'en'
                              ? 'Drop a lesson here or click Add Lesson'
                              : lang === 'kaa'
                                ? 'Сабақты усы жерге сүйреп таслаң ямаса «Сабақ қосыў»ды басың'
                                : 'Darsni shu yerga sudrab tashlang yoki «Dars qo‘shish»ni bosing'}
                        </div>
                      ) : (
                        mod.lessons.map((les, lIdx) => {
                          const isRec = recordingLessonId === les.id;
                          const linkedInfo = findNotiqExercise(les.linkedExerciseView);
                          const isSelected = selectedLessonIds.includes(les.id);
                          const isDraggingThisLesson =
                            activeDrag?.kind === 'lesson' &&
                            activeDrag.lessonIds.includes(les.id);
                          const isLessonInsertBefore =
                            dropTarget?.kind === 'lesson' &&
                            dropTarget.targetModuleId === mod.id &&
                            dropTarget.targetLessonId === les.id &&
                            dropTarget.position === 'before' &&
                            !isDraggingThisLesson;
                          const isLessonInsertAfter =
                            dropTarget?.kind === 'lesson' &&
                            dropTarget.targetModuleId === mod.id &&
                            dropTarget.targetLessonId === les.id &&
                            dropTarget.position === 'after' &&
                            !isDraggingThisLesson;

                          const lessonStat = courseMasteryStats.lessonCompletionMap[les.id];

                          return (
                            <motion.div
                              key={les.id}
                              layout={activeDrag ? false : 'position'}
                              transition={SPRING_LAYOUT}
                              data-dnd-scope="teacher-curriculum"
                              data-dnd-lesson={les.id}
                              data-dnd-lesson-module={mod.id}
                              className={`relative p-4 rounded-xl border transition-colors space-y-3 text-xs ${
                                isDraggingThisLesson
                                  ? 'opacity-40 border-dashed border-slate-400 bg-slate-100'
                                  : isSelected
                                    ? 'bg-emerald-50/50 border-emerald-400'
                                    : 'bg-slate-50/80 border-slate-200'
                              }`}
                            >
                              {isLessonInsertBefore && (
                                <motion.div
                                  initial={{ scaleX: 0.3, opacity: 0 }}
                                  animate={{ scaleX: 1, opacity: 1 }}
                                  transition={SPRING_INSERTION}
                                  className="pointer-events-none absolute -top-2 left-2 right-2 h-1 rounded-full bg-emerald-500 flex items-center z-10 origin-left"
                                >
                                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 -ml-1 ring-2 ring-white" />
                                </motion.div>
                              )}
                              {isLessonInsertAfter && (
                                <motion.div
                                  initial={{ scaleX: 0.3, opacity: 0 }}
                                  animate={{ scaleX: 1, opacity: 1 }}
                                  transition={SPRING_INSERTION}
                                  className="pointer-events-none absolute -bottom-2 left-2 right-2 h-1 rounded-full bg-emerald-500 flex items-center z-10 origin-left"
                                >
                                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 -ml-1 ring-2 ring-white" />
                                </motion.div>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleLessonSelection(les.id)}
                                    aria-label={`Select ${les.title}`}
                                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 cursor-pointer shrink-0"
                                  />
                                  <button
                                    type="button"
                                    onPointerDown={(e) => {
                                      const idsToDrag =
                                        isSelected && selectedLessonIds.length > 1
                                          ? selectedLessonIds
                                          : [les.id];
                                      startPointerDrag(e, {
                                        kind: 'lesson',
                                        moduleId: mod.id,
                                        lessonIds: idsToDrag,
                                        label:
                                          idsToDrag.length > 1
                                            ? lang === 'ru'
                                              ? `${idsToDrag.length} уроков`
                                              : lang === 'en'
                                                ? `${idsToDrag.length} lessons`
                                                : lang === 'kaa'
                                                  ? `${idsToDrag.length} сабақ`
                                                  : `${idsToDrag.length} ta dars`
                                            : les.title || `${mIdx + 1}.${lIdx + 1}`,
                                      });
                                    }}
                                    title="Drag lesson"
                                    aria-label="Drag lesson"
                                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white cursor-grab active:cursor-grabbing shrink-0 touch-none"
                                  >
                                    <GripVertical className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="font-extrabold text-emerald-700 tabular-nums">
                                    {mIdx + 1}.{lIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={les.title}
                                    onChange={(e) =>
                                      updateLessonField(mod.id, les.id, { title: e.target.value })
                                    }
                                    className="flex-1 font-bold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5"
                                  />
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <input
                                    type="number"
                                    min={3}
                                    max={180}
                                    value={les.durationMin}
                                    onChange={(e) =>
                                      updateLessonField(mod.id, les.id, {
                                        durationMin: Math.max(3, Number(e.target.value) || 15),
                                      })
                                    }
                                    className="w-16 text-center font-bold bg-white border border-slate-200 rounded-lg py-1.5 tabular-nums"
                                    title="min"
                                  />
                                  <button
                                    type="button"
                                    disabled={lIdx === 0}
                                    onClick={() => moveLesson(mod.id, lIdx, -1)}
                                    title="Move lesson up"
                                    className="p-1.5 rounded-lg text-slate-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={lIdx === mod.lessons.length - 1}
                                    onClick={() => moveLesson(mod.id, lIdx, 1)}
                                    title="Move lesson down"
                                    className="p-1.5 rounded-lg text-slate-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => duplicateLesson(mod.id, les.id)}
                                    title="Duplicate lesson"
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-white cursor-pointer"
                                  >
                                    <CopyPlus className="w-3.5 h-3.5" />
                                  </button>
                                  {draftModules.length > 1 && (
                                    <select
                                      value={mod.id}
                                      onChange={(e) =>
                                        moveLessonToModule(mod.id, les.id, e.target.value)
                                      }
                                      title="Move to module"
                                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 max-w-[110px]"
                                    >
                                      {draftModules.map((mOpt, optIdx) => (
                                        <option key={mOpt.id} value={mOpt.id}>
                                          {optIdx + 1}. {mOpt.title.slice(0, 14)}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeLesson(mod.id, les.id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Visual Notiq-Kids Exercise Link Card + Video URL */}
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-stretch">
                                <div className="md:col-span-7 p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-[11px] font-bold text-slate-500">
                                      {copy.linkedExerciseLabel}
                                    </p>
                                    {linkedInfo ? (
                                      <div className="mt-0.5 space-y-0.5">
                                        <p className="font-bold text-slate-900 truncate">
                                          {linkedInfo.labels[lang] || linkedInfo.labels.uz}
                                          {les.targetSound ? ` · ${les.targetSound}` : ''}
                                        </p>
                                        {(les.targetAccuracyPct || les.targetReps) && (
                                          <p className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1 tabular-nums">
                                            <Target className="w-3 h-3 shrink-0" />
                                            <span>
                                              {les.targetAccuracyPct
                                                ? `${les.targetAccuracyPct}%`
                                                : ''}
                                              {les.targetAccuracyPct && les.targetReps ? ' · ' : ''}
                                              {les.targetReps ? `${les.targetReps}x` : ''}
                                            </span>
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      <p className="text-slate-400 mt-0.5">
                                        {lang === 'ru'
                                          ? 'Тренажёр не выбран'
                                          : lang === 'en'
                                            ? 'No exercise linked'
                                            : lang === 'kaa'
                                              ? 'Шынығыў жалғанбаған'
                                              : 'Mashq ulanmagan'}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExercisePickerTarget({
                                          modId: mod.id,
                                          lessonId: les.id,
                                          lessonTitle: les.title,
                                          exercise: les.linkedExerciseView,
                                          sound: les.targetSound,
                                          targetAccuracyPct: les.targetAccuracyPct,
                                          targetReps: les.targetReps,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    >
                                      <Sparkles className="w-3 h-3" />
                                      <span>
                                        {linkedInfo
                                          ? lang === 'ru'
                                            ? 'Изменить'
                                            : lang === 'en'
                                              ? 'Change'
                                              : lang === 'kaa'
                                                ? 'Өзгертиў'
                                                : 'O‘zgartirish'
                                          : lang === 'ru'
                                            ? 'Выбрать'
                                            : lang === 'en'
                                              ? 'Pick Exercise'
                                              : lang === 'kaa'
                                                ? 'Шынығыў таңлаў'
                                                : 'Mashq tanlash'}
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewModalState({
                                          open: true,
                                          initialLessonId: les.id,
                                          autoStartExercise: Boolean(linkedInfo),
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    >
                                      <Eye className="w-3 h-3 text-emerald-700" />
                                      <span>
                                        {lang === 'ru'
                                          ? 'Предпросмотр'
                                          : lang === 'en'
                                            ? 'Preview'
                                            : lang === 'kaa'
                                              ? 'Көрип шығыў'
                                              : 'Previewda sinash'}
                                      </span>
                                    </button>
                                    {linkedInfo && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setSandboxLessonTarget({
                                            exerciseView: linkedInfo.value,
                                            lessonTitle: les.title,
                                            targetSound:
                                              les.targetSound ||
                                              (selectedCourse.targetSound !== 'ALL'
                                                ? selectedCourse.targetSound
                                                : undefined),
                                            targetAccuracyPct: les.targetAccuracyPct,
                                            targetReps: les.targetReps,
                                          })
                                        }
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                      >
                                        <FlaskConical className="w-3 h-3 text-emerald-400" />
                                        <span>
                                          {lang === 'ru'
                                            ? 'Тест'
                                            : lang === 'en'
                                              ? 'Live Test'
                                              : lang === 'kaa'
                                                ? 'Сынаў'
                                                : 'Sinash'}
                                        </span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <div className="md:col-span-5 p-3 rounded-xl bg-white border border-slate-200 flex flex-col justify-center">
                                  <label className="text-[11px] font-bold text-slate-500 block mb-1">
                                    {copy.videoUrlLabel}
                                  </label>
                                <div className="relative">
                                  <Video className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                  <input
                                    type="url"
                                    value={les.videoUrl || ''}
                                    onChange={(e) =>
                                      updateLessonField(mod.id, les.id, {
                                        videoUrl: e.target.value,
                                      })
                                    }
                                    placeholder="https://youtu.be/..."
                                    className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              <div>
                                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                  {copy.lessonContentLabel}
                                </label>
                                <textarea
                                  rows={2}
                                  value={les.contentText}
                                  onChange={(e) =>
                                    updateLessonField(mod.id, les.id, {
                                      contentText: e.target.value,
                                    })
                                  }
                                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                  {copy.homeworkPromptLabel}
                                </label>
                                <textarea
                                  rows={2}
                                  value={les.homeworkPrompt || ''}
                                  onChange={(e) =>
                                    updateLessonField(mod.id, les.id, {
                                      homeworkPrompt: e.target.value,
                                    })
                                  }
                                  className="w-full p-2 bg-white border border-slate-200 rounded-lg"
                                />
                              </div>
                            </div>

                            {/* Teacher Audio Guide Recorder + Per-Lesson Mastery Indicator */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {!isRec ? (
                                  <button
                                    type="button"
                                    onClick={() => void startLessonRecording(mod.id, les.id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer"
                                  >
                                    <Mic className="w-3.5 h-3.5 text-rose-600" />
                                    <span>{copy.recordAudio}</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={stopLessonRecording}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer animate-pulse"
                                  >
                                    <Square className="w-3 h-3 fill-white" />
                                    <span>{copy.stopAudio}</span>
                                  </button>
                                )}

                                {les.audioDataUrl && (
                                  <div className="flex items-center gap-2 bg-white border border-emerald-200 rounded-lg px-2 py-1">
                                    <audio controls src={les.audioDataUrl} className="h-7 w-44" />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateLessonField(mod.id, les.id, {
                                          audioDataUrl: undefined,
                                          audioDurationSec: undefined,
                                        })
                                      }
                                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Per-Lesson Completion Mini Indicator */}
                              {lessonStat && lessonStat.totalEnrolled > 0 && (
                                <div className="flex items-center gap-2.5 text-[11px] tabular-nums">
                                  <span className="font-semibold text-slate-500">
                                    {lang === 'ru'
                                      ? 'Освоили:'
                                      : lang === 'en'
                                        ? 'Completed:'
                                        : lang === 'kaa'
                                          ? 'Орынлады:'
                                          : 'Bajarildi:'}{' '}
                                    <strong
                                      className={
                                        lessonStat.completionPct >= 80
                                          ? 'text-emerald-700'
                                          : lessonStat.completionPct >= 50
                                            ? 'text-amber-700'
                                            : 'text-rose-700'
                                      }
                                    >
                                      {lessonStat.completionPct}%
                                    </strong>{' '}
                                    ({lessonStat.completedCount}/{lessonStat.totalEnrolled})
                                  </span>
                                  <div className="w-20 h-1.5 rounded-full bg-slate-200 overflow-hidden shrink-0">
                                    <div
                                      className={`h-full rounded-full transition-all duration-300 ${
                                        lessonStat.completionPct >= 80
                                          ? 'bg-emerald-600'
                                          : lessonStat.completionPct >= 50
                                            ? 'bg-amber-500'
                                            : 'bg-rose-500'
                                      }`}
                                      style={{ width: `${lessonStat.completionPct}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        );
                      }))}
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Unsaved Changes Sticky Bar */}
            {isCurriculumDirty && (
              <div className="sticky bottom-4 z-20 p-3.5 rounded-2xl bg-slate-900 text-white shadow-xl flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-bold">
                  {lang === 'ru'
                    ? 'Есть несохранённые изменения в программе курса'
                    : lang === 'en'
                      ? 'You have unsaved curriculum changes'
                      : 'Kurs dasturida saqlanmagan o‘zgarishlar bor'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={discardDraftModules}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {copy.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={isSavingCurriculum}
                    onClick={() => void handleSaveCurriculum()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    {isSavingCurriculum ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>{copy.saveCurriculum}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MEMBERS, INVITE CODE, REQUESTS & PARENT REPORTS */}
        {activeStudioTab === 'members' && (
          <div className="space-y-5">
            {/* Access & Invite Code Card */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-600" />
                    <span>{copy.inviteCodeTitle}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => void handleRegenerateCode()}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{copy.regenerateCode}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 text-amber-300 font-mono text-sm font-bold tracking-wider tabular-nums">
                    {selectedCourse.inviteCode || '—'}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyInviteCode()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCode ? copy.copied : copy.copyCode}</span>
                  </button>
                </div>
              </div>

              {/* Direct Enroll Assigned Student */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-emerald-600" />
                  <span>{copy.directAddTitle}</span>
                </h3>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedStudentToAdd}
                    onChange={(e) => setSelectedStudentToAdd(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                  >
                    <option value="">—</option>
                    {availableStudentsToEnroll.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.email})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedStudentToAdd}
                    onClick={() => void handleDirectEnroll()}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {copy.directAddBtn}
                  </button>
                </div>
              </div>
            </div>

            {/* Pending Join Requests */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <h3 className="font-bold text-sm text-slate-900">
                {copy.joinRequestsTitle} ({pendingRequests.length})
              </h3>
              {pendingRequests.length === 0 ? (
                <p className="text-xs text-slate-500">{copy.noJoinRequests}</p>
              ) : (
                <div className="space-y-2.5">
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-900">
                          {req.studentName}{' '}
                          <span className="font-normal text-slate-500">
                            · {req.requesterName} ({req.requesterRole})
                          </span>
                        </p>
                        {req.note && (
                          <p className="text-xs text-slate-700 mt-0.5">«{req.note}»</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleReviewRequest(req.id, 'approved')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {copy.approve}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleReviewRequest(req.id, 'rejected')}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                        >
                          {copy.reject}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Enrolled Students + Parent Progress Report + Certificate */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <h3 className="font-bold text-sm text-slate-900">
                {copy.enrolledTitle} ({enrollments.length})
              </h3>
              {enrollments.length === 0 ? (
                <p className="text-xs text-slate-500">{copy.noEnrolled}</p>
              ) : (
                <div className="space-y-3">
                  {enrollments.map((enr) => {
                    const isComposingReport = reportTargetStudentId === enr.studentId;
                    return (
                      <div
                        key={enr.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-2xl shrink-0">{enr.studentAvatar || '👦'}</span>
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-slate-900 truncate">
                                {enr.studentName}
                              </p>
                              <p className="text-xs text-slate-500 truncate tabular-nums">
                                {enr.studentEmail} · {enr.completedLessonIds.length}/
                                {selectedCourse.lessonCount} {copy.lessonsUnit} ·{' '}
                                <strong className="text-emerald-700">{enr.progressPercent}%</strong>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {enr.certificateCode && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCertPreview({
                                    studentName: enr.studentName,
                                    code: enr.certificateCode!,
                                    issuedAt: enr.certificateIssuedAt,
                                    completedCount: enr.completedLessonIds.length,
                                    totalLessons: selectedCourse.lessonCount,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold cursor-pointer"
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>{copy.viewCertificate}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setReportTargetStudentId(isComposingReport ? null : enr.studentId)
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{copy.sendParentReport}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleRemoveMember(enr.studentId)}
                              className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                            >
                              {copy.removeMember}
                            </button>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all"
                            style={{ width: `${Math.max(enr.progressPercent, 2)}%` }}
                          />
                        </div>

                        {/* Inline Parent Progress Report Composer */}
                        {isComposingReport && (
                          <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={reportNote}
                              onChange={(e) => setReportNote(e.target.value)}
                              placeholder={copy.reportNotePlaceholder}
                              className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                            />
                            <button
                              type="button"
                              disabled={isSendingReport}
                              onClick={() => void handleSendParentReport(enr.studentId)}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                            >
                              {isSendingReport ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Send className="w-3.5 h-3.5" />
                              )}
                              <span>{copy.sendParentReport}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SCHEDULE & ATTENDANCE */}
        {activeStudioTab === 'schedule' && (
          <div className="space-y-5">
            <form
              onSubmit={handleCreateSession}
              className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3 text-xs"
            >
              <h3 className="font-bold text-sm text-slate-900">{copy.addSessionTitle}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={sessTitle}
                  onChange={(e) => setSessTitle(e.target.value)}
                  placeholder={copy.sessionTitlePlaceholder}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="date"
                    required
                    value={sessDate}
                    onChange={(e) => setSessDate(e.target.value)}
                    className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                  <input
                    type="time"
                    required
                    value={sessTime}
                    onChange={(e) => setSessTime(e.target.value)}
                    className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                  <input
                    type="number"
                    min={10}
                    max={180}
                    value={sessDuration}
                    onChange={(e) => setSessDuration(Number(e.target.value) || 40)}
                    className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                <select
                  value={sessMode}
                  onChange={(e) => setSessMode(e.target.value as CourseSessionMode)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                >
                  <option value="online">{copy.sessionOnline}</option>
                  <option value="offline">{copy.sessionOffline}</option>
                </select>
                {sessMode === 'online' && (
                  <input
                    type="url"
                    value={sessUrl}
                    onChange={(e) => setSessUrl(e.target.value)}
                    placeholder={copy.meetingUrlPlaceholder}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                )}
                <button
                  type="submit"
                  disabled={isSavingSession}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold cursor-pointer"
                >
                  {isSavingSession ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>{copy.addSessionBtn}</span>
                </button>
              </div>
            </form>

            {selectedCourse.sessions.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center text-xs text-slate-500">
                {copy.noSessions}
              </div>
            ) : (
              <div className="space-y-3">
                {selectedCourse.sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{sess.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {sess.scheduledDate} · {sess.startTime} · {sess.durationMin} min ·{' '}
                          {sess.mode === 'online' ? copy.sessionOnline : copy.sessionOffline}
                        </p>
                        {sess.meetingUrl && (
                          <a
                            href={sess.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline mt-1"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>{sess.meetingUrl}</span>
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSession(sess.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {enrollments.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        {enrollments.map((enr) => {
                          const current = sess.attendance?.[enr.studentId];
                          return (
                            <div
                              key={enr.studentId}
                              className="flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <span className="font-semibold text-slate-800">
                                {enr.studentAvatar} {enr.studentName}
                              </span>
                              <div className="inline-flex items-center gap-1">
                                {(
                                  [
                                    { st: 'present', label: copy.present, activeCls: 'bg-emerald-600 text-white' },
                                    { st: 'late', label: copy.late, activeCls: 'bg-amber-500 text-slate-950' },
                                    { st: 'absent', label: copy.absent, activeCls: 'bg-rose-600 text-white' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.st}
                                    type="button"
                                    onClick={() =>
                                      void handleMarkAttendance(sess.id, enr.studentId, opt.st)
                                    }
                                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                                      current === opt.st
                                        ? opt.activeCls
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ANNOUNCEMENTS & GROUP CHAT */}
        {activeStudioTab === 'announcements' && (
          <div className="space-y-5">
            <form
              onSubmit={handlePublishAnnouncement}
              className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-slate-900">{copy.announcementTitle}</h3>
                {selectedCourse.linkedGroupId && onOpenGroupChat && (
                  <button
                    type="button"
                    onClick={() => onOpenGroupChat(selectedCourse.linkedGroupId!)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{copy.openGroupChat}</span>
                  </button>
                )}
              </div>

              <textarea
                rows={3}
                required
                value={annText}
                onChange={(e) => setAnnText(e.target.value)}
                placeholder={copy.announcementPlaceholder}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annPinned}
                      onChange={(e) => setAnnPinned(e.target.checked)}
                    />
                    <span>{copy.pinAnnouncement}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annBroadcast}
                      onChange={(e) => setAnnBroadcast(e.target.checked)}
                    />
                    <span>{copy.broadcastGroup}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSavingAnn}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold cursor-pointer"
                >
                  {isSavingAnn ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Megaphone className="w-3.5 h-3.5" />
                  )}
                  <span>{copy.publishAnnouncement}</span>
                </button>
              </div>
            </form>

            {selectedCourse.announcements.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center text-xs text-slate-500">
                {copy.noAnnouncements}
              </div>
            ) : (
              <div className="space-y-3">
                {selectedCourse.announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                        {ann.pinned && <Pin className="w-3 h-3 text-amber-600" />}
                        <span>{ann.authorName}</span>
                      </span>
                      <span className="tabular-nums">
                        {new Date(ann.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {ann.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Undo Reorder Floating Toast */}
        <AnimatePresence>
          {undoToast && undoHistory.length > 0 && activeStudioTab === 'curriculum' && (
            <motion.div
              key="undo-toast"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={SPRING_PANEL}
              className="fixed bottom-20 right-4 sm:right-6 z-40 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-900 text-white border border-slate-700 shadow-xl text-xs"
            >
              <span className="font-semibold">{undoToast}</span>
              <button
                type="button"
                onClick={handleUndoReorder}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ru'
                    ? 'Отменить'
                    : lang === 'en'
                      ? 'Undo'
                      : lang === 'kaa'
                        ? 'Бийкарлаў'
                        : 'Bekor qilish'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setUndoToast(null)}
                aria-label="Close"
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Pointer Drag Ghost */}
        <AnimatePresence>
          {activeDrag && (
            <motion.div
              key="pointer-drag-ghost"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1.02, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={SPRING_GHOST}
              style={{
                left: activeDrag.x + 14,
                top: activeDrag.y + 14,
              }}
              className="fixed pointer-events-none z-[85] px-3 py-2 rounded-xl bg-slate-900/95 text-white border border-emerald-500 shadow-2xl flex items-center gap-2 text-xs font-bold max-w-[260px]"
            >
              <GripVertical className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{activeDrag.label}</span>
              {activeDrag.kind === 'lesson' && activeDrag.lessonIds.length > 1 && (
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-black tabular-nums shrink-0">
                  {activeDrag.lessonIds.length}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wide Student Preview Modal Overlay (preserves constructor scroll & state) */}
        <AnimatePresence>
          {previewModalState?.open && (
            <CourseStudentPreviewModal
              key="student-preview-modal"
              lang={lang}
              course={selectedCourse}
              modules={draftModules}
              initialLessonId={previewModalState.initialLessonId}
              autoStartExercise={previewModalState.autoStartExercise}
              onExitPreview={() => setPreviewModalState(null)}
              onLaunchExercise={onNavigate}
            />
          )}
        </AnimatePresence>

        {/* Visual Notiq-Kids Exercise Picker Modal */}
        {exercisePickerTarget && (
          <CourseExercisePickerModal
            lang={lang}
            lessonTitle={exercisePickerTarget.lessonTitle}
            initialExercise={exercisePickerTarget.exercise}
            initialSound={exercisePickerTarget.sound}
            initialTargetAccuracyPct={exercisePickerTarget.targetAccuracyPct}
            initialTargetReps={exercisePickerTarget.targetReps}
            onSelect={(exercise, sound, targetAccuracyPct, targetReps) => {
              updateLessonField(exercisePickerTarget.modId, exercisePickerTarget.lessonId, {
                linkedExerciseView: exercise,
                targetSound: sound,
                targetAccuracyPct,
                targetReps,
              });
            }}
            onClose={() => setExercisePickerTarget(null)}
            onLaunchExerciseLive={onNavigate}
          />
        )}

        {/* Embedded In-Place Live Exercise Sandbox */}
        {sandboxLessonTarget && (
          <CourseExerciseSandboxModal
            lang={lang}
            exerciseView={sandboxLessonTarget.exerciseView}
            lessonTitle={sandboxLessonTarget.lessonTitle}
            targetSound={sandboxLessonTarget.targetSound}
            targetAccuracyPct={sandboxLessonTarget.targetAccuracyPct}
            targetReps={sandboxLessonTarget.targetReps}
            onClose={() => setSandboxLessonTarget(null)}
          />
        )}

        {/* 3-Step Course Creation Wizard (also accessible while viewing a course) */}
        {showCreateModal && (
          <CourseCreationWizardModal
            lang={lang}
            templates={templates}
            assignedStudents={assignedStudents}
            onClose={() => setShowCreateModal(false)}
            onCreated={(created) => void handleWizardCreated(created)}
          />
        )}

        {/* Certificate Preview Modal */}
        <CourseCertificateModal
          isOpen={Boolean(certPreview)}
          onClose={() => setCertPreview(null)}
          lang={lang}
          studentName={certPreview?.studentName || ''}
          courseTitle={selectedCourse.title}
          teacherName={selectedCourse.teacherName}
          certificateCode={certPreview?.code || ''}
          issuedAt={certPreview?.issuedAt}
          completedLessonsCount={certPreview?.completedCount}
          totalLessonsCount={certPreview?.totalLessons}
        />
        {/* Institutional PDF Report Branding & Logo Modal */}
        <AnimatePresence>
          {showBrandingModal && (
            <PdfBrandingModal
              lang={lang}
              teacherName={teacherName || selectedCourse.teacherName}
              initialBranding={pdfBranding}
              fallbackOrgName={organizationName}
              onSave={handleSavePdfBranding}
              onClose={() => setShowBrandingModal(false)}
            />
          )}
        </AnimatePresence>
      </div>
      </MotionConfig>
    );
  }

  // ==================== CATALOG & TEMPLATES VIEW ====================
  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-5 border border-slate-200">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900">{copy.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{copy.newCourse}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* 1-Click Starter Templates Strip */}
      {templates.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3.5">
          <div>
            <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{copy.templatesTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{copy.templatesSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {templates.map((tpl) => {
              const lessonTotal = tpl.modules.reduce((s, m) => s + m.lessons.length, 0);
              const isLaunchingOpen = launchingTemplateKey === `${tpl.key}:open`;
              const isLaunchingClosed = launchingTemplateKey === `${tpl.key}:closed`;
              return (
                <div
                  key={tpl.key}
                  className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      {tpl.targetSound} · {tpl.modules.length} {copy.modulesUnit} · {lessonTotal}{' '}
                      {copy.lessonsUnit} · {tpl.estimatedDays}d
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 mt-1">{tpl.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{tpl.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(launchingTemplateKey)}
                      onClick={() => void handleLaunchTemplate(tpl.key, 'open')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                    >
                      {isLaunchingOpen ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Globe className="w-3 h-3" />
                      )}
                      <span>{copy.launchOpen}</span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(launchingTemplateKey)}
                      onClick={() => void handleLaunchTemplate(tpl.key, 'closed')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                    >
                      {isLaunchingClosed ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Lock className="w-3 h-3" />
                      )}
                      <span>{copy.launchClosed}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter & Search Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start">
          {(
            [
              { id: 'all', label: copy.filterAll },
              { id: 'open', label: copy.filterOpen },
              { id: 'closed', label: copy.filterClosed },
              { id: 'draft', label: copy.filterDraft },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Course Cards Grid */}
      {isLoading ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600 mx-auto" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-bold text-sm text-slate-700">{copy.emptyCourses}</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">{copy.emptyCoursesDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => void openCourseDetail(course.id)}
              className="text-left bg-white hover:border-emerald-300 rounded-2xl p-5 border border-slate-200 transition-colors cursor-pointer flex flex-col justify-between gap-4"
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
                      {course.visibility === 'closed' ? copy.closedLabel : copy.openLabel}
                    </span>
                  </span>
                  <span className="text-slate-400">
                    {course.status === 'published'
                      ? copy.publishedLabel
                      : course.status === 'draft'
                      ? copy.draftLabel
                      : copy.archivedLabel}
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-slate-900">{course.title}</h3>
                {course.description && (
                  <p className="text-xs text-slate-600 line-clamp-2">{course.description}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500 tabular-nums">
                <span>
                  {course.targetSound} · {course.moduleCount} {copy.modulesUnit} ·{' '}
                  {course.lessonCount} {copy.lessonsUnit} · {course.enrolledCount}{' '}
                  {copy.studentsUnit}
                </span>
                {course.pendingRequestsCount > 0 && (
                  <span className="text-amber-700 font-bold">
                    {course.pendingRequestsCount} {copy.requestsPending}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 3-Step Course Creation Wizard Modal */}
      {showCreateModal && (
        <CourseCreationWizardModal
          lang={lang}
          templates={templates}
          assignedStudents={assignedStudents}
          onClose={() => setShowCreateModal(false)}
          onCreated={(created) => void handleWizardCreated(created)}
        />
      )}
    </div>
  );
};
