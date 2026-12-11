'use client';

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  FlaskConical,
  Mic,
  Play,
  Repeat,
  Search,
  Sparkles,
  Stethoscope,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../i18n/types';
import type { ViewMode } from '../../types';
import type { CourseLinkedExerciseView } from '../../services/coursesApi';
import { CourseExerciseSandboxModal } from './CourseExerciseSandboxModal';

export type ExerciseCategory = 'articulation' | 'sounds_words' | 'sentences_stories' | 'rhythm_diag';

export interface NotiqExerciseCatalogItem {
  value: CourseLinkedExerciseView;
  category: ExerciseCategory;
  recommendedDurationMin: number;
  supportsSound: boolean;
  labels: Record<AppLanguage, string>;
  descriptions: Record<AppLanguage, string>;
  samplePrompt: Record<AppLanguage, string>;
  sampleWords: Record<string, string[]>;
}

export const NOTIQ_EXERCISE_CATALOG: NotiqExerciseCatalogItem[] = [
  {
    value: 'artikulyatsiya',
    category: 'articulation',
    recommendedDurationMin: 10,
    supportsSound: true,
    labels: {
      uz: 'Artikulyatsiya oynasi',
      ru: 'Артикуляционное зеркало',
      en: 'Articulation Mirror',
      kaa: 'Артикуляция айнасы',
    },
    descriptions: {
      uz: 'Til va lab mushaklarini tayyorlash uchun kamera oynali artikulyatsiya mashqlari.',
      ru: 'Упражнения для мышц языка и губ с интерактивным зеркалом.',
      en: 'Camera-assisted tongue and lip warm-up exercises before sound production.',
      kaa: 'Тил ҳәм ерин булшық етлерин таярлаў ушын интерактив айна шынығыўлары.',
    },
    samplePrompt: {
      uz: '«Otcha», «Qo‘ziqorincha» va «Belanchak» mashqlarini har birini 5 martadan bajaring.',
      ru: 'Выполните упражнения «Лошадка», «Грибок» и «Качели» по 5 повторений.',
      en: 'Practice Horse Click, Mushroom, and Swing tongue drills for 5 reps each.',
      kaa: '«Атша», «Қозықарын» ҳәм «Әлпишек» шынығыўларын 5 мәртеден орынлаң.',
    },
    sampleWords: {
      ALL: ['Otcha', 'Qo‘ziqorin', 'Belanchak'],
      R: ['Motorcha', 'Baraban', 'Otcha'],
      L: ['Belanchak', 'Piyola', 'Paroxod'],
      S: ['Tabassum', 'Quvur', 'Shabada'],
      SH: ['Piyola', 'Iloncha', 'Shamol'],
      CH: ['Qoshiqcha', 'Poyezd', 'Chigirtka'],
      Q: ['Tomoq mashqi', 'G‘ozcha', 'Qarg‘a'],
    },
  },
  {
    value: 'talaffuz',
    category: 'articulation',
    recommendedDurationMin: 15,
    supportsSound: true,
    labels: {
      uz: 'Talaffuz trenajyori',
      ru: 'Тренажёр звуков',
      en: 'Pronunciation Trainer',
      kaa: 'Айтылыў тренажёры',
    },
    descriptions: {
      uz: '8 bosqichli ovozli talaffuz mashg‘uloti — bo‘g‘in, so‘z va gaplarda aniqlik tahlili bilan.',
      ru: '8-этапный голосовой тренажёр с оценкой точности в слогах, словах и фразах.',
      en: '8-stage voice pronunciation coach with real-time accuracy scoring.',
      kaa: '8 басқышлы даўыслы айтылыў тренажёры — буўын ҳәм сөзлерде анықлық баҳасы менен.',
    },
    samplePrompt: {
      uz: 'Mikrofonga aniq talaffuz qiling va 80%+ aniqlik bilan keyingi bosqichga o‘ting.',
      ru: 'Произнесите чётко в микрофон и наберите от 80% точности для перехода.',
      en: 'Speak clearly into the microphone and reach 80%+ accuracy to advance.',
      kaa: 'Микрофонға анық айтың ҳәм 80%+ анықлық пенен кейинги басқышқа өтиң.',
    },
    sampleWords: {
      ALL: ['Ra-ro-ru', 'La-lo-lu', 'Sa-so-su'],
      R: ['Ra-ro-ru', 'Rasm', 'Traktor', 'Arava'],
      L: ['La-lo-lu', 'Lola', 'Olma', 'Bolta'],
      S: ['Sa-so-su', 'Soat', 'Savatcha', 'Osmon'],
      SH: ['Sha-sho-shu', 'Shamol', 'Shokolad', 'Qush'],
      CH: ['Cha-cho-chu', 'Choynak', 'Chiroq', 'Qaldirg‘och'],
      Q: ['Qa-qo-qu', 'Qalam', 'Quyosh', 'Qayiq'],
    },
  },
  {
    value: 'tovush',
    category: 'sounds_words',
    recommendedDurationMin: 10,
    supportsSound: true,
    labels: {
      uz: 'Tovushni top',
      ru: 'Найди звук',
      en: 'Find the Sound',
      kaa: 'Сести тап',
    },
    descriptions: {
      uz: 'Fonematik eshitishni rivojlantirish: so‘z boshi, o‘rtasi va oxirida tovushni ajratish.',
      ru: 'Развитие фонематического слуха: поиск звука в начале, середине и конце слова.',
      en: 'Phonemic awareness drill identifying target sounds across word positions.',
      kaa: 'Фонематикалық еситиўди раўажландырыў: сөздеги сести ажыратыў.',
    },
    samplePrompt: {
      uz: 'Berilgan rasmlar orasidan maqsadli tovush qatnashgan so‘zlarni eshitib tanlang.',
      ru: 'Прослушайте и выберите картинки, в названии которых есть целевой звук.',
      en: 'Listen carefully and select every picture containing the target sound.',
      kaa: 'Берилген сүўретлер ишинен мақсетли сес қатнасқан сөзлерди таңлаң.',
    },
    sampleWords: {
      ALL: ['Archa', 'Olma', 'Soat'],
      R: ['Archa', 'Bodom', 'Robot'],
      L: ['Lola', 'Kapalak', 'Fil'],
      S: ['Savat', 'Sabzi', 'Soat'],
      SH: ['Shapka', 'Mushuk', 'Shahar'],
      CH: ['Chumoli', 'Qoshiq', 'Choy'],
      Q: ['Qush', 'Qor', 'Qovun'],
    },
  },
  {
    value: 'rasm',
    category: 'sounds_words',
    recommendedDurationMin: 12,
    supportsSound: true,
    labels: {
      uz: 'Rasmini nomla',
      ru: 'Назови картинку',
      en: 'Name the Picture',
      kaa: 'Сүўретти ата',
    },
    descriptions: {
      uz: 'Lug‘at boyligini oshirish va ko‘rgazmali kartochkalar orqali to‘g‘ri nomlash mashqi.',
      ru: 'Пополнение словарного запаса и чёткое называние предметов по карточкам.',
      en: 'Visual flashcard vocabulary naming with clear articulation focus.',
      kaa: 'Сөзлик байлығын арттырыў ҳәм көрнекли карточкалар арқалы атаў.',
    },
    samplePrompt: {
      uz: 'Har bir rasmni baland ovozda, shoshilmasdan va aniq talaffuz bilan nomlang.',
      ru: 'Назовите каждую картинку вслух, спокойно и с чёткой артикуляцией.',
      en: 'Name each visual card aloud slowly with crisp articulation.',
      kaa: 'Ҳәр бир сүўретти бәлент даўыста, асықпастан ҳәм анық айтып атаң.',
    },
    sampleWords: {
      ALL: ['Quyosh', 'Daraxt', 'Kitob'],
      R: ['Raketa', 'Ruchka', 'Tarvuz'],
      L: ['Lampochka', 'Laylak', 'Baliq'],
      S: ['Samolyot', 'Sichqon', 'Sumka'],
      SH: ['Sher', 'Sharf', 'Mashina'],
      CH: ['Choynak', 'Chana', 'Chiroq'],
      Q: ['Qaychi', 'Qulupnay', 'Qalam'],
    },
  },
  {
    value: 'soz',
    category: 'sounds_words',
    recommendedDurationMin: 15,
    supportsSound: true,
    labels: {
      uz: 'So‘zni tuz',
      ru: 'Собери слово',
      en: 'Build the Word',
      kaa: 'Сөзди дүз',
    },
    descriptions: {
      uz: 'Harf va bo‘g‘inlardan so‘z yig‘ish, o‘qish hamda avtomatlashtirish o‘yini.',
      ru: 'Сборка слов из букв и слогов для закрепления звуков и чтения.',
      en: 'Syllable and letter word-building game for sound automation.',
      kaa: 'Ҳәрип ҳәм буўынлардан сөз дүзиў ҳәм беккемлеў ойыны.',
    },
    samplePrompt: {
      uz: 'Bo‘g‘inlarni to‘g‘ri tartibda qo‘yib so‘z hosil qiling va 3 marta qayta ayting.',
      ru: 'Сложите слово из слогов в правильном порядке и повторите его 3 раза.',
      en: 'Arrange syllables to form the word and repeat it clearly 3 times.',
      kaa: 'Буўынларды дурыс тәртипте қойып сөз дүзиң ҳәм 3 мәрте қайталаң.',
    },
    sampleWords: {
      ALL: ['BO-LA', 'KI-TOB', 'OL-MA'],
      R: ['RO-BOT', 'A-RA-VA', 'KA-RAM'],
      L: ['LO-LA', 'BA-LIQ', 'OL-MA'],
      S: ['SO-AT', 'SA-VAT', 'AS-AL'],
      SH: ['SHA-MOL', 'MU-SHUK', 'O-SH'],
      CH: ['CHOY-NAK', 'CHI-ROQ', 'KU-CHUK'],
      Q: ['QA-LAM', 'QU-YOSH', 'QA-YIQ'],
    },
  },
  {
    value: 'gap',
    category: 'sentences_stories',
    recommendedDurationMin: 15,
    supportsSound: true,
    labels: {
      uz: 'Gap tuz',
      ru: 'Составь предложение',
      en: 'Build a Sentence',
      kaa: 'Гәп дүз',
    },
    descriptions: {
      uz: 'Bog‘lanishli nutq va grammatik to‘g‘ri gap tuzish ko‘nikmasini mustahkamlash.',
      ru: 'Формирование связной речи и грамматически правильных предложений.',
      en: 'Guided sentence construction for fluent connected speech.',
      kaa: 'Байланыслы сөйлеў ҳәм дурыс гәп дүзиў көнликпесин беккемлеў.',
    },
    samplePrompt: {
      uz: 'So‘z kartochkalaridan to‘liq gap tuzing va ravon ohangda o‘qib bering.',
      ru: 'Составьте цельное предложение из карточек и плавно прочитайте его.',
      en: 'Combine the word cards into a full sentence and read it fluently.',
      kaa: 'Сөз карточкаларынан толық гәп дүзиң ҳәм раўан оқып бериң.',
    },
    sampleWords: {
      ALL: ['Bola kitob o‘qiyapti.', 'Quyosh charaqlab turibdi.'],
      R: ['Rustam rasm chizyapti.', 'Traktor dalada yuryapti.'],
      L: ['Lola olma terdi.', 'Laylak osmonga uchdi.'],
      S: ['Sardor soat sovg‘a oldi.', 'Savatda sabzi bor.'],
      SH: ['Shamol barglarni uchirdi.', 'Shirin shokolad mazali.'],
      CH: ['Chiroq yorug‘ yonyapti.', 'Chumoli don tashiyapti.'],
      Q: ['Qushcha bog‘da sayrayapti.', 'Qalam bilan rasm chizdik.'],
    },
  },
  {
    value: 'hikoya',
    category: 'sentences_stories',
    recommendedDurationMin: 20,
    supportsSound: false,
    labels: {
      uz: 'Hikoya tuz',
      ru: 'Составь рассказ',
      en: 'Create a Story',
      kaa: 'Ертек дүз',
    },
    descriptions: {
      uz: 'Syujetli rasmlar ketma-ketligi asosida izchil hikoya so‘zlash mashg‘uloti.',
      ru: 'Составление последовательного рассказа по серии сюжетных картинок.',
      en: 'Sequential picture storytelling for narrative speech development.',
      kaa: 'Сюжетли сүўретлер тизбеги тийкарында изшил гүрриң дүзиў.',
    },
    samplePrompt: {
      uz: '4 ta voqea rasmini tartiblab, boshi, o‘rtasi va yakuni bor qisqa hikoya aytib bering.',
      ru: 'Расположите 4 картинки по порядку и расскажите историю с началом и концовкой.',
      en: 'Order the 4 scene cards and narrate a short beginning-middle-end story.',
      kaa: '4 ўақыя сүўретин тәртиплеп, қысқа ертек айтып бериң.',
    },
    sampleWords: {
      ALL: ['Ertalabki sayr', 'Bog‘dagi do‘stlar', 'Kuchukcha sarguzashti'],
    },
  },
  {
    value: 'hikoyachalar',
    category: 'sentences_stories',
    recommendedDurationMin: 15,
    supportsSound: false,
    labels: {
      uz: 'Audio hikoyachalar',
      ru: 'Аудиосказки',
      en: 'Audio Stories',
      kaa: 'Аудио ертеклер',
    },
    descriptions: {
      uz: 'Tinglab tushunish, ohang va qayta hikoya qilish uchun ovozli ertaklar to‘plami.',
      ru: 'Коллекция аудиосказок для развития слухового внимания и пересказа.',
      en: 'Narrated children’s stories for listening comprehension and retelling.',
      kaa: 'Тыңлап түсиниў ҳәм қайта айтып бериў ушын аудио ертеклер топламы.',
    },
    samplePrompt: {
      uz: 'Audio hikoyani tinglang va 3 ta asosiy savolga to‘liq gap bilan javob bering.',
      ru: 'Прослушайте аудиосказку и ответьте полными предложениями на 3 вопроса.',
      en: 'Listen to the audio story and answer 3 comprehension questions aloud.',
      kaa: 'Аудио ертекти тыңлаң ҳәм 3 тийкарғы сораўға толық гәп пенен жуўап бериң.',
    },
    sampleWords: {
      ALL: ['Aqlli quyoncha', 'Do‘stona tipratikan', 'Sehrli bog‘'],
    },
  },
  {
    value: 'tez_aytish',
    category: 'rhythm_diag',
    recommendedDurationMin: 12,
    supportsSound: true,
    labels: {
      uz: 'Tez aytishlar va metronom',
      ru: 'Скороговорки и метроном',
      en: 'Tongue Twisters & Metronome',
      kaa: 'Жаңылтпашлар ҳәм метроном',
    },
    descriptions: {
      uz: 'Nutq sur’ati, nafas ritmi va diksiyani metronom yordamida ravonlashtirish.',
      ru: 'Развитие дикции, темпа речи и речевого дыхания с ритм-метрономом.',
      en: 'Speech rhythm, breath pacing, and diction practice with a live metronome.',
      kaa: 'Сөйлеў пәти, дем ритми ҳәм дикцияны метроном жәрдеминде раўанластырыў.',
    },
    samplePrompt: {
      uz: 'Metronomni 70 BPM da yoqib, tez aytishni avval sekin, so‘ng ravon tezlikda takrorlang.',
      ru: 'Включите метроном на 70 BPM и произнесите скороговорку плавно по слогам.',
      en: 'Set the metronome to 70 BPM and speak each syllable evenly on the beat.',
      kaa: 'Метрономды 70 BPM да қосып, жаңылтпашты әсте ҳәм раўан қайталаң.',
    },
    sampleWords: {
      ALL: ['70 BPM ritm', 'Nafas nazorati', 'Diksiya'],
      R: ['Rahim rasm chizdi, Rano rang berdi.'],
      L: ['Lola lobar lolalarni terdi.'],
      S: ['Sardor savatda sariq sabzi soldi.'],
      SH: ['Shamol shoxlarni shitirlatib shoshdi.'],
      CH: ['Chumoli chiroyli choynak yonida chopdi.'],
      Q: ['Qora qarg‘a qorli qirda qag‘illadi.'],
    },
  },
  {
    value: 'diagnostika',
    category: 'rhythm_diag',
    recommendedDurationMin: 20,
    supportsSound: false,
    labels: {
      uz: 'Logopedik diagnostika',
      ru: 'Диагностика речи',
      en: 'Speech Diagnostic',
      kaa: 'Логопедиялық диагностика',
    },
    descriptions: {
      uz: 'Kurs boshida va yakunida 5 ta nutq ko‘nikmasini kompleks baholash testi.',
      ru: 'Комплексная оценка 5 речевых навыков на старте и финише курса.',
      en: 'Baseline and exit speech assessment across 5 core clinical areas.',
      kaa: 'Курс басында ҳәм жуўмағында 5 сөйлеў көнликпесин комплексли баҳалаў.',
    },
    samplePrompt: {
      uz: 'O‘quvchining boshlang‘ich yoki yakuniy nutq profilini tekshirib natijani saqlang.',
      ru: 'Проведите стартовую или итоговую проверку речи ученика и сохраните профиль.',
      en: 'Run the baseline or exit speech check to measure course improvement.',
      kaa: 'Оқыўшының баслаўыш ямаса жуўмақлаўшы сөйлеў профилин тексерип сақлаң.',
    },
    sampleWords: {
      ALL: ['Talaffuz', 'Fonematik eshitish', 'Lug‘at', 'Bog‘lanishli nutq'],
    },
  },
];

