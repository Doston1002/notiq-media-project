'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  Mic,
  MicOff,
  Wind,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Star,
  Volume2,
  Eye,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import { getTargetSoundsMeta } from '../data/contentRegistry';
import { AudioButton } from './AudioButton';

interface ArticulationMirrorViewProps {
  onBack: () => void;
  onAddStars: (amount: number, activityMeta?: { title: string; detail: string; targetSound?: string }) => void;
}

type ArticulationTab = 'mirror' | 'games';
type BreathGameId = 'balloon' | 'sailboat' | 'candles';

type TongueProfile =
  | 'trill_alveolar'   // R, Р, Рь
  | 'lateral_alveolar' // L, Л, Ль
  | 'sibilant_lower'   // S, Z, С, З, Ц
  | 'hushing_cup'      // SH, CH, Ш, Ж, Щ, Ч
  | 'interdental'      // TH
  | 'retroflex_r'      // EN R
  | 'velar_uvular'     // Q, K, G, X, Ғ, Қ, Ң, NG
  | 'bilabial_labial'  // W, V, Ў
  | 'vowel_open';      // Ы, Ә, Ө, Ү

interface ArticulationCueSet {
  profile: TongueProfile;
  tongue: string;
  lips: string;
  airflow: string;
  practiceSyllables: string;
}

function resolveTongueProfile(soundId: string, lang: AppLanguage): TongueProfile {
  const s = soundId.toUpperCase();
  if (lang === 'en' && s === 'R') return 'retroflex_r';
  if (s === 'TH' || s === 'TH-V') return 'interdental';
  if (s === 'W' || s === 'V' || s === 'Ў') return 'bilabial_labial';
  if (s === 'R' || s === 'Р' || s === 'РЬ') return 'trill_alveolar';
  if (s === 'L' || s === 'Л' || s === 'ЛЬ') return 'lateral_alveolar';
  if (s === 'S' || s === 'Z' || s === 'С' || s === 'СЬ' || s === 'З' || s === 'ЗЬ' || s === 'Ц')
    return 'sibilant_lower';
  if (s === 'SH' || s === 'CH' || s === 'ZH' || s === 'J' || s === 'Ш' || s === 'Ж' || s === 'Ч' || s === 'Щ')
    return 'hushing_cup';
  if (s === 'Ы' || s === 'Ә' || s === 'Ө' || s === 'Ү') return 'vowel_open';
  return 'velar_uvular';
}

