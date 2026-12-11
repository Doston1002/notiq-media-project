'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clock,
  FlaskConical,
  Globe,
  GripVertical,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { User } from '../../types';
import {
  CourseCoverAccent,
  CourseDetailView,
  CourseLevel,
  CourseLinkedExerciseView,
  CourseModuleRecord,
  CourseStatus,
  CourseTemplateDefinition,
  CourseVisibility,
  createCourseApi,
} from '../../services/coursesApi';
import {
  CourseExercisePickerModal,
  findNotiqExercise,
} from './CourseExercisePickerModal';
import { CourseExerciseSandboxModal } from './CourseExerciseSandboxModal';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  moveLessonsWithPosition,
  reindexCourseModules,
  reorderModulesWithPosition,
} from './courseDndUtils';
import { useCoursePointerDnd } from './useCoursePointerDnd';
import {
  BACKDROP_TRANSITION,
  SPRING_GHOST,
  SPRING_INSERTION,
  SPRING_LAYOUT,
  SPRING_MODAL,
} from './studioMotionPresets';

const SOUNDS_LIST = ['ALL', 'R', 'L', 'S', 'SH', 'CH', 'Q'];
const ACCENT_OPTIONS: Array<{
  value: CourseCoverAccent;
  bg: string;
  bar: string;
  label: string;
}> = [
  { value: 'emerald', bg: 'bg-emerald-600', bar: 'bg-emerald-600', label: 'Emerald' },
  { value: 'indigo', bg: 'bg-indigo-600', bar: 'bg-indigo-600', label: 'Indigo' },
  { value: 'amber', bg: 'bg-amber-500', bar: 'bg-amber-500', label: 'Amber' },
  { value: 'sky', bg: 'bg-sky-600', bar: 'bg-sky-600', label: 'Sky' },
  { value: 'rose', bg: 'bg-rose-600', bar: 'bg-rose-600', label: 'Rose' },
];

const WIZARD_COPY: Record<
  AppLanguage,
  {
    title: string;
    step1: string;
    step2: string;
    step3: string;
    courseTitle: string;
    courseTitlePlaceholder: string;
    courseDesc: string;
    courseDescPlaceholder: string;
    visibilityTitle: string;
    openTitle: string;
    openDesc: string;
    closedTitle: string;
    closedDesc: string;
    soundLabel: string;
    levelLabel: string;
    levelBeg: string;
    levelMid: string;
    levelAdv: string;
    accentLabel: string;
    autoGroupLabel: string;
    step2Heading: string;
    step2Sub: string;
    dndHint: string;
    useTemplateLabel: string;
    appliedTemplateNote: string;
    addModuleBtn: string;
    addLessonBtn: string;
    modulePlaceholder: string;
    lessonPlaceholder: string;
    pickExerciseBtn: string;
    changeExerciseBtn: string;
    testExerciseTitle: string;
    dropLessonHere: string;
    step3Heading: string;
    step3Sub: string;
    statusLabel: string;
    statusPublished: string;
    statusDraft: string;
    preEnrollTitle: string;
    noAssignedStudents: string;
    summaryTitle: string;
    summaryAccess: string;
    summaryCurriculum: string;
    summaryStudents: string;
    summaryGroup: string;
    groupYes: string;
    groupNo: string;
    closedInviteAuto: string;
    openDirectJoin: string;
    liveCardTitle: string;
    liveCardSub: string;
    liveCardFallbackTitle: string;
    liveCardFallbackDesc: string;
    liveCardOpenCta: string;
    liveCardClosedCta: string;
    liveCardClosedReq: string;
    liveCardDraftNote: string;
    liveCardExercises: string;
    modUnit: string;
    lesUnit: string;
    minUnit: string;
    repsUnit: string;
    back: string;
    closeBtn: string;
    next: string;
    createCourse: string;
    creating: string;
    errTitleShort: string;
  }
