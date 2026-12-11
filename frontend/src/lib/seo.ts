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

export function getVerificationMeta(): Metadata['verification'] | undefined {
  const google = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  const yandex = (process.env.YANDEX_VERIFICATION || '').trim();
  if (!google && !yandex) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
  };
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
  { slug: 'kurslar', viewMode: 'kurslar', indexable: false, priority: 0.6, changeFrequency: 'weekly' },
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

export interface LocalizedSectionSeo {
  title: string;
  description: string;
  heading: string;
  keywords: string[];
  teaches: string;
}

export interface LocalizedAreaServed {
  type: 'Country' | 'AdministrativeArea' | 'Place';
  name: string;
}

export interface LocalizedCopy {
  htmlLang: string;
  contentLanguage: string;
  ogLocale: string;
  geoRegion: string;
  geoPlacename: string;
  regionBadge: string;
  languageLabel: string;
  areaServed: LocalizedAreaServed[];
  brandTagline: string;
  homeTitle: string;
  homeDescription: string;
  keywords: string[];
  ogBadge: string;
  ogHeadline: string;
  ogSubtitle: string;
  ogFeatures: string[];
  featureList: string[];
  homeBreadcrumb: string;
  aboutHeading: string;
  aboutSummary: string;
  quickLinksHeading: string;
  faqKicker: string;
  faqHeading: string;
  faqSubheading: string;
  faqs: { question: string; answer: string }[];
  sections: Record<string, LocalizedSectionSeo>;
}