const CUE_COPY: Record<AppLanguage, Record<TongueProfile, Omit<ArticulationCueSet, 'profile'>>> = {
  uz: {
    trill_alveolar: {
      tongue: 'Til uchi yuqori old tishlar orqasidagi do‘nglikka tegib tez titraydi.',
      lips: 'Lablar yarim ochiq va tabassum holatida, tishlar ko‘rinib turadi.',
      airflow: 'Kuchli va yo‘naltirilgan havo oqimi til uchiga uriladi.',
      practiceSyllables: 'R-R-R · RA · RO · RU · AR · OR',
    },
    lateral_alveolar: {
      tongue: 'Til uchi yuqori tishlar ildiziga mahkam bosiladi, yon chetlari bo‘sh.',
      lips: 'Lablar neytral, biroz tabassumda ochiq.',
      airflow: 'Havo oqimi tilning ikki yon tomonidan yumshoq o‘tadi.',
      practiceSyllables: 'L-L-L · LA · LO · LU · AL · OL',
    },
    sibilant_lower: {
      tongue: 'Til uchi pastki tishlar orqasiga tiraladi, o‘rtasida tor ariqcha hosil bo‘ladi.',
      lips: 'Lablar keng tabassumda, tishlar orasida kichik tirqish bor.',
      airflow: 'Sovuq va ingichka havo oqimi til o‘rtasidan oldinga chiqadi.',
      practiceSyllables: 'S-S-S · SA · SO · SU · AS · OS',
    },
    hushing_cup: {
      tongue: 'Til uchi «kosacha» shaklida yuqoriga — tanglay tomon ko‘tariladi.',
      lips: 'Lablar biroz oldinga cho‘zilib, «trubochka» shaklini oladi.',
      airflow: 'Iliq va keng havo oqimi og‘iz o‘rtasidan ohista chiqadi.',
      practiceSyllables: 'SH-SH · SHA · SHO · SHU · CH-CH · CHA',
    },
    interdental: {
      tongue: 'Til uchi yuqori va pastki tishlar orasidan juda ozgina oldinga chiqadi.',
      lips: 'Lablar erkin ochiq, tishlar tilni qattiq tishlamaydi.',
      airflow: 'Yumshoq havo oqimi til uchi va yuqori tish orasidan o‘tadi.',
      practiceSyllables: 'TH · THA · THE · THI · THINK · THIS',
    },
    retroflex_r: {
      tongue: 'Til uchi titramaydi — biroz orqaga qayrilib tanglayga tegmasdan turadi.',
      lips: 'Lablar yumshoq dumaloqlashadi.',
      airflow: 'Tovushli iliq havo oqimi til ustidan erkin chiqadi.',
      practiceSyllables: 'RRR · RA · RE · RI · RED · RABBIT',
    },
    velar_uvular: {
      tongue: 'Tilning orqa qismi yumshoq tanglayga ko‘tarilib qisqa to‘siq hosil qiladi.',
      lips: 'Lablar erkin ochiq, jag‘ biroz pastga tushadi.',
      airflow: 'Qisqa va aniq havo turtkisi (yoki burun rezonansi) bilan chiqadi.',
      practiceSyllables: 'QA · QO · QU · AQ · OQ · G‘A · NG',
    },
    bilabial_labial: {
      tongue: 'Til og‘iz tubida tinch va past holatda turadi.',
      lips: 'Lablar dumaloq («W») yoki pastki lab yuqori tishga yumshoq tegadi («V»).',
      airflow: 'Yumshoq va uzluksiz ovozli havo oqimi.',
      practiceSyllables: 'WA · WE · WI · VA · VE · VI',
    },
    vowel_open: {
      tongue: 'Til qizil nuqta bo‘ylab barqaror va tekis ushlanadi.',
      lips: 'Lablar aniq unli shakliga (dumaloq yoki keng) kiradi.',
      airflow: 'Erkin, to‘siqsiz va ravon ovozli havo oqimi.',
      practiceSyllables: 'A-O-U · Ә-Ө-Ү-Ы',
    },
  },
  ru: {
    trill_alveolar: {
      tongue: 'Кончик языка поднят к альвеолам за верхними зубами и быстро вибрирует.',
      lips: 'Губы полуоткрыты в лёгкой улыбке, зубы видны.',
      airflow: 'Сильная направленная воздушная струя ударяет в кончик языка.',
      practiceSyllables: 'Р-Р-Р · РА · РО · РУ · АР · ОР',
    },
    lateral_alveolar: {
      tongue: 'Кончик языка плотно прижат к основанию верхних зубов, края опущены.',
      lips: 'Губы в лёгкой свободной улыбке.',
      airflow: 'Тёплый воздух мягко проходит по бокам языка.',
      practiceSyllables: 'Л-Л-Л · ЛА · ЛО · ЛУ · АЛ · ОЛ',
    },
    sibilant_lower: {
      tongue: 'Кончик языка упирается в нижние зубы, по центру — узкий желобок.',
      lips: 'Губы растянуты в улыбке, зубы почти сомкнуты.',
      airflow: 'Холодная узкая воздушная струя идёт строго по центру.',
      practiceSyllables: 'С-С-С · СА · СО · СУ · ЦА · ЗА',
    },
    hushing_cup: {
      tongue: 'Широкий язык поднят «чашечкой» к твёрдому нёбу.',
      lips: 'Губы слегка выдвинуты вперёд «рупором».',
      airflow: 'Тёплая широкая струя воздуха плавно выходит вперёд.',
      practiceSyllables: 'Ш-Ш-Ш · ША · ШО · ЖА · ЩА · ЧА',
    },
    interdental: {
      tongue: 'Кончик языка мягко выдвигается между передними зубами.',
      lips: 'Губы свободны, зубы не прикусывают язык.',
      airflow: 'Мягкая струя воздуха проходит между языком и верхними зубами.',
      practiceSyllables: 'TH · THA · THE · THI',
    },
    retroflex_r: {
      tongue: 'Кончик языка слегка загнут назад и не касается нёба (без вибрации).',
      lips: 'Губы слегка округлены.',
      airflow: 'Ровный тёплый голосовой поток.',
      practiceSyllables: 'RA · RE · RI · RED',
    },
    velar_uvular: {
      tongue: 'Задняя спинка языка смыкается с мягким нёбом.',
      lips: 'Губы свободно открыты, челюсть расслаблена.',
      airflow: 'Короткий чёткий выдох из глубины полости рта.',
      practiceSyllables: 'КА · КО · ГА · ГО · ХА · ХО',
    },
    bilabial_labial: {
      tongue: 'Язык спокойно лежит внизу.',
      lips: 'Губы округлены или нижняя губа касается верхних зубов.',
      airflow: 'Мягкий непрерывный поток воздуха.',
      practiceSyllables: 'ВА · ВО · ВУ',
    },
    vowel_open: {
      tongue: 'Язык отодвинут назад и слегка приподнят (для звука Ы).',
      lips: 'Губы слегка растянуты без напряжения.',
      airflow: 'Свободный ровный голосовой поток без преград.',
      practiceSyllables: 'Ы-Ы-Ы · МЫ · СЫ · ТЫ · БЫ',
    },
  },
  en: {
    trill_alveolar: {
      tongue: 'Tongue tip taps lightly behind the upper front teeth.',
      lips: 'Lips relaxed and slightly parted in a gentle smile.',
      airflow: 'Steady directed airflow across the tongue tip.',
      practiceSyllables: 'RA · RO · RU · AR · OR',
    },
    lateral_alveolar: {
      tongue: 'Tongue tip presses gently against the ridge right behind the upper teeth.',
      lips: 'Lips relaxed and naturally open.',
      airflow: 'Voiced air flows smoothly around both sides of the tongue.',
      practiceSyllables: 'LA · LO · LU · BALL · LION',
    },
    sibilant_lower: {
      tongue: 'Tongue tip stays behind the teeth with a narrow center groove.',
      lips: 'Lips pulled into a light smile; teeth close together.',
      airflow: 'Cool, narrow airstream flows straight through the center.',
      practiceSyllables: 'SSS · SA · SO · SU · SUN · ZOO',
    },
    hushing_cup: {
      tongue: 'Tongue lifts slightly into a soft cup toward the roof of the mouth.',
      lips: 'Lips round gently forward like a small trumpet.',
      airflow: 'Warm, wide airflow exits smoothly through rounded lips.',
      practiceSyllables: 'SHHH · SHA · SHO · CHA · JA',
    },
    interdental: {
      tongue: 'Place the very tip of your tongue lightly between your upper and lower teeth.',
      lips: 'Lips relaxed; never bite down on the tongue.',
      airflow: 'Blow soft air gently over the tongue tip (quiet for think, voiced for this).',
      practiceSyllables: 'TH · THA · THE · THINK · THIS',
    },
    retroflex_r: {
      tongue: 'Bunch or curl the tongue tip slightly back without touching the roof of the mouth.',
      lips: 'Round lips softly forward (do not touch bottom lip to teeth).',
      airflow: 'Smooth, continuous voiced airflow over the bunched tongue.',
      practiceSyllables: 'RRR · RA · RE · RI · RED · RABBIT',
    },
    velar_uvular: {
      tongue: 'Back of the tongue lifts smoothly to meet the soft palate.',
      lips: 'Lips relaxed and open.',
      airflow: 'Clean release or gentle nasal hum (for NG).',
      practiceSyllables: 'NG · SING · RING · KA · GA',
    },
    bilabial_labial: {
      tongue: 'Tongue rests calmly at the bottom of the mouth.',
      lips: 'Tight circle for W (water), or top teeth gently on bottom lip for V (van).',
      airflow: 'Continuous smooth voiced breath.',
      practiceSyllables: 'WA · WE · WI · VA · VE · VI',
    },
    vowel_open: {
      tongue: 'Tongue rests steadily at the target vowel height.',
      lips: 'Clear lip posture matching the vowel.',
      airflow: 'Open, unobstructed voiced breath.',
      practiceSyllables: 'AA · EE · OO',
    },
  },
  kaa: {
    trill_alveolar: {
      tongue: 'Тил ушы жоқарғы тислер артындағы дөңликке тийип тез дирилдейди.',
      lips: 'Еринлер ярым ашық ҳәм күлимсиреген жағдайда болады.',
      airflow: 'Күшли бағдарланған ҳаўа ағымы тил ушына урылады.',
      practiceSyllables: 'Р-Р-Р · РА · РО · РУ · АР · ОР',
    },
    lateral_alveolar: {
      tongue: 'Тил ушы жоқарғы тислер түбине беккем басылады, шети бос қалады.',
      lips: 'Еринлер еркин ашық.',
      airflow: 'Ҳаўа ағымы тилдиң еки жанынан жумсақ өтеди.',
      practiceSyllables: 'Л-Л-Л · ЛА · ЛО · ЛУ · АЛ · ОЛ',
    },
    sibilant_lower: {
      tongue: 'Тил ушы төменги тислер артына тиреледи, ортасында тар жол болады.',
      lips: 'Еринлер кең күлимсирейди, тислер жақын турады.',
      airflow: 'Салқын ҳәм жиңишке ҳаўа ағымы ортадан алға шығады.',
      practiceSyllables: 'С-С-С · СА · СО · СУ · ЗА · ЗО',
    },
    hushing_cup: {
      tongue: 'Тил ушы «кесе» түринде жоқарыға — таңлайға көтериледи.',
      lips: 'Еринлер аздап алға созылады.',
      airflow: 'Жылы ҳәм кең ҳаўа ағымы әсте шығады.',
      practiceSyllables: 'Ш-Ш-Ш · ША · ШО · ЖА · ЧА',
    },
    interdental: {
      tongue: 'Тил ушы тислер арасына жумсақ шығады.',
      lips: 'Еринлер еркин ашық.',
      airflow: 'Жумсақ ҳаўа ағымы тил ушы үстинен өтеди.',
      practiceSyllables: 'TH · THA · THE',
    },
    retroflex_r: {
      tongue: 'Тил ушы дирилдемей, аздап артқа қайырылады.',
      lips: 'Еринлер жумсақ дөңгеленеди.',
      airflow: 'Жылы даўыслы ҳаўа ағымы.',
      practiceSyllables: 'РА · РЕ · РИ',
    },
    velar_uvular: {
      tongue: 'Тилдиң арқа бөлими жумсақ таңлайға көтерилип (Қ, Ғ, Ң) анық тосық жасайды.',
      lips: 'Еринлер еркин ашық, жақ төмен түседи.',
      airflow: 'Терең анық ҳаўа түрткиси ямаса мурын резонансы (Ң).',
      practiceSyllables: 'ҚА · ҚО · ҒА · ҒО · ТАҢ · АҢ · ҲА',
    },
    bilabial_labial: {
      tongue: 'Тил аўыз түбинде тыныш жатады.',
      lips: 'Еринлер дөңгеленип жумсақ алға созылады.',
      airflow: 'Үзликсиз жумсақ даўыслы ҳаўа ағымы.',
      practiceSyllables: 'АЎ · ОЎ · ТАЎ · СУЎ',
    },
    vowel_open: {
      tongue: 'Тил өзгеше даўыслылар (Ә, Ө, Ү, Ы) ушын тегис ҳәм анық усланады.',
      lips: 'Еринлер даўыслыға сәйкес анық түрге (дөңгелек ямаса кең) киреди.',
      airflow: 'Тосықсыз, еркин ҳәм раўан даўыслы ҳаўа ағымы.',
      practiceSyllables: 'Ә-Ә · Ө-Ө · Ү-Ү · Ы-Ы',
    },
  },
};