> = {
  uz: {
    title: '3 bosqichli yangi kurs ustasi',
    step1: '1. Asosiy va kirish turi',
    step2: '2. Dastur, mashqlar va DnD',
    step3: '3. Jonli karta va nashr',
    courseTitle: 'Kurs nomi',
    courseTitlePlaceholder: 'Masalan: R tovushini 14 kunda to‘g‘rilash',
    courseDesc: 'Kurs haqida qisqacha tavsif',
    courseDescPlaceholder: 'Kimlar uchun mo‘ljallangan, qanday mashqlar va natijalar kutiladi...',
    visibilityTitle: 'Kurs kirish turi (Ochiq yoki Yopiq)',
    openTitle: 'Ochiq kurs',
    openDesc: 'Barcha o‘quvchilar va ota-onalar katalogdan 1 klikda yozilib o‘qishi mumkin.',
    closedTitle: 'Yopiq kurs',
    closedDesc: 'Darslar himoyalangan: faqat ustoz qo‘shishi, NK-XXXX taklif kodi yoki tasdiqlangan ariza orqali kiriladi.',
    soundLabel: 'Maqsadli tovush',
    levelLabel: 'Daraja',
    levelBeg: 'Boshlang‘ich',
    levelMid: 'O‘rta',
    levelAdv: 'Yuqori',
    accentLabel: 'Kurs rangi',
    autoGroupLabel: 'Kurs uchun guruh chatini avtomatik ochish (a’zolar va ota-onalar avtomatik qo‘shiladi)',
    step2Heading: 'Modullar, drag-and-drop tartiblash va Notiq-Kids mashqlari',
    step2Sub: 'Shablondan 1 klikda yuklang yoki modullarni sudrab tartiblang, har darsga vizual mashq va aniqlik mezonini tanlang.',
    dndHint: 'Modullar va darslarni tutqichdan ushlab modul ichida yoki boshqa modulga sudrab ko‘chiring',
    useTemplateLabel: 'Tayyor shablondan 1 klikda to‘ldirish',
    appliedTemplateNote: 'Shablon modullari yuklandi — darslarni sudrab tartiblashingiz yoki mashqlarini almashtirishingiz mumkin.',
    addModuleBtn: 'Modul qo‘shish',
    addLessonBtn: 'Dars qo‘shish',
    modulePlaceholder: 'Modul nomi (masalan: 1-hafta: Artikulyatsiya)',
    lessonPlaceholder: 'Dars nomi',
    pickExerciseBtn: 'Mashq tanlash',
    changeExerciseBtn: 'O‘zgartirish',
    testExerciseTitle: 'Shu yerda jonli sinash',
    dropLessonHere: 'Darsni ushbu modulga tashlang',
    step3Heading: 'Ishtirokchilar, jonli karta va ishga tushirish',
    step3Sub: 'O‘ng tomonda kursning o‘quvchi katalogidagi tayyor ko‘rinishini tekshiring va nashr qiling.',
    statusLabel: 'Nashr holati',
    statusPublished: 'Faol (Nashr etish)',
    statusDraft: 'Qoralama (Faqat ustoz ko‘radi)',
    preEnrollTitle: 'Biriktirilgan o‘quvchilarni darhol qo‘shish (ixtiyoriy)',
    noAssignedStudents: 'Hozircha sizga biriktirilgan o‘quvchilar yo‘q. Keyinroq taklif kodi yoki ariza orqali qo‘shishingiz mumkin.',
    summaryTitle: 'Yakuniy tekshiruv',
    summaryAccess: 'Kirish tartibi',
    summaryCurriculum: 'Dastur hajmi',
    summaryStudents: 'Dastlabki a’zolar',
    summaryGroup: 'Kurs guruh chati',
    groupYes: 'Avtomatik ochiladi',
    groupNo: 'Ochilmaydi',
    closedInviteAuto: 'Yopiq · NK-XXXX-XXXX taklif kodi avtomatik beriladi',
    openDirectJoin: 'Ochiq · Barcha o‘quvchilar uchun ochiq katalog',
    liveCardTitle: 'O‘quvchi katalogidagi jonli ko‘rinish',
    liveCardSub: 'O‘quvchi va ota-onalar kurs kartasini aynan shunday ko‘radi',
    liveCardFallbackTitle: 'Yangi logopedik kurs',
    liveCardFallbackDesc: 'Kurs tavsifi 1-bosqichda kiritilgach shu yerda aks etadi.',
    liveCardOpenCta: '1 klikda yozilish',
    liveCardClosedCta: 'Taklif kodi (NK-XXXX)',
    liveCardClosedReq: 'Ariza yuborish',
    liveCardDraftNote: 'Qoralama holatda — katalogda faqat nashr etilgach ko‘rinadi',
    liveCardExercises: 'Ulangan mashqlar',
    modUnit: 'modul',
    lesUnit: 'dars',
    minUnit: 'daq',
    repsUnit: 'x',
    back: 'Orqaga',
    closeBtn: 'Yopish',
    next: 'Keyingi bosqich',
    createCourse: 'Kursni yaratish va konstruktorni ochish',
    creating: 'Yaratilmoqda...',
    errTitleShort: 'Kurs nomi kamida 3 ta belgidan iborat bo‘lishi kerak.',
  },
  ru: {
    title: 'Мастер создания курса (3 шага)',
    step1: '1. Основы и доступ',
    step2: '2. Программа, тренажёры и DnD',
    step3: '3. Живая карта и запуск',
    courseTitle: 'Название курса',
    courseTitlePlaceholder: 'Например: Постановка звука Р за 14 дней',
    courseDesc: 'Краткое описание курса',
    courseDescPlaceholder: 'Для кого предназначен курс, какие упражнения и результаты ожидаются...',
    visibilityTitle: 'Формат доступа (Открытый или Закрытый)',
    openTitle: 'Открытый курс',
    openDesc: 'Все ученики и родители могут записаться из каталога в 1 клик.',
    closedTitle: 'Закрытый курс',
    closedDesc: 'Уроки скрыты: вход только по добавлению педагога, коду NK-XXXX или одобренной заявке.',
    soundLabel: 'Целевой звук',
    levelLabel: 'Уровень',
    levelBeg: 'Начальный',
    levelMid: 'Средний',
    levelAdv: 'Продвинутый',
    accentLabel: 'Цвет акцента',
    autoGroupLabel: 'Автоматически создать групповой чат курса (ученики и родители добавятся сами)',
    step2Heading: 'Модули, перетаскивание и тренажёры Notiq-Kids',
    step2Sub: 'Загрузите шаблон или перетаскивайте модули/уроки, выбирая тренажёры с целью точности и повторений.',
    dndHint: 'Перетаскивайте модули и уроки за ручку внутри модуля или между модулями',
    useTemplateLabel: 'Заполнить из шаблона в 1 клик',
    appliedTemplateNote: 'Модули шаблона загружены — перетаскивайте уроки или меняйте тренажёры прямо здесь.',
    addModuleBtn: 'Добавить модуль',
    addLessonBtn: 'Добавить урок',
    modulePlaceholder: 'Название модуля',
    lessonPlaceholder: 'Название урока',
    pickExerciseBtn: 'Выбрать тренажёр',
    changeExerciseBtn: 'Изменить',
    testExerciseTitle: 'Проверить вживую',
    dropLessonHere: 'Перетащите урок в этот модуль',
    step3Heading: 'Участники, предпросмотр карточки и запуск',
    step3Sub: 'Проверьте справа, как карточка курса будет выглядеть в каталоге учеников, и опубликуйте.',
    statusLabel: 'Статус публикации',
    statusPublished: 'Активный (Опубликовать)',
    statusDraft: 'Черновик (Виден только педагогу)',
    preEnrollTitle: 'Зачислить учеников сразу (необязательно)',
    noAssignedStudents: 'Пока нет закреплённых учеников. Их можно добавить позже по коду или заявке.',
    summaryTitle: 'Итоговая сводка',
    summaryAccess: 'Доступ',
    summaryCurriculum: 'Программа',
    summaryStudents: 'Начальный состав',
    summaryGroup: 'Групповой чат',
    groupYes: 'Создаётся автоматически',
    groupNo: 'Не создаётся',
    closedInviteAuto: 'Закрытый · Код NK-XXXX-XXXX создастся автоматически',
    openDirectJoin: 'Открытый · Свободная запись из каталога',
    liveCardTitle: 'Живой вид карточки в каталоге',
    liveCardSub: 'Именно так ученики и родители увидят ваш курс',
    liveCardFallbackTitle: 'Новый логопедический курс',
    liveCardFallbackDesc: 'Описание курса появится здесь после заполнения 1-го шага.',
    liveCardOpenCta: 'Записаться в 1 клик',
    liveCardClosedCta: 'Вход по коду (NK-XXXX)',
    liveCardClosedReq: 'Подать заявку',
    liveCardDraftNote: 'Черновик — станет виден в каталоге после публикации',
    liveCardExercises: 'Тренажёры курса',
    modUnit: 'мод.',
    lesUnit: 'ур.',
    minUnit: 'мин',
    repsUnit: 'x',
    back: 'Назад',
    closeBtn: 'Закрыть',
    next: 'Далее',
    createCourse: 'Создать курс и открыть конструктор',
    creating: 'Создание...',
    errTitleShort: 'Название курса должно содержать минимум 3 символа.',
  },
  en: {
    title: '3-Step Course Creation Wizard',
    step1: '1. Basics & Access',
    step2: '2. Curriculum, Drills & DnD',
    step3: '3. Live Card & Launch',
    courseTitle: 'Course Title',
    courseTitlePlaceholder: 'e.g., 14-Day R Sound Articulation Intensive',
    courseDesc: 'Short Description',
    courseDescPlaceholder: 'Who this course is for, what drills are included, and expected outcomes...',
    visibilityTitle: 'Course Access Model (Open vs Closed)',
    openTitle: 'Open Course',
    openDesc: 'Any student or parent can enroll in 1 click from the public catalog.',
    closedTitle: 'Closed Course',
    closedDesc: 'Private curriculum: accessible only via direct add, NK-XXXX invite code, or approved request.',
    soundLabel: 'Target Sound',
    levelLabel: 'Difficulty Level',
    levelBeg: 'Beginner',
    levelMid: 'Intermediate',
    levelAdv: 'Advanced',
    accentLabel: 'Cover Accent',
    autoGroupLabel: 'Auto-create linked course group chat (students & parents sync automatically)',
    step2Heading: 'Modules, Drag-and-Drop & Notiq-Kids Drills',
    step2Sub: 'Start from a template or drag modules/lessons across sections, attaching visual exercises with accuracy & rep goals.',
    dndHint: 'Drag modules and lessons by their handle to reorder inside or across modules',
    useTemplateLabel: 'Pre-fill from Starter Template',
    appliedTemplateNote: 'Template loaded — reorder modules or swap Notiq-Kids exercises anytime.',
    addModuleBtn: 'Add Module',
    addLessonBtn: 'Add Lesson',
    modulePlaceholder: 'Module title (e.g., Week 1: Articulation)',
    lessonPlaceholder: 'Lesson title',
    pickExerciseBtn: 'Pick Exercise',
    changeExerciseBtn: 'Change',
    testExerciseTitle: 'Test Live In-Place',
    dropLessonHere: 'Drop a lesson into this module',
    step3Heading: 'Pre-Enroll, Live Card Preview & Launch',
    step3Sub: 'Review how your course card appears in the student catalog on the right before launching.',
    statusLabel: 'Publication Status',
    statusPublished: 'Published (Live)',
    statusDraft: 'Draft (Teacher only)',
    preEnrollTitle: 'Pre-enroll assigned students (optional)',
    noAssignedStudents: 'No assigned students found yet. You can add members later via invite code or requests.',
    summaryTitle: 'Launch Summary',
    summaryAccess: 'Access Mode',
    summaryCurriculum: 'Curriculum Size',
    summaryStudents: 'Initial Members',
    summaryGroup: 'Linked Group Chat',
    groupYes: 'Auto-created',
    groupNo: 'Disabled',
    closedInviteAuto: 'Closed · Secure NK-XXXX-XXXX invite code generated automatically',
    openDirectJoin: 'Open · Instant 1-click enrollment from catalog',
    liveCardTitle: 'Live Catalog Card Preview',
    liveCardSub: 'How students & parents will see this course card',
    liveCardFallbackTitle: 'New Speech Therapy Course',
    liveCardFallbackDesc: 'Your course description from Step 1 will appear here.',
    liveCardOpenCta: 'Enroll in 1 Click',
    liveCardClosedCta: 'Join via Code (NK-XXXX)',
    liveCardClosedReq: 'Request Access',
    liveCardDraftNote: 'Draft mode — hidden from catalog until published',
    liveCardExercises: 'Linked Exercises',
    modUnit: 'mod',
    lesUnit: 'lessons',
    minUnit: 'min',
    repsUnit: 'x',
    back: 'Back',
    closeBtn: 'Close',
    next: 'Next Step',
    createCourse: 'Create Course & Open Constructor',
    creating: 'Creating...',
    errTitleShort: 'Course title must be at least 3 characters.',
  },
  kaa: {
    title: '3 басқышлы жаңа курс устасы',
    step1: '1. Тийкарғы ҳәм кириў',
    step2: '2. Бағдарлама, шынығыў ҳәм DnD',
    step3: '3. Жанлы карта ҳәм баслаў',
    courseTitle: 'Курс аты',
    courseTitlePlaceholder: 'Мәселен: R сесин 14 күнде дурыслаў',
    courseDesc: 'Қысқаша сипатлама',
    courseDescPlaceholder: 'Кимлер ушын, қандай шынығыўлар ҳәм нәтийжелер күтиледи...',
    visibilityTitle: 'Курс кириў түри (Ашық ямаса Жабық)',
    openTitle: 'Ашық курс',
    openDesc: 'Барлық оқыўшылар ҳәм ата-аналар каталогтан 1 кликте жазыла алады.',
    closedTitle: 'Жабық курс',
    closedDesc: 'Сабақлар қорғалған: тек устаз қосыўы, NK-XXXX коды ямаса арза арқалы кириледи.',
    soundLabel: 'Мақсетли сес',
    levelLabel: 'Дәреже',
    levelBeg: 'Баслаўыш',
    levelMid: 'Орта',
    levelAdv: 'Жоқары',
    accentLabel: 'Курс реңи',
    autoGroupLabel: 'Курс ушын топар чатын автомат ашыў',
    step2Heading: 'Модуллер, drag-and-drop ҳәм Notiq-Kids шынығыўлары',
    step2Sub: 'Шаблоннан толтырың ямаса модул/сабақларды сүйреп тәртиплең, ҳәр сабаққа визуал шынығыў таңлаң.',
    dndHint: 'Модул ҳәм сабақларды тутқыштан услап ишинде ямаса басқа модулға сүйреп өткериң',
    useTemplateLabel: 'Таяр шаблоннан 1 кликте толтырыў',
    appliedTemplateNote: 'Шаблон модуллери жүкленди — сабақларды сүйреп тәртиплеўиңиз мүмкин.',
    addModuleBtn: 'Модул қосыў',
    addLessonBtn: 'Сабақ қосыў',
    modulePlaceholder: 'Модул аты',
    lessonPlaceholder: 'Сабақ аты',
    pickExerciseBtn: 'Шынығыў таңлаў',
    changeExerciseBtn: 'Өзгертиў',
    testExerciseTitle: 'Усы жерде жанлы сынаў',
    dropLessonHere: 'Сабақты усы модулға таслаң',
    step3Heading: 'Қатнасыўшылар, жанлы карта ҳәм жариялаў',
    step3Sub: 'Оң тәрепте курстың оқыўшы каталогындағы көринисин тексерип, жариялаң.',
    statusLabel: 'Жариялаў жағдайы',
    statusPublished: 'Белсенди (Жариялаў)',
    statusDraft: 'Қаралама (Тек устаз көреди)',
    preEnrollTitle: 'Оқыўшыларды дәрҳәл қосыў (ықтыярый)',
    noAssignedStudents: 'Ҳәзирше бириктирилген оқыўшылар жоқ.',
    summaryTitle: 'Жуўмақлаўшы тексериў',
    summaryAccess: 'Кириў тәртиби',
    summaryCurriculum: 'Бағдарлама көлеми',
    summaryStudents: 'Баслаўыш ағзалар',
    summaryGroup: 'Топар чаты',
    groupYes: 'Автомат ашылады',
    groupNo: 'Ашылмайды',
    closedInviteAuto: 'Жабық · NK-XXXX-XXXX мирәт коды автомат бериледи',
    openDirectJoin: 'Ашық · Барлық оқыўшылар ушын ашық каталог',
    liveCardTitle: 'Каталогтағы жанлы курс картасы',
    liveCardSub: 'Оқыўшы ҳәм ата-аналар курсты усындай көреди',
    liveCardFallbackTitle: 'Жаңа логопедиялық курс',
    liveCardFallbackDesc: 'Курс сипатламасы 1-басқышта киргизилген соң усы жерде көринеди.',
    liveCardOpenCta: '1 кликте жазылыў',
    liveCardClosedCta: 'Мирәт коды (NK-XXXX)',
    liveCardClosedReq: 'Арза жибериў',
    liveCardDraftNote: 'Қаралама — жарияланғаннан соң каталогта көринеди',
    liveCardExercises: 'Жалғанған шынығыўлар',
    modUnit: 'модул',
    lesUnit: 'сабақ',
    minUnit: 'мин',
    repsUnit: 'x',
    back: 'Артқа',
    closeBtn: 'Жабыў',
    next: 'Кейинги басқыш',
    createCourse: 'Курсты жаратыў ҳәм конструкторды ашыў',
    creating: 'Жаратылмақта...',
    errTitleShort: 'Курс аты кеминде 3 белгиден ибарат болыўы керек.',
  },
};