export const SEO_CONTENT: Record<AppLanguage, LocalizedCopy> = {
  uz: {
    htmlLang: 'uz',
    contentLanguage: 'uz-UZ',
    ogLocale: 'uz_UZ',
    geoRegion: 'UZ',
    geoPlacename: 'Tashkent, Uzbekistan',
    regionBadge: 'O‘zbekiston • O‘zbek tilida',
    languageLabel: 'O‘zbekcha',
    areaServed: [
      { type: 'Country', name: 'Uzbekistan' },
      { type: 'AdministrativeArea', name: 'Tashkent' },
    ],
    brandTagline: 'Bolalar uchun interaktiv onlayn logopediya',
    homeTitle: 'Notiq-Kids — Bolalar uchun onlayn logopediya va nutq',
    homeDescription:
      'O‘zbekistonlik bolalar uchun onlayn logoped: R, L, S, SH, Q talaffuz mashqlari, nutq diagnostikasi, audio ertaklar va ota-ona nazorati.',
    keywords: [
      'Notiq-Kids',
      'bolalar logopedi',
      'onlayn logoped Toshkent',
      'onlayn logoped O‘zbekiston',
      'bolalar nutqini rivojlantirish',
      'R tovushini to‘g‘rilash',
      'talaffuz mashqlari',
      'logopedik diagnostika',
      'artikulyatsiya gimnastikasi',
      'bolalar uchun tez aytishlar',
      'boshlang‘ich sinf logopediyasi',
      'o‘zbekcha logopedik o‘yinlar',
    ],
    ogBadge: 'O‘ZBEK • O‘ZBEKISTON',
    ogHeadline: 'Bolalar nutqini o‘yin orqali rivojlantiring',
    ogSubtitle: 'Logopedik diagnostika, 8 bosqichli talaffuz trenajyori va 14 kunlik shaxsiy mashq rejasi.',
    ogFeatures: ['8 bosqichli talaffuz', 'Logopedik diagnostika', 'Audio hikoyachalar', 'Ota-ona nazorati'],
    featureList: [
      'R, L, S, SH, CH, Q tovushlari uchun 8 bosqichli talaffuz trenajyori',
      '5 ta nutq ko‘nikmasi bo‘yicha bepul interaktiv logopedik diagnostika',
      'Veb-kamera artikulyatsiya oynasi va nafas o‘yinlari',
      'O‘zbek tilidagi audio ertaklar va ritmik tez aytishlar',
      'Ota-ona va logoped uchun real-vaqt nazorat kabineti',
    ],
    homeBreadcrumb: 'Bosh sahifa',
    aboutHeading: 'O‘zbekistondagi bolalar uchun zamonaviy onlayn logopediya',
    aboutSummary:
      'Notiq-Kids maktabgacha yosh va 1–4-sinf o‘quvchilarida tovush talaffuzi, fonematik eshitish, lug‘at boyligi hamda ravon nutqni uyda muntazam o‘yinlar orqali rivojlantirishga yordam beradi.',
    quickLinksHeading: 'Ommabop logopedik bo‘limlar',
    faqKicker: 'Ota-onalar va ustozlar uchun',
    faqHeading: 'Ko‘p beriladigan savollar',
    faqSubheading: 'Notiq-Kids o‘zbekcha logopedik platformasi va mashq tartibi haqida eng muhim javoblar.',
    faqs: [
      {
        question: 'Notiq-Kids platformasi qaysi yoshdagi bolalar uchun mo‘ljallangan?',
        answer:
          'Platforma 5–11 yoshli (maktabgacha tayyorlov va 1–4-sinf) o‘quvchilarning tovush talaffuzi, lug‘at boyligi va bog‘lanishli nutqini rivojlantirish uchun yaratilgan.',
      },
      {
        question: 'O‘zbek tilida qaysi muammoli tovushlarni mashq qilish mumkin?',
        answer:
          'O‘zbek tili bo‘limida R, L, S, Z, SH, CH, Q, G‘, J va NG kabi bolalarda ko‘p qiyinchilik tug‘diradigan tovushlar uchun 8 bosqichli talaffuz mashqlari mavjud.',
      },
      {
        question: 'Kuniga necha daqiqa mashq qilish natija beradi?',
        answer:
          'Logopedlar tavsiyasiga ko‘ra har kuni 10–15 daqiqa (3 ta mashq va artikulyatsiya qizdirishi) muntazam shug‘ullanish 14 kun ichida sezilarli natija beradi.',
      },
      {
        question: 'Ota-ona va logoped o‘quvchining natijalarini qanday kuzatadi?',
        answer:
          'Ota-ona va logoped uchun alohida kabinetlar, jonli faollik lentasi, ovozli uy vazifalari hamda ikki kanalli onlayn chat tizimi ishlaydi.',
      },
      {
        question: 'Platforma qaysi tillarni qo‘llab-quvvatlaydi?',
        answer:
          'Notiq-Kids 4 tilda alohida dastur bilan ishlaydi: o‘zbek, rus, ingliz va qoraqalpoq tillarida mustaqil tovushlar, ertaklar va tez aytishlar to‘plami bor.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Talaffuz mashqlari — R, L, S, SH, Q | Notiq-Kids',
        description:
          'O‘zbek tilida 8 bosqichli talaffuz trenajyori: R, L, S, SH, CH va Q tovushlarini eshitish, ovoz yozish va Yulduzlar Yo‘lida mustahkamlash.',
        heading: 'Talaffuzni rivojlantirish trenajyori',
        keywords: ['talaffuz mashqlari', 'R tovushini aytish', 'L va SH tovushlari', 'o‘zbekcha talaffuz trenajyori'],
        teaches: 'Tovushlarni aniq talaffuz qilish va avtomatlashtirish',
      },
      diagnostika: {
        title: 'Bepul onlayn logopedik diagnostika | Notiq-Kids',
        description:
          'Bolaning 5 ta asosiy nutq ko‘nikmasini 5 daqiqada baholang: tovush talaffuzi, eshitish, lug‘at va gap tuzish bo‘yicha shaxsiy tavsiyalar.',
        heading: 'Interaktiv logopedik diagnostika',
        keywords: ['logopedik diagnostika', 'bola nutqini tekshirish', 'onlayn nutq testi'],
        teaches: 'Nutq darajasini aniqlash va individual yo‘nalish tanlash',
      },
      hikoyachalar: {
        title: 'Bolalar uchun audio hikoyachalar | Notiq-Kids',
        description:
          'Muammoli tovushlarga moslashtirilgan o‘zbekcha audio ertaklar, yangi so‘zlar izohi, savol-javob va ravon qayta hikoya qilish mashqlari.',
        heading: 'Audio hikoyachalar to‘plami',
        keywords: ['bolalar audio ertaklari', 'o‘zbekcha hikoyachalar', 'tinglab tushunish mashqi'],
        teaches: 'Tinglab tushunish va bog‘lanishli nutqni rivojlantirish',
      },
      kutubxona: {
        title: 'Logopedik resurslar kutubxonasi | Notiq-Kids',
        description:
          '1–4-sinf o‘quvchilari, ota-onalar va logopedlar uchun sinflar hamda tovushlar kesimida saralangan metodik kartochkalar va mashqlar.',
        heading: 'Logopedik resurslar kutubxonasi',
        keywords: ['logopedik materiallar', 'logoped kutubxonasi', 'nutq kartochkalari'],
        teaches: 'Sinflar va tovushlar bo‘yicha tizimli nutq mashqlari',
      },
      tovush: {
        title: 'Tovushni top — fonematik eshitish | Notiq-Kids',
        description:
          'Bolalarda eshitib farqlash va so‘z boshi, o‘rtasi hamda oxiridagi tovushlarni aniq topish ko‘nikmasini rivojlantiruvchi interaktiv o‘yin.',
        heading: 'Tovushni top mashqi',
        keywords: ['fonematik eshitish', 'tovushni top o‘yini', 'bolalar uchun eshitish mashqi'],
        teaches: 'Fonematik idrok va tovushlarni eshitib ajratish',
      },
      rasm: {
        title: 'Rasmini nomla — lug‘at boyligi o‘yini | Notiq-Kids',
        description:
          'Rangli rasmlar yordamida so‘zlarni bo‘g‘inlab aniq talaffuz qilish, to‘g‘ri nomlash va bolaning faol lug‘at boyligini oshirish mashqlari.',
        heading: 'Rasmini nomla mashqi',
        keywords: ['lug‘at boyligini oshirish', 'rasmli so‘z mashqlari', 'bo‘g‘inlab o‘qish'],
        teaches: 'Faol lug‘at boyligi va bo‘g‘in tuzilishini mustahkamlash',
      },
      soz: {
        title: 'So‘zni tuz — bo‘g‘inlardan so‘z yasash | Notiq-Kids',
        description:
          'Aralash bo‘g‘inlardan to‘g‘ri so‘z yig‘ish orqali tez o‘qish, tahlil qilish va nutq ritmini mustahkamlovchi qiziqarli bolalar o‘yini.',
        heading: 'So‘zni tuz mashqi',
        keywords: ['bo‘g‘inlardan so‘z tuzish', 'o‘qishga o‘rgatish', 'boshlang‘ich sinf mashqlari'],
        teaches: 'Bo‘g‘in sintezi va so‘z tarkibini tushunish',
      },
      gap: {
        title: 'Gap tuz — grammatik nutq mashqlari | Notiq-Kids',
        description:
          'Syujetli rasmlar va so‘z kartochkalari asosida to‘g‘ri, grammatik jihatdan ravon va chiroyli o‘zbekcha gaplar tuzishni o‘rganing.',
        heading: 'Gap tuz mashqi',
        keywords: ['gap tuzish mashqlari', 'grammatik nutq', 'bolalar nutq madaniyati'],
        teaches: 'Grammatik to‘g‘ri gap qurish ko‘nikmasi',
      },
      hikoya: {
        title: 'Hikoya tuz — bog‘lanishli nutq mashqi | Notiq-Kids',
        description:
          'Ketma-ket syujet rasmlari yordamida mustaqil hikoya tuzish, fikrni izchil bayon etish va erkin gapirish qobiliyatini rivojlantiring.',
        heading: 'Hikoya tuz mashqi',
        keywords: ['hikoya tuzish', 'bog‘lanishli nutq', 'ravon gapirish mashqi'],
        teaches: 'Mantiqiy ketma-ketlikda mustaqil hikoya tuzish',
      },
      artikulyatsiya: {
        title: 'Artikulyatsiya oynasi va nafas o‘yini | Notiq-Kids',
        description:
          'Veb-kamera oyna, til-lab sxemalari va 3 ta ovozli nafas o‘yini bilan bolaning artikulyatsion apparatini mashqlarga tayyorlang.',
        heading: 'Artikulyatsiya va nafas gimnastikasi',
        keywords: ['artikulyatsion gimnastika', 'nafas mashqlari', 'til mashqlari bolalar uchun'],
        teaches: 'Til, lab va nutq nafasini boshqarish',
      },
      'tez-aytish': {
        title: 'Tez aytishlar va ritmik metronom | Notiq-Kids',
        description:
          'Diksiya va nutq tezligini oshirish uchun 3 xil tempdagi ritmik metronom bilan o‘zbek, rus, ingliz va qoraqalpoq tez aytishlari.',
        heading: 'Tez aytishlar va ritmik metronom',
        keywords: ['o‘zbekcha tez aytishlar', 'diksiya mashqlari', 'ritmik metronom'],
        teaches: 'Ravon diksiya, nutq tempi va ritm nazorati',
      },
      reja: {
        title: '14 kunlik shaxsiy logopedik reja | Notiq-Kids',
        description:
          'Bola diagnostikasi va qiyin tovushlari asosida tuzilgan 14 kunlik kunlik mashqlar jadvali bilan muntazam logopedik rivojlanish.',
        heading: '14 kunlik shaxsiy mashq rejasi',
        keywords: ['14 kunlik logopedik reja', 'kunlik nutq mashqlari', 'individual dastur'],
        teaches: 'Tizimli 14 kunlik uyda logopedik amaliyot',
      },
      dost: {
        title: 'Virtual do‘st va yulduzlar do‘koni | Notiq-Kids',
        description:
          'Har kungi nutq mashqlaridan yulduzchalar to‘plab virtual do‘stingizni parvarishlang, sovg‘alar oching va bolada motivatsiya uyg‘oting.',
        heading: 'Virtual do‘st va rag‘batlantirish tizimi',
        keywords: ['o‘yinli logopediya', 'bolalar motivatsiyasi', 'virtual do‘st'],
        teaches: 'Kundalik mashq odatini o‘yin orqali shakllantirish',
      },
      natijalar: {
        title: 'O‘quvchi natijalari va yutuqlari | Notiq-Kids',
        description:
          'O‘quvchining shaxsiy nutq rivojlanishi statistikasi, tovushlar bo‘yicha yulduzchalar, nishonlar va kunlik mashqlar tarixi.',
        heading: 'O‘quvchi natijalari',
        keywords: ['nutq statistikasi', 'o‘quvchi yutuqlari'],
        teaches: 'Shaxsiy rivojlanish monitoringi',
      },
      chat: {
        title: 'Logoped va ota-ona jonli chati | Notiq-Kids',
        description:
          'Logoped, ota-ona va o‘quvchi o‘rtasida himoyalangan real-vaqt muloqoti, uy vazifalari va ovozli xabarlar almashinuvi.',
        heading: 'Jonli muloqot',
        keywords: ['logoped chati', 'ota-ona muloqoti'],
        teaches: 'Mutaxassis va oila hamkorligi',
      },
      logoped: {
        title: 'Logoped mutaxassis kabineti | Notiq-Kids',
        description:
          'Logoped mutaxassisi uchun o‘quvchilar guruhi, kunlik monitoring, uy vazifalarini tekshirish va klinik hisobotlar paneli.',
        heading: 'Logoped boshqaruv paneli',
        keywords: ['logoped kabineti', 'onlayn logoped paneli'],
        teaches: 'Logopedik jarayonni boshqarish',
      },
      parent: {
        title: 'Ota-ona nazorat kabineti | Notiq-Kids',
        description:
          'Farzandingizning kunlik mashqlari, talaffuz natijalari, faollik seriyasi va logoped tavsiyalarini real vaqtda kuzating.',
        heading: 'Ota-ona boshqaruv paneli',
        keywords: ['ota-ona kabineti', 'bola progressi'],
        teaches: 'Oila tomonidan kunlik kuzatuv',
      },
      superadmin: {
        title: 'SuperAdmin boshqaruv paneli | Notiq-Kids',
        description:
          'Platforma foydalanuvchilari, logoped mutaxassislari, guruhlar va ko‘p tilli ta’lim resurslarini boshqarish markazi.',
        heading: 'SuperAdmin paneli',
        keywords: ['platforma boshqaruvi'],
        teaches: 'Tizim ma’muriyati',
      },
      kurslar: {
        title: 'Ochiq va yopiq logopedik kurslar | Notiq-Kids',
        description:
          'Logopedlar tomonidan tayyorlangan ochiq va yopiq kurslar, dars modullari, jonli mashg‘ulotlar va rasmiy kurs sertifikatlari.',
        heading: 'Logopedik kurslar',
        keywords: ['logopedik kurslar', 'onlayn nutq kursi'],
        teaches: 'Tizimli nutq rivojlantirish kurslari',
      },
    },
  },
  ru: {
    htmlLang: 'ru',
    contentLanguage: 'ru-RU',
    ogLocale: 'ru_RU',
    geoRegion: 'RU',
    geoPlacename: 'Moscow, Russia; Tashkent, Uzbekistan',
    regionBadge: 'Россия • Узбекистан • СНГ',
    languageLabel: 'Русский',
    areaServed: [
      { type: 'Country', name: 'Russia' },
      { type: 'Country', name: 'Uzbekistan' },
      { type: 'Country', name: 'Kazakhstan' },
    ],
    brandTagline: 'Интерактивная онлайн-логопедия для детей',
    homeTitle: 'Notiq-Kids — Онлайн-логопедия и развитие речи детей',
    homeDescription:
      'Онлайн-логопед для детей 5–11 лет: постановка звуков Р, Л, С, Ш, диагностика речи, аудиосказки, скороговорки и контроль прогресса родителей.',
    keywords: [
      'Notiq-Kids',
      'детский логопед онлайн',
      'онлайн логопедия для детей',
      'постановка звука Р дома',
      'постановка звуков Л С Ш Ч',
      'развитие речи детей 5-10 лет',
      'логопедическая диагностика онлайн',
      'артикуляционная гимнастика зеркало',
      'скороговорки для детей с метрономом',
      'фонематический слух упражнения',
      'логопедические игры бесплатно',
      'логопед Узбекистан Россия СНГ',
    ],
    ogBadge: 'РУССКИЙ • РФ • СНГ • УЗБ',
    ogHeadline: 'Развиваем чистую речь ребёнка через игру',
    ogSubtitle: 'Логопедическая диагностика, 8-этапный тренажёр произношения и 14-дневный план занятий.',
    ogFeatures: ['8 этапов произношения', 'Диагностика речи', 'Аудиосказки', 'Кабинеты логопеда и родителей'],
    featureList: [
      '8-этапный тренажёр постановки звуков Р, Л, С, Ш, Ж, Ч, Щ',
      'Онлайн-диагностика 5 ключевых речевых навыков за 5 минут',
      'Артикуляционное зеркало с веб-камерой и дыхательные игры',
      'Озвученные сказки и скороговорки с ритмическим метрономом',
      'Кабинеты логопеда и родителей с живым контролем прогресса',
    ],
    homeBreadcrumb: 'Главная',
    aboutHeading: 'Современная онлайн-логопедия для детей на русском языке',
    aboutSummary:
      'Notiq-Kids помогает дошкольникам и ученикам 1–4 классов освоить чёткое произношение сложных звуков, развить фонематический слух, словарный запас и уверенную связную речь в игровой форме.',
    quickLinksHeading: 'Популярные разделы логопедии',
    faqKicker: 'Родителям и логопедам',
    faqHeading: 'Частые вопросы',
    faqSubheading: 'Ответы на главные вопросы о занятиях на русскоязычной платформе Notiq-Kids.',
    faqs: [
      {
        question: 'Для какого возраста подходит платформа Notiq-Kids?',
        answer:
          'Платформа создана для старших дошкольников и учеников 1–4 классов (5–11 лет) для постановки звуков, расширения словаря и развития связной речи.',
      },
      {
        question: 'Какие звуки русского языка можно тренировать на тренажёре?',
        answer:
          'Доступны 8-этапные маршруты для самых частых проблемных звуков: Р, Л, С, З, Ш, Ж, Ч, Щ, Ц — от изолированного звука до фраз и скороговорок.',
      },
      {
        question: 'Сколько минут в день нужно заниматься для заметного результата?',
        answer:
          'Логопеды рекомендуют регулярные 10–15-минутные занятия каждый день (артикуляционная разминка + 3 игровых упражнения). Первые успехи заметны уже в рамках 14-дневного плана.',
      },
      {
        question: 'Как родители и логопед отслеживают успехи ребёнка?',
        answer:
          'В отдельных кабинетах доступны живая лента активности, статистика по каждому звуку, голосовые домашние задания и двухканальный чат в реальном времени.',
      },
      {
        question: 'На каких языках работает Notiq-Kids?',
        answer:
          'Платформа полностью локализована на 4 языках: русском, узбекском, английском и каракалпакском — для каждого языка подготовлены свои звуки, слова и сказки.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Постановка звуков Р, Л, С, Ш, Ч | Notiq-Kids',
        description:
          '8-этапный интерактивный тренажёр произношения: прослушивание эталона, запись голоса, анализ и закрепление звуков на Звёздном пути.',
        heading: 'Тренажёр произношения звуков',
        keywords: ['постановка звука Р', 'тренажёр произношения', 'автоматизация звуков Л Ш С'],
        teaches: 'Постановка и автоматизация сложных звуков речи',
      },
      diagnostika: {
        title: 'Онлайн-диагностика речи ребёнка | Notiq-Kids',
        description:
          'Быстрая интерактивная проверка 5 речевых навыков ребёнка с персональным отчётом и рекомендациями логопедических упражнений.',
        heading: 'Логопедическая диагностика речи',
        keywords: ['диагностика речи ребёнка', 'онлайн тест логопеда', 'проверка произношения'],
        teaches: 'Оценка уровня речевого развития ребёнка',
      },
      hikoyachalar: {
        title: 'Аудиосказки для развития речи детей | Notiq-Kids',
        description:
          'Озвученные детские истории для автоматизации проблемных звуков, пополнения словарного запаса, вопросов по тексту и пересказа.',
        heading: 'Библиотека аудиосказок',
        keywords: ['аудиосказки для развития речи', 'логопедические сказки', 'пересказ для детей'],
        teaches: 'Понимание речи на слух и связный пересказ',
      },
      kutubxona: {
        title: 'Библиотека логопедических ресурсов | Notiq-Kids',
        description:
          'Подборка логопедических карточек, игр и методических материалов по классам и целевым звукам для родителей и специалистов.',
        heading: 'Библиотека логопедических ресурсов',
        keywords: ['логопедические материалы', 'карточки логопеда', 'упражнения по звукам'],
        teaches: 'Системный подбор логопедических пособий',
      },
      tovush: {
        title: 'Найди звук — фонематический слух | Notiq-Kids',
        description:
          'Игровые аудиоупражнения на различение и определение позиции целевого звука в словах для дошкольников и младших школьников.',
        heading: 'Упражнение «Найди звук»',
        keywords: ['фонематический слух', 'игры на звуки', 'определи звук в слове'],
        teaches: 'Развитие фонематического слуха и восприятия',
      },
      rasm: {
        title: 'Назови картинку — словарь ребёнка | Notiq-Kids',
        description:
          'Интерактивные иллюстрированные карточки с делением слов на слоги и озвучкой для активного расширения словарного запаса детей.',
        heading: 'Упражнение «Назови картинку»',
        keywords: ['словарный запас ребёнка', 'назови картинку игра', 'деление на слоги'],
        teaches: 'Расширение активного словаря и слоговой структуры',
      },
      soz: {
        title: 'Собери слово — слоговой конструктор | Notiq-Kids',
        description:
          'Составление слов из перепутанных слогов в игровой форме для укрепления навыков чтения, грамотности и правильного ритма речи.',
        heading: 'Упражнение «Собери слово»',
        keywords: ['собери слово из слогов', 'слоговой конструктор', 'обучение чтению'],
        teaches: 'Слоговой анализ и синтез слов',
      },
      gap: {
        title: 'Составь предложение — грамматика | Notiq-Kids',
        description:
          'Учимся строить грамотные, логичные и выразительные русские предложения по сюжетным картинкам и опорным карточкам слов в игровой форме.',
        heading: 'Упражнение «Составь предложение»',
        keywords: ['составь предложение', 'грамматический строй речи', 'логопедия 1 класс'],
        teaches: 'Грамматически правильное построение фраз',
      },
      hikoya: {
        title: 'Составь рассказ — связная речь | Notiq-Kids',
        description:
          'Пошаговое составление связного рассказа по серии сюжетных картинок для развития логики повествования и уверенных устных ответов детей.',
        heading: 'Упражнение «Составь рассказ»',
        keywords: ['связная речь детей', 'рассказ по картинкам', 'развитие устной речи'],
        teaches: 'Построение логичного связного рассказа',
      },
      artikulyatsiya: {
        title: 'Артикуляционное зеркало и дыхание | Notiq-Kids',
        description:
          'Артикуляционная гимнастика для языка и губ с веб-камерой, наглядными схемами и 3 голосовыми играми на плавный речевой выдох детей.',
        heading: 'Артикуляционная и дыхательная гимнастика',
        keywords: ['артикуляционная гимнастика', 'дыхательные игры логопед', 'упражнения для языка'],
        teaches: 'Укрепление мышц речевого аппарата и дыхания',
      },
      'tez-aytish': {
        title: 'Скороговорки и ритмический метроном | Notiq-Kids',
        description:
          'Тренировка чёткой дикции, темпа и плавности речи с интерактивным слоговым метрономом на четырёх языках и записью голоса.',
        heading: 'Скороговорки с метрономом',
        keywords: ['скороговорки для детей', 'дикция и темп речи', 'метроном для речи'],
        teaches: 'Чёткая дикция и контроль темпа речи',
      },
      reja: {
        title: '14-дневный план логопедии онлайн | Notiq-Kids',
        description:
          'Персональная двухнедельная программа ежедневных 10-минутных занятий, составленная по слабым звукам и диагностике ребёнка.',
        heading: '14-дневный план развития речи',
        keywords: ['план занятий с логопедом', 'домашняя логопедия 14 дней', 'программа речи'],
        teaches: 'Ежедневная системная речевая практика дома',
      },
      dost: {
        title: 'Виртуальный друг и магазин звёзд | Notiq-Kids',
        description:
          'Игровая мотивация для регулярных занятий: выполняйте речевые упражнения, получайте звёзды и ухаживайте за виртуальным другом.',
        heading: 'Виртуальный друг',
        keywords: ['игровая мотивация детей', 'виртуальный питомец обучение'],
        teaches: 'Поддержание ежедневной учебной мотивации',
      },
      natijalar: {
        title: 'Результаты и достижения ученика | Notiq-Kids',
        description:
          'Личная статистика речевого прогресса, заработанные звёзды, значки достижений и календарь ежедневных логопедических тренировок.',
        heading: 'Результаты ученика',
        keywords: ['прогресс речи', 'достижения ученика'],
        teaches: 'Отслеживание личного прогресса',
      },
      chat: {
        title: 'Чат логопеда и родителей онлайн | Notiq-Kids',
        description:
          'Защищённый двухканальный чат в реальном времени между логопедом, родителями и учеником для обмена рекомендациями и аудио.',
        heading: 'Онлайн-чат',
        keywords: ['чат с логопедом', 'обратная связь родителей'],
        teaches: 'Оперативная связь с логопедом',
      },
      logoped: {
        title: 'Кабинет логопеда — мониторинг | Notiq-Kids',
        description:
          'Рабочее пространство специалиста: группы учеников, проверка голосовых домашних заданий, статистика и клинические PDF-отчёты.',
        heading: 'Панель логопеда',
        keywords: ['кабинет логопеда', 'учёт учеников логопеда'],
        teaches: 'Управление логопедической практикой',
      },
      parent: {
        title: 'Кабинет родителя — контроль речи | Notiq-Kids',
        description:
          'Отслеживайте ежедневную практику ребёнка, серию дней без пропусков, освоенные звуки и персональные заметки логопеда.',
        heading: 'Панель родителя',
        keywords: ['кабинет родителя', 'контроль занятий ребёнка'],
        teaches: 'Родительский мониторинг занятий',
      },
      superadmin: {
        title: 'Панель СуперАдмина | Notiq-Kids',
        description:
          'Управление пользователями платформы, каталогом логопедов, учебными группами и многоязычной библиотекой материалов.',
        heading: 'Панель СуперАдмина',
        keywords: ['управление платформой'],
        teaches: 'Администрирование системы',
      },
      kurslar: {
        title: 'Открытые и закрытые курсы логопеда | Notiq-Kids',
        description:
          'Логопедические курсы с модулями, видео, аудио-инструкциями, расписанием занятий и сертификатом по завершении.',
        heading: 'Логопедические курсы',
        keywords: ['логопедические курсы', 'онлайн курс речи'],
        teaches: 'Структурированные курсы развития речи',
      },
    },
  },
  en: {
    htmlLang: 'en',
    contentLanguage: 'en-US',
    ogLocale: 'en_US',
    geoRegion: 'US',
    geoPlacename: 'Global',
    regionBadge: 'Global • English Edition',
    languageLabel: 'English',
    areaServed: [
      { type: 'Place', name: 'Worldwide' },
    ],
    brandTagline: 'Interactive Online Speech Therapy for Kids',
    homeTitle: 'Notiq-Kids — Online Speech Therapy & Kids Pronunciation',
    homeDescription:
      'Interactive children’s speech therapy platform with articulation diagnostics, 8-stage pronunciation games, audio stories, and parent tracking.',
    keywords: [
      'Notiq-Kids',
      'online speech therapy for kids',
      'children pronunciation practice app',
      'articulation exercises for children',
      'R and TH sound speech therapy',
      'phonemic awareness games',
      'interactive articulation mirror',
      'kids tongue twisters metronome',
      'child speech diagnostic online',
      'home speech therapy exercises',
      'multilingual speech therapy app',
      'parent therapist progress tracker',
    ],
    ogBadge: 'ENGLISH • GLOBAL EDITION',
    ogHeadline: 'Playful Speech Therapy That Builds Confident Voices',
    ogSubtitle: 'Speech diagnostics, 8-stage pronunciation paths, audio stories, and a 14-day personal practice plan.',
    ogFeatures: ['8-Stage Pronunciation', 'Speech Diagnostics', 'Audio Stories', 'Parent & Therapist Sync'],
    featureList: [
      '8-stage pronunciation trainer for R, TH, L, S, SH, and CH sounds',
      '5-skill interactive speech & language diagnostic with tailored guidance',
      'Webcam articulation mirror and voice-driven breathing games',
      'Sound-targeted audio stories and multi-speed metronome tongue twisters',
      'Dedicated parent and speech therapist dashboards with live chat',
    ],
    homeBreadcrumb: 'Home',
    aboutHeading: 'Playful, Evidence-Inspired Online Speech Therapy for Kids',
    aboutSummary:
      'Notiq-Kids helps children ages 5–11 build clear sound articulation, phonemic awareness, expressive vocabulary, and confident storytelling through short daily games.',
    quickLinksHeading: 'Explore Speech Therapy Modules',
    faqKicker: 'For Parents & Speech Therapists',
    faqHeading: 'Frequently Asked Questions',
    faqSubheading: 'Everything parents and educators need to know about practicing speech skills with Notiq-Kids.',
    faqs: [
      {
        question: 'Who is Notiq-Kids designed for?',
        answer:
          'Notiq-Kids supports preschool and elementary learners (ages 5–11) working on sound articulation, vocabulary growth, sentence grammar, and fluent storytelling.',
      },
      {
        question: 'Which English speech sounds can children practice?',
        answer:
          'Children can follow 8-stage Star Path modules for common target sounds including R, TH, L, S, Z, SH, CH, and F—from single sounds to full sentences.',
      },
      {
        question: 'How long should a child practice each day?',
        answer:
          'Just 10–15 minutes per day—combining a 30-second articulation warm-up with 3 guided exercises—builds strong speech habits across the 14-day personal plan.',
      },
      {
        question: 'How do parents and speech therapists track progress?',
        answer:
          'Role-based dashboards show real-time practice feeds, per-sound star mastery, voice homework submissions, clinical reports, and direct messaging.',
      },
      {
        question: 'Which languages does Notiq-Kids support?',
        answer:
          'Notiq-Kids includes complete, culturally adapted speech therapy tracks in English, Uzbek, Russian, and Karakalpak.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Kids Pronunciation Trainer — R, TH, L, S | Notiq-Kids',
        description:
          '8-stage interactive articulation trainer for kids: listen to model audio, record your voice, and master R, TH, L, S, SH, and CH sounds.',
        heading: 'Pronunciation & Articulation Trainer',
        keywords: ['kids pronunciation trainer', 'R sound speech therapy', 'TH articulation practice'],
        teaches: 'Clear phoneme production and sound automation',
      },
      diagnostika: {
        title: 'Interactive Child Speech Diagnostic | Notiq-Kids',
        description:
          'Assess 5 core speech and language skills in minutes and unlock personalized practice modules tailored to your child’s needs.',
        heading: 'Interactive Speech Diagnostic',
        keywords: ['child speech diagnostic', 'online speech assessment', 'articulation screening'],
        teaches: 'Baseline speech screening and targeted learning path',
      },
      hikoyachalar: {
        title: 'Audio Stories for Kids Speech Practice | Notiq-Kids',
        description:
          'Sound-targeted read-aloud children’s stories with highlighted vocabulary, comprehension questions, and guided oral retelling practice.',
        heading: 'Interactive Audio Stories',
        keywords: ['speech therapy audio stories', 'kids listening comprehension', 'story retelling'],
        teaches: 'Listening comprehension and expressive storytelling',
      },
      kutubxona: {
        title: 'Speech Therapy Resource Library | Notiq-Kids',
        description:
          'Curated flashcards, articulation activities, and structured speech therapy materials organized by grade level and target sound.',
        heading: 'Speech Therapy Resource Library',
        keywords: ['speech therapy resources', 'articulation flashcards', 'SLP materials'],
        teaches: 'Grade- and sound-aligned therapy practice',
      },
      tovush: {
        title: 'Find the Sound — Phonemic Awareness | Notiq-Kids',
        description:
          'Playful audio quizzes that help children ages 5–11 hear, identify, and distinguish target speech sounds at the start, middle, and end of words.',
        heading: 'Find the Sound Exercise',
        keywords: ['phonemic awareness games', 'sound discrimination kids', 'early literacy'],
        teaches: 'Auditory discrimination and phonemic awareness',
      },
      rasm: {
        title: 'Name the Picture — Kids Vocabulary | Notiq-Kids',
        description:
          'Build expressive vocabulary and clear syllable pronunciation using interactive illustrated word cards with native voice models.',
        heading: 'Name the Picture Exercise',
        keywords: ['kids vocabulary builder', 'picture naming speech therapy', 'syllable practice'],
        teaches: 'Expressive vocabulary and clear word naming',
      },
      soz: {
        title: 'Build the Word — Syllable Puzzle Game | Notiq-Kids',
        description:
          'Arrange scrambled syllables into complete words to strengthen phonological processing, syllable rhythm, and early reading skills.',
        heading: 'Build the Word Exercise',
        keywords: ['syllable puzzle game', 'word building for kids', 'phonological awareness'],
        teaches: 'Syllable blending and word structure',
      },
      gap: {
        title: 'Build a Sentence — Kids Grammar Game | Notiq-Kids',
        description:
          'Practice building clear, grammatically accurate sentences from illustrated scene prompts and interactive word cards for kids ages 5–11.',
        heading: 'Build a Sentence Exercise',
        keywords: ['sentence building game', 'kids grammar speech therapy', 'syntax practice'],
        teaches: 'Sentence structure and expressive syntax',
      },
      hikoya: {
        title: 'Create a Story — Connected Speech | Notiq-Kids',
        description:
          'Develop narrative sequencing, expressive vocabulary, and fluent speaking step by step using illustrated multi-scene story prompts for children.',
        heading: 'Create a Story Exercise',
        keywords: ['story sequencing kids', 'connected speech practice', 'narrative skills'],
        teaches: 'Coherent narrative structure and fluent speaking',
      },
      artikulyatsiya: {
        title: 'Articulation Mirror & Breathing Games | Notiq-Kids',
        description:
          'Guided tongue, lip, and breath-control warm-ups with a webcam mirror and 3 voice-reactive breathing games for daily oral motor practice.',
        heading: 'Articulation Mirror & Breathing Games',
        keywords: ['articulation mirror', 'oral motor exercises', 'speech breathing games'],
        teaches: 'Oral motor coordination and breath support',
      },
      'tez-aytish': {
        title: 'Kids Tongue Twisters & Metronome | Notiq-Kids',
        description:
          'Sharpen diction, clarity, and speech pacing with 4-language tongue twisters, an adjustable rhythm metronome, and voice playback.',
        heading: 'Tongue Twisters & Metronome',
        keywords: ['kids tongue twisters', 'speech pacing metronome', 'diction practice'],
        teaches: 'Articulation agility and steady speech rhythm',
      },
      reja: {
        title: '14-Day Personal Speech Therapy Plan | Notiq-Kids',
        description:
          'Follow a structured 14-day daily exercise roadmap tailored to your child’s diagnostic results and priority target sounds.',
        heading: '14-Day Personal Practice Plan',
        keywords: ['14 day speech plan', 'home speech routine', 'daily articulation schedule'],
        teaches: 'Consistent two-week home speech routine',
      },
      dost: {
        title: 'Virtual Companion & Star Reward Shop | Notiq-Kids',
        description:
          'Keep kids excited for daily speech practice with a friendly virtual pet that grows and unlocks rewards as they earn stars.',
        heading: 'Virtual Companion & Rewards',
        keywords: ['gamified speech therapy', 'kids practice motivation'],
        teaches: 'Positive reinforcement for daily practice',
      },
      natijalar: {
        title: 'Student Speech Results & Badges | Notiq-Kids',
        description:
          'View personal articulation mastery charts, earned achievement badges, daily streaks, and complete exercise history.',
        heading: 'Student Results',
        keywords: ['speech progress tracker', 'student achievements'],
        teaches: 'Progress reflection and goal tracking',
      },
      chat: {
        title: 'Therapist & Parent Live Chat | Notiq-Kids',
        description:
          'Secure real-time messaging between speech therapists, parents, and students for feedback and voice homework updates.',
        heading: 'Live Chat',
        keywords: ['speech therapist chat', 'parent communication'],
        teaches: 'Parent-therapist collaboration',
      },
      logoped: {
        title: 'Speech Therapist Workspace | Notiq-Kids',
        description:
          'Manage student groups, assign targeted sound exercises, review voice recordings, and export clinical progress reports.',
        heading: 'Speech Therapist Dashboard',
        keywords: ['SLP dashboard', 'online speech therapist tools'],
        teaches: 'Clinical caseload management',
      },
      parent: {
        title: 'Parent Speech Progress Dashboard | Notiq-Kids',
        description:
          'Monitor your child’s daily streak, mastered sounds, homework feedback, and speech therapist notes in real time.',
        heading: 'Parent Dashboard',
        keywords: ['parent speech dashboard', 'track child speech'],
        teaches: 'At-home parent oversight',
      },
      superadmin: {
        title: 'SuperAdmin Platform Console | Notiq-Kids',
        description:
          'Manage platform accounts, speech therapists, student groups, and multilingual educational resources.',
        heading: 'SuperAdmin Console',
        keywords: ['platform administration'],
        teaches: 'Platform operations',
      },
      kurslar: {
        title: 'Open & Closed Speech Therapy Courses | Notiq-Kids',
        description:
          'Structured speech therapy courses with video lessons, therapist voice guides, live schedules, and completion certificates.',
        heading: 'Speech Therapy Courses',
        keywords: ['speech therapy courses', 'kids articulation course'],
        teaches: 'Guided multi-module speech therapy programs',
      },
    },
  },
  kaa: {
    htmlLang: 'kaa',
    contentLanguage: 'kaa-UZ',
    ogLocale: 'kaa_UZ',
    geoRegion: 'UZ-QR',
    geoPlacename: 'Nukus, Republic of Karakalpakstan',
    regionBadge: 'Қарақалпақстан • Нөкис',
    languageLabel: 'Қарақалпақша',
    areaServed: [
      { type: 'AdministrativeArea', name: 'Republic of Karakalpakstan' },
      { type: 'Place', name: 'Nukus' },
      { type: 'Country', name: 'Uzbekistan' },
    ],
    brandTagline: 'Балалар ушын интерактив онлайн логопедия',
    homeTitle: 'Notiq-Kids — Балалар ушын онлайн логопедия ҳәм сөйлеў',
    homeDescription:
      'Қарақалпақстан балалары ушын онлайн логопед: Р, Л, С, Ш, Қ, Ғ, Ң талаффуз шынығыўлары, сөйлеў диагностикасы, аудио ертеклер ҳәм ата-ана бақлаўы.',
    keywords: [
      'Notiq-Kids',
      'қарақалпақша логопедия',
      'Қарақалпақстан онлайн логопед',
      'Нөкис балалар логопеди',
      'балалар сөйлеўин раўажландырыў',
      'талаффуз шынығыўлары',
      'Қ Ғ Ң Р сеслерин айтыў',
      'логопедиялық диагностика',
      'артикуляциялық гимнастика',
      'қарақалпақша жаңылтпашлар',
      'балалар аудио ертеклери',
      'ана тилинде сөйлеў ойынлары',
    ],
    ogBadge: 'ҚАРАҚАЛПАҚША • НӨКИС',
    ogHeadline: 'Балалар сөйлеўин ойын арқалы раўажландырың',
    ogSubtitle: 'Логопедиялық диагностика, 8 басқышлы талаффуз тренажёры ҳәм 14 күнлик жеке реже.',
    ogFeatures: ['8 басқышлы талаффуз', 'Сөйлеў диагностикасы', 'Аудио ертеклер', 'Ата-ана ҳәм логопед кабинети'],
    featureList: [
      'Қарақалпақ тилиндеги Р, Л, С, Ш, Қ, Ғ, Ң сеслери ушын 8 басқышлы тренажёр',
      '5 тийкарғы сөйлеў көнликпеси бойынша бийпул интерактив диагностика',
      'Веб-камера артикуляция айнасы ҳәм 3 даўыслы дем алыў ойыны',
      'Қарақалпақша аудио ертеклер ҳәм метрономлы жаңылтпашлар',
      'Ата-ана ҳәм логопед ушын реал ўақыттағы бақлаў кабинети',
    ],
    homeBreadcrumb: 'Бас бет',
    aboutHeading: 'Қарақалпақстан балалары ушын ана тилиндеги онлайн логопедия',
    aboutSummary:
      'Notiq-Kids мектепке шекемги ҳәм 1–4-класс оқыўшыларына қарақалпақ тилиниң өзгеше сеслерин анық айтыў, сөзлик байлығын арттырыў ҳәм раўан сөйлеўди қызықлы ойынлар арқалы үйретеди.',
    quickLinksHeading: 'Тийкарғы логопедиялық бөлимлер',
    faqKicker: 'Ата-аналар ҳәм логопедлер ушын',
    faqHeading: 'Көп берилетуғын сораўлар',
    faqSubheading: 'Қарақалпақ тилиндеги Notiq-Kids логопедия платформасы бойынша тийкарғы жуўаплар.',
    faqs: [
      {
        question: 'Notiq-Kids платформасы қайсы жастағы балаларға арналған?',
        answer:
          'Платформа 5–11 жаслы (мектепке шекемги таярлық ҳәм 1–4-класс) оқыўшыларының сеслерди дурыс айтыўы ҳәм байланыслы сөйлеўин раўажландырыў ушын жаратылған.',
      },
      {
        question: 'Қарақалпақ тилинде қайсы сеслер бойынша шынығыўлар бар?',
        answer:
          'Қарақалпақ тили бөлиминде Р, Л, С, З, Ш, Ч ҳәм ана тилимизге тән Қ, Ғ, Ң, Ҳ сеслери ушын 8 басқышлы талаффуз шынығыўлары ҳәм сөзлер топламы бар.',
      },
      {
        question: 'Күнине қанша ўақыт шуғылланыў жақсы нәтийже береди?',
        answer:
          'Күнине 10–15 минут (артикуляция қыздырыўы ҳәм 3 ойынлы шынығыў) турақлы орынлаў 14 күнлик жеке реже даўамында анық нәтийже береди.',
      },
      {
        question: 'Ата-ана ҳәм логопед оқыўшының нәтийжелерин қалай бақлайды?',
        answer:
          'Ҳәр бир роль ушын жеке кабинет, жанлы белсендилик лентасы, даўыслы үй тапсырмалары ҳәм реал ўақыттағы чат ислейди.',
      },
      {
        question: 'Платформа қайсы тиллерде жумыс ислейди?',
        answer:
          'Notiq-Kids толық 4 тилде ислейди: Қарақалпақ, Өзбек, Рус ҳәм Инглис тиллеринде бөлек сеслер, ертеклер ҳәм жаңылтпашлар бар.',
      },
    ],
    sections: {
      talaffuz: {
        title: 'Талаффуз тренажёры — Р, Л, С, Ш, Қ, Ғ | Notiq-Kids',
        description:
          'Қарақалпақ тилинде 8 басқышлы талаффуз тренажёры: Р, Л, С, Ш, Қ, Ғ, Ң сеслерин тыңлаў, даўыс жазыў ҳәм Жулдызлар Жолында беккемлеў.',
        heading: 'Талаффузды раўажландырыў тренажёры',
        keywords: ['қарақалпақша талаффуз', 'Р Қ Ғ Ң сеслери', 'сеслерди дурыс айтыў'],
        teaches: 'Қарақалпақ тили сеслерин анық айтыў ҳәм беккемлеў',
      },
      diagnostika: {
        title: 'Онлайн логопедиялық диагностика | Notiq-Kids',
        description:
          'Баланың 5 тийкарғы сөйлеў көнликпесин 5 минутта тексериң: сес айтылыўы, еситиў, сөзлик ҳәм гәп дүзиў бойынша жеке усыныслар.',
        heading: 'Логопедиялық диагностика',
        keywords: ['сөйлеў диагностикасы', 'бала сөйлеўин тексериў', 'логопед тести'],
        teaches: 'Сөйлеў дәрежесин баҳалаў ҳәм жеке реже таңлаў',
      },
      hikoyachalar: {
        title: 'Қарақалпақша аудио ертеклер | Notiq-Kids',
        description:
          'Қыйын сеслерге бейимлестирилген қарақалпақша аудио ертеклер, жаңа сөзлер сөзлиги, сораў-жуўап ҳәм еркин айтып бериў шынығыўлары.',
        heading: 'Аудио ертеклер топламы',
        keywords: ['қарақалпақша ертеклер', 'балалар аудио ертеклери', 'тыңлап түсиниў'],
        teaches: 'Тыңлап түсиниў ҳәм байланыслы сөйлеўди раўажландырыў',
      },
      kutubxona: {
        title: 'Логопедиялық ресурслар китапханасы | Notiq-Kids',
        description:
          '1–4-класс оқыўшылары, ата-аналар ҳәм логопедлер ушын класслар ҳәм сеслер бойынша сараланған қарақалпақша оқыў материаллары.',
        heading: 'Логопедиялық ресурслар китапханасы',
        keywords: ['логопедиялық материаллар', 'қарақалпақша карточкалар', 'оқыў ресурслары'],
        teaches: 'Сеслер бойынша системалы логопедиялық таярлық',
      },
      tovush: {
        title: 'Сести тап — фонематикалық еситиў | Notiq-Kids',
        description:
          'Балаларда сөз басында, ортасында ҳәм ақырындағы сеслерди еситип парықлаў ҳәм анық табыў көнликпесин раўажландырыўшы ойын.',
        heading: 'Сести тап шынығыўы',
        keywords: ['фонематикалық еситиў', 'сести тап ойыны', 'сеслерди парықлаў'],
        teaches: 'Фонематикалық еситиў ҳәм сес анализи',
      },
      rasm: {
        title: 'Сүўретти ата — сөзлик байлығы | Notiq-Kids',
        description:
          'Рәңли сүўретлер тийкарында қарақалпақша сөзлерди буўынлап дурыс айтыў, атаў ҳәм баланың белсенди сөзлик қорын ойын арқалы байытыў.',
        heading: 'Сүўретти ата шынығыўы',
        keywords: ['сөзлик байлығын арттырыў', 'сүўретли сөз ойынлары', 'буўынлап айтыў'],
        teaches: 'Белсенди сөзлик қорын ҳәм буўын айтылыўын беккемлеў',
      },
      soz: {
        title: 'Сөз дүз — буўынлардан сөз жасаў | Notiq-Kids',
        description:
          'Аралас буўынлардан дурыс сөз жыйыў арқалы балалардың оқыў тезлигин, саўатлылығын ҳәм сөйлеў ритмин беккемлеўши қызықлы ойын.',
        heading: 'Сөз дүз шынығыўы',
        keywords: ['буўыннан сөз дүзиў', 'оқыўға үйретиў', 'баслаўыш класс ойыны'],
        teaches: 'Буўын синтези ҳәм сөз қурылысын үйрениў',
      },
      gap: {
        title: 'Гәп дүз — грамматикалық сөйлеў | Notiq-Kids',
        description:
          'Сүўретлер избе-излиги ҳәм сөз карточкалары жәрдеминде грамматикалық жақтан дурыс ҳәм ширайлы қарақалпақша гәплер дүзиўди үйрениң.',
        heading: 'Гәп дүз шынығыўы',
        keywords: ['гәп дүзиў шынығыўы', 'грамматикалық сөйлеў', 'қарақалпақ тили балалар'],
        teaches: 'Грамматикалық дурыс гәп қурыў көнликпеси',
      },
      hikoya: {
        title: 'Гүрриң дүз — байланыслы сөйлеў | Notiq-Kids',
        description:
          'Басқышпа-басқыш сюжет карталары тийкарында еркин гүрриң дүзиў, пикирди избе-из баян етиў ҳәм раўан сөйлеўди раўажландырыў шынығыўлары.',
        heading: 'Гүрриң дүз шынығыўы',
        keywords: ['гүрриң дүзиў', 'байланыслы сөйлеў', 'раўан сөйлеў шынығыўы'],
        teaches: 'Логикалық избе-изликте еркин гүрриң дүзиў',
      },
      artikulyatsiya: {
        title: 'Артикуляция айнасы ҳәм дем ойыны | Notiq-Kids',
        description:
          'Веб-камера айнасы, тил-ерин схемалары ҳәм 3 даўыслы дем алыў ойыны менен баланың артикуляция аппаратын шынығыўларға таярлаң.',
        heading: 'Артикуляция ҳәм дем алыў гимнастикасы',
        keywords: ['артикуляциялық гимнастика', 'дем алыў ойынлары', 'тил шынығыўлары'],
        teaches: 'Тил, ерин ҳәм сөйлеў демин басқарыў',
      },
      'tez-aytish': {
        title: 'Жаңылтпашлар ҳәм ритмик метроном | Notiq-Kids',
        description:
          'Сөйлеў раўанлығы ҳәм дикцияны жақсылаў ушын 3 түрли темптеги метроном менен қарақалпақ, өзбек, рус ҳәм инглис жаңылтпашлары.',
        heading: 'Жаңылтпашлар ҳәм метроном',
        keywords: ['қарақалпақша жаңылтпашлар', 'дикция шынығыўы', 'ритмик метроном'],
        teaches: 'Анық дикция ҳәм сөйлеў темпин басқарыў',
      },
      reja: {
        title: '14 күнлик жеке логопедия режеси | Notiq-Kids',
        description:
          'Бала диагностикасы ҳәм қыйын сеслери тийкарында дүзилген 14 күнлик күнделикли бағдарлама менен үйде турақлы ҳәм нәтийжели шуғылланың.',
        heading: '14 күнлик жеке реже',
        keywords: ['14 күнлик логопедия режеси', 'күнделикли сөйлеў режеси'],
        teaches: 'Үйде 14 күнлик системалы логопедиялық әмелият',
      },
      dost: {
        title: 'Виртуал дос ҳәм жулдызшалар дүканы | Notiq-Kids',
        description:
          'Күнделикли сөйлеў шынығыўларынан жулдызшалар жыйнап, виртуал досыңызды өсириң, саўғалар ашың ҳәм балада қызығыўшылық оятың.',
        heading: 'Виртуал дос',
        keywords: ['ойынлы логопедия', 'виртуал дос', 'балалар мотивациясы'],
        teaches: 'Күнделикли шынығыў әдетин ойын арқалы қәлиплестириў',
      },
      natijalar: {
        title: 'Оқыўшы нәтийжелери ҳәм жетискенлик | Notiq-Kids',
        description:
          'Жеке сөйлеў раўажланыўы статистикасы, сеслер бойынша жулдызшалар, сыйлық белгилери ҳәм күнделикли шынығыўлар тарийхы.',
        heading: 'Оқыўшы нәтийжелери',
        keywords: ['оқыўшы нәтийжелери', 'сөйлеў статистикасы'],
        teaches: 'Жеке раўажланыў мониторинги',
      },
      chat: {
        title: 'Логопед ҳәм ата-ана жанлы чаты | Notiq-Kids',
        description:
          'Логопед, ата-ана ҳәм оқыўшы арасындағы қорғалған реал ўақыт чаты, үй тапсырмалары ҳәм даўыслы хабарлар алмасыўы.',
        heading: 'Жанлы чат',
        keywords: ['логопед чаты', 'ата-ана байланысы'],
        teaches: 'Қәниге ҳәм шаңарақ бирге ислесиўи',
      },
      logoped: {
        title: 'Логопед қәниге кабинети | Notiq-Kids',
        description:
          'Логопед қәнигеси ушын оқыўшылар топары, күнделикли бақлаў, даўыслы тапсырмаларды тексериў ҳәм клиникалық есабатлар панели.',
        heading: 'Логопед панели',
        keywords: ['логопед кабинети', 'онлайн логопед панели'],
        teaches: 'Логопедиялық процессти басқарыў',
      },
      parent: {
        title: 'Ата-ана бақлаў кабинети | Notiq-Kids',
        description:
          'Перзентиңиздиң күнделикли шынығыўлары, талаффуз нәтийжелери, күнлик сериясы ҳәм логопед усынысларын реал ўақытта бақлаң.',
        heading: 'Ата-ана панели',
        keywords: ['ата-ана кабинети', 'бала прогресси'],
        teaches: 'Шаңарақ тәрепинен күнделикли бақлаў',
      },
      superadmin: {
        title: 'СуперАдмин басқарыў панели | Notiq-Kids',
        description:
          'Платформа пайдаланыўшылары, логопедлер, оқыў топарлары ҳәм көп тилли билимлендириў ресурсларын басқарыў орайы.',
        heading: 'СуперАдмин панели',
        keywords: ['платформа басқарыўы'],
        teaches: 'Система администрациясы',
      },
      kurslar: {
        title: 'Ашық ҳәм жабық логопедиялық курслар | Notiq-Kids',
        description:
          'Логопедлер таярлаған ашық ҳәм жабық курслар, сабақ модуллери, жанлы сабақлар кестеси ҳәм рәсмий сертификатлар.',
        heading: 'Логопедиялық курслар',
        keywords: ['логопедиялық курслар', 'онлайн сөйлеў курсы'],
        teaches: 'Системалы сөйлеўди раўажландырыў курслары',
      },
    },
  },
};