const VIEW_COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    tabMirror: string;
    tabGames: string;
    cameraOn: string;
    cameraOff: string;
    cameraHint: string;
    cameraUnavailable: string;
    anatomyTitle: string;
    tongueLabel: string;
    lipsLabel: string;
    airflowLabel: string;
    practiceBtn: string;
    completedMirror: string;
    micStart: string;
    micStop: string;
    simBlowBtn: string;
    micVolumeLabel: string;
    steadyBreathHint: string;
    games: Record<BreathGameId, { title: string; desc: string; winText: string }>;
    restart: string;
    breathSeconds: string;
  }
> = {
  uz: {
    title: 'Artikulyatsiya oynasi va Nafas o‘yinlari',
    subtitle: 'Kamerada til va lab holatini tekshiring, mikrofon bilan nafas o‘yinlarini o‘ynang',
    tabMirror: 'Artikulyatsiya oynasi',
    tabGames: 'Ovozli nafas o‘yinlari (3)',
    cameraOn: 'Kamerani yoqish',
    cameraOff: 'Kamerani o‘chirish',
    cameraHint: 'O‘z og‘iz va til harakatingizni yonidagi sxema bilan solishtiring',
    cameraUnavailable: 'Kamera ruxsati berilmadi — sxema rejimida bemalol mashq qiling.',
    anatomyTitle: 'Til va lab artikulyatsiya sxemasi',
    tongueLabel: 'Til holati',
    lipsLabel: 'Lab holati',
    airflowLabel: 'Havo oqimi',
    practiceBtn: 'Men mashq qildim (+5 ⭐)',
    completedMirror: 'Ajoyib! Artikulyatsiya mashqi bajarildi (+5 ⭐)',
    micStart: 'Mikrofonni yoqish',
    micStop: 'Mikrofonni to‘xtatish',
    simBlowBtn: 'Bosib turing (Sinov puflash)',
    micVolumeLabel: 'Nafas / ovoz kuchi',
    steadyBreathHint: 'Mikrofonga ohista va uzoq puflang (yoki «Sinov puflash» tugmasini bosib turing)',
    games: {
      balloon: {
        title: 'Sharni puflab uchir',
        desc: 'Sokin va bir tekis puflab sharni 100% to‘ldiring va osmonga uchiring!',
        winText: 'Zo‘r! Shar osmonga ko‘tarildi (+10 ⭐)',
      },
      sailboat: {
        title: 'Yelkanli qayiq',
        desc: 'Uzoq va barqaror nafas oqimi bilan qayiqni mayog‘gacha yetkazing!',
        winText: 'Barakalla! Qayiq marraga yetdi (+10 ⭐)',
      },
      candles: {
        title: 'Tug‘ilgan kun shamlari',
        desc: '5 ta shamni bir tekis puflab ketma-ket o‘chiring!',
        winText: 'Tabriklaymiz! Barcha shamlar o‘chdi (+10 ⭐)',
      },
    },
    restart: 'Qaytadan o‘ynash',
    breathSeconds: 'Nafas davomiyligi',
  },
  ru: {
    title: 'Зеркало артикуляции и Дыхательные игры',
    subtitle: 'Проверяйте положение языка перед камерой и играйте в игры с микрофоном',
    tabMirror: 'Зеркало артикуляции',
    tabGames: 'Дыхательные игры (3)',
    cameraOn: 'Включить камеру',
    cameraOff: 'Выключить камеру',
    cameraHint: 'Сравнивайте движение губ и языка со схемой рядом',
    cameraUnavailable: 'Камера недоступна — занимайтесь по интерактивной схеме.',
    anatomyTitle: 'Схема положения языка и губ',
    tongueLabel: 'Язык',
    lipsLabel: 'Губы',
    airflowLabel: 'Воздушная струя',
    practiceBtn: 'Я потренировался (+5 ⭐)',
    completedMirror: 'Отлично! Артикуляция закреплена (+5 ⭐)',
    micStart: 'Включить микрофон',
    micStop: 'Остановить микрофон',
    simBlowBtn: 'Удерживайте (Тестовый выдох)',
    micVolumeLabel: 'Сила дыхания / голоса',
    steadyBreathHint: 'Плавно дуйте в микрофон (или удерживайте кнопку тестового выдоха)',
    games: {
      balloon: {
        title: 'Надуй воздушный шар',
        desc: 'Плавно дуйте, чтобы надуть шар до 100% и запустить его в небо!',
        winText: 'Ура! Шар взлетел в небо (+10 ⭐)',
      },
      sailboat: {
        title: 'Парусная лодочка',
        desc: 'Ровным длинным выдохом доведите лодочку до маяка!',
        winText: 'Молодец! Лодочка пришла к финишу (+10 ⭐)',
      },
      candles: {
        title: 'Свечи на торте',
        desc: 'Задуйте 5 свечей одну за другой плавным выдохом!',
        winText: 'Поздравляем! Все свечи погашены (+10 ⭐)',
      },
    },
    restart: 'Играть снова',
    breathSeconds: 'Длительность выдоха',
  },
  en: {
    title: 'Articulation Mirror & Breath Games',
    subtitle: 'Check tongue & lip placement in the mirror and play voice-powered breath games',
    tabMirror: 'Articulation Mirror',
    tabGames: 'Breath Biofeedback Games (3)',
    cameraOn: 'Turn On Camera',
    cameraOff: 'Turn Off Camera',
    cameraHint: 'Compare your mouth and tongue movement with the live diagram beside it',
    cameraUnavailable: 'Camera unavailable — practice smoothly with the diagram view.',
    anatomyTitle: 'Tongue & Lip Articulation Diagram',
    tongueLabel: 'Tongue Position',
    lipsLabel: 'Lip Shape',
    airflowLabel: 'Airflow',
    practiceBtn: 'I Practiced This (+5 ⭐)',
    completedMirror: 'Great job! Articulation practice logged (+5 ⭐)',
    micStart: 'Start Microphone',
    micStop: 'Stop Microphone',
    simBlowBtn: 'Hold to Blow (Test Mode)',
    micVolumeLabel: 'Breath / Voice Level',
    steadyBreathHint: 'Blow gently and steadily into your mic (or press & hold Test Mode)',
    games: {
      balloon: {
        title: 'Balloon Inflator',
        desc: 'Blow steadily to inflate the balloon to 100% and launch it into the sky!',
        winText: 'Awesome! Your balloon launched (+10 ⭐)',
      },
      sailboat: {
        title: 'Sailboat Wind Race',
        desc: 'Use a long, steady breath to sail the boat all the way to the lighthouse!',
        winText: 'Fantastic! Your boat reached the shore (+10 ⭐)',
      },
      candles: {
        title: 'Birthday Candles',
        desc: 'Blow out all 5 flickering candles one by one with gentle steady puffs!',
        winText: 'Yay! You blew out every candle (+10 ⭐)',
      },
    },
    restart: 'Play Again',
    breathSeconds: 'Steady breath time',
  },
  kaa: {
    title: 'Артикуляция айнасы ҳәм Дем ойынлары',
    subtitle: 'Камерада тил ҳәм ерин жағдайын тексериң, микрофон менен дем ойынларын ойнаң',
    tabMirror: 'Артикуляция айнасы',
    tabGames: 'Даўыслы дем ойынлары (3)',
    cameraOn: 'Камераны жағыў',
    cameraOff: 'Камераны өшириў',
    cameraHint: 'Өз аўыз ҳәм тил ҳәрекетиңизди жанындағы схема менен салыстырың',
    cameraUnavailable: 'Камера руқсаты берилмеди — схема режиминде шыныға бериң.',
    anatomyTitle: 'Тил ҳәм ерин артикуляция схемасы',
    tongueLabel: 'Тил жағдайы',
    lipsLabel: 'Ерин жағдайы',
    airflowLabel: 'Ҳаўа ағымы',
    practiceBtn: 'Мен шынықтым (+5 ⭐)',
    completedMirror: 'Әжайып! Артикуляция шынығыўы орынланды (+5 ⭐)',
    micStart: 'Микрофонды жағыў',
    micStop: 'Микрофонды тоқтатыў',
    simBlowBtn: 'Басып турың (Сынаў үрлеў)',
    micVolumeLabel: 'Дем / даўыс күши',
    steadyBreathHint: 'Микрофонға әсте ҳәм узақ үрлең (ямаса «Сынаў үрлеў» түймесин басып турың)',
    games: {
      balloon: {
        title: 'Шарды үрлеп ушыр',
        desc: 'Әсте ҳәм бир тегис үрлеп шарды 100% толтырың ҳәм аспанға ушырың!',
        winText: 'Зор! Шар аспанға көтерилди (+10 ⭐)',
      },
      sailboat: {
        title: 'Желкенли қайық',
        desc: 'Узақ ҳәм турақлы дем ағымы менен қайықты маякқа жеткериң!',
        winText: 'Бәрекелла! Қайық мәреге жетти (+10 ⭐)',
      },
      candles: {
        title: 'Туўылған күн шамлары',
        desc: '5 шамды бир тегис үрлеп изли-изинен өшириң!',
        winText: 'Қутлықлаймыз! Барлық шамлар өшти (+10 ⭐)',
      },
    },
    restart: 'Қайтадан ойнаў',
    breathSeconds: 'Дем даўамлылығы',
  },
};