interface CourseCreationWizardModalProps {
  lang: AppLanguage;
  templates: CourseTemplateDefinition[];
  assignedStudents: User[];
  onClose: () => void;
  onCreated: (created: CourseDetailView) => void;
}

function makeDefaultModule(index: number, lang: AppLanguage): CourseModuleRecord {
  const defaultTitle =
    lang === 'ru'
      ? `Модуль ${index + 1}`
      : lang === 'en'
        ? `Module ${index + 1}`
        : `${index + 1}-modul`;
  const defaultLesson =
    lang === 'ru'
      ? 'Вводный урок и разминка'
      : lang === 'en'
        ? 'Intro Lesson & Warm-up'
        : 'Kirish darsi va artikulyatsiya';

  return {
    id: `wmod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: defaultTitle,
    description: '',
    order: index,
    lessons: [
      {
        id: `wles-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: defaultLesson,
        summary: '',
        contentText: '',
        linkedExerciseView: 'artikulyatsiya',
        targetAccuracyPct: 80,
        targetReps: 5,
        durationMin: 15,
        order: 0,
      },
    ],
  };
}

export const CourseCreationWizardModal: React.FC<CourseCreationWizardModalProps> = ({
  lang,
  templates,
  assignedStudents,
  onClose,
  onCreated,
}) => {
  const copy = WIZARD_COPY[lang] || WIZARD_COPY.uz;
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<CourseVisibility>('closed');
  const [targetSound, setTargetSound] = useState('R');
  const [level, setLevel] = useState<CourseLevel>('boshlangich');
  const [coverAccent, setCoverAccent] = useState<CourseCoverAccent>('indigo');
  const [createLinkedGroup, setCreateLinkedGroup] = useState(true);

  // Step 2
  const [appliedTemplateKey, setAppliedTemplateKey] = useState<string | null>(null);
  const [modules, setModules] = useState<CourseModuleRecord[]>(() => [makeDefaultModule(0, lang)]);
  const [pickerTarget, setPickerTarget] = useState<{ modId: string; lessonId: string } | null>(null);
  const [sandboxTarget, setSandboxTarget] = useState<{
    exerciseView: CourseLinkedExerciseView;
    lessonTitle: string;
    targetSound?: string;
    targetAccuracyPct?: number;
    targetReps?: number;
  } | null>(null);

  // Unified Pointer Drag-and-Drop for Step 2 (mouse + touch)
  const { activeDrag, dropTarget, startPointerDrag } = useCoursePointerDnd({
    scopeId: 'wizard-step2',
    onDrop: (drag, target) => {
      if (drag.kind === 'module' && target.kind === 'module') {
        setModules((prev) =>
          reorderModulesWithPosition(prev, drag.moduleId, target.targetModuleId, target.position)
        );
      } else if (drag.kind === 'lesson') {
        if (target.kind === 'lesson') {
          setModules((prev) =>
            moveLessonsWithPosition(
              prev,
              drag.lessonIds,
              target.targetModuleId,
              target.targetLessonId,
              target.position
            )
          );
        } else if (target.kind === 'module-end') {
          setModules((prev) => moveLessonsWithPosition(prev, drag.lessonIds, target.targetModuleId));
        }
      }
    },
  });

  // Step 3
  const [status, setStatus] = useState<CourseStatus>('published');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalLessons = useMemo(
    () => modules.reduce((sum, m) => sum + m.lessons.length, 0),
    [modules]
  );

  const totalDurationMin = useMemo(
    () =>
      modules.reduce(
        (sum, m) => sum + m.lessons.reduce((s, l) => s + (l.durationMin || 15), 0),
        0
      ),
    [modules]
  );

  const linkedExerciseNames = useMemo(() => {
    const names = new Set<string>();
    modules.forEach((m) =>
      m.lessons.forEach((l) => {
        if (l.linkedExerciseView) {
          const meta = findNotiqExercise(l.linkedExerciseView);
          names.add(meta ? meta.labels[lang] || meta.labels.uz : l.linkedExerciseView);
        }
      })
    );
    return Array.from(names);
  }, [modules, lang]);

  const pickerLesson = useMemo(() => {
    if (!pickerTarget) return null;
    const mod = modules.find((m) => m.id === pickerTarget.modId);
    return mod?.lessons.find((l) => l.id === pickerTarget.lessonId) || null;
  }, [pickerTarget, modules]);

  const activeAccentObj =
    ACCENT_OPTIONS.find((a) => a.value === coverAccent) || ACCENT_OPTIONS[0];

  const levelLabel =
    level === 'orta' ? copy.levelMid : level === 'yuqori' ? copy.levelAdv : copy.levelBeg;

  const handleApplyTemplate = (tpl: CourseTemplateDefinition) => {
    setAppliedTemplateKey(tpl.key);
    if (!title.trim()) setTitle(tpl.title);
    if (!description.trim()) setDescription(tpl.description);
    setTargetSound(tpl.targetSound);
    setLevel(tpl.level);
    setCoverAccent(tpl.coverAccent);
    setModules(
      tpl.modules.map((m, mIdx) => ({
        id: `tplm-${Date.now()}-${mIdx}`,
        title: m.title,
        description: m.description,
        order: mIdx,
        lessons: m.lessons.map((l, lIdx) => ({
          id: `tpll-${Date.now()}-${mIdx}-${lIdx}`,
          title: l.title,
          summary: l.summary,
          contentText: l.contentText,
          linkedExerciseView: l.linkedExerciseView,
          targetSound: l.targetSound,
          targetAccuracyPct: l.targetAccuracyPct ?? (l.linkedExerciseView ? 80 : undefined),
          targetReps: l.targetReps ?? (l.linkedExerciseView ? 5 : undefined),
          homeworkPrompt: l.homeworkPrompt,
          durationMin: l.durationMin,
          order: lIdx,
        })),
      }))
    );
  };

  const moveWizardModule = (index: number, direction: -1 | 1) => {
    setModules((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return reindexCourseModules(next);
    });
  };

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (title.trim().length < 3) {
        setError(copy.errTitleShort);
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSubmit = async () => {
    if (title.trim().length < 3) {
      setError(copy.errTitleShort);
      setStep(1);
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const cleanedModules = modules
        .filter((m) => m.title.trim())
        .map((m, mIdx) => ({
          ...m,
          title: m.title.trim(),
          order: mIdx,
          lessons: m.lessons
            .filter((l) => l.title.trim())
            .map((l, lIdx) => ({
              ...l,
              title: l.title.trim(),
              order: lIdx,
            })),
        }));

      const created = await createCourseApi({
        title: title.trim(),
        description: description.trim(),
        visibility,
        status,
        lang,
        targetSound,
        level,
        coverAccent,
        createLinkedGroup,
        modules: cleanedModules,
        initialStudentIds: selectedStudentIds,
      });
      onCreated(created);
    } catch (err: any) {
      setError(err?.message || 'Kurs yaratishda xatolik yuz berdi');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <MotionConfig reducedMotion="user">
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={BACKDROP_TRANSITION}
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={SPRING_MODAL}
        className={`bg-white w-full ${
          step === 1 ? 'max-w-3xl' : 'max-w-5xl'
        } max-h-[92vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden transition-[max-width] duration-200`}
      >
        {/* Header & 3-Step Progress Bar */}
        <div className="px-5 py-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              {copy.title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeBtn}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { n: 1, label: copy.step1 },
                { n: 2, label: copy.step2 },
                { n: 3, label: copy.step3 },
              ] as const
            ).map((s) => {
              const isCurrent = step === s.n;
              const isDone = step > s.n;
              return (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => {
                    if (s.n < step || (s.n > 1 && title.trim().length >= 3)) {
                      setError(null);
                      setStep(s.n);
                    }
                  }}
                  className={`text-left px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer truncate ${
                    isCurrent
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : isDone
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* STEP 1: Basics & Access Model */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {copy.visibilityTitle}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setVisibility('open');
                      setCoverAccent('emerald');
                    }}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                      visibility === 'open'
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-slate-900">
                        <Globe className="w-4 h-4 text-emerald-600" />
                        {copy.openTitle}
                      </span>
                      {visibility === 'open' && <Check className="w-4 h-4 text-emerald-700" />}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{copy.openDesc}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVisibility('closed');
                      setCoverAccent('indigo');
                    }}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                      visibility === 'closed'
                        ? 'border-amber-600 bg-amber-50/70 ring-1 ring-amber-600'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-slate-900">
                        <Lock className="w-4 h-4 text-amber-600" />
                        {copy.closedTitle}
                      </span>
                      {visibility === 'closed' && <Check className="w-4 h-4 text-amber-700" />}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{copy.closedDesc}</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {copy.courseTitle} *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={copy.courseTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {copy.courseDesc}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={copy.courseDescPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {copy.soundLabel}
                  </label>
                  <select
                    value={targetSound}
                    onChange={(e) => setTargetSound(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    {SOUNDS_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {copy.levelLabel}
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as CourseLevel)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    <option value="boshlangich">{copy.levelBeg}</option>
                    <option value="orta">{copy.levelMid}</option>
                    <option value="yuqori">{copy.levelAdv}</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {copy.accentLabel}
                  </label>
                  <div className="flex items-center gap-2 pt-1.5">
                    {ACCENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setCoverAccent(opt.value)}
                        aria-label={opt.label}
                        className={`w-6 h-6 rounded-full ${opt.bg} cursor-pointer flex items-center justify-center ${
                          coverAccent === opt.value ? 'ring-2 ring-offset-2 ring-slate-900' : ''
                        }`}
                      >
                        {coverAccent === opt.value && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={createLinkedGroup}
                  onChange={(e) => setCreateLinkedGroup(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-emerald-600"
                />
                <span className="text-xs font-semibold text-slate-700">{copy.autoGroupLabel}</span>
              </label>
            </div>
          )}

          {/* STEP 2: Visual Exercise Picker + Intra & Cross-Module Drag-and-Drop */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display font-bold text-sm text-slate-900">
                  {copy.step2Heading}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">{copy.step2Sub}</p>
              </div>

              {/* 1-click Starter Templates Strip */}
              {templates.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-600">{copy.useTemplateLabel}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {templates.map((tpl) => {
                      const active = appliedTemplateKey === tpl.key;
                      const lesCount = tpl.modules.reduce((s, m) => s + m.lessons.length, 0);
                      return (
                        <button
                          key={tpl.key}
                          type="button"
                          onClick={() => handleApplyTemplate(tpl)}
                          className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50/70'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {tpl.title}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                            {tpl.targetSound} · {tpl.modules.length} {copy.modUnit} · {lesCount}{' '}
                            {copy.lesUnit}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  {appliedTemplateKey && (
                    <p className="text-[11px] font-semibold text-emerald-700">
                      {copy.appliedTemplateNote}
                    </p>
                  )}
                </div>
              )}

              {/* Modules & Lessons Drag-and-Drop Builder */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-800 tabular-nums">
                      {modules.length} {copy.modUnit} · {totalLessons} {copy.lesUnit} ·{' '}
                      {totalDurationMin} {copy.minUnit}
                    </span>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <GripVertical className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{copy.dndHint}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setModules((prev) => [...prev, makeDefaultModule(prev.length, lang)])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{copy.addModuleBtn}</span>
                  </button>
                </div>

                {modules.map((mod, mIdx) => {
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
                      data-dnd-scope="wizard-step2"
                      data-dnd-module={mod.id}
                      className={`relative p-3.5 rounded-xl border transition-colors space-y-2.5 ${
                        isDraggingThisMod
                          ? 'opacity-45 border-dashed border-slate-400 bg-slate-100'
                          : isModEndDrop
                            ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/30'
                            : 'bg-slate-50 border-slate-200'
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
                      <div className="flex flex-wrap items-center gap-2">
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
                          title={copy.dndHint}
                          aria-label={copy.dndHint}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-grab active:cursor-grabbing shrink-0 touch-none"
                        >
                          <GripVertical className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                          {mIdx + 1}.
                        </span>
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) =>
                            setModules((prev) =>
                              prev.map((m) =>
                                m.id === mod.id ? { ...m, title: e.target.value } : m
                              )
                            )
                          }
                          placeholder={copy.modulePlaceholder}
                          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-900"
                        />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={mIdx === 0}
                            onClick={() => moveWizardModule(mIdx, -1)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                            aria-label="Move module up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={mIdx === modules.length - 1}
                            onClick={() => moveWizardModule(mIdx, 1)}
                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 disabled:opacity-30 cursor-pointer"
                            aria-label="Move module down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setModules((prev) =>
                                prev.map((m) =>
                                  m.id === mod.id
                                    ? {
                                        ...m,
                                        lessons: [
                                          ...m.lessons,
                                          {
                                            id: `wles-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                            title: `${m.lessons.length + 1}-dars`,
                                            summary: '',
                                            contentText: '',
                                            linkedExerciseView: 'talaffuz',
                                            targetSound:
                                              targetSound !== 'ALL' ? targetSound : undefined,
                                            targetAccuracyPct: 80,
                                            targetReps: 5,
                                            durationMin: 15,
                                            order: m.lessons.length,
                                          },
                                        ],
                                      }
                                    : m
                                )
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold cursor-pointer whitespace-nowrap"
                          >
                            + {copy.addLessonBtn}
                          </button>
                          {modules.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setModules((prev) =>
                                  reindexCourseModules(prev.filter((m) => m.id !== mod.id))
                                )
                              }
                              className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                              aria-label="Remove module"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Lessons inside module */}
                      <div className="space-y-1.5 pl-2 sm:pl-6">
                        {mod.lessons.length === 0 ? (
                          <div
                            className={`p-3 rounded-lg border border-dashed text-center text-[11px] font-semibold transition-colors ${
                              isModEndDrop
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                : 'border-slate-300 bg-white/60 text-slate-400'
                            }`}
                          >
                            {copy.dropLessonHere}
                          </div>
                        ) : (
                          mod.lessons.map((les) => {
                            const exInfo = findNotiqExercise(les.linkedExerciseView);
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

                            return (
                              <motion.div
                                key={les.id}
                                layout={activeDrag ? false : 'position'}
                                transition={SPRING_LAYOUT}
                                data-dnd-scope="wizard-step2"
                                data-dnd-lesson={les.id}
                                data-dnd-lesson-module={mod.id}
                                className={`relative flex flex-col sm:flex-row sm:items-center gap-2 p-2 rounded-xl border transition-colors ${
                                  isDraggingThisLesson
                                    ? 'opacity-40 border-dashed border-slate-400 bg-slate-100'
                                    : 'bg-white border-slate-200'
                                }`}
                              >
                                {isLessonInsertBefore && (
                                  <motion.div
                                    initial={{ scaleX: 0.3, opacity: 0 }}
                                    animate={{ scaleX: 1, opacity: 1 }}
                                    transition={SPRING_INSERTION}
                                    className="pointer-events-none absolute -top-1.5 left-2 right-2 h-1 rounded-full bg-emerald-500 flex items-center z-10 origin-left"
                                  >
                                    <span className="w-2 h-2 rounded-full bg-emerald-600 -ml-1 ring-2 ring-white" />
                                  </motion.div>
                                )}
                                {isLessonInsertAfter && (
                                  <motion.div
                                    initial={{ scaleX: 0.3, opacity: 0 }}
                                    animate={{ scaleX: 1, opacity: 1 }}
                                    transition={SPRING_INSERTION}
                                    className="pointer-events-none absolute -bottom-1.5 left-2 right-2 h-1 rounded-full bg-emerald-500 flex items-center z-10 origin-left"
                                  >
                                    <span className="w-2 h-2 rounded-full bg-emerald-600 -ml-1 ring-2 ring-white" />
                                  </motion.div>
                                )}
                                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                  <button
                                    type="button"
                                    onPointerDown={(e) =>
                                      startPointerDrag(e, {
                                        kind: 'lesson',
                                        moduleId: mod.id,
                                        lessonIds: [les.id],
                                        label: les.title || copy.lessonPlaceholder,
                                      })
                                    }
                                    title={copy.dndHint}
                                    aria-label={copy.dndHint}
                                    className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-grab active:cursor-grabbing shrink-0 touch-none"
                                  >
                                    <GripVertical className="w-3.5 h-3.5" />
                                  </button>
                                  <input
                                    type="text"
                                    value={les.title}
                                    onChange={(e) =>
                                      setModules((prev) =>
                                        prev.map((m) =>
                                          m.id === mod.id
                                            ? {
                                                ...m,
                                                lessons: m.lessons.map((l) =>
                                                  l.id === les.id
                                                    ? { ...l, title: e.target.value }
                                                    : l
                                                ),
                                              }
                                            : m
                                        )
                                      )
                                    }
                                    placeholder={copy.lessonPlaceholder}
                                    className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
                                  />
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPickerTarget({ modId: mod.id, lessonId: les.id })
                                    }
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                      exInfo
                                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200'
                                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                    }`}
                                  >
                                    <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                                    <span className="truncate max-w-[175px]">
                                      {exInfo
                                        ? exInfo.labels[lang] || exInfo.labels.uz
                                        : copy.pickExerciseBtn}
                                    </span>
                                    {exInfo && (les.targetSound || les.targetAccuracyPct || les.targetReps) && (
                                      <span className="text-[10px] text-emerald-700 font-semibold tabular-nums whitespace-nowrap">
                                        {les.targetSound ? `· ${les.targetSound}` : ''}
                                        {les.targetAccuracyPct ? ` · ${les.targetAccuracyPct}%` : ''}
                                        {les.targetReps ? ` · ${les.targetReps}${copy.repsUnit}` : ''}
                                      </span>
                                    )}
                                  </button>

                                  {les.linkedExerciseView && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSandboxTarget({
                                          exerciseView: les.linkedExerciseView as CourseLinkedExerciseView,
                                          lessonTitle: les.title,
                                          targetSound:
                                            les.targetSound ||
                                            (targetSound !== 'ALL' ? targetSound : undefined),
                                          targetAccuracyPct: les.targetAccuracyPct,
                                          targetReps: les.targetReps,
                                        })
                                      }
                                      title={copy.testExerciseTitle}
                                      aria-label={copy.testExerciseTitle}
                                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-400 cursor-pointer shrink-0"
                                    >
                                      <FlaskConical className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setModules((prev) =>
                                        reindexCourseModules(
                                          prev.map((m) =>
                                            m.id === mod.id
                                              ? {
                                                  ...m,
                                                  lessons: m.lessons.filter(
                                                    (l) => l.id !== les.id
                                                  ),
                                                }
                                              : m
                                          )
                                        )
                                      )
                                    }
                                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                                    aria-label="Remove lesson"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </motion.div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Pre-Enroll + Live Catalog Course Card Preview */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display font-bold text-sm text-slate-900">
                  {copy.step3Heading}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">{copy.step3Sub}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Status, Pre-Enroll & Launch Summary */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Status selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      {copy.statusLabel}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setStatus('published')}
                        className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer flex items-center justify-between ${
                          status === 'published'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span>{copy.statusPublished}</span>
                        {status === 'published' && <Check className="w-4 h-4 text-emerald-700" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus('draft')}
                        className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer flex items-center justify-between ${
                          status === 'draft'
                            ? 'border-slate-900 bg-slate-100 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span>{copy.statusDraft}</span>
                        {status === 'draft' && <Check className="w-4 h-4 text-slate-900" />}
                      </button>
                    </div>
                  </div>

                  {/* Pre-enroll assigned students */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      {copy.preEnrollTitle} ({selectedStudentIds.length})
                    </label>
                    {assignedStudents.length === 0 ? (
                      <p className="text-xs text-slate-500 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        {copy.noAssignedStudents}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                        {assignedStudents.map((st) => {
                          const checked = selectedStudentIds.includes(st.id);
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => toggleStudent(st.id)}
                              className={`text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                checked
                                  ? 'border-emerald-600 bg-emerald-50/70 font-bold text-slate-900'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="truncate">
                                {st.avatar || '👦'} {st.name}
                              </span>
                              {checked && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Final Summary */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <p className="font-display font-bold text-slate-900">{copy.summaryTitle}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-1.5">
                        <span className="text-slate-500">{copy.summaryAccess}</span>
                        <span className="font-bold text-slate-900 text-right">
                          {visibility === 'closed' ? copy.closedInviteAuto : copy.openDirectJoin}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-1.5">
                        <span className="text-slate-500">{copy.summaryCurriculum}</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          {modules.length} {copy.modUnit} · {totalLessons} {copy.lesUnit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">{copy.summaryStudents}</span>
                        <span className="font-bold text-slate-900 tabular-nums">
                          {selectedStudentIds.length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">{copy.summaryGroup}</span>
                        <span className="font-bold text-slate-900">
                          {createLinkedGroup ? copy.groupYes : copy.groupNo}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Live Student/Parent Catalog Card Preview */}
                <div className="lg:col-span-5 space-y-2.5">
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">{copy.liveCardTitle}</p>
                    <p className="text-[11px] text-slate-500">{copy.liveCardSub}</p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                    <div className={`h-2.5 w-full ${activeAccentObj.bar}`} />
                    <div className="p-4 space-y-3.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            visibility === 'closed' ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {visibility === 'closed' ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : (
                            <Globe className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {visibility === 'closed' ? copy.closedTitle : copy.openTitle}
                          </span>
                        </span>
                        <span className="text-slate-500 tabular-nums">
                          {targetSound} · {levelLabel}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h5 className="font-display font-extrabold text-base text-slate-900 leading-snug">
                          {title.trim() || copy.liveCardFallbackTitle}
                        </h5>
                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                          {description.trim() || copy.liveCardFallbackDesc}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-medium tabular-nums pt-1 border-t border-slate-100">
                        <span className="inline-flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-slate-400" />
                          {modules.length} {copy.modUnit} · {totalLessons} {copy.lesUnit}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {totalDurationMin} {copy.minUnit}
                        </span>
                      </div>

                      {linkedExerciseNames.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                          <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                            <Target className="w-3 h-3 text-emerald-600" />
                            <span>
                              {copy.liveCardExercises} ({linkedExerciseNames.length})
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-700 font-semibold leading-snug">
                            {linkedExerciseNames.slice(0, 3).join(' · ')}
                            {linkedExerciseNames.length > 3
                              ? ` +${linkedExerciseNames.length - 3}`
                              : ''}
                          </p>
                        </div>
                      )}

                      {visibility === 'open' ? (
                        <div className="w-full py-2 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold text-center">
                          {copy.liveCardOpenCta}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="py-2 px-2.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center gap-1">
                            <KeyRound className="w-3 h-3 text-amber-400 shrink-0" />
                            <span className="truncate">{copy.liveCardClosedCta}</span>
                          </div>
                          <div className="py-2 px-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold flex items-center justify-center gap-1">
                            <Send className="w-3 h-3 shrink-0" />
                            <span className="truncate">{copy.liveCardClosedReq}</span>
                          </div>
                        </div>
                      )}

                      {status === 'draft' && (
                        <p className="text-[11px] text-amber-700 font-semibold text-center pt-1">
                          {copy.liveCardDraftNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 1 ? onClose() : setStep((s) => (s - 1) as 1 | 2))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{step === 1 ? copy.closeBtn : copy.back}</span>
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              <span>{copy.next}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isSubmitting ? copy.creating : copy.createCourse}</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Step 2 Visual Exercise Picker Modal */}
      {pickerTarget && pickerLesson && (
        <CourseExercisePickerModal
          lang={lang}
          lessonTitle={pickerLesson.title}
          initialExercise={pickerLesson.linkedExerciseView}
          initialSound={pickerLesson.targetSound || targetSound}
          initialTargetAccuracyPct={pickerLesson.targetAccuracyPct}
          initialTargetReps={pickerLesson.targetReps}
          onSelect={(exerciseView, pickedSound, targetAccuracyPct, targetReps) => {
            setModules((prev) =>
              prev.map((m) =>
                m.id === pickerTarget.modId
                  ? {
                      ...m,
                      lessons: m.lessons.map((l) =>
                        l.id === pickerTarget.lessonId
                          ? {
                              ...l,
                              linkedExerciseView: exerciseView,
                              targetSound: pickedSound,
                              targetAccuracyPct,
                              targetReps,
                            }
                          : l
                      ),
                    }
                  : m
              )
            );
          }}
          onClose={() => setPickerTarget(null)}
        />
      )}

      {/* Step 2 Floating Drag Ghost */}
      <AnimatePresence>
        {activeDrag && (
          <motion.div
            key="wizard-drag-ghost"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1.02, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={SPRING_GHOST}
            style={{
              left: activeDrag.x + 14,
              top: activeDrag.y + 14,
            }}
            className="fixed pointer-events-none z-[85] px-3 py-2 rounded-xl bg-slate-900/95 text-white border border-emerald-500 shadow-2xl flex items-center gap-2 text-xs font-bold max-w-[240px]"
          >
            <GripVertical className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{activeDrag.label}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 2 Direct Live Exercise Sandbox */}
      {sandboxTarget && (
        <CourseExerciseSandboxModal
          lang={lang}
          exerciseView={sandboxTarget.exerciseView}
          lessonTitle={sandboxTarget.lessonTitle}
          targetSound={sandboxTarget.targetSound}
          targetAccuracyPct={sandboxTarget.targetAccuracyPct}
          targetReps={sandboxTarget.targetReps}
          onClose={() => setSandboxTarget(null)}
        />
      )}
    </motion.div>
    </MotionConfig>
  );
};
