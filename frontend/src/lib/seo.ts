/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Metadata } from 'next';
import type { AppLanguage } from '../i18n/types';
import type { ViewMode } from '../types';

export const SUPPORTED_LANGS: readonly AppLanguage[] = ['uz', 'ru', 'en', 'kaa'] as const;
export const DEFAULT_LANG: AppLanguage = 'uz';

export function isSupportedLang(value: string | undefined | null): value is AppLanguage {
  return SUPPORTED_LANGS.includes(value as AppLanguage);
}

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    'http://localhost:3000';
  return raw.replace(/\/+$/, '');
}

/**
 * URL slug <-> internal ViewMode mapping.
 * Public educational modules are indexable; role workspaces are noindex.
 */
export interface SectionRouteSpec {
  slug: string;
  viewMode: ViewMode;
  indexable: boolean;
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
}

export const SECTION_ROUTES: readonly SectionRouteSpec[] = [
  { slug: 'talaffuz', viewMode: 'talaffuz', indexable: true, priority: 0.95, changeFrequency: 'weekly' },
  { slug: 'diagnostika', viewMode: 'diagnostika', indexable: true, priority: 0.95, changeFrequency: 'weekly' },
  { slug: 'hikoyachalar', viewMode: 'hikoyachalar', indexable: true, priority: 0.9, changeFrequency: 'weekly' },
  { slug: 'kutubxona', viewMode: 'kutubxona', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'tovush', viewMode: 'tovush', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'rasm', viewMode: 'rasm', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'soz', viewMode: 'soz', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'gap', viewMode: 'gap', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'hikoya', viewMode: 'hikoya', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'artikulyatsiya', viewMode: 'artikulyatsiya', indexable: true, priority: 0.85, changeFrequency: 'weekly' },
  { slug: 'tez-aytish', viewMode: 'tez_aytish', indexable: true, priority: 0.8, changeFrequency: 'weekly' },
  { slug: 'reja', viewMode: 'reja', indexable: true, priority: 0.8, changeFrequency: 'weekly' },
  { slug: 'dost', viewMode: 'dost', indexable: true, priority: 0.75, changeFrequency: 'weekly' },
  { slug: 'natijalar', viewMode: 'natijalar', indexable: false, priority: 0.5, changeFrequency: 'weekly' },
  { slug: 'chat', viewMode: 'chat', indexable: false, priority: 0.4, changeFrequency: 'weekly' },
  { slug: 'logoped', viewMode: 'logoped', indexable: false, priority: 0.3, changeFrequency: 'monthly' },
  { slug: 'parent', viewMode: 'parent_dashboard', indexable: false, priority: 0.3, changeFrequency: 'monthly' },
  { slug: 'superadmin', viewMode: 'superadmin_dashboard', indexable: false, priority: 0.2, changeFrequency: 'monthly' },
] as const;

export const PUBLIC_SECTION_ROUTES = SECTION_ROUTES.filter((r) => r.indexable);

export function getSectionSpecBySlug(slug: string | undefined | null): SectionRouteSpec | null {
  if (!slug) return null;
  return SECTION_ROUTES.find((r) => r.slug === slug) ?? null;
}

export function getViewModeFromSlug(slug: string | undefined | null): ViewMode {
  if (!slug) return 'home';
  const found = getSectionSpecBySlug(slug);
  return found ? found.viewMode : 'home';
}

export function getHrefForView(lang: AppLanguage, view: ViewMode): string {
  if (view === 'home') return `/${lang}`;
  if (view === 'admin_dashboard') return `/${lang}/superadmin`;
  const found = SECTION_ROUTES.find((r) => r.viewMode === view);
  return found ? `/${lang}/${found.slug}` : `/${lang}`;
}

interface LocalizedCopy {
  htmlLang: string;
  ogLocale: string;
  brandTagline: string;
  homeTitle: string;
  homeDescription: string;
  keywords: string[];
  ogBadge: string;
  ogHeadline: string;
  ogSubtitle: string;
  ogFeatures: string[];
  homeBreadcrumb: string;
  faqHeading: string;
  faqs: { question: string; answer: string }[];
  sections: Record<string, { title: string; description: string; heading: string }>;
}