const ArticulationDiagramSvg: React.FC<{ profile: TongueProfile; soundLabel: string }> = ({
  profile,
  soundLabel,
}) => {
  const tonguePathMap: Record<TongueProfile, string> = {
    trill_alveolar: 'M 58 148 Q 105 130 140 84 Q 148 76 156 83 Q 134 118 118 148 Z',
    lateral_alveolar: 'M 58 148 Q 112 132 146 78 Q 154 78 152 88 Q 132 126 115 148 Z',
    sibilant_lower: 'M 58 148 Q 108 110 156 126 Q 160 134 148 138 Q 112 136 96 148 Z',
    hushing_cup: 'M 58 148 Q 98 116 128 96 Q 148 80 154 96 Q 138 118 112 148 Z',
    interdental: 'M 58 148 Q 118 118 176 112 Q 180 120 166 124 Q 124 134 102 148 Z',
    retroflex_r: 'M 58 148 Q 96 106 124 88 Q 134 94 126 108 Q 116 128 104 148 Z',
    velar_uvular: 'M 58 148 Q 76 86 104 82 Q 118 106 144 132 Q 120 144 96 148 Z',
    bilabial_labial: 'M 58 148 Q 106 128 148 134 Q 148 144 104 148 Z',
    vowel_open: 'M 58 148 Q 104 122 150 130 Q 146 144 102 148 Z',
  };

  const isTrill = profile === 'trill_alveolar';
  const isRoundedLips = profile === 'hushing_cup' || profile === 'retroflex_r' || profile === 'bilabial_labial';

  return (
    <svg
      viewBox="0 0 240 190"
      className="w-full max-w-[280px] mx-auto h-auto select-none"
      role="img"
      aria-label={`Articulation diagram for ${soundLabel}`}
    >
      {/* Background head silhouette */}
      <rect x="8" y="8" width="224" height="174" rx="24" fill="#fff7ed" stroke="#fed7aa" strokeWidth="2" />

      {/* Palate / Roof of mouth */}
      <path
        d="M 54 94 Q 95 44 156 64 L 166 84"
        fill="none"
        stroke="#fb923c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Alveolar ridge highlight */}
      <circle cx="150" cy="70" r="6" fill="#fdba74" opacity="0.85" />

      {/* Upper & lower teeth */}
      <rect x="160" y="78" width="10" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="160" y="122" width="10" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />

      {/* Lips */}
      <ellipse
        cx={isRoundedLips ? 182 : 178}
        cy="86"
        rx={isRoundedLips ? 10 : 7}
        ry={isRoundedLips ? 11 : 8}
        fill="#fb7185"
      />
      <ellipse
        cx={isRoundedLips ? 182 : 178}
        cy="132"
        rx={isRoundedLips ? 10 : 7}
        ry={isRoundedLips ? 11 : 8}
        fill="#fb7185"
      />

      {/* Tongue body */}
      <path
        d={tonguePathMap[profile]}
        fill="#f43f5e"
        opacity="0.88"
        stroke="#be123c"
        strokeWidth="2"
      />

      {/* Vibration cue for R trill */}
      {isTrill && (
        <g stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" className="animate-pulse">
          <path d="M 140 62 Q 147 56 154 62" fill="none" />
          <path d="M 144 54 Q 150 49 156 54" fill="none" />
        </g>
      )}

      {/* Airflow arrows */}
      <g stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4">
        <line x1="184" y1="108" x2="218" y2="108" />
        <polyline points="212,103 219,108 212,113" fill="none" strokeDasharray="none" />
      </g>

      {/* Sound badge */}
      <rect x="20" y="20" width="44" height="32" rx="10" fill="#ea580c" />
      <text
        x="42"
        y="41"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="16"
        fontWeight="800"
      >
        {soundLabel}
      </text>
    </svg>
  );
};

