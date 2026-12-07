import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppLanguage } from '../types';

const LANG_STORAGE_KEY = '@notiq_kids_mobile_lang_v1';

export interface MobileDictionary {
  tagline: string;
  loadingApp: string;
  loadingData: string;
  aiAnalyzing: string;
  offlineCached: string;
  back: string;
  refresh: string;
  save: string;
  cancel: string;
  send: string;
  login: string;
  register: string;
  logout: string;
  online: string;
  offline: string;
  reconnecting: string;
  stars: string;
  guestStudent: string;
  roles: {
    superadmin: string;
    teacher: string;
    parent: string;
    student: string;
  };
  tabs: {
    home: string;
    talaffuz: string;
    hikoyalar: string;
    chat: string;
    natijalar: string;
    overview: string;
    live: string;
    analytics: string;
    homework: string;
    students: string;
    tasks: string;
    parents: string;
    users: string;
    linking: string;
    stats: string;
  };
  modules: {
    exercisesHub: string;
    tovush: string;
    rasm: string;
    soz: string;
    gap: string;
    hikoya: string;
    diagnostika: string;
    artikulyatsiya: string;
    tezAytish: string;
    reja: string;
    dost: string;
    kutubxona: string;
    aiHelper: string;
  };
  auth: {
    tabLogin: string;
    tabOtp: string;
    tabRegister: string;
    tabReset: string;
    tabFindEmail: string;
    bootstrapTitle: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    newPasswordLabel: string;
    phoneOptional: string;
    phoneRequired: string;
    otpCodeLabel: string;
    sendCodeBtn: string;
    verifyAndLoginBtn: string;
    resetPasswordBtn: string;
    findEmailBtn: string;
    previewCodeLabel: string;
    serverSettings: string;
    backToGuest: string;
  };
}

