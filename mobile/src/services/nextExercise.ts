import { AppLanguage, MobileTabKey, StudentAssignment, UserProgress } from '../types';
import { CORE_SOUNDS } from './storageService';

export interface MobileNextExerciseTarget {
  tab: MobileTabKey;
  sound?: string;
  level?: number;
  shortLabel: string;
  fullLabel: string;
}

const MOBILE_MODULE_LABELS: Record<
  AppLanguage,
  Record<string, { short: string; full: string }>
> = {
  uz: {
    talaffuz: { short: 'Talaffuz', full: 'Talaffuz mashqi' },
    tovush: { short: 'Tovush', full: 'Tovushni top' },
    rasm: { short: 'Rasm', full: 'Rasm asosida aytish' },
    soz: { short: 'So‘z', full: 'So‘z tuzish' },
    gap: { short: 'Gap', full: 'Gap tuzish' },
    hikoya: { short: 'Hikoya', full: 'Hikoya tuzish' },
    hikoyalar: { short: 'Ertak', full: 'Audio hikoyalar' },
    artikulyatsiya: { short: 'Nafas', full: 'Artikulyatsiya va nafas' },
    tez_aytish: { short: 'Ritmik', full: 'Tez aytish' },
    diagnostika: { short: 'Test', full: 'Nutq diagnostikasi' },
    reja: { short: 'Reja', full: '14 kunlik reja' },
    exercises_hub: { short: 'Mashqlar', full: 'Mashq bo‘limlari' },
  },
  ru: {
    talaffuz: { short: 'Речь', full: 'Тренировка произношения' },
    tovush: { short: 'Звуки', full: 'Найди звук' },
    rasm: { short: 'Картинки', full: 'Назови по картинке' },
    soz: { short: 'Слова', full: 'Собери слово' },
    gap: { short: 'Фразы', full: 'Составь предложение' },
    hikoya: { short: 'Рассказ', full: 'Составь рассказ' },
    hikoyalar: { short: 'Сказки', full: 'Аудиорассказы' },
    artikulyatsiya: { short: 'Дыхание', full: 'Артикуляция и дыхание' },
    tez_aytish: { short: 'Ритм', full: 'Скороговорки' },
    diagnostika: { short: 'Тест', full: 'Диагностика речи' },
    reja: { short: 'План', full: 'План на 14 дней' },
    exercises_hub: { short: 'Разделы', full: 'Все упражнения' },
  },
  en: {
    talaffuz: { short: 'Speech', full: 'Pronunciation Lab' },
    tovush: { short: 'Sounds', full: 'Find the Sound' },
    rasm: { short: 'Pictures', full: 'Picture Naming' },
    soz: { short: 'Words', full: 'Build a Word' },
    gap: { short: 'Sentences', full: 'Build a Sentence' },
    hikoya: { short: 'Story', full: 'Tell a Story' },
    hikoyalar: { short: 'Stories', full: 'Audio Stories' },
    artikulyatsiya: { short: 'Breath', full: 'Articulation & Breath' },
    tez_aytish: { short: 'Twisters', full: 'Tongue Twisters' },
    diagnostika: { short: 'Check', full: 'Speech Diagnostic' },
    reja: { short: 'Plan', full: '14-Day Plan' },
    exercises_hub: { short: 'Explore', full: 'Exercise Sections' },
  },
  kaa: {
    talaffuz: { short: 'Айтылыў', full: 'Айтылыў шынығыўы' },
    tovush: { short: 'Сес', full: 'Сести тап' },
    rasm: { short: 'Сүўрет', full: 'Сүўрет бойынша айтыў' },
    soz: { short: 'Сөз', full: 'Сөз дүзиў' },
    gap: { short: 'Гәп', full: 'Гәп дүзиў' },
    hikoya: { short: 'Ертек', full: 'Гүрриң дүзиў' },
    hikoyalar: { short: 'Гүрриң', full: 'Аудио гүрриңлер' },
    artikulyatsiya: { short: 'Дем', full: 'Артикуляция ҳәм дем' },
    tez_aytish: { short: 'Жаңылтпаш', full: 'Жаңылтпашлар' },
    diagnostika: { short: 'Тест', full: 'Сөйлеў диагностикасы' },
    reja: { short: 'Реже', full: '14 күнлик реже' },
    exercises_hub: { short: 'Бөлимлер', full: 'Шынығыў бөлимлери' },
  },
};

const PLAN_MODULE_MAP: Record<string, MobileTabKey> = {
  talaffuz: 'talaffuz',
  tovush: 'tovush',
  rasm: 'rasm',
  soz: 'soz',
  gap: 'gap',
  hikoya: 'hikoya',
  hikoyachalar: 'hikoyalar',
  hikoyalar: 'hikoyalar',
  artikulyatsiya: 'artikulyatsiya',
  tez_aytish: 'tez_aytish',
  diagnostika: 'diagnostika',
  reja: 'reja',
  exercises_hub: 'exercises_hub',
};

function getMobileModuleCopy(
  tab: MobileTabKey,
  lang: AppLanguage
): { shortLabel: string; fullLabel: string } {
  const dict = MOBILE_MODULE_LABELS[lang] || MOBILE_MODULE_LABELS.uz;
  const entry = dict[tab] || dict.talaffuz;
  return { shortLabel: entry.short, fullLabel: entry.full };
}

