/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Badge,
  DiagnosticArea,
  DiagnosticQuestion,
  GapTuzExercise,
  HikoyaExercise,
  PronunciationExercise,
  RasmExercise,
  ResourceItem,
  SozTuzExercise,
  Story,
  TovushExercise,
  WarmUpExercise,
} from '../types';
import { AppLanguage } from '../i18n/types';

// Existing Uzbek datasets (100% preserved)
import { PRONUNCIATION_EXERCISES, TARGET_SOUNDS_META } from './pronunciationData';
import { STORIES_DATA } from './storiesData';
import { DIAGNOSTIC_AREAS_META, DIAGNOSTIC_QUESTIONS } from './diagnosticData';
import {
  ALL_BADGES,
  GAP_TUZ_EXERCISES,
  HIKOYA_EXERCISES,
  RASM_EXERCISES,
  SOZ_TUZ_EXERCISES,
  TOVUSH_EXERCISES,
} from './exercisesData';
import { RESOURCES_DATA } from './resourcesData';
import { WARM_UP_EXERCISES } from './warmUpData';

// Multi-language datasets (Russian, English, Cyrillic Karakalpak)
import {
  ARTICULATION_GROUPS_BY_LANG,
  ArticulationGroupMeta,
  MULTILANG_PRONUNCIATION_EXERCISES,
  MULTILANG_TARGET_SOUNDS_META,
  TargetSoundMeta,
} from './localized/pronunciationMultilang';
import { MULTILANG_STORIES } from './localized/storiesMultilang';
import {
  MULTILANG_BADGES,
  MULTILANG_DIAGNOSTIC_AREAS,
  MULTILANG_DIAGNOSTIC_QUESTIONS,
  MULTILANG_GAP_TUZ_EXERCISES,
  MULTILANG_HIKOYA_EXERCISES,
  MULTILANG_RASM_EXERCISES,
  MULTILANG_SOZ_TUZ_EXERCISES,
  MULTILANG_TOVUSH_EXERCISES,
} from './localized/diagnosticsAndExercisesMultilang';
import {
  MULTILANG_RESOURCES,
  MULTILANG_WARMUP_EXERCISES,
} from './localized/libraryAndWarmupMultilang';

export type { TargetSoundMeta, ArticulationGroupMeta };

export function getArticulationGroups(lang: AppLanguage): ArticulationGroupMeta[] {
  return ARTICULATION_GROUPS_BY_LANG[lang];
}

export function getTargetSoundsMeta(lang: AppLanguage): TargetSoundMeta[] {
  if (lang === 'uz') return TARGET_SOUNDS_META;
  return MULTILANG_TARGET_SOUNDS_META[lang];
}

export function getPronunciationExercises(lang: AppLanguage): PronunciationExercise[] {
  if (lang === 'uz') return PRONUNCIATION_EXERCISES;
  return MULTILANG_PRONUNCIATION_EXERCISES[lang];
}

export function getExercisesForSoundLevelByLang(
  lang: AppLanguage,
  sound: string,
  level: number
): PronunciationExercise[] {
  return getPronunciationExercises(lang).filter(
    (ex) => ex.targetSound === sound && ex.level === level
  );
}

export function getStoriesByLang(lang: AppLanguage): Story[] {
  if (lang === 'uz') return STORIES_DATA;
  return MULTILANG_STORIES[lang];
}

export function getDiagnosticAreasMeta(
  lang: AppLanguage
): Record<DiagnosticArea, { title: string; desc: string; icon: string; color: string }> {
  if (lang === 'uz') return DIAGNOSTIC_AREAS_META;
  return MULTILANG_DIAGNOSTIC_AREAS[lang];
}

export function getDiagnosticQuestions(lang: AppLanguage): DiagnosticQuestion[] {
  if (lang === 'uz') return DIAGNOSTIC_QUESTIONS;
  return MULTILANG_DIAGNOSTIC_QUESTIONS[lang];
}

export function getTovushExercises(lang: AppLanguage): TovushExercise[] {
  if (lang === 'uz') return TOVUSH_EXERCISES;
  return MULTILANG_TOVUSH_EXERCISES[lang];
}

export function getRasmExercises(lang: AppLanguage): RasmExercise[] {
  if (lang === 'uz') return RASM_EXERCISES;
  return MULTILANG_RASM_EXERCISES[lang];
}

export function getSozTuzExercises(lang: AppLanguage): SozTuzExercise[] {
  if (lang === 'uz') return SOZ_TUZ_EXERCISES;
  return MULTILANG_SOZ_TUZ_EXERCISES[lang];
}

export function getGapTuzExercises(lang: AppLanguage): GapTuzExercise[] {
  if (lang === 'uz') return GAP_TUZ_EXERCISES;
  return MULTILANG_GAP_TUZ_EXERCISES[lang];
}

export function getHikoyaExercises(lang: AppLanguage): HikoyaExercise[] {
  if (lang === 'uz') return HIKOYA_EXERCISES;
  return MULTILANG_HIKOYA_EXERCISES[lang];
}

export function getBadgesByLang(lang: AppLanguage): Badge[] {
  if (lang === 'uz') return ALL_BADGES;
  return MULTILANG_BADGES[lang];
}

export function getResourcesByLang(lang: AppLanguage): ResourceItem[] {
  if (lang === 'uz') return RESOURCES_DATA;
  return MULTILANG_RESOURCES[lang];
}

export function getWarmUpExercisesByLang(lang: AppLanguage): WarmUpExercise[] {
  if (lang === 'uz') return WARM_UP_EXERCISES;
  return MULTILANG_WARMUP_EXERCISES[lang];
}