export const MOBILE_LOCALES: Record<AppLanguage, MobileDictionary> = {
  uz: {
    tagline: 'Eshit. Takrorla. Gapir. Rivojlan!',
    loadingApp: 'Notiq-Kids yuklanmoqda...',
    loadingData: 'Ma’lumotlar yuklanmoqda...',
    aiAnalyzing: 'AI nutqingizni tahlil qilmoqda...',
    offlineCached: 'Oflayn keshdan ko‘rsatilmoqda',
    back: 'Orqaga',
    refresh: 'Yangilash',
    save: 'Saqlash',
    cancel: 'Bekor qilish',
    send: 'Yuborish',
    login: 'Kirish',
    register: 'Ro‘yxatdan o‘tish',
    logout: 'Chiqish',
    online: 'Jonli',
    offline: 'Oflayn',
    reconnecting: 'Ulanmoqda...',
    stars: 'yulduz',
    guestStudent: 'Mehmon o‘quvchi',
    roles: {
      superadmin: 'SuperAdmin',
      teacher: 'Logoped',
      parent: 'Ota-ona',
      student: 'O‘quvchi',
    },
    tabs: {
      home: 'Bosh sahifa',
      talaffuz: 'Talaffuz',
      hikoyalar: 'Hikoyalar',
      chat: 'Chat',
      natijalar: 'Natijalar',
      overview: 'Umumiy',
      live: 'Jonli',
      analytics: 'Tahlil',
      homework: 'Vazifalar',
      students: 'O‘quvchilar',
      tasks: 'Vazifalar',
      parents: 'Ota-onalar',
      users: 'Hisoblar',
      linking: 'Biriktirish',
      stats: 'Statistika',
    },
    modules: {
      exercisesHub: '5 ta nutq o‘yini',
      tovush: 'Tovushni top',
      rasm: 'Rasmini nomla',
      soz: 'So‘zni tuz',
      gap: 'Gap tuz',
      hikoya: 'Hikoya tuz',
      diagnostika: 'Diagnostika',
      artikulyatsiya: 'Artikulyatsiya va nafas',
      tezAytish: 'Tez aytish va metronom',
      reja: '14 kunlik AI reja',
      dost: 'Virtual do‘st',
      kutubxona: 'Kutubxona',
      aiHelper: 'AI Logoped',
    },
    auth: {
      tabLogin: 'Parol bilan',
      tabOtp: 'Email kod',
      tabRegister: 'Ro‘yxatdan o‘tish',
      tabReset: 'Parolni tiklash',
      tabFindEmail: 'Emailni topish',
      bootstrapTitle: 'SuperAdmin yaratish',
      nameLabel: 'Ism va familiya',
      emailLabel: 'Email manzil',
      passwordLabel: 'Parol',
      newPasswordLabel: 'Yangi parol',
      phoneOptional: 'Telefon raqami (ixtiyoriy)',
      phoneRequired: 'Telefon raqami',
      otpCodeLabel: '6 xonali kod',
      sendCodeBtn: 'Emailga kod yuborish',
      verifyAndLoginBtn: 'Kod bilan kirish',
      resetPasswordBtn: 'Parolni yangilash',
      findEmailBtn: 'Hisob emailini topish',
      previewCodeLabel: 'Sinov kodi',
      serverSettings: 'Server manzili',
      backToGuest: 'Mehmon sifatida davom etish',
    },
  },
  ru: {
    tagline: 'Слушай. Повторяй. Говори. Развивайся!',
    loadingApp: 'Загрузка Notiq-Kids...',
    loadingData: 'Загрузка данных...',
    aiAnalyzing: 'ИИ анализирует вашу речь...',
    offlineCached: 'Показано из офлайн-кеша',
    back: 'Назад',
    refresh: 'Обновить',
    save: 'Сохранить',
    cancel: 'Отмена',
    send: 'Отправить',
    login: 'Войти',
    register: 'Регистрация',
    logout: 'Выйти',
    online: 'В сети',
    offline: 'Офлайн',
    reconnecting: 'Подключение...',
    stars: 'звёзд',
    guestStudent: 'Гостевой ученик',
    roles: {
      superadmin: 'СуперАдмин',
      teacher: 'Логопед',
      parent: 'Родитель',
      student: 'Ученик',
    },
    tabs: {
      home: 'Главная',
      talaffuz: 'Речь',
      hikoyalar: 'Сказки',
      chat: 'Чат',
      natijalar: 'Итоги',
      overview: 'Обзор',
      live: 'Онлайн',
      analytics: 'Анализ',
      homework: 'Задания',
      students: 'Ученики',
      tasks: 'Задания',
      parents: 'Родители',
      users: 'Аккаунты',
      linking: 'Связи',
      stats: 'Статистика',
    },
    modules: {
      exercisesHub: '5 речевых игр',
      tovush: 'Найди звук',
      rasm: 'Назови картинку',
      soz: 'Собери слово',
      gap: 'Составь фразу',
      hikoya: 'Составь рассказ',
      diagnostika: 'Диагностика',
      artikulyatsiya: 'Зеркало и дыхание',
      tezAytish: 'Скороговорки и ритм',
      reja: 'ИИ-план на 14 дней',
      dost: 'Виртуальный друг',
      kutubxona: 'Библиотека',
      aiHelper: 'ИИ Логопед',
    },
    auth: {
      tabLogin: 'По паролю',
      tabOtp: 'Код на Email',
      tabRegister: 'Регистрация',
      tabReset: 'Сброс пароля',
      tabFindEmail: 'Найти Email',
      bootstrapTitle: 'Создать СуперАдмина',
      nameLabel: 'Имя и фамилия',
      emailLabel: 'Email адрес',
      passwordLabel: 'Пароль',
      newPasswordLabel: 'Новый пароль',
      phoneOptional: 'Телефон (необязательно)',
      phoneRequired: 'Номер телефона',
      otpCodeLabel: '6-значный код',
      sendCodeBtn: 'Отправить код на Email',
      verifyAndLoginBtn: 'Войти по коду',
      resetPasswordBtn: 'Обновить пароль',
      findEmailBtn: 'Найти email аккаунта',
      previewCodeLabel: 'Тестовый код',
      serverSettings: 'Адрес сервера',
      backToGuest: 'Продолжить как гость',
    },
  },
  en: {
    tagline: 'Listen. Repeat. Speak. Grow!',
    loadingApp: 'Loading Notiq-Kids...',
    loadingData: 'Loading data...',
    aiAnalyzing: 'AI is analyzing your speech...',
    offlineCached: 'Showing offline cache',
    back: 'Back',
    refresh: 'Refresh',
    save: 'Save',
    cancel: 'Cancel',
    send: 'Send',
    login: 'Sign In',
    register: 'Sign Up',
    logout: 'Sign Out',
    online: 'Live',
    offline: 'Offline',
    reconnecting: 'Connecting...',
    stars: 'stars',
    guestStudent: 'Guest Student',
    roles: {
      superadmin: 'SuperAdmin',
      teacher: 'Therapist',
      parent: 'Parent',
      student: 'Student',
    },
    tabs: {
      home: 'Home',
      talaffuz: 'Speech',
      hikoyalar: 'Stories',
      chat: 'Chat',
      natijalar: 'Results',
      overview: 'Overview',
      live: 'Live',
      analytics: 'Analytics',
      homework: 'Homework',
      students: 'Students',
      tasks: 'Tasks',
      parents: 'Parents',
      users: 'Users',
      linking: 'Linking',
      stats: 'Stats',
    },
    modules: {
      exercisesHub: '5 Speech Games',
      tovush: 'Find Sound',
      rasm: 'Name Picture',
      soz: 'Build Word',
      gap: 'Build Sentence',
      hikoya: 'Build Story',
      diagnostika: 'Diagnostics',
      artikulyatsiya: 'Articulation & Breath',
      tezAytish: 'Twisters & Metronome',
      reja: '14-Day AI Plan',
      dost: 'Virtual Friend',
      kutubxona: 'Library',
      aiHelper: 'AI Tutor',
    },
    auth: {
      tabLogin: 'Password',
      tabOtp: 'Email Code',
      tabRegister: 'Register',
      tabReset: 'Reset Password',
      tabFindEmail: 'Find Email',
      bootstrapTitle: 'Create SuperAdmin',
      nameLabel: 'Full name',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      newPasswordLabel: 'New password',
      phoneOptional: 'Phone number (optional)',
      phoneRequired: 'Phone number',
      otpCodeLabel: '6-digit code',
      sendCodeBtn: 'Send code to Email',
      verifyAndLoginBtn: 'Sign in with code',
      resetPasswordBtn: 'Update password',
      findEmailBtn: 'Find account email',
      previewCodeLabel: 'Preview code',
      serverSettings: 'Server URL',
      backToGuest: 'Continue as guest',
    },
  },
  kaa: {
    tagline: 'Есит. Тәкирарла. Сөйле. Раўажлан!',
    loadingApp: 'Notiq-Kids жүкленбекте...',
    loadingData: 'Мағлыўматлар жүкленбекте...',
    aiAnalyzing: 'AI нутқыңызды талламақта...',
    offlineCached: 'Офлайн кештен көрсетилмекте',
    back: 'Артқа',
    refresh: 'Жаңалаў',
    save: 'Сақлаў',
    cancel: 'Бийкар етиў',
    send: 'Жибериў',
    login: 'Кириў',
    register: 'Дизимнен өтиў',
    logout: 'Шығыў',
    online: 'Жанлы',
    offline: 'Офлайн',
    reconnecting: 'Жалғанбақта...',
    stars: 'жулдыз',
    guestStudent: 'Мийман оқыўшы',
    roles: {
      superadmin: 'СуперАдмин',
      teacher: 'Логопед',
      parent: 'Ата-ана',
      student: 'Оқыўшы',
    },
    tabs: {
      home: 'Бас бет',
      talaffuz: 'Айтылыў',
      hikoyalar: 'Гүрриңлер',
      chat: 'Чат',
      natijalar: 'Нәтийже',
      overview: 'Улыўма',
      live: 'Жанлы',
      analytics: 'Таллаў',
      homework: 'Тапсырма',
      students: 'Оқыўшылар',
      tasks: 'Тапсырма',
      parents: 'Ата-аналар',
      users: 'Есаплар',
      linking: 'Бириктириў',
      stats: 'Статистика',
    },
    modules: {
      exercisesHub: '5 нутқ ойыны',
      tovush: 'Дыбысты тап',
      rasm: 'Сүўретти ата',
      soz: 'Сөз дүз',
      gap: 'Гәп дүз',
      hikoya: 'Гүрриң дүз',
      diagnostika: 'Диагностика',
      artikulyatsiya: 'Артикуляция ҳәм дем',
      tezAytish: 'Жаңылтпаш ҳәм ритм',
      reja: '14 күнлик AI реже',
      dost: 'Виртуал дос',
      kutubxona: 'Китапхана',
      aiHelper: 'AI Логопед',
    },
    auth: {
      tabLogin: 'Пароль менен',
      tabOtp: 'Email код',
      tabRegister: 'Дизимнен өтиў',
      tabReset: 'Пароль тиклеў',
      tabFindEmail: 'Email табыў',
      bootstrapTitle: 'СуперАдмин жаратыў',
      nameLabel: 'Аты ҳәм фамилиясы',
      emailLabel: 'Email мәнзил',
      passwordLabel: 'Пароль',
      newPasswordLabel: 'Жаңа пароль',
      phoneOptional: 'Телефон номери (ықтыярый)',
      phoneRequired: 'Телефон номери',
      otpCodeLabel: '6 санлы код',
      sendCodeBtn: 'Emailға код жибериў',
      verifyAndLoginBtn: 'Код пенен кириў',
      resetPasswordBtn: 'Парольди жаңалаў',
      findEmailBtn: 'Есап emailын табыў',
      previewCodeLabel: 'Сынақ коды',
      serverSettings: 'Сервер мәнзили',
      backToGuest: 'Мийман сыпатында даўам етиў',
    },
  },
};

export const LANGUAGE_OPTIONS: { code: AppLanguage; short: string; label: string }[] = [
  { code: 'uz', short: 'O‘Z', label: 'O‘zbek' },
  { code: 'ru', short: 'РУ', label: 'Русский' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'kaa', short: 'ҚҚ', label: 'Қарақалпақша' },
];

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  dict: MobileDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'uz',
  setLang: () => {},
  dict: MOBILE_LOCALES.uz,
});

export const MobileLanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>('uz');

  useEffect(() => {
    AsyncStorage.getItem(LANG_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'uz' || saved === 'ru' || saved === 'en' || saved === 'kaa') {
          setLangState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    AsyncStorage.setItem(LANG_STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      dict: MOBILE_LOCALES[lang],
    }),
    [lang, setLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useMobileLang(): LanguageContextValue {
  return useContext(LanguageContext);
}