export const SEO_CONTENT: Record<AppLanguage, LocalizedCopy> = {
  uz: {
    htmlLang: 'uz',
    ogLocale: 'uz_UZ',
    brandTagline: 'Bolalar uchun interaktiv onlayn logopediya',
    homeTitle: 'Notiq-Kids — Bolalar uchun onlayn logopediya va nutq mashqlari',
    homeDescription:
      'Boshlang‘ich sinf o‘quvchilari uchun 4 tilli logopedik diagnostika, R/L/S/SH/CH/Q talaffuz mashqlari, audio hikoyalar va ota-ona nazorati platformasi.',
    keywords: [
      'Notiq-Kids',
      'bolalar logopediyasi',
      'onlayn logoped',
      'nutq o‘stirish',
      'talaffuz mashqlari',
      'logopedik diagnostika',
      'tovushlarni to‘g‘ri aytish',
      'o‘zbekcha logopediya',
    ],
    ogBadge: 'O‘ZBEK • РУС • ENG • ҚАРАҚАЛПАҚ',
    ogHeadline: 'Bolalar nutqini o‘yin orqali rivojlantiring',
    ogSubtitle: 'Logopedik diagnostika, 8 bosqichli talaffuz trenajyori va 14 kunlik shaxsiy mashq rejasi.',
    ogFeatures: ['8 bosqichli talaffuz', 'Logopedik diagnostika', 'Audio hikoyachalar', 'Ota-ona & Logoped nazorati'],
    homeBreadcrumb: 'Bosh sahifa',
    faqHeading: 'Ko‘p beriladigan savollar',
    faqs: [
      {
        question: 'Notiq-Kids platformasi qaysi yoshdagi bolalar uchun mo‘ljallangan?',
        answer:
          'Platforma maktabgacha katta yosh va 1–4-sinf o‘quvchilarining tovush talaffuzi, lug‘at boyligi va bog‘lanishli nutqini rivojlantirish uchun yaratilgan.',
      },
      {
        question: 'Qaysi tillarda logopedik mashqlar mavjud?',
        answer:
          'Notiq-Kids to‘liq 4 tilda ishlaydi: O‘zbek, Rus, Ingliz va Qoraqalpoq tillarida alohida tovushlar va mashqlar to‘plami mavjud.',
      },
      {
        question: 'Ota-ona va logoped o‘quvchining natijalarini qanday kuzatadi?',
        answer:
          'Har bir rol uchun alohida shaxsiy kabinet, jonli faollik lentasi, uy vazifalari va logoped bilan ikki kanalli chat ishlaydi.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Talaffuzni rivojlantirish — R, L, S, SH, CH, Q | Notiq-Kids',
        description:
          '8 bosqichli interaktiv talaffuz trenajyori: muammoli tovushlarni eshitish, takrorlash, ovoz yozish va Yulduzlar Yo‘li orqali mustahkamlash.',
        heading: 'Talaffuzni rivojlantirish trenajyori',
      },
      diagnostika: {
        title: 'Bepul logopedik nutq diagnostikasi | Notiq-Kids',
        description:
          '5 ta asosiy nutq ko‘nikmasi bo‘yicha interaktiv logopedik test va bola uchun individual mashq tavsiyalari.',
        heading: 'Interaktiv logopedik diagnostika',
      },
      hikoyachalar: {
        title: 'Bolalar uchun audio hikoyachalar va savol-javob | Notiq-Kids',
        description:
          'Tovushlarga moslashtirilgan ovozli ertaklar, yangi so‘zlar lug‘ati va tinglab tushunish mashqlari.',
        heading: 'Audio hikoyachalar to‘plami',
      },
      kutubxona: {
        title: 'Logopedik resurslar kutubxonasi | Notiq-Kids',
        description:
          '1–4-sinf o‘quvchilari, ota-onalar va logopedlar uchun sinflar hamda tovushlar bo‘yicha saralangan o‘quv materiallari.',
        heading: 'Logopedik resurslar kutubxonasi',
      },
      tovush: {
        title: 'Tovushni top — fonematik idrok mashqi | Notiq-Kids',
        description:
          'Bolalarda eshitib farqlash va so‘z tarkibidagi tovushlarni aniq topish ko‘nikmasini rivojlantiruvchi interaktiv o‘yin.',
        heading: 'Tovushni top mashqi',
      },
      rasm: {
        title: 'Rasmini nomla — lug‘at boyligini oshirish | Notiq-Kids',
        description:
          'Tasvirlar asosida so‘zlarni to‘g‘ri talaffuz qilish, bo‘g‘inlarga ajratish va faol lug‘atni boyitish mashqlari.',
        heading: 'Rasmini nomla mashqi',
      },
      soz: {
        title: 'So‘zni tuz — bo‘g‘inlardan so‘z yasash | Notiq-Kids',
        description:
          'Aralash bo‘g‘inlardan to‘g‘ri so‘z tuzish orqali o‘qish va nutq tuzilishini mustahkamlovchi bolalar mashqi.',
        heading: 'So‘zni tuz mashqi',
      },
      gap: {
        title: 'Gap tuz — grammatik nutq mashqlari | Notiq-Kids',
        description:
          'Rasmlar ketma-ketligi va so‘z kartochkalari yordamida to‘g‘ri va chiroyli gaplar tuzishni o‘rganing.',
        heading: 'Gap tuz mashqi',
      },
      hikoya: {
        title: 'Hikoya tuz — bog‘lanishli nutqni rivojlantirish | Notiq-Kids',
        description:
          'Bosqichma-bosqich syujet kartalari asosida mustaqil hikoya tuzish va ravon gapirish mashqlari.',
        heading: 'Hikoya tuz mashqi',
      },
      artikulyatsiya: {
        title: 'Artikulyatsiya oynasi va nafas o‘yinlari | Notiq-Kids',
        description:
          'Til, lab va nafas mushaklarini tayyorlovchi interaktiv artikulyatsion gimnastika va quvnoq nafas o‘yinlari.',
        heading: 'Artikulyatsiya va nafas gimnastikasi',
      },
      'tez-aytish': {
        title: 'Tez aytishlar va ritmik metronom | Notiq-Kids',
        description:
          'Nutq ravonligi va diksiyani yaxshilash uchun ritmik metronom bilan o‘zbek, rus, ingliz va qoraqalpoq tez aytishlari.',
        heading: 'Tez aytishlar va ritmik metronom',
      },
      reja: {
        title: '14 kunlik shaxsiy logopedik mashq rejasi | Notiq-Kids',
        description:
          'Bola diagnostikasi va murakkab tovushlari asosida tuzilgan 14 kunlik kunlik mashq dasturi.',
        heading: '14 kunlik shaxsiy mashq rejasi',
      },
      dost: {
        title: 'Virtual do‘st va yulduzchalar do‘koni | Notiq-Kids',
        description:
          'Kunlik nutq mashqlaridan yulduzchalar to‘plab, virtual do‘stingizni parvarishlang va mukofotlarni oching.',
        heading: 'Virtual do‘st va rag‘batlantirish tizimi',
      },
      natijalar: {
        title: 'O‘quvchi natijalari va yutuqlar | Notiq-Kids',
        description: 'Shaxsiy nutq rivojlanishi statistikasi, nishonlar va kunlik mashq tarixi.',
        heading: 'O‘quvchi natijalari',
      },
      chat: {
        title: 'Logoped va ota-ona jonli chati | Notiq-Kids',
        description: 'Logoped, ota-ona va o‘quvchi o‘rtasidagi himoyalangan ikki kanalli real-vaqt muloqoti.',
        heading: 'Jonli muloqot',
      },
      logoped: {
        title: 'Logoped kabineti | Notiq-Kids',
        description: 'Logoped mutaxassisi uchun o‘quvchilar monitoringi, vazifalar va hisobotlar paneli.',
        heading: 'Logoped boshqaruv paneli',
      },
      parent: {
        title: 'Ota-ona kabineti | Notiq-Kids',
        description: 'Farzandingizning kunlik mashqlari, talaffuz natijalari va logoped tavsiyalari nazorati.',
        heading: 'Ota-ona boshqaruv paneli',
      },
      superadmin: {
        title: 'SuperAdmin boshqaruv paneli | Notiq-Kids',
        description: 'Platforma foydalanuvchilari, logopedlar va ta’lim resurslari boshqaruvi.',
        heading: 'SuperAdmin paneli',
      },
    },
  },
  ru: {
    htmlLang: 'ru',
    ogLocale: 'ru_RU',
    brandTagline: 'Интерактивная онлайн-логопедия для детей',
    homeTitle: 'Notiq-Kids — Онлайн-логопедия и развитие речи для детей',
    homeDescription:
      '4-язычная платформа логопедической диагностики, постановки звуков Р/Л/С/Ш/Ч/Щ, аудиосказок и контроля прогресса для учеников 1–4 классов.',
    keywords: [
      'Notiq-Kids',
      'детский логопед онлайн',
      'развитие речи детей',
      'постановка звуков Р Л Ш',
      'логопедическая диагностика',
      'артикуляционная гимнастика',
      'скороговорки для детей',
    ],
    ogBadge: 'УЗБ • РУС • ENG • ҚАРАҚАЛПАҚ',
    ogHeadline: 'Развиваем чистую речь ребёнка через игру',
    ogSubtitle: 'Логопедическая диагностика, 8-этапный тренажёр произношения и 14-дневный план занятий.',
    ogFeatures: ['8 этапов произношения', 'Диагностика речи', 'Аудиосказки', 'Кабинеты логопеда и родителей'],
    homeBreadcrumb: 'Главная',
    faqHeading: 'Частые вопросы',
    faqs: [
      {
        question: 'Для какого возраста подходит платформа Notiq-Kids?',
        answer:
          'Платформа разработана для старших дошкольников и учеников 1–4 классов для постановки звуков, расширения словаря и развития связной речи.',
      },
      {
        question: 'На каких языках доступны логопедические упражнения?',
        answer:
          'Notiq-Kids полностью работает на 4 языках: узбекском, русском, английском и каракалпакском с отдельными наборами звуков и сказок.',
      },
      {
        question: 'Как родители и логопед отслеживают успехи ребёнка?',
        answer:
          'Доступны отдельные кабинеты с живой лентой активности, домашними аудиозаданиями и двухканальным чатом в реальном времени.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Развитие произношения — Р, Л, С, Ш, Ч | Notiq-Kids',
        description:
          '8-этапный интерактивный тренажёр постановки звуков: прослушивание эталона, запись голоса и закрепление на Звёздном пути.',
        heading: 'Тренажёр произношения звуков',
      },
      diagnostika: {
        title: 'Онлайн-диагностика речи ребёнка | Notiq-Kids',
        description:
          'Интерактивная проверка 5 ключевых речевых навыков и персональные рекомендации логопедических модулей.',
        heading: 'Логопедическая диагностика речи',
      },
      hikoyachalar: {
        title: 'Интерактивные аудиосказки для развития речи | Notiq-Kids',
        description:
          'Озвученные детские истории для автоматизации звуков, расширения словарного запаса и тренировки пересказа.',
        heading: 'Библиотека аудиосказок',
      },
      kutubxona: {
        title: 'Библиотека логопедических материалов | Notiq-Kids',
        description:
          'Подборка упражнений, карточек и методических материалов по классам и целевым звукам для родителей и логопедов.',
        heading: 'Библиотека логопедических ресурсов',
      },
      tovush: {
        title: 'Найди звук — развитие фонематического слуха | Notiq-Kids',
        description:
          'Игровые упражнения на различение и определение целевых звуков в словах для младших школьников.',
        heading: 'Упражнение «Найди звук»',
      },
      rasm: {
        title: 'Назови картинку — словарный запас | Notiq-Kids',
        description:
          'Интерактивные карточки с делением на слоги и озвучкой для активного расширения словаря ребёнка.',
        heading: 'Упражнение «Назови картинку»',
      },
      soz: {
        title: 'Собери слово — слоговой конструктор | Notiq-Kids',
        description:
          'Составление слов из перепутанных слогов для укрепления навыков чтения и правильного слогового ритма.',
        heading: 'Упражнение «Собери слово»',
      },
      gap: {
        title: 'Составь предложение — грамматика речи | Notiq-Kids',
        description:
          'Учимся строить грамотные предложения по сюжетным картинкам и опорным словам в игровой форме.',
        heading: 'Упражнение «Составь предложение»',
      },
      hikoya: {
        title: 'Составь рассказ — связная речь | Notiq-Kids',
        description:
          'Пошаговое составление связного рассказа по серии картинок для уверенного устного выступления.',
        heading: 'Упражнение «Составь рассказ»',
      },
      artikulyatsiya: {
        title: 'Артикуляционное зеркало и дыхательные игры | Notiq-Kids',
        description:
          'Артикуляционная гимнастика для языка и губ с визуальными подсказками и весёлыми дыхательными играми.',
        heading: 'Артикуляционная и дыхательная гимнастика',
      },
      'tez-aytish': {
        title: 'Скороговорки и ритмический метроном | Notiq-Kids',
        description:
          'Тренировка чёткой дикции и темпа речи с интерактивным метрономом на четырёх языках.',
        heading: 'Скороговорки с метрономом',
      },
      reja: {
        title: '14-дневный персональный план логопедии | Notiq-Kids',
        description:
          'Адаптивная двухнедельная программа ежедневных 10-минутных занятий на основе диагностики ребёнка.',
        heading: '14-дневный план развития речи',
      },
      dost: {
        title: 'Виртуальный друг и магазин звёзд | Notiq-Kids',
        description:
          'Игровая мотивация для ежедневной речевой практики: зарабатывайте звёзды и ухаживайте за питомцем.',
        heading: 'Виртуальный друг',
      },
      natijalar: {
        title: 'Результаты и достижения ученика | Notiq-Kids',
        description: 'Личная статистика прогресса, награды и история речевых тренировок.',
        heading: 'Результаты ученика',
      },
      chat: {
        title: 'Чат логопеда и родителей | Notiq-Kids',
        description: 'Защищённый двухканальный чат в реальном времени между логопедом, родителями и учеником.',
        heading: 'Онлайн-чат',
      },
      logoped: {
        title: 'Кабинет логопеда | Notiq-Kids',
        description: 'Панель мониторинга учеников, назначения заданий и проверки аудиоответов.',
        heading: 'Панель логопеда',
      },
      parent: {
        title: 'Кабинет родителя | Notiq-Kids',
        description: 'Отслеживание ежедневной практики, серии дней и рекомендаций логопеда.',
        heading: 'Панель родителя',
      },
      superadmin: {
        title: 'Панель СуперАдмина | Notiq-Kids',
        description: 'Управление пользователями, специалистами и образовательными ресурсами.',
        heading: 'Панель СуперАдмина',
      },
    },
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    brandTagline: 'Interactive Online Speech Therapy for Kids',
    homeTitle: 'Notiq-Kids — Interactive Speech Therapy & Pronunciation App',
    homeDescription:
      '4-language children’s speech therapy platform featuring articulation diagnostics, 8-stage pronunciation practice, audio stories, and parent-therapist tracking.',
    keywords: [
      'Notiq-Kids',
      'speech therapy for kids',
      'pronunciation practice app',
      'articulation exercises',
      'phonemic awareness games',
      'online speech therapist',
      'children speech diagnostic',
    ],
    ogBadge: 'UZ • RU • EN • KARAKALPAK',
    ogHeadline: 'Playful Speech Therapy That Builds Confident Voices',
    ogSubtitle: 'Speech diagnostics, 8-stage pronunciation paths, audio stories, and a 14-day personal practice plan.',
    ogFeatures: ['8-Stage Pronunciation', 'Speech Diagnostics', 'Audio Stories', 'Parent & Therapist Sync'],
    homeBreadcrumb: 'Home',
    faqHeading: 'Frequently Asked Questions',
    faqs: [
      {
        question: 'Who is Notiq-Kids designed for?',
        answer:
          'Notiq-Kids supports preschool and grades 1–4 learners working on sound articulation, vocabulary growth, sentence grammar, and confident storytelling.',
      },
      {
        question: 'Which languages does Notiq-Kids support?',
        answer:
          'The platform provides complete localized speech exercises in Uzbek, Russian, English, and Cyrillic Karakalpak.',
      },
      {
        question: 'How do parents and speech therapists monitor progress?',
        answer:
          'Dedicated role dashboards provide live activity streams, voice homework reviews, daily streak tracking, and real-time chat.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Pronunciation Trainer — R, L, S, SH, TH, CH | Notiq-Kids',
        description:
          '8-stage interactive sound articulation trainer with audio modeling, voice recording, and Star Path mastery.',
        heading: 'Pronunciation & Articulation Trainer',
      },
      diagnostika: {
        title: 'Interactive Child Speech Diagnostic | Notiq-Kids',
        description:
          'Evaluate 5 core speech and language skills and unlock personalized practice recommendations in minutes.',
        heading: 'Interactive Speech Diagnostic',
      },
      hikoyachalar: {
        title: 'Interactive Audio Stories for Speech Practice | Notiq-Kids',
        description:
          'Sound-targeted read-aloud stories with vocabulary highlights, comprehension quizzes, and retelling prompts.',
        heading: 'Interactive Audio Stories',
      },
      kutubxona: {
        title: 'Speech Therapy Resource Library | Notiq-Kids',
        description:
          'Curated exercises, flashcards, and structured speech therapy resources organized by grade and target sound.',
        heading: 'Speech Therapy Resource Library',
      },
      tovush: {
        title: 'Find the Sound — Phonemic Awareness Game | Notiq-Kids',
        description:
          'Help children recognize and distinguish target speech sounds in everyday words through playful audio quizzes.',
        heading: 'Find the Sound Exercise',
      },
      rasm: {
        title: 'Name the Picture — Vocabulary Builder | Notiq-Kids',
        description:
          'Build expressive vocabulary and clear syllable articulation with interactive illustrated word cards.',
        heading: 'Name the Picture Exercise',
      },
      soz: {
        title: 'Build the Word — Syllable Puzzle Game | Notiq-Kids',
        description:
          'Arrange scrambled syllables into complete words to strengthen phonological processing and early reading.',
        heading: 'Build the Word Exercise',
      },
      gap: {
        title: 'Build a Sentence — Grammar & Syntax Practice | Notiq-Kids',
        description:
          'Construct clear, well-ordered sentences from illustrated prompts and word cards.',
        heading: 'Build a Sentence Exercise',
      },
      hikoya: {
        title: 'Create a Story — Connected Speech Practice | Notiq-Kids',
        description:
          'Practice sequencing and fluent storytelling step by step with visual story scenes.',
        heading: 'Create a Story Exercise',
      },
      artikulyatsiya: {
        title: 'Articulation Mirror & Breathing Games | Notiq-Kids',
        description:
          'Guided tongue, lip, and breath-control warm-ups that make daily oral motor practice fun for kids.',
        heading: 'Articulation Mirror & Breathing Games',
      },
      'tez-aytish': {
        title: 'Tongue Twisters & Rhythm Metronome | Notiq-Kids',
        description:
          'Sharpen diction, clarity, and speech pacing with multi-speed metronome tongue twisters.',
        heading: 'Tongue Twisters & Metronome',
      },
      reja: {
        title: '14-Day Personal Speech Therapy Plan | Notiq-Kids',
        description:
          'Structured 14-day daily exercise roadmap tailored to your child’s target sounds and diagnostic score.',
        heading: '14-Day Personal Practice Plan',
      },
      dost: {
        title: 'Virtual Companion & Star Reward Shop | Notiq-Kids',
        description:
          'Keep kids motivated with a friendly virtual pet that grows as they complete daily speech goals.',
        heading: 'Virtual Companion & Rewards',
      },
      natijalar: {
        title: 'Student Results & Achievements | Notiq-Kids',
        description: 'Personal progress charts, earned badges, daily streaks, and practice history.',
        heading: 'Student Results',
      },
      chat: {
        title: 'Therapist & Parent Live Chat | Notiq-Kids',
        description: 'Real-time role-scoped messaging between speech therapists, parents, and students.',
        heading: 'Live Chat',
      },
      logoped: {
        title: 'Speech Therapist Workspace | Notiq-Kids',
        description: 'Manage assigned students, review voice homework, and track articulation mastery.',
        heading: 'Speech Therapist Dashboard',
      },
      parent: {
        title: 'Parent Dashboard | Notiq-Kids',
        description: 'Follow your child’s daily speech streak, assignments, and therapist notes in real time.',
        heading: 'Parent Dashboard',
      },
      superadmin: {
        title: 'SuperAdmin Console | Notiq-Kids',
        description: 'Platform user administration, therapist directory, and resource management.',
        heading: 'SuperAdmin Console',
      },
    },
  },
  kaa: {
    htmlLang: 'kaa',
    ogLocale: 'kaa_UZ',
    brandTagline: 'Балалар ушын интерактив онлайн логопедия',
    homeTitle: 'Notiq-Kids — Балалар ушын онлайн логопедия ҳәм сөйлеў шынығыўлары',
    homeDescription:
      'Баслаўыш класс оқыўшылары ушын 4 тилли логопедиялық диагностика, Р/Л/С/Ш/Қ талаффуз шынығыўлары, аудио ертеклер ҳәм ата-ана қадағалаў платформасы.',
    keywords: [
      'Notiq-Kids',
      'қарақалпақша логопедия',
      'онлайн логопед',
      'балалар сөйлеўин раўажландырыў',
      'талаффуз шынығыўлары',
      'логопедиялық диагностика',
      'сеслерди дурыс айтыў',
    ],
    ogBadge: 'ӨЗБ • РУС • ENG • ҚАРАҚАЛПАҚ',
    ogHeadline: 'Балалар сөйлеўин ойын арқалы раўажландырың',
    ogSubtitle: 'Логопедиялық диагностика, 8 басқышлы талаффуз тренажёры ҳәм 14 күнлик жеке реже.',
    ogFeatures: ['8 басқышлы талаффуз', 'Сөйлеў диагностикасы', 'Аудио ертеклер', 'Ата-ана ҳәм логопед кабинети'],
    homeBreadcrumb: 'Бас бет',
    faqHeading: 'Көп берилетуғын сораўлар',
    faqs: [
      {
        question: 'Notiq-Kids платформасы қайсы жастағы балаларға арналған?',
        answer:
          'Платформа мектепке шекемги үлкен жастағы балалар ҳәм 1–4-класс оқыўшыларының сеслерди дурыс айтыўы ҳәм байланыслы сөйлеўин раўажландырыў ушын жаратылған.',
      },
      {
        question: 'Шынығыўлар қайсы тиллерде бар?',
        answer:
          'Notiq-Kids толық 4 тилде ислейди: Өзбек, Рус, Инглис ҳәм Қарақалпақ тиллеринде арнаўлы сеслер ҳәм шынығыўлар топламы бар.',
      },
      {
        question: 'Ата-ана ҳәм логопед нәтийжелерди қалай бақлайды?',
        answer:
          'Ҳәр бир роль ушын жеке кабинет, жанлы белсендилик лентасы, үй тапсырмалары ҳәм реал ўақыттағы чат ислейди.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Талаффузды раўажландырыў — Р, Л, С, Ш, Қ | Notiq-Kids',
        description:
          '8 басқышлы интерактив талаффуз тренажёры: сеслерди тыңлаў, қайталаў, даўыс жазыў ҳәм Жулдызлар Жолы арқалы беккемлеў.',
        heading: 'Талаффузды раўажландырыў тренажёры',
      },
      diagnostika: {
        title: 'Онлайн логопедиялық сөйлеў диагностикасы | Notiq-Kids',
        description:
          '5 тийкарғы сөйлеў көнликпеси бойынша интерактив тест ҳәм бала ушын жеке шынығыў усыныслары.',
        heading: 'Логопедиялық диагностика',
      },
      hikoyachalar: {
        title: 'Балалар ушын аудио ертеклер ҳәм сораў-жуўап | Notiq-Kids',
        description:
          'Сеслерге бейимлестирилген даўыслы ертеклер, жаңа сөзлер сөзлиги ҳәм тыңлап түсиниў шынығыўлары.',
        heading: 'Аудио ертеклер топламы',
      },
      kutubxona: {
        title: 'Логопедиялық ресурслар китапханасы | Notiq-Kids',
        description:
          '1–4-класс оқыўшылары, ата-аналар ҳәм логопедлер ушын сеслер бойынша сараланған оқыў материаллары.',
        heading: 'Логопедиялық ресурслар китапханасы',
      },
      tovush: {
        title: 'Сести тап — фонематикалық еситиў ойыны | Notiq-Kids',
        description:
          'Балаларда сөз қурамындағы сеслерди еситип парықлаў ҳәм анық табыў көнликпесин раўажландырыўшы шынығыў.',
        heading: 'Сести тап шынығыўы',
      },
      rasm: {
        title: 'Сүўретти ата — сөзлик байлығын арттырыў | Notiq-Kids',
        description:
          'Сүўретлер тийкарында сөзлерди дурыс айтыў, буўынларға бөлиў ҳәм сөзлик қорын байытыў шынығыўлары.',
        heading: 'Сүўретти ата шынығыўы',
      },
      soz: {
        title: 'Сөз дүз — буўынлардан сөз жасаў | Notiq-Kids',
        description:
          'Аралас буўынлардан дурыс сөз дүзиў арқалы оқыў ҳәм сөйлеў қурылысын беккемлеўши шынығыў.',
        heading: 'Сөз дүз шынығыўы',
      },
      gap: {
        title: 'Гәп дүз — грамматикалық сөйлеў шынығыўы | Notiq-Kids',
        description:
          'Сүўретлер избе-излиги ҳәм сөз карточкалары жәрдеминде дурыс гәплер дүзиўди үйрениң.',
        heading: 'Гәп дүз шынығыўы',
      },
      hikoya: {
        title: 'Гүрриң дүз — байланыслы сөйлеў | Notiq-Kids',
        description:
          'Басқышпа-басқыш сюжет карталары тийкарында еркин гүрриң дүзиў ҳәм раўан сөйлеў шынығыўлары.',
        heading: 'Гүрриң дүз шынығыўы',
      },
      artikulyatsiya: {
        title: 'Артикуляция айнасы ҳәм дем алыў ойынлары | Notiq-Kids',
        description:
          'Тил, ерин ҳәм дем алыў булшықетлерин таярлаўшы интерактив артикуляциялық гимнастика.',
        heading: 'Артикуляция ҳәм дем алыў гимнастикасы',
      },
      'tez-aytish': {
        title: 'Жаңылтпашлар ҳәм ритмик метроном | Notiq-Kids',
        description:
          'Сөйлеў раўанлығы ҳәм дикцияны жақсылаў ушын интерактив метрономлы жаңылтпашлар.',
        heading: 'Жаңылтпашлар ҳәм метроном',
      },
      reja: {
        title: '14 күнлик жеке логопедиялық шынығыў режеси | Notiq-Kids',
        description:
          'Бала диагностикасы ҳәм қыйын сеслер тийкарында дүзилген 14 күнлик күнделикли бағдарлама.',
        heading: '14 күнлик жеке реже',
      },
      dost: {
        title: 'Виртуал дос ҳәм жулдызшалар дүканы | Notiq-Kids',
        description:
          'Күнделикли сөйлеў шынығыўларынан жулдызшалар жыйнап, виртуал досыңызды өсириң.',
        heading: 'Виртуал дос',
      },
      natijalar: {
        title: 'Оқыўшы нәтийжелери ҳәм жетискенликлер | Notiq-Kids',
        description: 'Жеке сөйлеў раўажланыўы статистикасы, белгилер ҳәм шынығыў тарийхы.',
        heading: 'Оқыўшы нәтийжелери',
      },
      chat: {
        title: 'Логопед ҳәм ата-ана жанлы чаты | Notiq-Kids',
        description: 'Логопед, ата-ана ҳәм оқыўшы арасындағы қорғалған реал ўақыт чаты.',
        heading: 'Жанлы чат',
      },
      logoped: {
        title: 'Логопед кабинети | Notiq-Kids',
        description: 'Оқыўшыларды бақлаў, тапсырмалар бериў ҳәм есабатлар панели.',
        heading: 'Логопед панели',
      },
      parent: {
        title: 'Ата-ана кабинети | Notiq-Kids',
        description: 'Перзентиңиздиң күнделикли шынығыўлары ҳәм логопед усынысларын бақлаў.',
        heading: 'Ата-ана панели',
      },
      superadmin: {
        title: 'СуперАдмин панели | Notiq-Kids',
        description: 'Платформа пайдаланыўшылары ҳәм оқыў ресурсларын басқарыў.',
        heading: 'СуперАдмин панели',
      },
    },
  },
};

