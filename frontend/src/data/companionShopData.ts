/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AppLanguage } from '../i18n/types';
import type { CompanionSpecies } from '../types';

export interface CompanionSpeciesMeta {
  id: CompanionSpecies;
  emoji: string;
  accentColor: string;
  bodyColor: string;
  bellyColor: string;
  names: Record<AppLanguage, string>;
  cheers: Record<AppLanguage, string[]>;
}

export type ShopItemCategory = 'hat' | 'accessory' | 'background' | 'treat';

export interface CompanionShopItem {
  id: string;
  category: ShopItemCategory;
  emoji: string;
  price: number;
  energyBoost?: number;
  happinessBoost?: number;
  names: Record<AppLanguage, string>;
  bgGradient?: string;
}

export const COMPANION_SPECIES: CompanionSpeciesMeta[] = [
  {
    id: 'lion',
    emoji: '🦁',
    accentColor: '#d97706',
    bodyColor: '#f59e0b',
    bellyColor: '#fef3c7',
    names: {
      uz: 'Shercha Notiq',
      ru: 'Львёнок Диктор',
      en: 'Leo the Speaker',
      kaa: 'Арысланша Шешен',
    },
    cheers: {
      uz: ['R-R-R! Ajoyib gapirayapsan!', 'Bugungi mashqlaring zo‘r chiqdi!', 'Yana bitta yulduzcha yutaylik!'],
      ru: ['Р-Р-Р! Ты говоришь всё чётче!', 'Сегодняшние упражнения супер!', 'Давай заработаем ещё звёздочку!'],
      en: ['Roar! Your speech sounds so clear!', 'Awesome practice today!', 'Let’s earn another star together!'],
      kaa: ['Р-Р-Р! Жүдә анық сөйлеп атырсаң!', 'Бүгинги шынығыўларың зор болды!', 'Және бир жулдызша алайық!'],
    },
  },
  {
    id: 'owl',
    emoji: '🦉',
    accentColor: '#4f46e5',
    bodyColor: '#6366f1',
    bellyColor: '#e0e7ff',
    names: {
      uz: 'Boyo‘g‘li Dono',
      ru: 'Совёнок Умник',
      en: 'Ollie the Wise',
      kaa: 'Байғызша Дана',
    },
    cheers: {
      uz: ['U-u-u! Juda dono va aniq talaffuz!', 'Har kuni mashq qilish seni kuchli qiladi!', 'Sen haqiqiy chempionsan!'],
      ru: ['У-у-у! Какая чёткая дикция!', 'Ежедневная тренировка творит чудеса!', 'Ты настоящий чемпион!'],
      en: ['Hoo-hoo! Brilliant pronunciation!', 'Daily practice makes you super strong!', 'You are a true champion!'],
      kaa: ['У-у-у! Жүдә дана ҳәм анық айтылыў!', 'Ҳәр күнлик шынығыў сени күшли етеди!', 'Сен ҳақыйқый чемпионсаң!'],
    },
  },
  {
    id: 'bunny',
    emoji: '🐰',
    accentColor: '#db2777',
    bodyColor: '#f472b6',
    bellyColor: '#fce7f3',
    names: {
      uz: 'Quyoncha Chaqqon',
      ru: 'Зайка Быстрик',
      en: 'Bella the Bunny',
      kaa: 'Қоянша Шаққан',
    },
    cheers: {
      uz: ['Sakrab-sakrab yangi so‘zlar o‘rganamiz!', 'Nafas mashqi bizni yengil qiladi!', 'Barakalla, do‘stim!'],
      ru: ['Прыг-скок к новым словам!', 'Дыхательная зарядка даёт силы!', 'Молодец, дружок!'],
      en: ['Hop, hop into clear new words!', 'Breathing games give us superpowers!', 'Way to go, friend!'],
      kaa: ['Секирип-секирип жаңа сөзлер үйренемиз!', 'Дем ойыны бизди жеңил қылады!', 'Бәрекелла, достым!'],
    },
  },
  {
    id: 'puppy',
    emoji: '🐶',
    accentColor: '#0284c7',
    bodyColor: '#38bdf8',
    bellyColor: '#e0f2fe',
    names: {
      uz: 'Kuchukcha Do‘st',
      ru: 'Щенок Дружок',
      en: 'Buddy the Pup',
      kaa: 'Күшикше Дос',
    },
    cheers: {
      uz: ['Vov-vov! Ovozing juda chiroyli!', 'Birgalikda tez aytish aytamizmi?', 'Men sendan faxrlanaman!'],
      ru: ['Гав-гав! Твой голос звучит здорово!', 'Споём скороговорку вместе?', 'Я тобой горжусь!'],
      en: ['Woof! Your voice sounds awesome!', 'Ready for a fun tongue twister?', 'I am so proud of you!'],
      kaa: ['Ўаў-ўаў! Даўысың жүдә шырайлы!', 'Бирге жаңылтпаш айтамыз ба?', 'Мен сениң менен мақтанаман!'],
    },
  },
];

