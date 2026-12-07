/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PronunciationExercise, PronunciationLevel } from '../../types';
import { AppLanguage } from '../../i18n/types';

export interface ArticulationGroupMeta {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  color: string;
}

export interface TargetSoundMeta {
  sound: string;
  title: string;
  color: string;
  icon: string;
  description: string;
  groupId: string;
}

/**
 * Compact item format for authoring rich 8-stage pronunciation banks:
 * [wordOrPhrase, emoji, syllables?, sentenceContext?, customPrompt?]
 */
export type CompactExerciseTuple = [
  wordOrPhrase: string,
  emoji: string,
  syllables?: string[],
  sentenceContext?: string,
  customPrompt?: string,
];

export interface CompactSoundBank {
  sound: string;
  groupId: string;
  title: string;
  color: string;
  icon: string;
  description: string;
  phoneticHint: string;
  levels: Record<PronunciationLevel, [CompactExerciseTuple, CompactExerciseTuple, CompactExerciseTuple]>;
}

export const ARTICULATION_GROUPS_BY_LANG: Record<AppLanguage, ArticulationGroupMeta[]> = {
  uz: [
    {
      id: 'uz-sonor',
      title: 'Sonor tovushlar',
      shortTitle: 'Sonorlar',
      description: 'Titroq R va yon L tovushlari (rotatsizm va lambdatsizm)',
      color: '#e11d48',
    },
    {
      id: 'uz-fricative',
      title: 'Hushtak va shovqinli',
      shortTitle: 'Hushtak / Shovqinli',
      description: 'Hushtakli S va shitirlovchi SH tovushlarini farqlash',
      color: '#0284c7',
    },
    {
      id: 'uz-affricate',
      title: 'Qorishiq va chuqur',
      shortTitle: 'Qorishiq / Chuqur',
      description: 'Afrikata CH va chuqur til orqa Q tovushlari',
      color: '#7c3aed',
    },
  ],
  ru: [
    {
      id: 'ru-sonor',
      title: 'Сонорные (Р, Рь, Л, Ль)',
      shortTitle: 'Сонорные',
      description: 'Вибрация кончика языка (ротацизм) и твёрдый/мягкий Л (ламбдацизм)',
      color: '#e11d48',
    },
    {
      id: 'ru-whistle',
      title: 'Свистящие (С, Сь, З, Зь, Ц)',
      shortTitle: 'Свистящие',
      description: 'Коррекция сигматизма, мягкие пары и составной звук Ц [тс]',
      color: '#0284c7',
    },
    {
      id: 'ru-hush',
      title: 'Шипящие (Ш, Ж, Ч, Щ)',
      shortTitle: 'Шипящие',
      description: 'Твёрдые Ш, Ж и мягкие Ч, долгий Щ в слогах и словах',
      color: '#d97706',
    },
    {
      id: 'ru-velar',
      title: 'Заднеязычные и гласный Ы',
      shortTitle: 'Заднеязычные и Ы',
      description: 'Глубокие звуки К, Г, Х, твёрдость/мягкость и гласный Ы',
      color: '#7c3aed',
    },
  ],
  en: [
    {
      id: 'en-interdental',
      title: 'Interdental (TH)',
      shortTitle: 'Interdental TH',
      description: 'Voiceless /θ/ (think) and voiced /ð/ (this) between teeth',
      color: '#e11d48',
    },
    {
      id: 'en-rhotic',
      title: 'English R (/ɹ/)',
      shortTitle: 'English R',
      description: 'Bunched/retroflex R without lip rounding (rabbit vs wabbit)',
      color: '#d97706',
    },
    {
      id: 'en-lateral',
      title: 'Light & Dark L (/l/)',
      shortTitle: 'Light & Dark L',
      description: 'Clear initial L and final dark L in words like ball and milk',
      color: '#059669',
    },
    {
      id: 'en-sibilants',
      title: 'Sibilants & Affricates',
      shortTitle: 'S, Z, SH, ZH, CH, J',
      description: 'Crisp S, Z, SH (/ʃ/), ZH (/ʒ/), CH (/tʃ/), and J (/dʒ/) airflow',
      color: '#0284c7',
    },
    {
      id: 'en-nasal-lip',
      title: 'Nasal & Lip (NG, W, V)',
      shortTitle: 'NG, W & V',
      description: 'Velar nasal NG (/ŋ/) plus clear W (/w/) vs V (/v/) distinction',
      color: '#7c3aed',
    },
  ],
  kaa: [
    {
      id: 'kaa-sonor',
      title: 'Сонор дыбыслар (Р, Л)',
      shortTitle: 'Сонорлар',
      description: 'Ең көп ушырасатуғын титреўик Р ҳәм жанлық Л дыбыслары',
      color: '#e11d48',
    },
    {
      id: 'kaa-sibilants',
      title: 'Ысқырық ҳәм шыжылдақ (С, З, Ш, Ж, Ч)',
      shortTitle: 'Ысқырық-шыжылдақ',
      description: 'С ҳәм Ш алмасыўын дүзетиў, З, Ж ҳәм Ч дыбысларын анық айтыў',
      color: '#0284c7',
    },
    {
      id: 'kaa-velar',
      title: 'Терең тил арты ҳәм көмей (Қ, Ғ, Х, Ҳ)',
      shortTitle: 'Терең Қ, Ғ, Х, Ҳ',
      description: 'К ҳәм Г менен алмастырмастан Қ, Ғ, Х, Ҳ дыбысларын таза шығарыў',
      color: '#d97706',
    },
    {
      id: 'kaa-nasal',
      title: 'Тил арты мурын дыбысы (Ң)',
      shortTitle: 'Мурын Ң',
      description: '«Таң», «аң», «қоңыраў» сөзлериндеги Ң дыбысын Н дан ажыратыў',
      color: '#059669',
    },
    {
      id: 'kaa-vowels',
      title: 'Өзине тән унлылар (Ә, Ө, Ү, Ы)',
      shortTitle: 'Унлылар Ә, Ө, Ү, Ы',
      description: 'Фонематикалық еситиў ҳәм артикуляция анықлығын талап етиўши унлылар',
      color: '#7c3aed',
    },
  ],
};