export function findNotiqExercise(view?: string): NotiqExerciseCatalogItem | undefined {
  if (!view) return undefined;
  return NOTIQ_EXERCISE_CATALOG.find((item) => item.value === view);
}

const SOUNDS_OPTIONS = ['ALL', 'R', 'L', 'S', 'SH', 'CH', 'Q'];

const ACCURACY_PRESETS = [70, 80, 85, 90, 95];
const REPS_PRESETS = [3, 5, 8, 10];

const PICKER_COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    catAll: string;
    catArticulation: string;
    catSoundsWords: string;
    catSentencesStories: string;
    catRhythmDiag: string;
    soundLabel: string;
    allSounds: string;
    accuracyLabel: string;
    repsLabel: string;
    repsUnit: string;
    testModeTitle: string;
    sampleInstruction: string;
    sampleMaterial: string;
    recommendedTime: string;
    minUnit: string;
    nextSample: string;
    tryLiveBtn: string;
    tryLiveHint: string;
    applyBtn: string;
    clearLinkBtn: string;
    cancelBtn: string;
    selectedTag: string;
    selectHint: string;
  }
> = {
  uz: {
    title: 'Notiq-Kids mashqlar kutubxonasi',
    subtitle: 'Darsga mos interaktiv mashq, maqsadli tovush, aniqlik va takrorlash mezonini tanlang hamda shu yerda jonli sinab ko‘ring.',
    searchPlaceholder: 'Mashq nomi yoki vazifasi bo‘yicha qidirish...',
    catAll: 'Barchasi (10)',
    catArticulation: 'Artikulyatsiya va talaffuz',
    catSoundsWords: 'Tovush va so‘z',
    catSentencesStories: 'Gap va hikoya',
    catRhythmDiag: 'Ritm va diagnostika',
    soundLabel: 'Maqsadli tovush',
    allSounds: 'Barcha tovushlar',
    accuracyLabel: 'Maqsadli aniqlik (%)',
    repsLabel: 'Takrorlash soni',
    repsUnit: 'marta',
    testModeTitle: 'Mashq sozlamalari va jonli sinov',
    sampleInstruction: 'O‘quvchiga beriladigan ko‘rsatma',
    sampleMaterial: 'Namuna mashq materiallari',
    recommendedTime: 'Tavsiya etilgan vaqt',
    minUnit: 'daq',
    nextSample: 'Keyingi',
    tryLiveBtn: 'Shu yerda jonli sinash',
    tryLiveHint: 'Kursdan chiqmasdan haqiqiy mashqni sinov rejimida ishga tushiradi',
    applyBtn: 'Darsga ulash',
    clearLinkBtn: 'Ulanishni uzish',
    cancelBtn: 'Bekor qilish',
    selectedTag: 'Tanlangan',
    selectHint: 'Sinov oynasida ko‘rish uchun chapdagi mashqlardan birini tanlang.',
  },
  ru: {
    title: 'Библиотека упражнений Notiq-Kids',
    subtitle: 'Выберите интерактивный тренажёр, целевой звук, порог точности и число повторений, затем проверьте вживую.',
    searchPlaceholder: 'Поиск по названию или навыку...',
    catAll: 'Все (10)',
    catArticulation: 'Артикуляция и звуки',
    catSoundsWords: 'Звук и слово',
    catSentencesStories: 'Фразы и рассказы',
    catRhythmDiag: 'Ритм и диагностика',
    soundLabel: 'Целевой звук',
    allSounds: 'Все звуки',
    accuracyLabel: 'Целевая точность (%)',
    repsLabel: 'Повторения',
    repsUnit: 'раз',
    testModeTitle: 'Настройки и живая проверка',
    sampleInstruction: 'Инструкция для ученика',
    sampleMaterial: 'Примеры речевого материала',
    recommendedTime: 'Рекомендуемое время',
    minUnit: 'мин',
    nextSample: 'Далее',
    tryLiveBtn: 'Проверить вживую здесь',
    tryLiveHint: 'Запустит реальный тренажёр в окне без выхода из курса',
    applyBtn: 'Привязать к уроку',
    clearLinkBtn: 'Убрать привязку',
    cancelBtn: 'Отмена',
    selectedTag: 'Выбрано',
    selectHint: 'Выберите упражнение слева для настройки и проверки.',
  },
  en: {
    title: 'Notiq-Kids Exercise Library',
    subtitle: 'Select an interactive speech module, configure target sound, accuracy & reps goals, and test live in-place.',
    searchPlaceholder: 'Search exercise by title or skill...',
    catAll: 'All (10)',
    catArticulation: 'Articulation & Speech',
    catSoundsWords: 'Sounds & Words',
    catSentencesStories: 'Sentences & Stories',
    catRhythmDiag: 'Rhythm & Diagnostic',
    soundLabel: 'Target Sound',
    allSounds: 'All sounds',
    accuracyLabel: 'Target Accuracy (%)',
    repsLabel: 'Target Repetitions',
    repsUnit: 'reps',
    testModeTitle: 'Exercise Config & Live Test',
    sampleInstruction: 'Learner Prompt',
    sampleMaterial: 'Sample Practice Material',
    recommendedTime: 'Recommended Duration',
    minUnit: 'min',
    nextSample: 'Next',
    tryLiveBtn: 'Test Live In-Place',
    tryLiveHint: 'Launches the real interactive module in a sandbox without leaving the course',
    applyBtn: 'Link to Lesson',
    clearLinkBtn: 'Unlink Exercise',
    cancelBtn: 'Cancel',
    selectedTag: 'Selected',
    selectHint: 'Select an exercise on the left to inspect and test it.',
  },
  kaa: {
    title: 'Notiq-Kids шынығыўлар китапханасы',
    subtitle: 'Сабаққа сәйкес интерактив шынығыў, сес, анықлық ҳәм қайталаў санын белгилеп, усы жерде жанлы сынаң.',
    searchPlaceholder: 'Шынығыў аты бойынша излеў...',
    catAll: 'Барлығы (10)',
    catArticulation: 'Артикуляция ҳәм айтылыў',
    catSoundsWords: 'Сес ҳәм сөз',
    catSentencesStories: 'Гәп ҳәм ертек',
    catRhythmDiag: 'Ритм ҳәм диагностика',
    soundLabel: 'Мақсетли сес',
    allSounds: 'Барлық сеслер',
    accuracyLabel: 'Мақсетли анықлық (%)',
    repsLabel: 'Қайталаў саны',
    repsUnit: 'мәрте',
    testModeTitle: 'Шынығыў сазламасы ҳәм жанлы сынақ',
    sampleInstruction: 'Оқыўшыға көрсетпе',
    sampleMaterial: 'Үлги шынығыў материаллары',
    recommendedTime: 'Усынылған ўақыт',
    minUnit: 'мин',
    nextSample: 'Кейинги',
    tryLiveBtn: 'Усы жерде жанлы сынаў',
    tryLiveHint: 'Курстан шықпастан ҳақыйқый шынығыўды сынақ режиминде ашады',
    applyBtn: 'Сабаққа жалғаў',
    clearLinkBtn: 'Жалғаныўды үзиў',
    cancelBtn: 'Бийкар етиў',
    selectedTag: 'Таңланған',
    selectHint: 'Сынақ айнасында көриў ушын шептеги шынығыўлардан бирин таңлаң.',
  },
};

