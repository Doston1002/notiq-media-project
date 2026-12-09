'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ViewMode, PronunciationSoundProgress, StarPathDailySnapshot } from '../types';
import { EXERCISES_PER_LEVEL } from '../data/pronunciationData';
import {
  getArticulationGroups,
  getTargetSoundsMeta,
  getPronunciationExercises,
  getExercisesForSoundLevelByLang,
} from '../data/contentRegistry';
import { useAppLanguage } from '../i18n';
import { computeSoundProgression, createFreshSoundStat } from '../utils/storage';
import { audioManager } from '../utils/audio';
import { UzbekIntonationProfile } from '../utils/uzbekSpeech';
import { 
  Mic, 
  Square, 
  Play, 
  RotateCcw, 
  Volume2, 
  Sparkles, 
  ArrowLeft,
  ChevronRight,
  Headphones,
  Star,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Trophy,
  Crown
} from 'lucide-react';
import { SoundStarPathMap } from './SoundStarPathMap';
import { PronunciationAnalyticsPanel } from './PronunciationAnalyticsPanel';
import { RealtimeAudioVisualizer } from './RealtimeAudioVisualizer';
import { PronunciationFeedbackCard } from './PronunciationFeedbackCard';
import {
  PronunciationEvaluation,
  requestPronunciationEvaluation,
  SpeechSummaryMetrics,
} from '../utils/speechAnalyzer';
import {
  type AiUserError,
  createSilentRecordingError,
  getAiErrorCopy,
  isSilentRecording,
  parseAiErrorResponse,
} from '../utils/aiError';

interface TalaffuzniRivojlantirishViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt?: (moduleKey: 'talaffuz' | 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya', isCorrect: boolean, stars?: number) => void;
  onEarnStars?: (amount: number) => void;
  onUpdateSoundProgress?: (
    sound: string,
    isCorrect: boolean,
    level: number,
    exerciseId?: string,
    attemptScore?: number
  ) => void;
  soundProgress?: Record<string, PronunciationSoundProgress>;
  starPathHistory?: StarPathDailySnapshot[];
  initialSound?: string;
  initialLevel?: number;
  isMobile?: boolean;
  onOpenMasteryModal?: (sound: string) => void;
}

