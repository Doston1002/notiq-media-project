import { AppLanguage } from '../i18n';
import { UserProgress, ViewMode } from '../types';
import {
  getGapTuzExercises,
  getHikoyaExercises,
  getRasmExercises,
  getSozTuzExercises,
  getTovushExercises,
} from '../data/contentRegistry';
import { computeSoundProgression, getTrackedSounds } from './storage';

export interface NextDailyExerciseTarget {
  kind: 'view' | 'sound_level' | 'home_sections';
  view?: ViewMode;
  sound?: string;
  level?: number;
  shortLabel: string;
  fullLabel: string;
}

const MODULE_LABELS: Record<
  AppLanguage,
  Record<string, { short: string; full: string }>
> = {
  uz: {
    tovush: { short: 'Tovush', full: 'Tovushni top' },
    rasm: { short: 'Rasm', full: 'Rasm asosida aytish' },
    soz: { short: 'So‘z', full: 'So‘z tuzish' },
    gap: { short: 'Gap', full: 'Gap tuzish' },
    hikoya: { short: 'Hikoya', full: 'Hikoya tuzish' },
    talaffuz: { short: 'Talaffuz', full: 'Talaffuz mashqi' },
    hikoyachalar: { short: 'Ertak', full: 'Audio hikoyachalar' },
    artikulyatsiya: { short: 'Nafas', full: 'Artikulyatsiya va nafas' },
    tez_aytish: { short: 'Ritmik', full: 'Tez aytish' },
    diagnostika: { short: 'Test', full: 'Nutq diagnostikasi' },
    reja: { short: 'Reja', full: '14 kunlik reja' },
    home_sections: { short: 'Mashqlar', full: 'Barcha mashq bo‘limlari' },
  },
  ru: {
    tovush: { short: 'Звуки', full: 'Найди звук' },
    rasm: { short: 'Картинки', full: 'Назови по картинке' },
    soz: { short: 'Слова', full: 'Собери слово' },
    gap: { short: 'Фразы', full: 'Составь предложение' },
    hikoya: { short: 'Рассказ', full: 'Составь рассказ' },
    talaffuz: { short: 'Речь', full: 'Тренировка произношения' },
    hikoyachalar: { short: 'Сказки', full: 'Аудиорассказы' },
    artikulyatsiya: { short: 'Дыхание', full: 'Артикуляция и дыхание' },
    tez_aytish: { short: 'Ритм', full: 'Скороговорки' },
    diagnostika: { short: 'Тест', full: 'Диагностика речи' },
    reja: { short: 'План', full: 'План на 14 дней' },
    home_sections: { short: 'Разделы', full: 'Разделы упражнений' },
  },
  en: {
    tovush: { short: 'Sounds', full: 'Find the Sound' },
    rasm: { short: 'Pictures', full: 'Picture Naming' },
    soz: { short: 'Words', full: 'Build a Word' },
    gap: { short: 'Sentences', full: 'Build a Sentence' },
    hikoya: { short: 'Story', full: 'Tell a Story' },
    talaffuz: { short: 'Speech', full: 'Pronunciation Lab' },
    hikoyachalar: { short: 'Stories', full: 'Audio Stories' },
    artikulyatsiya: { short: 'Breath', full: 'Articulation & Breath' },
    tez_aytish: { short: 'Twisters', full: 'Tongue Twisters' },
    diagnostika: { short: 'Check', full: 'Speech Diagnostic' },
    reja: { short: 'Plan', full: '14-Day Plan' },
    home_sections: { short: 'Explore', full: 'Exercise Sections' },
  },
  kaa: {
    tovush: { short: 'Сес', full: 'Сести тап' },
    rasm: { short: 'Сүўрет', full: 'Сүўрет бойынша айтыў' },
    soz: { short: 'Сөз', full: 'Сөз дүзиў' },
    gap: { short: 'Гәп', full: 'Гәп дүзиў' },
    hikoya: { short: 'Ертек', full: 'Гүрриң дүзиў' },
    talaffuz: { short: 'Айтылыў', full: 'Айтылыў шынығыўы' },
    hikoyachalar: { short: 'Гүрриң', full: 'Аудио гүрриңлер' },
    artikulyatsiya: { short: 'Дем', full: 'Артикуляция ҳәм дем' },
    tez_aytish: { short: 'Жаңылтпаш', full: 'Жаңылтпашлар' },
    diagnostika: { short: 'Тест', full: 'Сөйлеў диагностикасы' },
    reja: { short: 'Реже', full: '14 күнлик реже' },
    home_sections: { short: 'Бөлимлер', full: 'Шынығыў бөлимлери' },
  },
};

const VALID_EXERCISE_VIEWS = new Set<ViewMode>([
  'tovush',
  'rasm',
  'soz',
  'gap',
  'hikoya',
  'talaffuz',
  'hikoyachalar',
  'artikulyatsiya',
  'tez_aytish',
  'diagnostika',
  'reja',
]);

function formatSoundLabel(sound: string, level: number, lang: AppLanguage): { shortLabel: string; fullLabel: string } {
  const cleanSound = sound.trim().toUpperCase();
  const shortLabel = `${cleanSound} · ${level}`;
  const fullByLang: Record<AppLanguage, string> = {
    uz: `«${cleanSound}» tovushi · ${level}-bosqich`,
    ru: `Звук «${cleanSound}» · этап ${level}`,
    en: `Sound “${cleanSound}” · Level ${level}`,
    kaa: `«${cleanSound}» сеси · ${level}-басқыш`,
  };
  return { shortLabel, fullLabel: fullByLang[lang] || fullByLang.uz };
}