interface CourseExercisePickerModalProps {
  lang: AppLanguage;
  lessonTitle?: string;
  initialExercise?: CourseLinkedExerciseView;
  initialSound?: string;
  initialTargetAccuracyPct?: number;
  initialTargetReps?: number;
  onSelect: (
    exercise: CourseLinkedExerciseView | undefined,
    targetSound: string | undefined,
    targetAccuracyPct?: number,
    targetReps?: number
  ) => void;
  onClose: () => void;
  onLaunchExerciseLive?: (view: ViewMode) => void;
}

export const CourseExercisePickerModal: React.FC<CourseExercisePickerModalProps> = ({
  lang,
  lessonTitle,
  initialExercise,
  initialSound,
  initialTargetAccuracyPct,
  initialTargetReps,
  onSelect,
  onClose,
}) => {
  const copy = PICKER_COPY[lang] || PICKER_COPY.uz;
  const [category, setCategory] = useState<'all' | ExerciseCategory>('all');
  const [query, setQuery] = useState('');
  const [pickedView, setPickedView] = useState<CourseLinkedExerciseView | undefined>(
    initialExercise || 'talaffuz'
  );
  const [pickedSound, setPickedSound] = useState<string>(initialSound || 'ALL');
  const [pickedAccuracyPct, setPickedAccuracyPct] = useState<number>(
    initialTargetAccuracyPct ?? 80
  );
  const [pickedReps, setPickedReps] = useState<number>(initialTargetReps ?? 5);
  const [activeSampleIdx, setActiveSampleIdx] = useState(0);
  const [sandboxOpen, setSandboxOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NOTIQ_EXERCISE_CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        (item.labels[lang] || item.labels.uz).toLowerCase().includes(q) ||
        (item.descriptions[lang] || item.descriptions.uz).toLowerCase().includes(q)
      );
    });
  }, [category, query, lang]);

  const activeItem = useMemo(
    () => NOTIQ_EXERCISE_CATALOG.find((item) => item.value === pickedView) || null,
    [pickedView]
  );

  const sampleList = useMemo(() => {
    if (!activeItem) return [];
    return activeItem.sampleWords[pickedSound] || activeItem.sampleWords.ALL || [];
  }, [activeItem, pickedSound]);

  const renderCategoryIcon = (cat: ExerciseCategory) => {
    switch (cat) {
      case 'articulation':
        return <Mic className="w-4 h-4 text-emerald-700" />;
      case 'sounds_words':
        return <Volume2 className="w-4 h-4 text-sky-700" />;
      case 'sentences_stories':
        return <BookOpen className="w-4 h-4 text-indigo-700" />;
      case 'rhythm_diag':
        return <Stethoscope className="w-4 h-4 text-amber-700" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              {copy.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cancelBtn}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter & Search */}
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 bg-slate-200/70 rounded-xl">
            {(
              [
                { id: 'all', label: copy.catAll },
                { id: 'articulation', label: copy.catArticulation },
                { id: 'sounds_words', label: copy.catSoundsWords },
                { id: 'sentences_stories', label: copy.catSentencesStories },
                { id: 'rhythm_diag', label: copy.catRhythmDiag },
              ] as const
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative md:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
            />
          </div>
        </div>

        {/* Two-Column Interactive Picker + Test Stage */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left: Exercise Catalog Grid */}
          <div className="lg:col-span-7 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            {filteredItems.map((item) => {
              const isSelected = pickedView === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setPickedView(item.value);
                    setActiveSampleIdx(0);
                  }}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                        {renderCategoryIcon(item.category)}
                      </span>
                      <span className="font-display font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                        {item.labels[lang] || item.labels.uz}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {item.descriptions[lang] || item.descriptions.uz}
                  </p>
                  <div className="text-[11px] text-slate-500 font-medium tabular-nums">
                    {item.recommendedDurationMin} {copy.minUnit}
                    {item.supportsSound ? ` · R / L / S / SH / CH / Q` : ''}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Target Sound Config + Interactive Test Stage */}
          <div className="lg:col-span-5 p-4 sm:p-5 bg-slate-50/60 flex flex-col justify-between gap-4">
            {activeItem ? (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold text-emerald-700">{copy.testModeTitle}</p>
                  <h4 className="font-display font-extrabold text-base text-slate-900 mt-0.5">
                    {activeItem.labels[lang] || activeItem.labels.uz}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    {activeItem.descriptions[lang] || activeItem.descriptions.uz}
                  </p>
                </div>

                {/* Target Sound Selector */}
                {activeItem.supportsSound && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      {copy.soundLabel}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SOUNDS_OPTIONS.map((snd) => {
                        const active = pickedSound === snd;
                        return (
                          <button
                            key={snd}
                            type="button"
                            onClick={() => {
                              setPickedSound(snd);
                              setActiveSampleIdx(0);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              active
                                ? 'bg-slate-900 text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {snd === 'ALL' ? copy.allSounds : snd}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Target Accuracy % & Target Repetitions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Target className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{copy.accuracyLabel}</span>
                      </label>
                      <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                        {pickedAccuracyPct}%
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {ACCURACY_PRESETS.map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setPickedAccuracyPct(pct)}
                          className={`px-2 py-1 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                            pickedAccuracyPct === pct
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Repeat className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{copy.repsLabel}</span>
                      </label>
                      <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                        {pickedReps} {copy.repsUnit}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-wrap">
                      {REPS_PRESETS.map((rep) => (
                        <button
                          key={rep}
                          type="button"
                          onClick={() => setPickedReps(rep)}
                          className={`px-2 py-1 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                            pickedReps === rep
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {rep}x
                        </button>
                      ))}
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={pickedReps}
                        onChange={(e) =>
                          setPickedReps(
                            Math.max(1, Math.min(20, Number(e.target.value) || 1))
                          )
                        }
                        aria-label={copy.repsLabel}
                        className="w-12 px-1.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-900 tabular-nums text-center"
                      />
                    </div>
                  </div>
                </div>

                {/* Sample Prompt & Interactive Practice Cards */}
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
                  <div>
                    <p className="text-[11px] font-bold text-slate-500">{copy.sampleInstruction}</p>
                    <p className="text-xs text-slate-800 mt-1 leading-relaxed">
                      {activeItem.samplePrompt[lang] || activeItem.samplePrompt.uz}
                    </p>
                  </div>

                  {sampleList.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-bold text-slate-500">{copy.sampleMaterial}</p>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          {activeSampleIdx + 1} / {sampleList.length}
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-slate-900">
                          {sampleList[activeSampleIdx % sampleList.length]}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveSampleIdx((idx) => (idx + 1) % sampleList.length)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3 h-3" />
                          <span>{copy.nextSample}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 tabular-nums">
                    <span>{copy.recommendedTime}</span>
                    <span className="font-bold text-slate-800">
                      {activeItem.recommendedDurationMin} {copy.minUnit}
                    </span>
                  </div>
                </div>

                {/* Launch REAL Exercise In-Place (Sandbox Modal) */}
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setSandboxOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{copy.tryLiveBtn}</span>
                  </button>
                  <p className="text-[11px] text-slate-500 text-center">{copy.tryLiveHint}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">{copy.selectHint}</p>
            )}

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              {initialExercise ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelect(undefined, undefined, undefined, undefined);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                >
                  {copy.clearLinkBtn}
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {copy.cancelBtn}
                </button>
                <button
                  type="button"
                  disabled={!pickedView}
                  onClick={() => {
                    if (!pickedView) return;
                    const soundVal =
                      activeItem?.supportsSound && pickedSound && pickedSound !== 'ALL'
                        ? pickedSound
                        : undefined;
                    onSelect(pickedView, soundVal, pickedAccuracyPct, pickedReps);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{copy.applyBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Live Interactive Exercise Sandbox */}
      {sandboxOpen && activeItem && (
        <CourseExerciseSandboxModal
          lang={lang}
          exerciseView={activeItem.value}
          lessonTitle={lessonTitle}
          targetSound={activeItem.supportsSound && pickedSound !== 'ALL' ? pickedSound : undefined}
          targetAccuracyPct={pickedAccuracyPct}
          targetReps={pickedReps}
          onClose={() => setSandboxOpen(false)}
        />
      )}
    </div>
  );
};