export function buildLanguageAlternates(sectionSlug?: string): Record<string, string> {
  const siteUrl = getSiteUrl();
  const suffix = sectionSlug ? `/${sectionSlug}` : '';
  return {
    uz: `${siteUrl}/uz${suffix}`,
    'uz-UZ': `${siteUrl}/uz${suffix}`,
    ru: `${siteUrl}/ru${suffix}`,
    'ru-RU': `${siteUrl}/ru${suffix}`,
    en: `${siteUrl}/en${suffix}`,
    'en-US': `${siteUrl}/en${suffix}`,
    kaa: `${siteUrl}/kaa${suffix}`,
    'kaa-UZ': `${siteUrl}/kaa${suffix}`,
    'x-default': `${siteUrl}/${DEFAULT_LANG}${suffix}`,
  };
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
  const mergedKeywords = sectionMeta
    ? Array.from(new Set([...sectionMeta.keywords, ...copy.keywords]))
    : copy.keywords;
  const canonicalPath = sectionSlug ? `/${lang}/${sectionSlug}` : `/${lang}`;
  const canonicalUrl = `${siteUrl}${canonicalPath}`;
  const indexable = sectionSpec ? sectionSpec.indexable : true;
  const ogImageUrl = `${siteUrl}/${lang}/opengraph-image`;
  const verification = getVerificationMeta();

  return {
    title,
    description,
    keywords: mergedKeywords,
    category: 'education',
    ...(verification ? { verification } : {}),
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
    other: {
      'content-language': copy.contentLanguage,
      'geo.region': copy.geoRegion,
      'geo.placename': copy.geoPlacename,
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
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/${lang}/opengraph-image`,
          width: 1200,
          height: 630,
        },
        description: copy.homeDescription,
        knowsLanguage: ['uz', 'ru', 'en', 'kaa'],
        areaServed: copy.areaServed.map((area) => ({
          '@type': area.type,
          name: area.name,
        })),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/${lang}#website`,
        url: `${siteUrl}/${lang}`,
        name: 'Notiq-Kids',
        description: copy.homeDescription,
        inLanguage: copy.htmlLang,
        publisher: {
          '@id': `${siteUrl}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/${lang}/kutubxona?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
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
        featureList: copy.featureList,
        areaServed: copy.areaServed.map((area) => ({
          '@type': area.type,
          name: area.name,
        })),
        audience: {
          '@type': 'EducationalAudience',
          educationalRole: 'student',
        },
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
        '@type': 'ItemList',
        name: copy.quickLinksHeading,
        inLanguage: copy.htmlLang,
        itemListElement: PUBLIC_SECTION_ROUTES.slice(0, 8).map((route, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: copy.sections[route.slug]?.heading || route.slug,
          url: `${siteUrl}/${lang}/${route.slug}`,
        })),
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
        '@type': 'Course',
        name: sectionMeta?.heading || sectionSlug,
        description: sectionMeta?.description || copy.homeDescription,
        url: sectionUrl,
        inLanguage: copy.htmlLang,
        educationalLevel: 'Grades 1-4 / Ages 5-11',
        teaches: sectionMeta?.teaches || copy.brandTagline,
        keywords: (sectionMeta?.keywords || copy.keywords).join(', '),
        provider: {
          '@id': `${siteUrl}/#organization`,
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          category: 'Free',
        },
      },
      {
        '@type': 'LearningResource',
        name: sectionMeta?.heading || sectionSlug,
        description: sectionMeta?.description || copy.homeDescription,
        url: sectionUrl,
        inLanguage: copy.htmlLang,
        educationalUse: 'Speech therapy practice',
        teaches: sectionMeta?.teaches || copy.brandTagline,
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
