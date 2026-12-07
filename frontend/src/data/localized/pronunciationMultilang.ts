/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PronunciationExercise } from '../../types';
import { AppLanguage } from '../../i18n/types';
import {
  ARTICULATION_GROUPS_BY_LANG,
  ArticulationGroupMeta,
  TargetSoundMeta,
  expandCompactSoundBanks,
  extractTargetSoundsMeta,
} from './pronunciationTypes';
import { RU_PRONUNCIATION_BANKS } from './ruPronunciationBank';
import { EN_PRONUNCIATION_BANKS } from './enPronunciationBank';
import { KAA_PRONUNCIATION_BANKS } from './kaaPronunciationBank';

export type { TargetSoundMeta, ArticulationGroupMeta };
export { ARTICULATION_GROUPS_BY_LANG };

/**
 * Target sound metadata for all non-Uzbek languages:
 * - Russian (`ru`): 17 sounds across 4 clinical groups (Р, Рь, Л, Ль | С, Сь, З, Зь, Ц | Ш, Ж, Ч, Щ | К, Г, Х, Ы)
 * - English (`en`): 12 sounds across 5 SLP groups (TH | R | L | S, Z, SH, ZH, CH, J | NG, W, V)
 * - Karakalpak (`kaa`, strictly Cyrillic): 16 sounds across 5 groups (Р, Л | С, З, Ш, Ж, Ч | Қ, Ғ, Х, Ҳ | Ң | Ә, Ө, Ү, Ы)
 */
export const MULTILANG_TARGET_SOUNDS_META: Record<Exclude<AppLanguage, 'uz'>, TargetSoundMeta[]> = {
  ru: extractTargetSoundsMeta(RU_PRONUNCIATION_BANKS),
  en: extractTargetSoundsMeta(EN_PRONUNCIATION_BANKS),
  kaa: extractTargetSoundsMeta(KAA_PRONUNCIATION_BANKS),
};

/**
 * Full 8-stage × 3-item exercise catalogs per language:
 * - Russian: 408 exercises (17 × 24)
 * - English: 288 exercises (12 × 24)
 * - Karakalpak: 384 exercises (16 × 24)
 */
export const MULTILANG_PRONUNCIATION_EXERCISES: Record<
  Exclude<AppLanguage, 'uz'>,
  PronunciationExercise[]
> = {
  ru: expandCompactSoundBanks('ru', RU_PRONUNCIATION_BANKS),
  en: expandCompactSoundBanks('en', EN_PRONUNCIATION_BANKS),
  kaa: expandCompactSoundBanks('kaa', KAA_PRONUNCIATION_BANKS),
};