function formatMobileSoundLabel(
  sound: string,
  level: number,
  lang: AppLanguage
): { shortLabel: string; fullLabel: string } {
  const cleanSound = sound.trim().toUpperCase();
  const safeLevel = Math.max(1, Math.min(8, Math.round(level)));
  const shortLabel = `${cleanSound} · ${safeLevel}`;
  const fullByLang: Record<AppLanguage, string> = {
    uz: `«${cleanSound}» tovushi · ${safeLevel}-bosqich`,
    ru: `Звук «${cleanSound}» · этап ${safeLevel}`,
    en: `Sound “${cleanSound}” · Level ${safeLevel}`,
    kaa: `«${cleanSound}» сеси · ${safeLevel}-басқыш`,
  };
  return { shortLabel, fullLabel: fullByLang[lang] || fullByLang.uz };
}

/**
 * Resolves the student's next logical exercise on React Native mobile:
 * 1. Pending 14-day personal plan task
 * 2. Pending logoped homework assignment
 * 3. Latest diagnostic recommended sound
 * 4. Progressive rotation across active unmastered pronunciation sound & core modules
 * 5. Safe fallback to exercises_hub
 */
export function resolveMobileNextDailyExercise(
  progress: UserProgress,
  assignments: StudentAssignment[],
  lang: AppLanguage
): MobileNextExerciseTarget {
  const todayDone = Math.max(0, progress.todayExercisesDone || 0);

  // 1. Active 14-day Personal Plan pending task
  const planDays = progress.personalPlan14Day?.days;
  if (Array.isArray(planDays) && planDays.length > 0) {
    for (const day of planDays) {
      const pendingTask = day.tasks?.find((task) => !task.completed);
      if (pendingTask) {
        const mappedTab = PLAN_MODULE_MAP[pendingTask.targetModule];
        if (mappedTab) {
          if (mappedTab === 'talaffuz' && pendingTask.targetSound) {
            const sound = pendingTask.targetSound.trim().toUpperCase();
            const soundProg = progress.pronunciationProgress?.[sound];
            const level = soundProg?.currentLevel || 1;
            return {
              tab: 'talaffuz',
              sound,
              level,
              ...formatMobileSoundLabel(sound, level, lang),
            };
          }
          return {
            tab: mappedTab,
            ...getMobileModuleCopy(mappedTab, lang),
          };
        }
      }
    }
  }

  // 2. First pending teacher assignment
  const pendingAssignment = assignments.find((a) => !a.completed);
  if (pendingAssignment) {
    if (pendingAssignment.type === 'pronunciation') {
      if (pendingAssignment.targetSound) {
        const sound = pendingAssignment.targetSound.trim().toUpperCase();
        const level = progress.pronunciationProgress?.[sound]?.currentLevel || 1;
        return {
          tab: 'talaffuz',
          sound,
          level,
          ...formatMobileSoundLabel(sound, level, lang),
        };
      }
      return { tab: 'talaffuz', ...getMobileModuleCopy('talaffuz', lang) };
    }
    if (pendingAssignment.type === 'story') {
      return { tab: 'hikoyalar', ...getMobileModuleCopy('hikoyalar', lang) };
    }
    if (pendingAssignment.type === 'diagnostic') {
      return { tab: 'diagnostika', ...getMobileModuleCopy('diagnostika', lang) };
    }
    return { tab: 'exercises_hub', ...getMobileModuleCopy('exercises_hub', lang) };
  }

  // 3. Latest diagnostic recommended sound (if unmastered)
  const latestDiag =
    Array.isArray(progress.diagnosticResults) && progress.diagnosticResults.length > 0
      ? progress.diagnosticResults[progress.diagnosticResults.length - 1]
      : null;

  if (latestDiag?.recommendedSounds?.length) {
    for (const rawSound of latestDiag.recommendedSounds) {
      const sound = rawSound.trim().toUpperCase();
      const soundProg = progress.pronunciationProgress?.[sound];
      if (!soundProg?.mastered) {
        const level = soundProg?.currentLevel || 1;
        return {
          tab: 'talaffuz',
          sound,
          level,
          ...formatMobileSoundLabel(sound, level, lang),
        };
      }
    }
  }

  // 4. Progressive daily rotation combining active unmastered pronunciation sound + core interactive exercises
  let activeSoundTarget: MobileNextExerciseTarget | null = null;
  let fallbackSoundTarget: MobileNextExerciseTarget | null = null;

  for (const sound of CORE_SOUNDS) {
    const stat = progress.pronunciationProgress?.[sound];
    if (stat?.mastered) continue;
    const level = stat?.currentLevel || 1;
    const target: MobileNextExerciseTarget = {
      tab: 'talaffuz',
      sound,
      level,
      ...formatMobileSoundLabel(sound, level, lang),
    };
    if ((stat?.attempts || 0) > 0 || (stat?.completedLevels?.length || 0) > 0) {
      activeSoundTarget = target;
      break;
    }
    if (!fallbackSoundTarget) {
      fallbackSoundTarget = target;
    }
  }

  const primarySound = activeSoundTarget || fallbackSoundTarget;
  const sequence: MobileNextExerciseTarget[] = [];

  if (primarySound) {
    sequence.push(primarySound);
  }

  const coreTabs: MobileTabKey[] = ['tovush', 'rasm', 'soz', 'gap', 'hikoyalar'];
  for (const tab of coreTabs) {
    sequence.push({
      tab,
      ...getMobileModuleCopy(tab, lang),
    });
  }

  if (sequence.length > 0) {
    return sequence[todayDone % sequence.length];
  }

  // 5. Fallback to Exercises Hub
  return {
    tab: 'exercises_hub',
    ...getMobileModuleCopy('exercises_hub', lang),
  };
}