function getModuleCopy(key: string, lang: AppLanguage): { shortLabel: string; fullLabel: string } {
  const dict = MODULE_LABELS[lang] || MODULE_LABELS.uz;
  const entry = dict[key] || dict.tovush;
  return { shortLabel: entry.short, fullLabel: entry.full };
}

/**
 * Resolves the student's next logical exercise from live progress:
 * 1. Pending 14-day personal plan task
 * 2. Latest diagnostic weakest-area recommendation
 * 3. Incomplete core modules & active unmastered pronunciation sound level
 * 4. Fallback to the home exercise sections anchor
 */
export function resolveNextDailyExercise(
  progress: UserProgress,
  lang: AppLanguage
): NextDailyExerciseTarget {
  const todayDone = Math.max(0, progress.todayExercisesDone ?? 0);

  // 1. Active 14-day Personal Plan pending task
  const planDays = progress.personalPlan14Day?.days;
  if (Array.isArray(planDays) && planDays.length > 0) {
    for (const day of planDays) {
      const pendingTask = day.tasks?.find((task) => !task.completed);
      if (pendingTask && VALID_EXERCISE_VIEWS.has(pendingTask.targetModule)) {
        if (pendingTask.targetModule === 'talaffuz' && pendingTask.targetSound) {
          const sound = pendingTask.targetSound.trim().toUpperCase();
          const prog = computeSoundProgression(progress.pronunciationStats?.[sound]);
          const labels = formatSoundLabel(sound, prog.unlockedMaxLevel, lang);
          return {
            kind: 'sound_level',
            view: 'talaffuz',
            sound,
            level: prog.unlockedMaxLevel,
            ...labels,
          };
        }
        const labels = getModuleCopy(pendingTask.targetModule, lang);
        return {
          kind: 'view',
          view: pendingTask.targetModule,
          ...labels,
        };
      }
    }
  }

  // Compute totals for the 5 core interactive modules
  const coreModules: {
    view: 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya';
    done: number;
    total: number;
  }[] = [
    {
      view: 'tovush',
      done: progress.moduleProgress?.tovush ?? 0,
      total: Math.max(1, getTovushExercises(lang).length),
    },
    {
      view: 'rasm',
      done: progress.moduleProgress?.rasm ?? 0,
      total: Math.max(1, getRasmExercises(lang).length),
    },
    {
      view: 'soz',
      done: progress.moduleProgress?.soz ?? 0,
      total: Math.max(1, getSozTuzExercises(lang).length),
    },
    {
      view: 'gap',
      done: progress.moduleProgress?.gap ?? 0,
      total: Math.max(1, getGapTuzExercises(lang).length),
    },
    {
      view: 'hikoya',
      done: progress.moduleProgress?.hikoya ?? 0,
      total: Math.max(1, getHikoyaExercises(lang).length),
    },
  ];

  // 2. Latest diagnostic weakest-area recommendation (if not already maxed)
  const latestDiag =
    Array.isArray(progress.diagnosticHistory) && progress.diagnosticHistory.length > 0
      ? progress.diagnosticHistory[progress.diagnosticHistory.length - 1]
      : null;

  if (latestDiag?.recommendations?.length) {
    for (const rec of latestDiag.recommendations) {
      if (!VALID_EXERCISE_VIEWS.has(rec.moduleId)) continue;
      const coreMatch = coreModules.find((m) => m.view === rec.moduleId);
      if (coreMatch && coreMatch.done >= coreMatch.total) continue;
      const labels = getModuleCopy(rec.moduleId, lang);
      return {
        kind: 'view',
        view: rec.moduleId,
        ...labels,
      };
    }
  }

  // 3. Build progressive candidate queue: incomplete core modules + active unmastered pronunciation sound
  const candidates: NextDailyExerciseTarget[] = [];

  const incompleteCores = coreModules
    .filter((m) => m.done < m.total)
    .sort((a, b) => a.done / a.total - b.done / b.total);

  for (const mod of incompleteCores) {
    const labels = getModuleCopy(mod.view, lang);
    candidates.push({
      kind: 'view',
      view: mod.view,
      ...labels,
    });
  }

  // Active pronunciation sound (prefer in-progress unmastered sound, then first unmastered sound)
  const trackedSounds = getTrackedSounds(lang);
  let activeSoundTarget: NextDailyExerciseTarget | null = null;
  let fallbackSoundTarget: NextDailyExerciseTarget | null = null;

  for (const sound of trackedSounds) {
    const prog = computeSoundProgression(progress.pronunciationStats?.[sound]);
    if (prog.isAllMastered) continue;
    const labels = formatSoundLabel(sound, prog.unlockedMaxLevel, lang);
    const entry: NextDailyExerciseTarget = {
      kind: 'sound_level',
      view: 'talaffuz',
      sound,
      level: prog.unlockedMaxLevel,
      ...labels,
    };
    if (prog.completedLevels.length > 0 && !activeSoundTarget) {
      activeSoundTarget = entry;
      break;
    }
    if (!fallbackSoundTarget) {
      fallbackSoundTarget = entry;
    }
  }

  const chosenSound = activeSoundTarget || fallbackSoundTarget;
  if (chosenSound) {
    // Interleave pronunciation training as the 2nd step when core modules exist, or 1st if in-progress
    if (activeSoundTarget && candidates.length > 0) {
      candidates.splice(1, 0, chosenSound);
    } else {
      candidates.push(chosenSound);
    }
  }

  if (candidates.length > 0) {
    return candidates[todayDone % candidates.length];
  }

  // 4. Safe fallback: scroll directly to the home exercise sections
  const fallbackLabels = getModuleCopy('home_sections', lang);
  return {
    kind: 'home_sections',
    ...fallbackLabels,
  };
}
