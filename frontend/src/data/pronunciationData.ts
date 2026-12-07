import { PronunciationExercise } from '../types';
import { R_AND_L_EXERCISES } from './pronunciation/rAndLSounds';
import { S_AND_SH_EXERCISES } from './pronunciation/sAndShSounds';
import { CH_AND_Q_EXERCISES } from './pronunciation/chAndQSounds';

export const EXERCISES_PER_LEVEL = 3;
export const TOTAL_PRONUNCIATION_LEVELS = 8;

export const TARGET_SOUNDS_META = [
  { sound: 'R', groupId: 'uz-sonor', title: 'R tovushi (Rotatsizm)', color: 'from-rose-500 to-red-600', icon: '🚗', description: 'Til uchining yuqori tishlar va tanglayda titrashi' },
  { sound: 'L', groupId: 'uz-sonor', title: 'L tovushi (Lambdatsizm)', color: 'from-amber-500 to-yellow-600', icon: '🍋', description: 'Til uchi yuqori tishlar orqasiga tekkizilib havo yon tomondan o‘tadi' },
  { sound: 'S', groupId: 'uz-fricative', title: 'S tovushi (Hushtakli)', color: 'from-emerald-500 to-teal-600', icon: '⏰', description: 'Til oldi tishlarga yaqinlashib tor yoriq hosil qiladi' },
  { sound: 'SH', groupId: 'uz-fricative', title: 'SH tovushi (Shitirlovchi)', color: 'from-sky-500 to-blue-600', icon: '🧣', description: 'Til uchi yuqoriga ko‘tarilib «kosacha» shaklini oladi' },
  { sound: 'CH', groupId: 'uz-affricate', title: 'CH tovushi (Afrikata)', color: 'from-purple-500 to-indigo-600', icon: '☕', description: 'T va SH tovushlarining uyg‘unlashgan tez talaffuzi' },
  { sound: 'Q', groupId: 'uz-affricate', title: 'Q tovushi (Chuqur til orqa)', color: 'from-orange-500 to-amber-700', icon: '🦅', description: 'Til ildizining yumshoq tanglayga zich tegishi' },
];

export const PRONUNCIATION_EXERCISES: PronunciationExercise[] = [
  ...R_AND_L_EXERCISES,
  ...S_AND_SH_EXERCISES,
  ...CH_AND_Q_EXERCISES,
];

export function getExercisesForSoundLevel(sound: string, level: number): PronunciationExercise[] {
  return PRONUNCIATION_EXERCISES.filter(
    (ex) => ex.targetSound === sound && ex.level === level
  );
}