export const COMPANION_SHOP_ITEMS: CompanionShopItem[] = [
  // Hats
  {
    id: 'hat-crown',
    category: 'hat',
    emoji: '👑',
    price: 25,
    names: { uz: 'Oltin toj', ru: 'Золотая корона', en: 'Golden Crown', kaa: 'Алтын таж' },
  },
  {
    id: 'hat-wizard',
    category: 'hat',
    emoji: '🎩',
    price: 20,
    names: { uz: 'Sehrgar shlyapasi', ru: 'Шляпа волшебника', en: 'Magic Top Hat', kaa: 'Сыйқыршы қалпағы' },
  },
  {
    id: 'hat-cap',
    category: 'hat',
    emoji: '🧢',
    price: 15,
    names: { uz: 'Sport kepkasi', ru: 'Спортивная кепка', en: 'Sporty Cap', kaa: 'Спорт кепкасы' },
  },
  {
    id: 'hat-grad',
    category: 'hat',
    emoji: '🎓',
    price: 30,
    names: { uz: 'Notiq akademigi', ru: 'Шапочка учёного', en: 'Scholar Cap', kaa: 'Академик қалпағы' },
  },
  // Accessories
  {
    id: 'acc-glasses',
    category: 'accessory',
    emoji: '🕶️',
    price: 15,
    names: { uz: 'Yulduz ko‘zoynak', ru: 'Звёздные очки', en: 'Star Shades', kaa: 'Жулдыз көзәйнек' },
  },
  {
    id: 'acc-headphones',
    category: 'accessory',
    emoji: '🎧',
    price: 20,
    names: { uz: 'Musiqa quloqchin', ru: 'Наушники', en: 'Studio Headphones', kaa: 'Қулақшын' },
  },
  {
    id: 'acc-scarf',
    category: 'accessory',
    emoji: '🧣',
    price: 15,
    names: { uz: 'Issiq sharf', ru: 'Уютный шарф', en: 'Cozy Scarf', kaa: 'Жылы шарф' },
  },
  {
    id: 'acc-medal',
    category: 'accessory',
    emoji: '🏅',
    price: 35,
    names: { uz: 'Chempion medali', ru: 'Медаль чемпиона', en: 'Champion Medal', kaa: 'Чемпион медалы' },
  },
  // Backgrounds
  {
    id: 'bg-meadow',
    category: 'background',
    emoji: '🌻',
    price: 0,
    bgGradient: 'from-emerald-100 via-lime-50 to-amber-100',
    names: { uz: 'Quyoshli o‘tloq', ru: 'Солнечная поляна', en: 'Sunny Meadow', kaa: 'Қуяшлы жайлаў' },
  },
  {
    id: 'bg-space',
    category: 'background',
    emoji: '🌌',
    price: 30,
    bgGradient: 'from-indigo-900 via-violet-800 to-sky-900',
    names: { uz: 'Kosmos sarguzashti', ru: 'Космос', en: 'Cosmic Galaxy', kaa: 'Космос әлеми' },
  },
  {
    id: 'bg-ocean',
    category: 'background',
    emoji: '🏖️',
    price: 25,
    bgGradient: 'from-sky-200 via-cyan-100 to-amber-100',
    names: { uz: 'Moviy sohil', ru: 'Морской берег', en: 'Ocean Beach', kaa: 'Көк жаға' },
  },
  {
    id: 'bg-rainbow',
    category: 'background',
    emoji: '🌈',
    price: 35,
    bgGradient: 'from-rose-100 via-amber-100 to-sky-100',
    names: { uz: 'Kamalak bog‘i', ru: 'Радужный сад', en: 'Rainbow Garden', kaa: 'Айқора бағы' },
  },
  // Treats (consumable)
  {
    id: 'treat-apple',
    category: 'treat',
    emoji: '🍎',
    price: 5,
    energyBoost: 15,
    happinessBoost: 10,
    names: { uz: 'Qizil olma', ru: 'Сладкое яблоко', en: 'Crisp Apple', kaa: 'Қызыл алма' },
  },
  {
    id: 'treat-honey',
    category: 'treat',
    emoji: '🍯',
    price: 10,
    energyBoost: 25,
    happinessBoost: 20,
    names: { uz: 'Shirin asal', ru: 'Вкусный мёд', en: 'Golden Honey', kaa: 'Тәтли пал' },
  },
  {
    id: 'treat-cake',
    category: 'treat',
    emoji: '🧁',
    price: 15,
    energyBoost: 35,
    happinessBoost: 30,
    names: { uz: 'Bayram keksi', ru: 'Праздничный кекс', en: 'Party Cupcake', kaa: 'Байрам кекси' },
  },
];