export const TalaffuzniRivojlantirishView: React.FC<TalaffuzniRivojlantirishViewProps> = ({
  onNavigate,
  onRecordAttempt,
  onEarnStars,
  onUpdateSoundProgress,
  soundProgress = {},
  starPathHistory = [],
  initialSound,
  initialLevel,
  isMobile = false,
  onOpenMasteryModal,
}) => {
  const { lang, t } = useAppLanguage();
  const articulationGroups = useMemo(() => getArticulationGroups(lang), [lang]);
  const targetSoundsMeta = useMemo(() => getTargetSoundsMeta(lang), [lang]);
  const allLangExercises = useMemo(() => getPronunciationExercises(lang), [lang]);

  const resolvedInitialSound = useMemo(() => {
    if (initialSound && targetSoundsMeta.some((s) => s.sound === initialSound)) {
      return initialSound;
    }
    return targetSoundsMeta[0]?.sound || 'R';
  }, [initialSound, targetSoundsMeta]);

  const [activeGroupId, setActiveGroupId] = useState<string>('all');
  const [selectedSound, setSelectedSound] = useState<string>(resolvedInitialSound);
  const initialProgression = computeSoundProgression(
    soundProgress[resolvedInitialSound] || createFreshSoundStat(resolvedInitialSound)
  );
  const [selectedLevel, setSelectedLevel] = useState<number>(() =>
    Math.max(1, Math.min(initialLevel || initialProgression.unlockedMaxLevel, initialProgression.unlockedMaxLevel))
  );
  const [activeStage, setActiveStage] = useState<1 | 2>(1);

  const visibleSoundsMeta = useMemo(() => {
    if (activeGroupId === 'all') return targetSoundsMeta;
    const filtered = targetSoundsMeta.filter((s) => s.groupId === activeGroupId);
    return filtered.length > 0 ? filtered : targetSoundsMeta;
  }, [activeGroupId, targetSoundsMeta]);

  const activeGroupMeta = useMemo(
    () => articulationGroups.find((g) => g.id === activeGroupId) || null,
    [articulationGroups, activeGroupId]
  );

  // Reset articulatory group tab cleanly on language switch
  useEffect(() => {
    setActiveGroupId('all');
  }, [lang]);

  // Reset selected sound when switching language so language-specific clinical sounds activate cleanly
  useEffect(() => {
    if (!targetSoundsMeta.some((s) => s.sound === selectedSound)) {
      const nextSound = targetSoundsMeta[0]?.sound || 'R';
      setSelectedSound(nextSound);
      const nextProg = computeSoundProgression(
        soundProgress[nextSound] || createFreshSoundStat(nextSound)
      );
      setSelectedLevel(nextProg.unlockedMaxLevel);
      setExerciseIndex(0);
    }
  }, [lang, targetSoundsMeta, selectedSound, soundProgress]);

  const currentSoundMeta = targetSoundsMeta.find((s) => s.sound === selectedSound) || targetSoundsMeta[0];
  const soundStat = soundProgress[selectedSound] || createFreshSoundStat(selectedSound);
  const progression = computeSoundProgression(soundStat);
  const completedLevelsForSound = progression.completedLevels;
  const levelCompletedIds = progression.getLevelCompletedIds(selectedLevel);
  const levelCompletedCount = progression.getLevelCompletedCount(selectedLevel);
  const isCurrentLevelCompleted = progression.isLevelCompleted(selectedLevel);

  useEffect(() => {
    const targetSnd =
      initialSound && targetSoundsMeta.some((s) => s.sound === initialSound)
        ? initialSound
        : selectedSound;
    if (initialSound && targetSoundsMeta.some((s) => s.sound === initialSound)) {
      setSelectedSound(initialSound);
    }
    const targetProg = computeSoundProgression(
      soundProgress[targetSnd] || createFreshSoundStat(targetSnd)
    );
    if (initialLevel) {
      setSelectedLevel(Math.max(1, Math.min(initialLevel, targetProg.unlockedMaxLevel)));
    }
  }, [initialSound, initialLevel]);

  useEffect(() => {
    if (selectedLevel > progression.unlockedMaxLevel) {
      setSelectedLevel(progression.unlockedMaxLevel);
    }
  }, [selectedLevel, progression.unlockedMaxLevel]);

  const [showMicPrompt, setShowMicPrompt] = useState(false);
  const [micPermissionGranted, setMicPermissionGranted] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [lastRecordedBlob, setLastRecordedBlob] = useState<Blob | null>(null);
  const [isPlayingUserAudio, setIsPlayingUserAudio] = useState(false);
  const [isPlayingModelAudio, setIsPlayingModelAudio] = useState(false);
  const [isLoadingModelAudio, setIsLoadingModelAudio] = useState(false);
  const [justCompletedLevel, setJustCompletedLevel] = useState<number | null>(null);
  const [isEvaluatingAi, setIsEvaluatingAi] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState<PronunciationEvaluation | null>(null);
  const [aiError, setAiError] = useState<AiUserError | null>(null);
  const [acousticSummary, setAcousticSummary] = useState<SpeechSummaryMetrics | null>(null);
  const [autoPlayAiFeedback, setAutoPlayAiFeedback] = useState(true);
  const aiErrorCopy = getAiErrorCopy(lang);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const acousticSummaryRef = useRef<SpeechSummaryMetrics | null>(null);
  const evaluationTokenRef = useRef<number>(0);

  const availableExercises = useMemo(
    () => getExercisesForSoundLevelByLang(lang, selectedSound, selectedLevel),
    [lang, selectedSound, selectedLevel]
  );

  const [exerciseIndex, setExerciseIndex] = useState(0);
  const currentExercise = availableExercises[exerciseIndex] || availableExercises[0] || allLangExercises[0];

  useEffect(() => {
    const levelExercises = getExercisesForSoundLevelByLang(lang, selectedSound, selectedLevel);
    const doneIds = progression.getLevelCompletedIds(selectedLevel);
    const firstPendingIdx = levelExercises.findIndex((ex) => !doneIds.includes(ex.id));
    setExerciseIndex(firstPendingIdx >= 0 ? firstPendingIdx : 0);
    resetRecording();
  }, [lang, selectedSound, selectedLevel, activeStage]);

  useEffect(() => {
    return () => {
      if (userAudioUrl) URL.revokeObjectURL(userAudioUrl);
      if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
      }
    };
  }, [userAudioUrl]);

  const resetRecording = () => {
    evaluationTokenRef.current += 1;
    if (userAudioUrl) {
      URL.revokeObjectURL(userAudioUrl);
      setUserAudioUrl(null);
    }
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach((track) => track.stop());
      activeStreamRef.current = null;
    }
    setActiveStream(null);
    setLastRecordedBlob(null);
    setIsRecording(false);
    setRecordingSeconds(0);
    setIsPlayingUserAudio(false);
    setIsPlayingModelAudio(false);
    setIsLoadingModelAudio(false);
    setIsEvaluatingAi(false);
    setAiEvaluation(null);
    setAiError(null);
    setAcousticSummary(null);
    acousticSummaryRef.current = null;
    audioManager.stopSpeaking();
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const getLevelSpeechProfile = (level: number): { intonation: UzbekIntonationProfile; rate: number } => {
    if (level === 1) return { intonation: 'phoneme', rate: 0.76 };
    if (level === 2) return { intonation: 'syllable', rate: 0.8 };
    if (level <= 5) return { intonation: 'word', rate: 0.82 };
    if (level <= 7) return { intonation: 'sentence', rate: 0.85 };
    return { intonation: 'story', rate: 0.86 };
  };

  const handlePlayModelAudio = () => {
    if (isPlayingModelAudio || isLoadingModelAudio) {
      audioManager.stopSpeaking();
      setIsPlayingModelAudio(false);
      setIsLoadingModelAudio(false);
      return;
    }

    const phraseToSpeak = currentExercise.prompt || currentExercise.wordOrPhrase;
    const { intonation, rate } = getLevelSpeechProfile(selectedLevel);
    audioManager.speakUzbekWithProfile(
      phraseToSpeak,
      {
        lang,
        intonation,
        rate,
        targetSound: selectedSound,
      },
      {
        onEnd: () => {
          setIsPlayingModelAudio(false);
          setIsLoadingModelAudio(false);
        },
        onStart: () => {
          setIsLoadingModelAudio(false);
          setIsPlayingModelAudio(true);
        },
        onLoadingChange: (loading) => {
          setIsLoadingModelAudio(loading);
        },
      }
    );
  };

  const handleRequestMic = async () => {
    setShowMicPrompt(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermissionGranted(true);
      startActualRecording(stream);
    } catch (err) {
      console.warn('Microphone permission denied:', err);
    }
  };

  const handleStartRecordingClick = () => {
    if (!micPermissionGranted) {
      setShowMicPrompt(true);
    } else {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        startActualRecording(stream);
      }).catch(() => {
        setShowMicPrompt(true);
      });
    }
  };

  const startActualRecording = (stream: MediaStream) => {
    resetRecording();
    audioChunksRef.current = [];
    activeStreamRef.current = stream;
    setActiveStream(stream);

    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      activeStreamRef.current = null;
      setActiveStream(null);

      const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
      const newUrl = URL.createObjectURL(audioBlob);
      setUserAudioUrl(newUrl);
      setLastRecordedBlob(audioBlob);

      window.setTimeout(() => {
        runGeminiEvaluation(audioBlob, acousticSummaryRef.current);
      }, 60);
    };

    recorder.start();
    setIsRecording(true);

    timerIntervalRef.current = window.setInterval(() => {
      setRecordingSeconds((prev) => {
        if (prev >= 6) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
  };

  const handlePlayUserAudio = () => {
    if (!userAudioUrl) return;
    if (userAudioPlayerRef.current) {
      userAudioPlayerRef.current.pause();
    }
    const audio = new Audio(userAudioUrl);
    userAudioPlayerRef.current = audio;
    setIsPlayingUserAudio(true);
    audio.play();
    audio.onended = () => setIsPlayingUserAudio(false);
  };

  const runGeminiEvaluation = async (blob: Blob, summary: SpeechSummaryMetrics | null) => {
    const token = ++evaluationTokenRef.current;
    setAiError(null);
    setAiEvaluation(null);

    if (isSilentRecording(blob, summary)) {
      setIsEvaluatingAi(false);
      setAiError(createSilentRecordingError(lang));
      return;
    }

    setIsEvaluatingAi(true);

    try {
      const result = await requestPronunciationEvaluation({
        audioBlob: blob,
        targetPhrase: currentExercise.wordOrPhrase,
        targetSound: selectedSound,
        levelTitle: currentExercise.levelTitle,
        acousticSummary: summary,
        lang,
      });

      if (token !== evaluationTokenRef.current) return;

      setAiEvaluation(result);
      setIsEvaluatingAi(false);

      const attemptScore =
        typeof result.pronunciationScore === 'number' && Number.isFinite(result.pronunciationScore)
          ? Math.round(result.pronunciationScore)
          : typeof result.matchScore === 'number' && Number.isFinite(result.matchScore)
            ? Math.round(result.matchScore)
            : result.isSuccess
              ? 90
              : 45;

      if (result.isSuccess) {
        audioManager.playSuccessSound();
        const nextDoneIds = new Set([...levelCompletedIds, currentExercise.id]);
        const justFinishedFullLevel =
          !isCurrentLevelCompleted && nextDoneIds.size >= EXERCISES_PER_LEVEL;

        if (onRecordAttempt) {
          onRecordAttempt('tovush', true, justFinishedFullLevel ? 3 : 1);
        }
        if (onEarnStars) {
          onEarnStars(justFinishedFullLevel ? 3 : 1);
        }
        if (onUpdateSoundProgress) {
          onUpdateSoundProgress(selectedSound, true, selectedLevel, currentExercise.id, attemptScore);
        }
        if (justFinishedFullLevel) {
          setJustCompletedLevel(selectedLevel);
          window.setTimeout(() => {
            setJustCompletedLevel((curr) => (curr === selectedLevel ? null : curr));
          }, 1800);
        }
      } else {
        audioManager.playRetrySound();
        if (onUpdateSoundProgress) {
          onUpdateSoundProgress(selectedSound, false, selectedLevel, currentExercise.id, attemptScore);
        }
      }
    } catch (err: any) {
      if (token !== evaluationTokenRef.current) return;
      setIsEvaluatingAi(false);
      setAiError(parseAiErrorResponse({ rawError: err }, lang));
    }
  };

  const handleSelectSound = (sound: string) => {
    setSelectedSound(sound);
    const nextProg = computeSoundProgression(soundProgress[sound] || createFreshSoundStat(sound));
    setSelectedLevel(nextProg.unlockedMaxLevel);
  };

  const handleSelectGroup = (groupId: string) => {
    setActiveGroupId(groupId);
    if (groupId === 'all') return;
    const groupSounds = targetSoundsMeta.filter((s) => s.groupId === groupId);
    if (groupSounds.length > 0 && !groupSounds.some((s) => s.sound === selectedSound)) {
      handleSelectSound(groupSounds[0].sound);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      
      {/* Top Header & Navigation */}
      <div className={`flex ${isMobile ? 'flex-col items-stretch gap-3' : 'flex-col sm:flex-row sm:items-center justify-between gap-4'} bg-white p-3.5 sm:p-5 rounded-3xl border border-amber-200/80 shadow-xs`}>
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-11 h-11 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 flex items-center justify-center transition-colors cursor-pointer shrink-0 border border-amber-200/70"
            title={t('common.backHome')}
            aria-label={t('common.backHome')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-display font-black text-lg sm:text-2xl text-slate-900 leading-tight">
              {t('talaffuz.title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              {t('talaffuz.subtitle')}
            </p>
          </div>
        </div>

        <div className={`flex flex-wrap items-center justify-between ${isMobile ? 'w-full' : 'sm:justify-end'} gap-2.5 shrink-0`}>
          {progression.isAllMastered && onOpenMasteryModal && (
            <button
              type="button"
              onClick={() => onOpenMasteryModal(selectedSound)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{t('talaffuz.openCertificate')}</span>
            </button>
          )}
          <div className={`flex items-center justify-between gap-3 bg-amber-50/90 px-3.5 py-2 sm:py-2.5 rounded-2xl border border-amber-200 ${isMobile ? 'w-full' : 'w-full sm:w-auto'} shrink-0`}>
            <div className="text-left sm:text-right">
              <span className="text-[11px] font-bold text-amber-800 block whitespace-nowrap">
                {selectedSound} · {t('common.accuracy')}
              </span>
              <span className="font-display font-black text-base sm:text-lg text-amber-950 tabular-nums">
                {soundStat.accuracy}%
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-base sm:text-lg shadow-xs shrink-0">
              {selectedSound}
            </div>
          </div>
        </div>
      </div>

      {/* 1. Articulatory Group Tabs + Target Sound Selector Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1 gap-2">
          <label className="text-xs font-bold text-slate-700 block">
            {t('talaffuz.selectSound')}
          </label>
          <span className="text-[11px] font-semibold text-amber-800 tabular-nums">
            {visibleSoundsMeta.length} / {targetSoundsMeta.length} {t('common.soundSuffix')}
          </span>
        </div>

        {/* Articulatory Group Segmented Filter Bar */}
        <div
          role="tablist"
          aria-label={t('talaffuz.selectSound')}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroupId === 'all'}
            onClick={() => handleSelectGroup('all')}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 border flex items-center gap-1.5 ${
              activeGroupId === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-amber-200/80 hover:bg-amber-50'
            }`}
          >
            <span>{t('common.all')}</span>
            <span
              className={`text-[11px] font-extrabold tabular-nums ${
                activeGroupId === 'all' ? 'text-amber-300' : 'text-slate-400'
              }`}
            >
              {targetSoundsMeta.length}
            </span>
          </button>

          {articulationGroups.map((group) => {
            const groupCount = targetSoundsMeta.filter((s) => s.groupId === group.id).length;
            const isActiveGroup = activeGroupId === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isActiveGroup}
                onClick={() => handleSelectGroup(group.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 border flex items-center gap-2 ${
                  isActiveGroup
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-white text-slate-700 border-amber-200/80 hover:bg-amber-50'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: isActiveGroup ? '#ffffff' : group.color }}
                />
                <span>{group.shortTitle}</span>
                <span
                  className={`text-[11px] font-extrabold tabular-nums ${
                    isActiveGroup ? 'text-amber-100' : 'text-slate-400'
                  }`}
                >
                  {groupCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* 1-Line Clinical Guidance Callout for Selected Group */}
        {activeGroupMeta && (
          <div className="px-3.5 py-2 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs text-slate-700 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-extrabold text-slate-900">{activeGroupMeta.title}</span>
            <span className="text-amber-500 font-bold" aria-hidden="true">·</span>
            <span className="text-slate-600">{activeGroupMeta.description}</span>
          </div>
        )}

        {/* Responsive Sound Selector Grid */}
        <div
          className={`grid gap-2 ${
            isMobile
              ? 'grid-cols-3'
              : visibleSoundsMeta.length <= 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6'
          }`}
        >
          {visibleSoundsMeta.map((meta) => {
            const isSelected = meta.sound === selectedSound;
            const metaStat = soundProgress[meta.sound];
            const metaDoneCount = Array.isArray(metaStat?.completedLevels) ? metaStat.completedLevels.length : 0;
            return (
              <button
                key={meta.sound}
                type="button"
                onClick={() => handleSelectSound(meta.sound)}
                title={meta.title}
                className={`min-h-[76px] p-2.5 sm:p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                  isSelected
                    ? 'bg-amber-500 text-white border-amber-600 shadow-md font-bold'
                    : 'bg-white hover:bg-amber-50/70 text-slate-800 border-amber-200/80 shadow-2xs'
                }`}
              >
                <span className="text-xl leading-none block mb-1">{meta.icon}</span>
                <span className="font-display font-black text-base leading-none block">{meta.sound}</span>
                <span
                  className={`mt-1.5 inline-flex items-center justify-center gap-0.5 text-[11px] font-bold tabular-nums ${
                    isSelected ? 'text-amber-50' : metaDoneCount === 8 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {metaDoneCount === 8 ? (
                    <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  ) : (
                    <Star className={`w-3 h-3 ${metaDoneCount > 0 ? 'fill-current' : ''}`} />
                  )}
                  {metaDoneCount}/8
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive 8-Level Star Path Map */}
      <SoundStarPathMap
        selectedSound={selectedSound}
        soundTitle={currentSoundMeta.title}
        selectedLevel={selectedLevel}
        unlockedMaxLevel={progression.unlockedMaxLevel}
        completedLevels={completedLevelsForSound}
        completedExercisesByLevel={soundStat.completedExercisesByLevel}
        accuracy={soundStat.accuracy}
        onSelectLevel={(lvl) => {
          if (lvl <= progression.unlockedMaxLevel) {
            setSelectedLevel(lvl);
          }
        }}
        isMobile={isMobile}
        justCompletedLevel={justCompletedLevel}
      />

      {/* 2.5. Expandable Per-Sound & 7-Day Comparative Voice Analytics */}
      <PronunciationAnalyticsPanel
        soundsMeta={visibleSoundsMeta}
        soundProgress={soundProgress}
        starPathHistory={starPathHistory}
        selectedSound={selectedSound}
        activeGroupTitle={activeGroupMeta?.shortTitle || null}
        onSelectSound={handleSelectSound}
        isMobile={isMobile}
      />

      {/* 3. Stage 1 vs Stage 2 Mode Switcher */}
      <div className="flex items-center justify-center">
        <div className="w-full max-w-lg bg-slate-100 p-1 rounded-2xl grid grid-cols-2 gap-1 border border-slate-200">
          <button
            onClick={() => setActiveStage(1)}
            className={`px-2 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 text-center ${
              activeStage === 1
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Headphones className="w-4 h-4 text-sky-600 shrink-0" />
            <span>1: {t('talaffuz.listenModel')}</span>
          </button>
          <button
            onClick={() => setActiveStage(2)}
            className={`px-2 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 text-center ${
              activeStage === 2
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>2: {t('talaffuz.recordVoice')}</span>
          </button>
        </div>
      </div>

      {/* 4. Active Exercise Main Card */}
      <div className="bg-white rounded-3xl border border-amber-200 shadow-lg overflow-hidden">
        
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-4 sm:px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl shrink-0">{currentExercise.emoji}</span>
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-100 block">
                {currentExercise.levelTitle}
              </span>
              <h2 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                {activeStage === 1 ? t('talaffuz.listenModel') : t('talaffuz.recordVoice')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold tabular-nums bg-white/20 px-3 py-1.5 rounded-xl border border-white/25 whitespace-nowrap">
            <Star className="w-3.5 h-3.5 fill-amber-200 text-amber-200" />
            <span>
              {levelCompletedCount}/{EXERCISES_PER_LEVEL} {t('common.exercises')}
            </span>
          </div>
        </div>

        {/* 3-Exercise Progress Stepper Strip */}
        <div className="px-4 sm:px-6 py-3 bg-amber-50/70 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className={`grid grid-cols-3 gap-1.5 w-full ${!isMobile ? 'sm:w-auto sm:flex sm:items-center sm:gap-2' : ''}`}>
            {availableExercises.map((ex, idx) => {
              const isExDone = isCurrentLevelCompleted || levelCompletedIds.includes(ex.id);
              const isExActive = idx === exerciseIndex;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setExerciseIndex(idx);
                    resetRecording();
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    isExActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : isExDone
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-300'
                  }`}
                >
                  {isExDone ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${isExActive ? 'text-emerald-400' : 'text-emerald-600'}`}
                    />
                  ) : (
                    <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black inline-flex items-center justify-center tabular-nums shrink-0">
                      {idx + 1}
                    </span>
                  )}
                  <span className="truncate">{idx + 1}</span>
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-semibold text-slate-600">
            {isCurrentLevelCompleted
              ? t('talaffuz.levelCompleted')
              : `${levelCompletedCount}/${EXERCISES_PER_LEVEL} · ${t('common.inProgress')}`}
          </span>
        </div>

        {/* Exercise Body */}
        <div className="p-6 sm:p-10 space-y-8 text-center">
          
          <div className="space-y-4">
            <div className="w-28 h-28 sm:w-36 sm:h-36 mx-auto rounded-3xl bg-amber-50 border-2 border-amber-200 flex items-center justify-center text-6xl sm:text-7xl shadow-inner animate-in zoom-in-90">
              {currentExercise.emoji}
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                {currentExercise.levelTitle}
              </span>
              <h3 className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
                {currentExercise.wordOrPhrase}
              </h3>
            </div>

            {currentExercise.syllables && currentExercise.syllables.length > 1 && (
              <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                {currentExercise.syllables.map((syl, i) => (
                  <span 
                    key={i} 
                    className="px-3 py-1 bg-amber-100/70 border border-amber-300 text-amber-900 rounded-xl font-bold text-sm sm:text-base"
                  >
                    {syl}
                  </span>
                ))}
              </div>
            )}

            <div className="max-w-xl mx-auto bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5 text-xs text-slate-700 leading-relaxed text-left flex items-start gap-2.5">
              <span className="text-base">💡</span>
              <div>
                <span className="font-bold text-amber-900 block mb-0.5">{t('talaffuz.phoneticHint')}:</span>
                <span>{currentExercise.phoneticHint}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-5 pt-2">
            
            {activeStage === 1 && (
              <button
                type="button"
                onClick={handlePlayModelAudio}
                className={`inline-flex items-center gap-2.5 border-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer shadow-xs active:scale-98 ${
                  isPlayingModelAudio
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-300'
                }`}
              >
                {isLoadingModelAudio ? (
                  <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
                ) : isPlayingModelAudio ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Volume2 className="w-5 h-5 text-sky-600" />
                )}
                <span>
                  {isLoadingModelAudio
                    ? t('common.loading')
                    : isPlayingModelAudio
                    ? t('common.stop')
                    : t('talaffuz.listenModel')}
                </span>
              </button>
            )}

            <div className="w-full space-y-4">
              <RealtimeAudioVisualizer
                mediaStream={activeStream}
                isRecording={isRecording}
                recordingSeconds={recordingSeconds}
                maxSeconds={6}
                targetPhrase={currentExercise.wordOrPhrase}
                targetSound={selectedSound}
                resetSignal={`${lang}-${selectedSound}-${selectedLevel}-${exerciseIndex}-${activeStage}`}
                onSummaryReady={(summary) => {
                  acousticSummaryRef.current = summary;
                  setAcousticSummary(summary);
                }}
              />

              <div className="flex flex-wrap items-center justify-center gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    id="btn-pronunciation-record"
                    onClick={handleStartRecordingClick}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-bold text-sm sm:text-base px-7 py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98 whitespace-nowrap"
                  >
                    <Mic className="w-5 h-5" />
                    <span>{t('talaffuz.recordVoice')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm sm:text-base px-7 py-3.5 rounded-2xl transition-all cursor-pointer shadow-sm whitespace-nowrap"
                  >
                    <Square className="w-4 h-4 text-rose-400 fill-rose-400" />
                    <span>{t('talaffuz.stopRecording')}</span>
                  </button>
                )}

                {userAudioUrl && !isRecording && (
                  <>
                    <button
                      type="button"
                      onClick={handlePlayUserAudio}
                      className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm px-5 py-3.5 rounded-2xl border border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                      <span>{isPlayingUserAudio ? t('common.loading') : t('common.listen')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleStartRecordingClick}
                      className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 font-bold px-4 py-3.5 rounded-2xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{t('common.retry')}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {isEvaluatingAi && (
              <div className="w-full p-5 rounded-2xl border border-sky-200 bg-sky-50/70 text-sky-950 flex items-center justify-center gap-3 text-sm font-semibold">
                <Loader2 className="w-5 h-5 text-sky-600 animate-spin shrink-0" />
                <span>{t('talaffuz.analyzing')}</span>
              </div>
            )}

            {aiError && !isEvaluatingAi && (() => {
              const isWarning = aiError.tone === 'warning';
              const isSilent = aiError.code === 'SILENT_AUDIO';
              return (
                <div
                  id="pronunciation-ai-error-banner"
                  role="alert"
                  className={`w-full p-4 sm:p-5 rounded-2xl border text-left space-y-3.5 ${
                    isWarning
                      ? 'border-amber-200 bg-amber-50/90 text-amber-950'
                      : 'border-rose-200 bg-rose-50 text-rose-950'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        isWarning ? 'text-amber-600' : 'text-rose-600'
                      }`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <h4 className="font-bold text-sm">{aiError.title}</h4>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          isWarning ? 'text-amber-900' : 'text-rose-800'
                        }`}
                      >
                        {aiError.message}
                      </p>
                      {aiError.hint && (
                        <p
                          className={`text-xs font-medium ${
                            isWarning ? 'text-amber-800/90' : 'text-rose-700/90'
                          }`}
                        >
                          {aiError.hint}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handlePlayModelAudio}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>{aiErrorCopy.listenModelBtn}</span>
                    </button>

                    {userAudioUrl && !isSilent && (
                      <button
                        type="button"
                        onClick={handlePlayUserAudio}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <Play className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600 shrink-0" />
                        <span>{aiErrorCopy.listenSelfBtn}</span>
                      </button>
                    )}

                    {isSilent ? (
                      <button
                        type="button"
                        onClick={handleStartRecordingClick}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <Mic className="w-3.5 h-3.5 shrink-0" />
                        <span>{aiErrorCopy.recordAgainBtn}</span>
                      </button>
                    ) : (
                      lastRecordedBlob && (
                        <button
                          type="button"
                          onClick={() => runGeminiEvaluation(lastRecordedBlob, acousticSummary)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                            isWarning
                              ? 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500'
                              : 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500'
                          }`}
                        >
                          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                          <span>{aiErrorCopy.retryBtn}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })()}

            {aiEvaluation && !isEvaluatingAi && (
              <PronunciationFeedbackCard
                evaluation={aiEvaluation}
                targetSound={selectedSound}
                acousticSummary={acousticSummary}
                autoPlayAudio={autoPlayAiFeedback}
                onToggleAutoPlay={() => setAutoPlayAiFeedback((prev) => !prev)}
                nextLevelAction={(() => {
                  if (!aiEvaluation.isSuccess) return undefined;
                  const nextPendingIdx = availableExercises.findIndex(
                    (ex, idx) =>
                      idx !== exerciseIndex &&
                      !isCurrentLevelCompleted &&
                      !levelCompletedIds.includes(ex.id)
                  );

                  if (nextPendingIdx >= 0) {
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setExerciseIndex(nextPendingIdx);
                          resetRecording();
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        <span>{t('common.next')} ({nextPendingIdx + 1}/{availableExercises.length})</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    );
                  }

                  if (selectedLevel < 8 && (isCurrentLevelCompleted || levelCompletedCount >= EXERCISES_PER_LEVEL)) {
                    return (
                      <button
                        type="button"
                        onClick={() => setSelectedLevel(selectedLevel + 1)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        <span>{t('common.level')} {selectedLevel + 1}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    );
                  }

                  if (selectedLevel === 8 && (isCurrentLevelCompleted || progression.isAllMastered)) {
                    return onOpenMasteryModal ? (
                      <button
                        type="button"
                        onClick={() => onOpenMasteryModal(selectedSound)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-sm"
                      >
                        <Crown className="w-4 h-4 text-amber-400" />
                        <span>{t('talaffuz.openCertificate')}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs whitespace-nowrap shrink-0">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        <span>{t('talaffuz.soundMastered')}</span>
                      </span>
                    );
                  }

                  return undefined;
                })()}
              />
            )}

          </div>

          {availableExercises.length > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-500 font-semibold tabular-nums">
                {t('common.exerciseOf', { current: exerciseIndex + 1, total: availableExercises.length })}
              </span>
              <button
                type="button"
                onClick={() => {
                  setExerciseIndex((prev) => (prev + 1) % availableExercises.length);
                  resetRecording();
                }}
                className="inline-flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs px-3.5 py-1.5 rounded-xl border border-amber-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t('common.next')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>
      </div>

      {showMicPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-3xl">
              🎤
            </div>
            
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-slate-800">
                {t('talaffuz.recordVoice')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t('ai.transcribeSubtitle')}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setShowMicPrompt(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {t('common.cancel')}
              </button>

              <button
                onClick={handleRequestMic}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors cursor-pointer"
              >
                {t('common.start')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