export const ArticulationMirrorView: React.FC<ArticulationMirrorViewProps> = ({
  onBack,
  onAddStars,
}) => {
  const { lang } = useAppLanguage();
  const copy = VIEW_COPY[lang] || VIEW_COPY.uz;
  const targetSounds = useMemo(() => getTargetSoundsMeta(lang), [lang]);

  const [activeTab, setActiveTab] = useState<ArticulationTab>('mirror');
  const [selectedSoundId, setSelectedSoundId] = useState<string>(
    () => targetSounds[0]?.sound || 'R'
  );
  const [mirrorPracticed, setMirrorPracticed] = useState<Record<string, boolean>>({});

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Breath Biofeedback Game state
  const [activeGame, setActiveGame] = useState<BreathGameId>('balloon');
  const [micActive, setMicActive] = useState(false);
  const [simBlowing, setSimBlowing] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0); // 0..100
  const [progress, setProgress] = useState(0); // 0..100 for balloon/sailboat
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true, true, true]);
  const [breathSeconds, setBreathSeconds] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const simBlowingRef = useRef(false);
  const gameWonRef = useRef(false);
  const activeGameRef = useRef<BreathGameId>(activeGame);

  useEffect(() => {
    simBlowingRef.current = simBlowing;
  }, [simBlowing]);

  useEffect(() => {
    gameWonRef.current = gameWon;
  }, [gameWon]);

  useEffect(() => {
    activeGameRef.current = activeGame;
  }, [activeGame]);

  // Keep selectedSoundId valid when switching language
  useEffect(() => {
    if (!targetSounds.some((s) => s.sound === selectedSoundId)) {
      setSelectedSoundId(targetSounds[0]?.sound || 'R');
    }
  }, [targetSounds, selectedSoundId]);

  const selectedSoundMeta = useMemo(
    () => targetSounds.find((s) => s.sound === selectedSoundId) || targetSounds[0],
    [targetSounds, selectedSoundId]
  );

  const activeProfile = useMemo(
    () => resolveTongueProfile(selectedSoundMeta?.sound || 'R', lang),
    [selectedSoundMeta, lang]
  );
  const activeCues = CUE_COPY[lang]?.[activeProfile] || CUE_COPY.uz[activeProfile];

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(copy.cameraUnavailable);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      cameraStreamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 40);
    } catch {
      setCameraError(copy.cameraUnavailable);
      setCameraActive(false);
    }
  };

  const stopMic = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setMicActive(false);
    setVolumeLevel(0);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      stopMic();
    };
  }, []);

  const triggerGameWin = (gameId: BreathGameId) => {
    if (gameWonRef.current) return;
    gameWonRef.current = true;
    setGameWon(true);
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    onAddStars(10, {
      title: copy.games[gameId].title,
      detail: copy.games[gameId].winText,
    });
  };

  const resetGame = (nextGame?: BreathGameId) => {
    if (nextGame) setActiveGame(nextGame);
    setProgress(0);
    setCandlesLit([true, true, true, true, true]);
    setBreathSeconds(0);
    setGameWon(false);
    gameWonRef.current = false;
  };

  const applyBiofeedbackTick = (level: number, dtSec: number) => {
    if (gameWonRef.current) return;
    const isSteadyBlow = level >= 18;
    if (!isSteadyBlow) return;

    setBreathSeconds((prev) => Math.round((prev + dtSec) * 10) / 10);

    const game = activeGameRef.current;
    if (game === 'balloon' || game === 'sailboat') {
      const rate = Math.min(34, 14 + level * 0.25);
      setProgress((prev) => {
        const next = Math.min(100, prev + rate * dtSec);
        if (next >= 100) {
          window.setTimeout(() => triggerGameWin(game), 60);
        }
        return next;
      });
    } else if (game === 'candles') {
      setProgress((prev) => {
        const next = Math.min(100, prev + 30 * dtSec);
        const extinguishedCount = Math.min(5, Math.floor(next / 20));
        setCandlesLit([0, 1, 2, 3, 4].map((idx) => idx >= extinguishedCount));
        if (extinguishedCount >= 5) {
          window.setTimeout(() => triggerGameWin('candles'), 60);
        }
        return next;
      });
    }
  };

  const startMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      setMicActive(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let lastTime = performance.now();

      const loop = (now: number) => {
        const dtSec = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        if (analyserRef.current) {
          analyserRef.current.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const scaled = Math.min(100, Math.round(rms * 320));
          const effective = simBlowingRef.current ? Math.max(scaled, 62) : scaled;
          setVolumeLevel(effective);
          applyBiofeedbackTick(effective, dtSec);
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      setMicActive(false);
    }
  };

  // Simulation press-and-hold loop when mic is off
  useEffect(() => {
    if (!simBlowing || micActive) return;
    let last = performance.now();
    let frameId = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const simulatedVol = 58 + Math.round(Math.sin(now / 150) * 10);
      setVolumeLevel(simulatedVol);
      applyBiofeedbackTick(simulatedVol, dt);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      setVolumeLevel(0);
    };
  }, [simBlowing, micActive]);

  const handleMarkMirrorPracticed = () => {
    const soundId = selectedSoundMeta?.sound || 'R';
    if (mirrorPracticed[soundId]) return;
    setMirrorPracticed((prev) => ({ ...prev, [soundId]: true }));
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
    onAddStars(5, {
      title: `${copy.tabMirror}: ${soundId}`,
      detail: copy.completedMirror,
      targetSound: soundId,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-amber-200/80 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{copy.subtitle}</p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              stopMic();
              setActiveTab('mirror');
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              activeTab === 'mirror'
                ? 'bg-white text-orange-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.tabMirror}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setActiveTab('games');
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
              activeTab === 'games'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wind className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.tabGames}</span>
          </button>
        </div>
      </div>

      {activeTab === 'mirror' ? (
        <div className="space-y-4">
          {/* Sound Selector Strip */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-2">
            {targetSounds.map((sound) => {
              const isSelected = sound.sound === selectedSoundMeta?.sound;
              const isDone = Boolean(mirrorPracticed[sound.sound]);
              return (
                <button
                  key={sound.sound}
                  type="button"
                  onClick={() => setSelectedSoundId(sound.sound)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                      : 'bg-slate-50 hover:bg-orange-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <span>{sound.icon}</span>
                  <span>{sound.sound}</span>
                  {isDone && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-600'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Side-by-Side Mirror + SVG Anatomy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Live Camera Mirror */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-orange-600" />
                  <span>{copy.tabMirror}</span>
                </h2>
                <button
                  type="button"
                  onClick={cameraActive ? stopCamera : startCamera}
                  className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                    cameraActive
                      ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {cameraActive ? (
                    <>
                      <CameraOff className="w-3.5 h-3.5" />
                      <span>{copy.cameraOff}</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{copy.cameraOn}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-40 h-28 rounded-full border-2 border-dashed border-amber-300/80" />
                    </div>
                  </>
                ) : (
                  <div className="p-6 text-center space-y-3 max-w-xs">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-800 flex items-center justify-center text-3xl">
                      {selectedSoundMeta?.icon || '🪞'}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {cameraError || copy.cameraHint}
                    </p>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{copy.cameraOn}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/80 border border-amber-200/70 rounded-2xl p-3">
                <div>
                  <span className="text-[11px] font-bold text-amber-800 block">
                    {selectedSoundMeta?.title || selectedSoundMeta?.sound}
                  </span>
                  <span className="text-sm font-black text-slate-900 tracking-wide">
                    {activeCues.practiceSyllables}
                  </span>
                </div>
                <AudioButton
                  textToSpeak={activeCues.practiceSyllables.replace(/·/g, ', ')}
                  size="sm"
                  label=""
                  intonation="phoneme"
                  targetSound={selectedSoundMeta?.sound}
                />
              </div>
            </div>

            {/* Interactive Articulation Diagram + Cues */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-slate-900">
                  {copy.anatomyTitle}
                </h2>
                <span className="text-xs font-extrabold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200">
                  {selectedSoundMeta?.sound}
                </span>
              </div>

              <ArticulationDiagramSvg
                profile={activeProfile}
                soundLabel={selectedSoundMeta?.sound || 'R'}
              />

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100">
                  <span className="font-extrabold text-rose-800 block mb-0.5">
                    {copy.tongueLabel}
                  </span>
                  <p className="text-slate-700 leading-relaxed">{activeCues.tongue}</p>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <span className="font-extrabold text-amber-800 block mb-0.5">
                    {copy.lipsLabel}
                  </span>
                  <p className="text-slate-700 leading-relaxed">{activeCues.lips}</p>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-100">
                  <span className="font-extrabold text-sky-800 block mb-0.5">
                    {copy.airflowLabel}
                  </span>
                  <p className="text-slate-700 leading-relaxed">{activeCues.airflow}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleMarkMirrorPracticed}
                disabled={Boolean(mirrorPracticed[selectedSoundMeta?.sound || 'R'])}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-100 disabled:text-emerald-800 text-white font-extrabold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {mirrorPracticed[selectedSoundMeta?.sound || 'R']
                    ? copy.completedMirror
                    : copy.practiceBtn}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* VOICE BIOFEEDBACK BREATHING GAMES */
        <div className="space-y-4">
          {/* Game Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['balloon', 'sailboat', 'candles'] as BreathGameId[]).map((gid) => {
              const isSelected = activeGame === gid;
              const icon = gid === 'balloon' ? '🎈' : gid === 'sailboat' ? '⛵' : '🎂';
              return (
                <button
                  key={gid}
                  type="button"
                  onClick={() => resetGame(gid)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-sky-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{icon}</span>
                    <span className="font-display font-extrabold text-sm text-slate-900">
                      {copy.games[gid].title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {copy.games[gid].desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Game Stage */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-black text-lg text-slate-900">
                  {copy.games[activeGame].title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{copy.steadyBreathHint}</p>
              </div>
              <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
                <span className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-800 border border-sky-200">
                  {copy.breathSeconds}: {breathSeconds.toFixed(1)}s
                </span>
                <button
                  type="button"
                  onClick={() => resetGame()}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{copy.restart}</span>
                </button>
              </div>
            </div>

            {/* Game Canvas / SVG Stage */}
            <div className="relative rounded-3xl overflow-hidden border border-sky-200 bg-gradient-to-b from-sky-100 via-sky-50 to-amber-50 min-h-[260px] flex items-center justify-center p-4">
              {activeGame === 'balloon' && (
                <div className="flex flex-col items-center justify-center">
                  <div
                    className="transition-transform duration-150 ease-out flex flex-col items-center"
                    style={{
                      transform: `translateY(${gameWon ? -60 : -(progress * 0.45)}px) scale(${
                        0.65 + (progress / 100) * 0.75
                      })`,
                    }}
                  >
                    <svg viewBox="0 0 120 150" className="w-36 h-44">
                      <ellipse cx="60" cy="58" rx="42" ry="50" fill="#f97316" />
                      <ellipse cx="46" cy="40" rx="10" ry="18" fill="#fdba74" opacity="0.6" />
                      <polygon points="55,108 65,108 60,116" fill="#ea580c" />
                      <path
                        d="M 60 116 Q 52 132 62 146"
                        fill="none"
                        stroke="#64748b"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                  <div className="text-sm font-black text-sky-900 tabular-nums mt-1">
                    {Math.round(progress)}%
                  </div>
                </div>
              )}

              {activeGame === 'sailboat' && (
                <div className="w-full max-w-xl space-y-6">
                  <div className="relative h-36 rounded-2xl bg-gradient-to-b from-sky-200/70 to-sky-400/40 border border-sky-300/60 overflow-hidden px-4">
                    {/* Lighthouse finish */}
                    <div className="absolute right-4 bottom-8 text-4xl select-none" aria-hidden="true">
                      🏝️
                    </div>
                    {/* Sailboat moving left -> right */}
                    <div
                      className="absolute bottom-8 transition-all duration-150 ease-out text-5xl select-none"
                      style={{ left: `calc(12px + ${progress * 0.76}%)` }}
                    >
                      ⛵
                    </div>
                    {/* Water strip */}
                    <div className="absolute inset-x-0 bottom-0 h-10 bg-sky-500/50 border-t-2 border-white/60" />
                  </div>
                  <div className="h-3 rounded-full bg-white border border-sky-200 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {activeGame === 'candles' && (
                <div className="flex flex-col items-center gap-4">
                  <div className="flex items-end justify-center gap-5 sm:gap-7 pt-6">
                    {candlesLit.map((isLit, idx) => (
                      <div key={idx} className="flex flex-col items-center">
                        <div className="h-8 flex items-center justify-center">
                          {isLit ? (
                            <Flame className="w-7 h-7 text-amber-500 fill-amber-400 animate-bounce" />
                          ) : (
                            <Sparkles className="w-5 h-5 text-sky-400 opacity-70" />
                          )}
                        </div>
                        <div
                          className={`w-6 h-20 rounded-t-lg border ${
                            isLit
                              ? 'bg-gradient-to-b from-rose-400 to-pink-500 border-rose-500'
                              : 'bg-slate-200 border-slate-300'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="w-64 h-10 rounded-2xl bg-amber-300 border-2 border-amber-400 flex items-center justify-center text-xs font-extrabold text-amber-950">
                    🎂 {candlesLit.filter((c) => !c).length} / 5
                  </div>
                </div>
              )}

              {gameWon && (
                <div className="absolute inset-0 bg-emerald-900/75 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
                  <Star className="w-12 h-12 text-amber-300 fill-amber-300" />
                  <p className="font-display font-black text-xl">
                    {copy.games[activeGame].winText}
                  </p>
                  <button
                    type="button"
                    onClick={() => resetGame()}
                    className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 font-extrabold text-xs cursor-pointer hover:bg-emerald-50"
                  >
                    {copy.restart}
                  </button>
                </div>
              )}
            </div>

            {/* Microphone Meter + Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-50 rounded-2xl border border-slate-200 p-4">
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-sky-600" />
                    {copy.micVolumeLabel}
                  </span>
                  <span className="tabular-nums text-sky-700">{volumeLevel}%</span>
                </div>
                <div className="h-3 rounded-full bg-white border border-slate-200 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-75 ${
                      volumeLevel > 75
                        ? 'bg-orange-500'
                        : volumeLevel >= 18
                        ? 'bg-emerald-500'
                        : 'bg-sky-400'
                    }`}
                    style={{ width: `${volumeLevel}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={startMic}
                  className={`px-4 py-2.5 min-h-[42px] rounded-xl font-extrabold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                    micActive
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-sky-600 hover:bg-sky-700 text-white'
                  }`}
                >
                  {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{micActive ? copy.micStop : copy.micStart}</span>
                </button>

                <button
                  type="button"
                  onPointerDown={() => setSimBlowing(true)}
                  onPointerUp={() => setSimBlowing(false)}
                  onPointerLeave={() => setSimBlowing(false)}
                  className={`px-4 py-2.5 min-h-[42px] rounded-xl font-extrabold text-xs cursor-pointer select-none border transition-colors ${
                    simBlowing
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-200'
                  }`}
                >
                  💨 {copy.simBlowBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