export function buildLanguageAlternates(sectionSlug?: string): Record<string, string> {
  const siteUrl = getSiteUrl();
  const suffix = sectionSlug ? `/${sectionSlug}` : '';
  const languages: Record<string, string> = {};
  for (const l of SUPPORTED_LANGS) {
    languages[l] = `${siteUrl}/${l}${suffix}`;
  }
  languages['x-default'] = `${siteUrl}/${DEFAULT_LANG}${suffix}`;
  return languages;
}

export function buildLocalizedMetadata(
  lang: AppLanguage,
  sectionSlug?: string
): Metadata {
  const siteUrl = getSiteUrl();
  const copy = SEO_CONTENT[lang];
  const sectionSpec = sectionSlug ? getSectionSpecBySlug(sectionSlug) : null;
  const sectionMeta = sectionSlug ? copy.sections[sectionSlug] : null;

  const title = sectionMeta ? sectionMeta.title : copy.homeTitle;
  const description = sectionMeta ? sectionMeta.description : copy.homeDescription;
  const canonicalPath = sectionSlug ? `/${lang}/${sectionSlug}` : `/${lang}`;
  const canonicalUrl = `${siteUrl}${canonicalPath}`;
  const indexable = sectionSpec ? sectionSpec.indexable : true;
  const ogImageUrl = `${siteUrl}/${lang}/opengraph-image`;

  return {
    title,
    description,
    keywords: copy.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(sectionSlug),
    },
    robots: indexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      type: 'website',
      siteName: 'Notiq-Kids',
      locale: copy.ogLocale,
      alternateLocale: SUPPORTED_LANGS.filter((l) => l !== lang).map(
        (l) => SEO_CONTENT[l].ogLocale
      ),
      url: canonicalUrl,
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

/**
 * Escapes HTML-significant characters inside JSON-LD so serialized schema blocks
 * can never break out of a `<script type="application/ld+json">` tag.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function buildOrganizationAndAppJsonLd(lang: AppLanguage): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const copy = SEO_CONTENT[lang];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'Notiq-Kids',
        url: siteUrl,
        description: copy.homeDescription,
      },
      {
        '@type': 'WebApplication',
        '@id': `${siteUrl}/${lang}#webapp`,
        name: 'Notiq-Kids',
        url: `${siteUrl}/${lang}`,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web, iOS, Android',
        inLanguage: copy.htmlLang,
        description: copy.homeDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@id': `${siteUrl}/#organization`,
        },
      },
    ],
  };
}

export function buildFaqAndHomeJsonLd(lang: AppLanguage): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const copy = SEO_CONTENT[lang];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: copy.homeBreadcrumb,
            item: `${siteUrl}/${lang}`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        inLanguage: copy.htmlLang,
        mainEntity: copy.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildSectionJsonLd(lang: AppLanguage, sectionSlug: string): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const copy = SEO_CONTENT[lang];
  const sectionMeta = copy.sections[sectionSlug];
  const sectionUrl = `${siteUrl}/${lang}/${sectionSlug}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: copy.homeBreadcrumb,
            item: `${siteUrl}/${lang}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: sectionMeta?.heading || sectionSlug,
            item: sectionUrl,
          },
        ],
      },
      {
        '@type': 'LearningResource',
        name: sectionMeta?.heading || sectionSlug,
        description: sectionMeta?.description || copy.homeDescription,
        url: sectionUrl,
        inLanguage: copy.htmlLang,
        educationalUse: 'Speech therapy practice',
        audience: {
          '@type': 'EducationalAudience',
          educationalRole: 'student',
        },
        provider: {
          '@id': `${siteUrl}/#organization`,
        },
      },
    ],
  };
}