export const LEVEL_TITLES_BY_LANG: Record<AppLanguage, Record<PronunciationLevel, string>> = {
  uz: {
    1: '1-bosqich: Faqat tovush',
    2: '2-bosqich: Tovush + unli',
    3: '3-bosqich: So‘z boshida',
    4: '4-bosqich: So‘z o‘rtasida',
    5: '5-bosqich: So‘z oxirida',
    6: '6-bosqich: So‘z birikmalari',
    7: '7-bosqich: Qisqa gaplar',
    8: '8-bosqich: Tez aytishlar',
  },
  ru: {
    1: 'Этап 1: Изолированный звук',
    2: 'Этап 2: Открытые слоги',
    3: 'Этап 3: Звук в начале слова',
    4: 'Этап 4: Звук в середине слова',
    5: 'Этап 5: Звук в конце слова',
    6: 'Этап 6: Словосочетания',
    7: 'Этап 7: Короткие предложения',
    8: 'Этап 8: Скороговорки',
  },
  en: {
    1: 'Stage 1: Isolated Sound',
    2: 'Stage 2: Open Syllables',
    3: 'Stage 3: Beginning of Word',
    4: 'Stage 4: Middle of Word',
    5: 'Stage 5: End of Word',
    6: 'Stage 6: Short Phrases',
    7: 'Stage 7: Short Sentences',
    8: 'Stage 8: Tongue Twisters',
  },
  kaa: {
    1: '1-басқыш: Тек дыбыс',
    2: '2-басқыш: Ашық буўынлар',
    3: '3-басқыш: Сөз басында',
    4: '4-басқыш: Сөз ортасында',
    5: '5-басқыш: Сөз ақырында',
    6: '6-басқыш: Сөз дизбеклери',
    7: '7-басқыш: Қысқа гәплер',
    8: '8-басқыш: Жаңылтпашлар',
  },
};

export function extractTargetSoundsMeta(banks: CompactSoundBank[]): TargetSoundMeta[] {
  return banks.map((b) => ({
    sound: b.sound,
    title: b.title,
    color: b.color,
    icon: b.icon,
    description: b.description,
    groupId: b.groupId,
  }));
}

export function expandCompactSoundBanks(
  lang: AppLanguage,
  banks: CompactSoundBank[]
): PronunciationExercise[] {
  const result: PronunciationExercise[] = [];
  const levelTitles = LEVEL_TITLES_BY_LANG[lang];

  for (const bank of banks) {
    const safeIdKey = bank.sound.toLowerCase().replace(/[^a-z0-9а-яёқғңҳўәөүыь]/gi, '');
    for (const lvl of [1, 2, 3, 4, 5, 6, 7, 8] as PronunciationLevel[]) {
      const items = bank.levels[lvl];
      items.forEach((tuple, idx) => {
        const [wordOrPhrase, emoji, syllables, sentenceContext, customPrompt] = tuple;
        result.push({
          id: `${lang}-${safeIdKey}-l${lvl}-${idx + 1}`,
          targetSound: bank.sound,
          level: lvl,
          levelTitle: levelTitles[lvl],
          prompt: customPrompt || wordOrPhrase,
          emoji,
          wordOrPhrase,
          syllables,
          phoneticHint: bank.phoneticHint,
          stage: lvl <= 4 ? 1 : 2,
          sentenceContext,
          difficulty: lvl <= 3 ? 'boshlangich' : lvl <= 6 ? 'orta' : 'yuqori',
        });
      });
    }
  }

  return result;
}
