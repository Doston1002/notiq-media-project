'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { PronunciationSoundProgress, ViewMode } from '../types';
import { EXERCISES_PER_LEVEL } from '../data/pronunciationData';
import { getTargetSoundsMeta, getExercisesForSoundLevelByLang } from '../data/contentRegistry';
import { useAppLanguage } from '../i18n';
import { computeSoundProgression, createFreshSoundStat } from '../utils/storage';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';
import { 
  Compass, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  Play, 
  Volume2, 
  ArrowRight, 
  Star, 
  Flame, 
  Trophy, 
  ChevronRight,
  Info,
  Crown
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface LearningRoadmapProps {
  onNavigate?: (view: ViewMode) => void;
  onStartLevel?: (sound: string, level: number) => void;
  soundProgress?: Record<string, PronunciationSoundProgress>;
  className?: string;
  studentName?: string;
  isMobile?: boolean;
  onOpenMasteryModal?: (sound: string) => void;
}

// 8 Pedagogical Levels Metadata from Easy to Hard
export interface RoadmapLevelMeta {
  level: number;
  title: string;
  shortTitle: string;
  category: 'easy' | 'medium' | 'hard';
  categoryLabel: string;
  categoryColor: string;
  categoryBadgeBg: string;
  difficultyDots: number; // 1, 2, or 3
  emoji: string;
  description: string;
  pedagogicalGoal: string;
}

const ROADMAP_LEVEL_EMOJIS = ['🚗', '🎵', '🚀', '🛒', '🍎', '🖊️', '🖼️', '🏆'];

export const ROADMAP_LEVELS: RoadmapLevelMeta[] = [
  {
    level: 1,
    title: '1-bosqich: Faqat tovush',
    shortTitle: 'Faqat tovush',
    category: 'easy',
    categoryLabel: 'Oson',
    categoryColor: 'text-emerald-600 border-emerald-300 bg-emerald-50',
    categoryBadgeBg: 'bg-emerald-500',
    difficultyDots: 1,
    emoji: '🚗',
    description: 'Tovushni alohida holatda toza va jarangdor aytish.',
    pedagogicalGoal: 'Til va lablarning to‘g‘ri artikulyatsion holatini hosil qilish.',
  },
  {
    level: 2,
    title: '2-bosqich: Tovush + unli',
    shortTitle: 'Bo‘g‘inlar',
    category: 'easy',
    categoryLabel: 'Oson',
    categoryColor: 'text-emerald-600 border-emerald-300 bg-emerald-50',
    categoryBadgeBg: 'bg-emerald-500',
    difficultyDots: 1,
    emoji: '🎵',
    description: 'Tovushni unlilar bilan qo‘shib bo‘g‘inlarda talaffuz qilish.',
    pedagogicalGoal: 'Bo‘g‘inlar tarkibida tovush pozitsiyasini mustahkamlash.',
  },
  {
    level: 3,
    title: '3-bosqich: Tovush so‘z boshida',
    shortTitle: 'So‘z boshida',
    category: 'medium',
    categoryLabel: 'O‘rtacha',
    categoryColor: 'text-amber-600 border-amber-300 bg-amber-50',
    categoryBadgeBg: 'bg-amber-500',
    difficultyDots: 2,
    emoji: '🚀',
    description: 'So‘z boshida kelgan nishon tovushga urg‘u berib aytish.',
    pedagogicalGoal: 'So‘z boshidagi tovush artikulyatsiyasini avtomatlashtirish.',
  },
  {
    level: 4,
    title: '4-bosqich: Tovush so‘z o‘rtasida',
    shortTitle: 'So‘z o‘rtasida',
    category: 'medium',
    categoryLabel: 'O‘rtacha',
    categoryColor: 'text-amber-600 border-amber-300 bg-amber-50',
    categoryBadgeBg: 'bg-amber-500',
    difficultyDots: 2,
    emoji: '🛒',
    description: 'So‘z o‘rtasida tovushni to‘liq va aniq saqlash.',
    pedagogicalGoal: 'O‘rta bo‘g‘inlarda tovush almashishining oldini olish.',
  },
  {
    level: 5,
    title: '5-bosqich: Tovush so‘z oxirida',
    shortTitle: 'So‘z oxirida',
    category: 'medium',
    categoryLabel: 'O‘rtacha',
    categoryColor: 'text-amber-600 border-amber-300 bg-amber-50',
    categoryBadgeBg: 'bg-amber-500',
    difficultyDots: 2,
    emoji: '🍎',
    description: 'So‘z oxirida tovush tiniq va aniq eshitilishi.',
    pedagogicalGoal: 'So‘z oxirida tovushni yutib yubormasdan tugallash.',
  },
  {
    level: 6,
    title: '6-bosqich: Qisqa iboralar',
    shortTitle: 'Iboralar',
    category: 'hard',
    categoryLabel: 'Murakkab',
    categoryColor: 'text-rose-600 border-rose-300 bg-rose-50',
    categoryBadgeBg: 'bg-rose-500',
    difficultyDots: 3,
    emoji: '🖊️',
    description: 'Bir necha so‘zli birikmalarda bir maromda talaffuz qilish.',
    pedagogicalGoal: 'Nutqiy nafas va so‘zlararo ritmni shakllantirish.',
  },
  {
    level: 7,
    title: '7-bosqich: To‘liq gaplar',
    shortTitle: 'To‘liq gaplar',
    category: 'hard',
    categoryLabel: 'Murakkab',
    categoryColor: 'text-rose-600 border-rose-300 bg-rose-50',
    categoryBadgeBg: 'bg-rose-500',
    difficultyDots: 3,
    emoji: '🖼️',
    description: 'Mazmunli to‘liq gaplarda nishon tovushni tabiiy qo‘llash.',
    pedagogicalGoal: 'Fikrlash jarayonida to‘g‘ri talaffuzni mustaqil boshqarish.',
  },
  {
    level: 8,
    title: '8-bosqich: Bog‘lanishli nutq',
    shortTitle: 'Hikoyacha & Nutq',
    category: 'hard',
    categoryLabel: 'Yuqori',
    categoryColor: 'text-purple-600 border-purple-300 bg-purple-50',
    categoryBadgeBg: 'bg-purple-600',
    difficultyDots: 3,
    emoji: '🏆',
    description: 'Qisqa hikoya va tez aytishlarni ifodali so‘zlash.',
    pedagogicalGoal: 'Ravon va to‘g‘ri erkin nutqqa erishish.',
  },
];

export const LearningRoadmap: React.FC<LearningRoadmapProps> = ({
  onNavigate,
  onStartLevel,
  soundProgress = {},
  className = '',
  studentName = 'Jasur',
  isMobile = false,
  onOpenMasteryModal,
}) => {
  const { lang, t } = useAppLanguage();
  const targetSoundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);
  const localizedLevelNames = useMemo(() => {
    const raw = t('talaffuz.levelNames', { returnObjects: true });
    return Array.isArray(raw) ? (raw as string[]) : ROADMAP_LEVELS.map((l) => l.title);
  }, [t]);

  const roadmapLevels: RoadmapLevelMeta[] = useMemo(() => {
    return ROADMAP_LEVELS.map((base, idx) => {
      const fullTitle = localizedLevelNames[idx] || base.title;
      const shortTitle = fullTitle.includes(':') ? fullTitle.split(':').slice(1).join(':').trim() : fullTitle;
      const catLabel =
        base.category === 'easy'
          ? t('common.easy')
          : base.category === 'medium'
          ? t('common.medium')
          : t('common.hard');
      return {
        ...base,
        emoji: ROADMAP_LEVEL_EMOJIS[idx] || base.emoji,
        title: fullTitle,
        shortTitle,
        categoryLabel: catLabel,
      };
    });
  }, [localizedLevelNames, t]);

  // Current active sound selected in the roadmap view
  const [activeSound, setActiveSound] = useState<string>(() => targetSoundsMeta[0]?.sound || 'R');

  // Reset active sound when language switches so Russian/English/Karakalpak sounds load cleanly
  useEffect(() => {
    if (!targetSoundsMeta.some((s) => s.sound === activeSound)) {
      const firstSound = targetSoundsMeta[0]?.sound || 'R';
      setActiveSound(firstSound);
    }
  }, [lang, targetSoundsMeta, activeSound]);

  // Fresh users always start cleanly at level 1 (0/3)
  const soundData: PronunciationSoundProgress =
    soundProgress[activeSound] || createFreshSoundStat(activeSound);
  const progression = computeSoundProgression(soundData);
  const currentLevelNumber = progression.unlockedMaxLevel;

  const [selectedLevelNumber, setSelectedLevelNumber] = useState<number>(currentLevelNumber);

  // Keep selected node synced when active sound's unlocked stage advances
  useEffect(() => {
    setSelectedLevelNumber(currentLevelNumber);
  }, [activeSound, currentLevelNumber, lang]);

  // Sync selected level when active sound changes
  const handleSelectSound = (sound: string) => {
    setActiveSound(sound);
    const targetProg = computeSoundProgression(soundProgress[sound] || createFreshSoundStat(sound));
    setSelectedLevelNumber(targetProg.unlockedMaxLevel);
  };

  const selectedMilestone =
    roadmapLevels.find((lvl) => lvl.level === selectedLevelNumber) || roadmapLevels[0];

  // All 3 exercises available for the active sound and selected level in current language
  const relatedExercises = getExercisesForSoundLevelByLang(lang, activeSound, selectedLevelNumber);
  const selectedLevelCompletedIds = progression.getLevelCompletedIds(selectedLevelNumber);
  const selectedLevelStars = progression.getLevelCompletedCount(selectedLevelNumber);
  const isSelectedCompleted = progression.isLevelCompleted(selectedLevelNumber);
  const isSelectedCurrent = !isSelectedCompleted && selectedLevelNumber === currentLevelNumber;
  const isSelectedLocked = progression.isLevelLocked(selectedLevelNumber);

  const targetSoundMeta = targetSoundsMeta.find((s) => s.sound === activeSound) || targetSoundsMeta[0];

  // Calculate real percentage & earned stars for this sound
  const completedLevelsCount = progression.completedLevels.length;
  const completionPercentage = Math.round((progression.totalEarnedStars / progression.maxStars) * 100);
  const earnedStarsForSound = progression.totalEarnedStars;
  const maxStarsForSound = progression.maxStars;

  // Path line fill ratio across the 7 segments connecting nodes 1..8
  const desktopPathRatio = progression.isAllMastered
    ? 1
    : completedLevelsCount / 7;

  // Handle launch of practice (strictly blocks locked levels)
  const handleLaunchLevel = (level: number) => {
    if (progression.isLevelLocked(level)) {
      setSelectedLevelNumber(currentLevelNumber);
      return;
    }
    if (onStartLevel) {
      onStartLevel(activeSound, level);
    } else if (onNavigate) {
      onNavigate('talaffuz');
    }
  };

  // Play audio sample
  const handlePlaySample = (text: string) => {
    audioManager.speakText(text);
  };

  return (
    <section 
      id="student-learning-roadmap" 
      className={`bg-white rounded-3xl border-2 border-indigo-100 shadow-xl shadow-indigo-100/40 overflow-hidden ${className}`}
    >
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-sky-600 text-white p-4 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-2xl min-w-0">
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold border border-white/30 text-amber-200 max-w-full">
              <Compass className="w-3.5 h-3.5 animate-spin shrink-0" style={{ animationDuration: '8s' }} />
              <span className="truncate">{t('talaffuz.stagePathTitle')}</span>
              <AudioButton 
                textToSpeak={t('talaffuz.subtitle')}
                size="sm"
                variant="pill"
                className="text-slate-800 ml-0.5 py-0.5 px-2 bg-white/90 shrink-0"
              />
            </div>

            <h2 className="font-display font-black text-xl sm:text-3xl lg:text-4xl tracking-tight text-white flex items-center gap-2 flex-wrap">
              <span>{t('talaffuz.stagePathTitle')}</span>
              <span className="text-xl sm:text-2xl">🌟</span>
            </h2>

            <p className="text-indigo-100 text-xs sm:text-sm leading-relaxed font-medium">
              {t('talaffuz.subtitle')}
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-3.5 sm:p-4 flex flex-col items-stretch justify-center text-center gap-2 w-full md:w-auto md:min-w-[210px] shrink-0">
            <div className="flex items-center justify-between md:justify-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-400 text-amber-950 font-black flex items-center justify-center text-base sm:text-lg shadow-sm shrink-0">
                ⭐
              </div>
              <div className="text-left md:text-center flex-1 md:flex-none min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-amber-200 font-bold">
                  {t('home.totalStarsLabel')}
                </div>
                <div className="font-black text-lg sm:text-xl text-white font-display flex items-center md:justify-center gap-1 tabular-nums">
                  <span>{earnedStarsForSound} / {maxStarsForSound}</span>
                  <span className="text-amber-300 text-xs sm:text-sm">{t('common.stars')}</span>
                </div>
              </div>
            </div>

            <div className="w-full bg-white/20 h-2.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-amber-300 to-emerald-400 rounded-full transition-all duration-700"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="text-[11px] text-amber-200 font-bold tabular-nums">
              {completedLevelsCount} / 8 ({completionPercentage}%)
            </div>
            {progression.isAllMastered && onOpenMasteryModal && (
              <button
                type="button"
                onClick={() => onOpenMasteryModal(activeSound)}
                className="mt-1 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>{t('ai.masteryBadgeTitle')}</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Target Sound Switcher Pills */}
        <div className="mt-5 pt-4 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs font-bold text-indigo-100 flex items-center gap-1.5">
            <span>{t('talaffuz.selectSound')}:</span>
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {targetSoundsMeta.map((meta) => {
              const isSelected = activeSound === meta.sound;
              const metaProg = computeSoundProgression(
                soundProgress[meta.sound] || createFreshSoundStat(meta.sound)
              );
              const soundDone = metaProg.completedLevels.length;
              
              return (
                <button
                  key={meta.sound}
                  id={`roadmap-sound-tab-${meta.sound}`}
                  type="button"
                  onClick={() => handleSelectSound(meta.sound)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-bold text-[11px] sm:text-xs transition-all cursor-pointer shadow-xs whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-indigo-900 shadow-md ring-2 ring-amber-300'
                      : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
                  }`}
                >
                  <span className="text-sm">{meta.icon}</span>
                  <span>{meta.sound} ({t('common.soundSuffix')})</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums flex items-center gap-0.5 ${
                    isSelected ? 'bg-amber-100 text-amber-900' : 'bg-black/20 text-indigo-100'
                  }`}>
                    {metaProg.isAllMastered ? (
                      <Crown className="w-3 h-3 text-amber-500 fill-amber-400 shrink-0" />
                    ) : null}
                    <span>{metaProg.totalEarnedStars}⭐</span>
                    <span className="opacity-70">({soundDone}/8)</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Difficulty Zones Legend */}
      <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-700">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>{t('talaffuz.chooseLevel')}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-semibold text-slate-600 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-xs" />
            <span className="text-slate-800 font-bold">1–2: {t('common.easy')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 shadow-xs" />
            <span className="text-slate-800 font-bold">3–5: {t('common.medium')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500 shadow-xs" />
            <span className="text-slate-800 font-bold">6–8: {t('common.hard')}</span>
          </div>
        </div>
      </div>

      {/* 4. VISUAL PATH-BASED PROGRESS LINE */}
      <div className={`bg-gradient-to-b from-white via-indigo-50/20 to-white relative ${isMobile ? 'p-3 sm:p-4' : 'p-6 sm:p-8'}`}>
        
        {!isMobile && (
          <div className="hidden md:block relative max-w-5xl mx-auto my-4">
            
            <svg 
              className="absolute inset-0 w-full h-full pointer-events-none z-0" 
              viewBox="0 0 1000 280" 
              preserveAspectRatio="none"
            >
            <defs>
              <linearGradient id="roadmapPathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="45%" stopColor="#f59e0b" />
                <stop offset="75%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
              <filter id="pathShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#4f46e5" floodOpacity="0.15" />
              </filter>
            </defs>

            <path
              d="M 125,70 L 875,70 C 940,70 940,210 875,210 L 125,210"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="6,8"
            />

            <path
              d="M 125,70 L 875,70 C 940,70 940,210 875,210 L 125,210"
              fill="none"
              stroke="url(#roadmapPathGradient)"
              strokeWidth="10"
              strokeLinecap="round"
              filter="url(#pathShadow)"
              strokeDasharray="2100"
              strokeDashoffset={2100 - desktopPathRatio * 2100}
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          <div className="relative z-10 space-y-16 py-2">
            
            {/* ROW 1: Levels 1, 2, 3, 4 */}
            <div className="grid grid-cols-4 gap-4 px-4">
              {roadmapLevels.slice(0, 4).map((lvl) => {
                const isCompleted = progression.isLevelCompleted(lvl.level);
                const isCurrent = !isCompleted && lvl.level === currentLevelNumber;
                const isSelected = lvl.level === selectedLevelNumber;
                const isLocked = progression.isLevelLocked(lvl.level);
                const levelStars = progression.getLevelCompletedCount(lvl.level);

                return (
                  <div key={lvl.level} className="flex flex-col items-center text-center group">
                    <div className="h-7 mb-1 flex items-center justify-center">
                      {isCurrent && (
                        <div className="animate-bounce inline-flex items-center gap-1 bg-amber-400 text-amber-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-md border border-amber-300 whitespace-nowrap">
                          <span>👦 {t('common.inProgress')}</span>
                        </div>
                      )}
                    </div>

                    <button
                      id={`roadmap-node-${lvl.level}`}
                      type="button"
                      onClick={() => {
                        setSelectedLevelNumber(lvl.level);
                        if (isCompleted) {
                          confetti({ particleCount: 25, spread: 60 });
                        }
                      }}
                      className={`relative w-20 h-20 rounded-3xl flex flex-col items-center justify-center transition-all duration-300 cursor-pointer shadow-lg ${
                        isCompleted
                          ? 'bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-600 text-white shadow-emerald-200 hover:scale-105 ring-2 ring-emerald-300'
                          : isCurrent
                          ? 'bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 text-white shadow-amber-300 ring-4 ring-amber-300 ring-offset-2 scale-110'
                          : 'bg-white text-slate-400 border-2 border-slate-200 hover:border-indigo-300 hover:scale-102'
                      } ${isSelected ? 'ring-4 ring-indigo-500 ring-offset-2 scale-108' : ''}`}
                    >
                      <span className={`text-2xl mb-0.5 ${isLocked ? 'opacity-65' : ''}`}>{lvl.emoji}</span>
                      <span className="font-display font-black text-xs">
                        {t('common.level')} {lvl.level}
                      </span>

                      <span className={`absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-white ${
                        isCompleted
                          ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-amber-950 ring-2 ring-amber-200'
                          : isCurrent
                          ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-300'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}>
                        {isCompleted ? '⭐' : isCurrent ? '★' : <Lock className="w-3 h-3" />}
                      </span>
                    </button>

                    <div className="mt-2.5 flex flex-col items-center">
                      {isCompleted ? (
                        <div className="flex items-center justify-center gap-0.5 mb-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shadow-2xs">
                          {[0, 1, 2].map((i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-500" />
                          ))}
                          <span className="text-[10px] font-black tabular-nums text-amber-900 ml-0.5">3/3</span>
                        </div>
                      ) : isCurrent ? (
                        <div className="flex items-center justify-center gap-0.5 mb-1 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded-full shadow-2xs">
                          {[0, 1, 2].map((i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < levelStars ? 'fill-amber-400 text-amber-500' : 'text-amber-300'
                              }`}
                            />
                          ))}
                          <span className="text-[9px] font-black tabular-nums text-amber-900 ml-0.5">
                            {levelStars > 0 ? `${levelStars}/3` : t('common.start')}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-0.5 mb-1 text-slate-300">
                          <Star className="w-2.5 h-2.5 text-slate-300" />
                          <Star className="w-2.5 h-2.5 text-slate-300" />
                          <Star className="w-2.5 h-2.5 text-slate-300" />
                        </div>
                      )}

                      <div className="font-display font-black text-xs text-slate-800 leading-tight">
                        {lvl.shortTitle}
                      </div>
                      <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        lvl.category === 'easy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : lvl.category === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {lvl.categoryLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ROW 2: Levels 8, 7, 6, 5 */}
            <div className="grid grid-cols-4 gap-4 px-4">
              {roadmapLevels.slice(4, 8).reverse().map((lvl) => {
                const isCompleted = progression.isLevelCompleted(lvl.level);
                const isCurrent = !isCompleted && lvl.level === currentLevelNumber;
                const isSelected = lvl.level === selectedLevelNumber;
                const isLocked = progression.isLevelLocked(lvl.level);
                const levelStars = progression.getLevelCompletedCount(lvl.level);

                return (
                  <div key={lvl.level} className="flex flex-col items-center text-center group">
                    <div className="h-7 mb-1 flex items-center justify-center">
                      {isCurrent && (
                        <div className="animate-bounce inline-flex items-center gap-1 bg-amber-400 text-amber-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-md border border-amber-300 whitespace-nowrap">
                          <span>👦 {t('common.inProgress')}</span>
                        </div>
                      )}
                    </div>

                    <button
                      id={`roadmap-node-${lvl.level}`}
                      type="button"
                      onClick={() => {
                        setSelectedLevelNumber(lvl.level);
                        if (isCompleted) {
                          confetti({ particleCount: 25, spread: 60 });
                        }
                      }}
                      className={`relative w-20 h-20 rounded-3xl flex flex-col items-center justify-center transition-all duration-300 cursor-pointer shadow-lg ${
                        isCompleted
                          ? 'bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-600 text-white shadow-emerald-200 hover:scale-105 ring-2 ring-emerald-300'
                          : isCurrent
                          ? 'bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 text-white shadow-amber-300 ring-4 ring-amber-300 ring-offset-2 scale-110'
                          : 'bg-white text-slate-400 border-2 border-slate-200 hover:border-indigo-300 hover:scale-102'
                      } ${isSelected ? 'ring-4 ring-indigo-500 ring-offset-2 scale-108' : ''}`}
                    >
                      <span className={`text-2xl mb-0.5 ${isLocked ? 'opacity-65' : ''}`}>{lvl.emoji}</span>
                      <span className="font-display font-black text-xs">
                        {t('common.level')} {lvl.level}
                      </span>

                      <span className={`absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shadow-md border-2 border-white ${
                        isCompleted
                          ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-amber-950 ring-2 ring-amber-200'
                          : isCurrent
                          ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-300'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}>
                        {isCompleted ? '⭐' : isCurrent ? '★' : <Lock className="w-3 h-3" />}
                      </span>
                    </button>

                    <div className="mt-2.5 flex flex-col items-center">
                      {isCompleted ? (
                        <div className="flex items-center justify-center gap-0.5 mb-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shadow-2xs">
                          {[0, 1, 2].map((i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-500" />
                          ))}
                          <span className="text-[10px] font-black tabular-nums text-amber-900 ml-0.5">3/3</span>
                        </div>
                      ) : isCurrent ? (
                        <div className="flex items-center justify-center gap-0.5 mb-1 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded-full shadow-2xs">
                          {[0, 1, 2].map((i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < levelStars ? 'fill-amber-400 text-amber-500' : 'text-amber-300'
                              }`}
                            />
                          ))}
                          <span className="text-[9px] font-black tabular-nums text-amber-900 ml-0.5">
                            {levelStars > 0 ? `${levelStars}/3` : t('common.start')}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-0.5 mb-1 text-slate-300">
                          <Star className="w-2.5 h-2.5 text-slate-300" />
                          <Star className="w-2.5 h-2.5 text-slate-300" />
                          <Star className="w-2.5 h-2.5 text-slate-300" />
                        </div>
                      )}

                      <div className="font-display font-black text-xs text-slate-800 leading-tight">
                        {lvl.shortTitle}
                      </div>
                      <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        lvl.category === 'easy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : lvl.category === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {lvl.categoryLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>
      )}

        {/* MOBILE VIEW */}
        <div className={`${isMobile ? 'block' : 'block md:hidden'} relative max-w-md mx-auto py-2`}>
          <div className="absolute top-8 bottom-8 left-8 w-1.5 bg-slate-200 rounded-full">
            <div 
              className="w-full bg-gradient-to-b from-emerald-500 via-amber-400 to-rose-500 rounded-full transition-all duration-700"
              style={{ height: `${Math.min(100, desktopPathRatio * 100)}%` }}
            />
          </div>

          <div className="space-y-4 relative z-10">
            {roadmapLevels.map((lvl) => {
              const isCompleted = progression.isLevelCompleted(lvl.level);
              const isCurrent = !isCompleted && lvl.level === currentLevelNumber;
              const isSelected = lvl.level === selectedLevelNumber;
              const isLocked = progression.isLevelLocked(lvl.level);
              const levelStars = progression.getLevelCompletedCount(lvl.level);

              return (
                <div 
                  key={lvl.level}
                  onClick={() => setSelectedLevelNumber(lvl.level)}
                  className={`flex items-center gap-4 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-400 shadow-md' 
                      : isCurrent
                      ? 'bg-amber-50/80 border-amber-200 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  <div className={`relative w-13 h-13 rounded-2xl flex-shrink-0 flex flex-col items-center justify-center font-bold shadow-xs ${
                    isCompleted
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white ring-2 ring-emerald-300'
                      : isCurrent
                      ? 'bg-amber-500 text-white ring-4 ring-amber-300'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}>
                    <span className={`text-xl ${isLocked ? 'opacity-65' : ''}`}>{lvl.emoji}</span>
                    <span className="text-[10px] font-black">{lvl.level}</span>

                    <span className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shadow-xs ${
                      isCompleted
                        ? 'bg-amber-400 text-amber-950 border border-white'
                        : isCurrent
                        ? 'bg-amber-200 text-amber-900 border border-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}>
                      {isCompleted ? '⭐' : isCurrent ? '★' : '🔒'}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display font-black text-sm text-slate-900 truncate">
                        {lvl.title}
                      </span>
                      {isCompleted && (
                        <span className="bg-amber-50 border border-amber-200 text-amber-900 font-black text-[10px] px-1.5 py-0.5 rounded-full flex items-center gap-0.5 tabular-nums">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                          <span className="ml-0.5">3/3</span>
                        </span>
                      )}
                      {isCurrent && (
                        <span className="bg-amber-400 text-amber-950 font-black text-[9px] px-1.5 py-0.5 rounded-md tabular-nums">
                          {t('common.inProgress')} · {levelStars}/3
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        lvl.category === 'easy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : lvl.category === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {lvl.categoryLabel}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">
                        {isLocked ? t('common.locked') : lvl.shortTitle}
                      </span>
                    </div>
                  </div>

                  <ChevronRight className={`w-5 h-5 flex-shrink-0 ${isSelected ? 'text-indigo-600' : 'text-slate-300'}`} />
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. INTERACTIVE MILESTONE DETAIL CARD */}
        <div className={`mt-6 sm:mt-8 bg-gradient-to-br from-indigo-50 via-white to-amber-50/40 rounded-3xl border-2 border-indigo-100 shadow-md ${isMobile ? 'p-4' : 'p-6 sm:p-7'}`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            <div className="space-y-3 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{selectedMilestone.emoji}</span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-black text-lg sm:text-xl text-slate-900">
                      {selectedMilestone.title} ({activeSound} · {t('common.soundSuffix')})
                    </h3>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      selectedMilestone.category === 'easy'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedMilestone.category === 'medium'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {selectedMilestone.categoryLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {targetSoundMeta.title} • {targetSoundMeta.description}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-indigo-100/80 shadow-xs space-y-2">
                {relatedExercises.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-600 block">
                      {t('talaffuz.listenModel')} ({relatedExercises.length} {t('common.exercises')}):
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {relatedExercises.map((ex, idx) => {
                        const isExDone = isSelectedCompleted || selectedLevelCompletedIds.includes(ex.id);
                        return (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => handlePlaySample(ex.prompt || ex.wordOrPhrase)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border max-w-full ${
                              isExDone
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200'
                            }`}
                          >
                            {isExDone ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate max-w-[210px]">
                              {idx + 1}. {ex.wordOrPhrase}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch sm:justify-end gap-3 w-full lg:w-auto lg:min-w-[250px]">
              
              {isSelectedCompleted ? (
                <div className="w-full bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-2 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{t('common.completed')}:</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-emerald-200 shadow-2xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span className="text-xs font-black tabular-nums text-amber-900 ml-1">3/3</span>
                  </div>
                </div>
              ) : isSelectedCurrent ? (
                <div className="w-full bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Flame className="w-4 h-4 text-amber-600" />
                    <span>{t('common.inProgress')}:</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-amber-200 shadow-2xs text-[11px] font-bold tabular-nums text-amber-800">
                    <span>{selectedLevelStars}/{EXERCISES_PER_LEVEL} ⭐</span>
                  </div>
                </div>
              ) : (
                <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t('common.locked')}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {t('common.level')} {selectedMilestone.level}
                  </span>
                </div>
              )}

              {isSelectedLocked ? (
                <button
                  id="roadmap-btn-start-level"
                  type="button"
                  onClick={() => handleLaunchLevel(currentLevelNumber)}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-black px-5 py-3.5 rounded-2xl shadow-md active:scale-98 transition-all cursor-pointer text-xs sm:text-sm whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                  <span>{t('common.level')} {currentLevelNumber} → {t('common.start')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              ) : (
                <button
                  id="roadmap-btn-start-level"
                  type="button"
                  onClick={() => handleLaunchLevel(selectedMilestone.level)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black px-5 py-3.5 rounded-2xl shadow-lg shadow-rose-200/50 active:scale-98 transition-all cursor-pointer text-xs sm:text-sm whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-white shrink-0" />
                  <span>
                    {isSelectedCompleted
                      ? `${t('common.retry')} (${t('common.level')} ${selectedMilestone.level})`
                      : selectedLevelStars > 0
                      ? `${t('common.continue')} (${selectedLevelStars}/${EXERCISES_PER_LEVEL})`
                      : `${t('common.start')} (${t('common.level')} ${selectedMilestone.level})`}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}

            </div>

          </div>
        </div>

      </div>

    </section>
  );
};
