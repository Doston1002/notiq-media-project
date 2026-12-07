'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ViewMode, Story } from '../types';
import { getStoriesByLang, getTargetSoundsMeta } from '../data/contentRegistry';
import { audioManager } from '../utils/audio';
import { useAppLanguage, AppLanguage } from '../i18n';
import {
  BookOpen,
  ArrowLeft,
  Volume2,
  Play,
  Square,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Mic,
  HelpCircle,
  Clock,
  Layers,
  ChevronLeft,
  ChevronRight,
  ListOrdered,
  AlertCircle,
  Shuffle,
  Check,
  Search,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface HikoyachalarViewProps {
  onNavigate: (view: ViewMode) => void;
  onRecordAttempt?: (
    moduleKey: 'talaffuz' | 'tovush' | 'rasm' | 'soz' | 'gap' | 'hikoya',
    isCorrect: boolean,
    stars?: number
  ) => void;
  onEarnStars?: (amount: number) => void;
  isMobile?: boolean;
}

type StoryStepKey = 'read' | 'vocab' | 'quiz' | 'sequence' | 'retell';

interface StoryStepProgress {
  read: boolean;
  vocab: boolean;
  quiz: boolean;
  sequence: boolean;
  retell: boolean;
}

type StoryProgressMap = Record<string, StoryStepProgress>;

const STORY_PROGRESS_STORAGE_KEY = 'notiq_kids_story_progress_v1';
const GRADE_OPTIONS = ['all', '1-sinf', '2-sinf', '3-sinf', '4-sinf'] as const;

const EMPTY_STEP_PROGRESS: StoryStepProgress = {
  read: false,
  vocab: false,
  quiz: false,
  sequence: false,
  retell: false,
};

function getStoryProgressKey(lang: AppLanguage): string {
  return lang === 'uz' ? STORY_PROGRESS_STORAGE_KEY : `${STORY_PROGRESS_STORAGE_KEY}_${lang}`;
}

function loadStoryProgress(lang: AppLanguage): StoryProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getStoryProgressKey(lang));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoryProgress(lang: AppLanguage, map: StoryProgressMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStoryProgressKey(lang), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Produces a guaranteed non-sorted shuffle so the sequence exercise
 * never starts already solved.
 */
function scrambleSequenceIds(items: Story['sequenceItems']): number[] {
  const orderedIds = [...items].sort((a, b) => a.order - b.order).map((s) => s.id);
  if (orderedIds.length <= 1) return orderedIds;

  const candidate = [...orderedIds];
  for (let attempt = 0; attempt < 8; attempt++) {
    for (let i = candidate.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
    }
    const isAlreadySolved = candidate.every((id, idx) => id === orderedIds[idx]);
    if (!isAlreadySolved) return candidate;
  }

  // Deterministic rotation fallback if random attempts all matched
  return [...orderedIds.slice(1), orderedIds[0]];
}

function countCompletedSteps(progress?: StoryStepProgress): number {
  if (!progress) return 0;
  return (
    (progress.read ? 1 : 0) +
    (progress.vocab ? 1 : 0) +
    (progress.quiz ? 1 : 0) +
    (progress.sequence ? 1 : 0) +
    (progress.retell ? 1 : 0)
  );
}

function getVisiblePageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export const HikoyachalarView: React.FC<HikoyachalarViewProps> = ({
  onNavigate,
  onRecordAttempt,
  onEarnStars,
  isMobile = false,
}) => {
  const { lang, option, t } = useAppLanguage();
  const stories = useMemo(() => getStoriesByLang(lang), [lang]);
  const soundOptions = useMemo(() => {
    const targetSounds = getTargetSoundsMeta(lang).map((s) => s.sound);
    const storySounds = stories.map((s) => s.targetSound);
    return ['all', ...Array.from(new Set([...targetSounds, ...storySounds]))];
  }, [lang, stories]);

  const formatGrade = (gradeKey: string) => {
    if (gradeKey === 'all') return t('library.allGrades');
    if (gradeKey === '1-sinf') return t('common.grade1');
    if (gradeKey === '2-sinf') return t('common.grade2');
    if (gradeKey === '3-sinf') return t('common.grade3');
    if (gradeKey === '4-sinf') return t('common.grade4');
    return gradeKey;
  };

  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [soundFilter, setSoundFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<StoryStepKey>('read');
  const [storyProgress, setStoryProgress] = useState<StoryProgressMap>({});
  const listTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    audioManager.stopSpeaking();
    setIsNarrating(false);
    setSelectedStory(null);
    setGradeFilter('all');
    setSoundFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
    setActiveTab('read');
    setStoryProgress(loadStoryProgress(lang));
  }, [lang]);

  const [isNarrating, setIsNarrating] = useState(false);
  const [listenedVocabWords, setListenedVocabWords] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizAwarded, setQuizAwarded] = useState(false);
  const [sequenceOrder, setSequenceOrder] = useState<number[]>([]);
  const [sequenceCheckStatus, setSequenceCheckStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [sequenceAwarded, setSequenceAwarded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [retellSeconds, setRetellSeconds] = useState(0);
  const [retellAwarded, setRetellAwarded] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const markStepComplete = (storyId: string, step: StoryStepKey) => {
    setStoryProgress((prev) => {
      const current = prev[storyId] || { ...EMPTY_STEP_PROGRESS };
      if (current[step]) return prev;
      const updated: StoryProgressMap = {
        ...prev,
        [storyId]: {
          ...current,
          [step]: true,
        },
      };
      saveStoryProgress(lang, updated);
      return updated;
    });
  };

  // Cleanup recording resources on unmount
  useEffect(() => {
    return () => {
      audioManager.stopSpeaking();
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // When story changes, reset sub-states cleanly
  useEffect(() => {
    audioManager.stopSpeaking();
    setIsNarrating(false);

    if (selectedStory) {
      setActiveTab('read');
      setListenedVocabWords({});
      setQuizAnswers({});
      setQuizSubmitted(false);
      setQuizAwarded(Boolean(storyProgress[selectedStory.id]?.quiz));
      setSequenceOrder(scrambleSequenceIds(selectedStory.sequenceItems));
      setSequenceCheckStatus('idle');
      setSequenceAwarded(Boolean(storyProgress[selectedStory.id]?.sequence));
      setMicError(null);
      if (userAudioUrl) URL.revokeObjectURL(userAudioUrl);
      setUserAudioUrl(null);
      setIsRecording(false);
      setRetellSeconds(0);
      setRetellAwarded(Boolean(storyProgress[selectedStory.id]?.retell));
    }
  }, [selectedStory]);

  const handleStartNarration = () => {
    if (!selectedStory) return;
    setIsNarrating(true);
    markStepComplete(selectedStory.id, 'read');
    audioManager.speakUzbekWithProfile(
      selectedStory.text,
      {
        lang,
        locale: option.locale,
        intonation: 'story',
        rate: 0.86,
        targetSound: selectedStory.targetSound,
      },
      {
        onEnd: () => setIsNarrating(false),
        onStart: () => setIsNarrating(true),
      }
    );
  };

  const handleStopNarration = () => {
    audioManager.stopSpeaking();
    setIsNarrating(false);
  };

  const handleVocabListen = (word: string) => {
    if (!selectedStory) return;
    audioManager.speakUzbekWithProfile(word, {
      lang,
      locale: option.locale,
      intonation: 'word',
      rate: 0.82,
      targetSound: selectedStory.targetSound,
    });
    setListenedVocabWords((prev) => {
      const next = { ...prev, [word]: true };
      const listenedCount = Object.keys(next).length;
      if (listenedCount >= Math.min(2, selectedStory.vocabulary.length)) {
        markStepComplete(selectedStory.id, 'vocab');
      }
      return next;
    });
  };

  // Start Voice Recording for Retelling
  const handleStartRetellRecording = async () => {
    if (!selectedStory) return;
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStreamRef.current = stream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (userAudioUrl) URL.revokeObjectURL(userAudioUrl);
        const url = URL.createObjectURL(blob);
        setUserAudioUrl(url);

        markStepComplete(selectedStory.id, 'retell');
        if (!retellAwarded) {
          setRetellAwarded(true);
          audioManager.playSuccessSound();
          confetti({ particleCount: 40, spread: 70, origin: { y: 0.8 } });
          if (onRecordAttempt) {
            onRecordAttempt('hikoya', true, 3);
          }
          if (onEarnStars) {
            onEarnStars(3);
          }
        }
      };

      recorder.start();
      setIsRecording(true);
      setRetellSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRetellSeconds((prev) => {
          if (prev >= 60) {
            handleStopRetellRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setMicError('Mikrofonga ruxsat berilmadi. Brauzer sozlamalaridan mikrofonni yoqib, qayta urinib ko‘ring.');
    }
  };

  const handleStopRetellRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
  };

  // Real sequence verification against each item's expected `order`
  const handleCheckSequence = () => {
    if (!selectedStory) return;

    const allInOrder = sequenceOrder.every((itemId, idx) => {
      const item = selectedStory.sequenceItems.find((s) => s.id === itemId);
      return item ? item.order === idx + 1 : false;
    });

    if (allInOrder) {
      setSequenceCheckStatus('correct');
      markStepComplete(selectedStory.id, 'sequence');
      audioManager.playSuccessSound();
      if (!sequenceAwarded) {
        setSequenceAwarded(true);
        confetti({ particleCount: 35, spread: 65, origin: { y: 0.8 } });
        if (onRecordAttempt) {
          onRecordAttempt('hikoya', true, 2);
        }
        if (onEarnStars) {
          onEarnStars(2);
        }
      }
    } else {
      setSequenceCheckStatus('wrong');
      audioManager.playRetrySound();
    }
  };

  const moveSequenceItem = (fromIdx: number, toIdx: number) => {
    const newArr = [...sequenceOrder];
    [newArr[toIdx], newArr[fromIdx]] = [newArr[fromIdx], newArr[toIdx]];
    setSequenceOrder(newArr);
    if (sequenceCheckStatus !== 'idle') {
      setSequenceCheckStatus('idle');
    }
  };

  const gradeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: stories.length };
    for (const story of stories) {
      counts[story.grade] = (counts[story.grade] || 0) + 1;
    }
    return counts;
  }, [stories]);

  const storiesInSelectedGrade = useMemo(() => {
    if (gradeFilter === 'all') return stories;
    return stories.filter((story) => story.grade === gradeFilter);
  }, [stories, gradeFilter]);

  const soundCounts = useMemo(() => {
    const counts: Record<string, number> = { all: storiesInSelectedGrade.length };
    for (const snd of soundOptions) {
      if (snd !== 'all') counts[snd] = 0;
    }
    for (const story of storiesInSelectedGrade) {
      counts[story.targetSound] = (counts[story.targetSound] || 0) + 1;
    }
    return counts;
  }, [storiesInSelectedGrade, soundOptions]);

  const filteredStories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return storiesInSelectedGrade.filter((story) => {
      const matchesSound = soundFilter === 'all' || story.targetSound === soundFilter;
      if (!matchesSound) return false;
      if (!query) return true;
      const haystack = `${story.title} ${story.summary} ${story.targetSound} ${story.grade} ${story.targetWords.join(' ')}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [storiesInSelectedGrade, soundFilter, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [gradeFilter, soundFilter, searchQuery]);

  const pageSize = isMobile ? 6 : 8;
  const totalPages = Math.max(1, Math.ceil(filteredStories.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, filteredStories.length);
  const paginatedStories = useMemo(
    () => filteredStories.slice(startIdx, endIdx),
    [filteredStories, startIdx, endIdx]
  );

  const visiblePageNumbers = useMemo(
    () => getVisiblePageNumbers(safePage, totalPages),
    [safePage, totalPages]
  );

  const handlePageChange = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const completedStoriesCount = useMemo(() => {
    return stories.filter((story) => countCompletedSteps(storyProgress[story.id]) === 5).length;
  }, [stories, storyProgress]);

  const activeProgress = selectedStory
    ? storyProgress[selectedStory.id] || EMPTY_STEP_PROGRESS
    : EMPTY_STEP_PROGRESS;
  const activeCompletedSteps = countCompletedSteps(activeProgress);

  const quizCorrectCount = selectedStory
    ? selectedStory.questions.reduce(
        (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      )
    : 0;
  const allQuizAnswered = selectedStory
    ? selectedStory.questions.every((q) => quizAnswers[q.id] !== undefined)
    : false;

  const sequenceCorrectCount = selectedStory
    ? sequenceOrder.reduce((acc, itemId, idx) => {
        const item = selectedStory.sequenceItems.find((s) => s.id === itemId);
        return item && item.order === idx + 1 ? acc + 1 : acc;
      }, 0)
    : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-amber-100 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (selectedStory) {
                setSelectedStory(null);
                handleStopNarration();
              } else {
                onNavigate('home');
              }
            }}
            className="p-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 transition-colors cursor-pointer shrink-0"
            title={t('common.back')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xl shrink-0">📚</span>
              <h1 className="font-display font-black text-xl sm:text-2xl text-slate-800 truncate">
                {selectedStory ? selectedStory.title : t('stories.title')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {selectedStory
                ? `${formatGrade(selectedStory.grade)} · ${selectedStory.targetSound} ${t('common.soundSuffix')} · ${selectedStory.durationMinutes} ${t('common.minutes')}`
                : t('stories.subtitle')}
            </p>
          </div>
        </div>

        {selectedStory ? (
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-semibold text-slate-600 font-mono tabular-nums whitespace-nowrap">
              {activeCompletedSteps}/5
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedStory(null);
                handleStopNarration();
              }}
              className="text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-3.5 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('stories.title')}
            </button>
          </div>
        ) : (
          <div className="text-right shrink-0">
            <span className="text-xs font-semibold text-slate-500 block">{t('common.completed')}</span>
            <span className="font-mono tabular-nums font-bold text-base text-slate-900">
              {completedStoriesCount} / {stories.length}
            </span>
          </div>
        )}
      </div>

      {!selectedStory ? (
        <div ref={listTopRef} className="space-y-5 scroll-mt-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 px-0.5">
              {GRADE_OPTIONS.map((g) => {
                const isActive = gradeFilter === g;
                const count = gradeCounts[g] || 0;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeFilter(g)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <span>{formatGrade(g)}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        isActive ? 'text-amber-100' : 'text-slate-400'
                      }`}
                    >
                      · {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 px-0.5">
              <span className="text-xs font-semibold text-slate-500 mr-1 whitespace-nowrap shrink-0">
                {t('stories.filterBySound')}:
              </span>
              {soundOptions.map((snd) => {
                const isActive = soundFilter === snd;
                const count = soundCounts[snd] ?? 0;
                return (
                  <button
                    key={snd}
                    type="button"
                    onClick={() => setSoundFilter(snd)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1 ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    <span>{snd === 'all' ? t('common.all') : snd}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        isActive ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      · {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('common.search')}
                  aria-label={t('common.search')}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t('exercises.clearSelection')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500 font-medium px-0.5">
                <span className="font-mono tabular-nums text-slate-700 font-semibold whitespace-nowrap">
                  {filteredStories.length > 0 ? `${startIdx + 1}–${endIdx} / ${filteredStories.length}` : '0'}
                </span>
                {(gradeFilter !== 'all' || soundFilter !== 'all' || searchQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={() => {
                      setGradeFilter('all');
                      setSoundFilter('all');
                      setSearchQuery('');
                    }}
                    className="text-xs font-bold text-amber-700 hover:text-amber-800 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                  >
                    {t('exercises.clearSelection')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredStories.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800">
                {t('stories.emptyFilter')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setGradeFilter('all');
                  setSoundFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('exercises.clearSelection')}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Stories Grid */}
              <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
                {paginatedStories.map((story) => {
                const doneSteps = countCompletedSteps(storyProgress[story.id]);
                const isCompleted = doneSteps === 5;
                return (
                  <div
                    key={story.id}
                    onClick={() => setSelectedStory(story)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStory(story);
                      }
                    }}
                    className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-amber-500"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-13 h-13 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-2xl sm:text-3xl group-hover:scale-105 transition-transform shrink-0">
                          {story.emojiCover}
                        </div>

                        {/* Unboxed typographic metadata (zero-pill discipline) */}
                        <div className="text-right space-y-1">
                          <div className="flex items-center justify-end gap-1.5 text-xs font-semibold text-slate-500">
                            <span className="text-slate-700 font-bold">{formatGrade(story.grade)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-bold">{story.targetSound} {t('common.soundSuffix')}</span>
                          </div>
                          <div className="flex items-center justify-end gap-1 text-[11px] font-mono tabular-nums">
                            {isCompleted ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>5/5 {t('common.completed')}</span>
                              </span>
                            ) : (
                              <span className={doneSteps > 0 ? 'text-amber-700 font-bold' : 'text-slate-400'}>
                                {doneSteps}/5
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-amber-800 transition-colors">
                          {story.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {story.summary}
                        </p>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCompleted ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${(doneSteps / 5) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3.5 mt-4 border-t border-slate-100 text-xs text-slate-500">
                      <div className="flex items-center gap-2 font-medium">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {story.durationMinutes} {t('common.minutes')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{story.questions.length}</span>
                      </div>
                      <span className="font-bold text-amber-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                        {doneSteps > 0 && !isCompleted ? t('common.continue') : t('stories.tabRead')}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80"
                >
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage <= 1}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      safePage <= 1
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{t('common.prev')}</span>
                  </button>

                  <div className="flex items-center gap-1 flex-wrap justify-center">
                    {visiblePageNumbers.map((item, idx) =>
                      item === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="px-2 py-1 text-xs font-semibold text-slate-400 select-none" aria-hidden="true">…</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handlePageChange(item)}
                          aria-current={item === safePage ? 'page' : undefined}
                          className={`min-w-8 h-8 px-2 rounded-lg text-xs font-mono tabular-nums font-bold transition-colors cursor-pointer ${
                            item === safePage
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage >= totalPages}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      safePage >= totalPages
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer'
                    }`}
                  >
                    <span>{t('common.next')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white p-3 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-semibold text-slate-600">{t('stories.title')}</span>
              <span className="font-mono tabular-nums font-bold text-slate-800">{activeCompletedSteps}/5</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  activeCompletedSteps === 5 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${(activeCompletedSteps / 5) * 100}%` }}
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pt-0.5">
              {(
                [
                  { key: 'read', label: `1. ${t('stories.tabRead')}`, icon: BookOpen },
                  { key: 'vocab', label: `2. ${t('stories.tabVocab')} (${selectedStory.vocabulary.length})`, icon: Layers },
                  { key: 'quiz', label: `3. ${t('stories.tabQuiz')} (${selectedStory.questions.length})`, icon: HelpCircle },
                  { key: 'sequence', label: `4. ${t('stories.tabSequence')}`, icon: ListOrdered },
                  { key: 'retell', label: `5. ${t('stories.tabSpeak')}`, icon: Mic },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isDone = activeProgress[tab.key];
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                      isActive
                        ? 'bg-amber-500 text-white shadow-xs'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {isDone && !isActive ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <Icon className="w-4 h-4 shrink-0" />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === 'read' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-amber-50/80 rounded-2xl border border-amber-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-800">
                      {t('stories.listenStory')} ({option.locale})
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {option.nativeName}
                    </p>
                  </div>
                </div>

                {!isNarrating ? (
                  <button
                    type="button"
                    onClick={handleStartNarration}
                    className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>{t('stories.listenStory')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopNarration}
                    className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-4 h-4 text-rose-400 fill-rose-400" />
                    <span>{t('stories.pauseStory')}</span>
                  </button>
                )}
              </div>

              <div className="prose max-w-none text-slate-800 text-base sm:text-lg leading-relaxed whitespace-pre-line font-serif">
                {selectedStory.text}
              </div>

              {selectedStory.targetWords.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <span className="text-xs font-bold text-slate-500 block">
                    {t('stories.targetWords')} ({selectedStory.targetSound}):
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedStory.targetWords.map((word, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          audioManager.speakUzbekWithProfile(word, {
                            lang,
                            locale: option.locale,
                            intonation: 'word',
                            rate: 0.82,
                            targetSound: selectedStory.targetSound,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                        <span>{word}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-start gap-2.5">
                <span className="text-xl shrink-0">🌟</span>
                <div>
                  <span className="font-bold block mb-0.5">{t('stories.moralLabel')}:</span>
                  <span>{selectedStory.moral}</span>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    markStepComplete(selectedStory.id, 'read');
                    setActiveTab('vocab');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>{t('common.next')} · {t('stories.tabVocab')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'vocab' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedStory.vocabulary.map((v, i) => {
                  const isListened = Boolean(listenedVocabWords[v.word]);
                  return (
                    <div
                      key={i}
                      className={`bg-white p-5 rounded-2xl border space-y-2 transition-colors ${
                        isListened ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display font-bold text-base text-slate-900">
                          {v.word}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleVocabListen(v.word)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{t('common.listen')}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {v.meaning}
                      </p>
                      {v.soundHighlight && (
                        <p className="text-[11px] font-semibold text-amber-800 pt-1">
                          {v.soundHighlight}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    markStepComplete(selectedStory.id, 'vocab');
                    setActiveTab('quiz');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>{t('common.next')} · {t('stories.tabQuiz')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: QUIZ */}
          {activeTab === 'quiz' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-slate-900">
                  {t('stories.tabQuiz')}
                </h3>
                <span className="text-xs font-mono tabular-nums font-semibold text-slate-500">
                  {Object.keys(quizAnswers).length}/{selectedStory.questions.length}
                </span>
              </div>

              <div className="space-y-5">
                {selectedStory.questions.map((q) => {
                  const selectedIdx = quizAnswers[q.id];
                  return (
                    <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <p className="font-bold text-sm text-slate-800">
                        {q.id}. {q.question}
                      </p>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isPicked = selectedIdx === oIdx;
                          const isCorrect = oIdx === q.correctIndex;
                          let btnStyle = 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200';

                          if (quizSubmitted) {
                            if (isCorrect) {
                              btnStyle = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                            } else if (isPicked) {
                              btnStyle = 'bg-rose-50 border-rose-300 text-rose-800';
                            }
                          } else if (isPicked) {
                            btnStyle = 'bg-amber-500 text-white font-bold border-amber-600';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setQuizAnswers({ ...quizAnswers, [q.id]: oIdx });
                                }
                              }}
                              className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                              )}
                              {quizSubmitted && isPicked && !isCorrect && (
                                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <p className="text-xs text-slate-600 mt-1">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted ? (
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={!allQuizAnswered}
                    onClick={() => {
                      setQuizSubmitted(true);
                      const isStrongPass = quizCorrectCount >= Math.ceil(selectedStory.questions.length / 2);
                      if (isStrongPass) {
                        markStepComplete(selectedStory.id, 'quiz');
                        audioManager.playSuccessSound();
                        if (!quizAwarded) {
                          setQuizAwarded(true);
                          confetti({ particleCount: 30, spread: 60 });
                          if (onRecordAttempt) onRecordAttempt('hikoya', true, 2);
                          if (onEarnStars) onEarnStars(2);
                        }
                      } else {
                        audioManager.playRetrySound();
                      }
                    }}
                    className={`w-full sm:w-auto px-8 py-3 font-bold text-sm rounded-2xl transition-colors shadow-xs whitespace-nowrap ${
                      allQuizAnswered
                        ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {t('exercises.checkAnswer')}
                  </button>
                </div>
              ) : (
                <div
                  className={`p-4 border rounded-2xl text-xs flex flex-wrap items-center justify-between gap-3 ${
                    quizCorrectCount === selectedStory.questions.length
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {quizCorrectCount === selectedStory.questions.length ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    )}
                    <span className="font-mono tabular-nums">
                      {t('common.scoreLabel')}: {quizCorrectCount}/{selectedStory.questions.length}
                    </span>
                    <span>— {t('stories.quizCompleted')}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="text-xs text-slate-700 underline font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {t('common.retry')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('sequence')}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                    >
                      <span>{t('stories.tabSequence')}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'sequence' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {t('stories.tabSequence')}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t('stories.sequenceHint')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSequenceOrder(scrambleSequenceIds(selectedStory.sequenceItems));
                    setSequenceCheckStatus('idle');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{t('common.retry')}</span>
                </button>
              </div>

              <div className="space-y-3">
                {sequenceOrder.map((itemId, idx) => {
                  const item = selectedStory.sequenceItems.find((s) => s.id === itemId);
                  if (!item) return null;
                  const isItemCorrect = item.order === idx + 1;
                  const showCheck = sequenceCheckStatus !== 'idle';

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 p-4 rounded-2xl border transition-colors ${
                        showCheck
                          ? isItemCorrect
                            ? 'bg-emerald-50/80 border-emerald-300'
                            : 'bg-rose-50/70 border-rose-300'
                          : 'bg-amber-50/50 border-amber-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl font-mono tabular-nums font-bold flex items-center justify-center text-sm shrink-0 ${
                            showCheck
                              ? isItemCorrect
                                ? 'bg-emerald-600 text-white'
                                : 'bg-rose-600 text-white'
                              : 'bg-amber-500 text-white'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-2xl shrink-0">{item.emoji}</span>
                        <div className="min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 block">
                            {item.text}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSequenceItem(idx, idx - 1)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center ${
                            idx === 0
                              ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 cursor-pointer'
                          }`}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          disabled={idx === sequenceOrder.length - 1}
                          onClick={() => moveSequenceItem(idx, idx + 1)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold border transition-colors flex items-center justify-center ${
                            idx === sequenceOrder.length - 1
                              ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 cursor-pointer'
                          }`}
                        >
                          ▼
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {sequenceCheckStatus === 'correct' && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>{t('stories.orderCorrect')}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('retell')}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                  >
                    <span>{t('stories.tabSpeak')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {sequenceCheckStatus === 'wrong' && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2.5 text-xs">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block font-mono tabular-nums">
                      {sequenceCorrectCount}/{selectedStory.sequenceItems.length}
                    </span>
                    <span className="text-rose-800">{t('stories.orderWrong')}</span>
                  </div>
                </div>
              )}

              {sequenceCheckStatus !== 'correct' && (
                <button
                  type="button"
                  onClick={handleCheckSequence}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-2xl transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                >
                  {t('stories.checkOrder')}
                </button>
              )}
            </div>
          )}

          {activeTab === 'retell' && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 text-center">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-3xl">
                🎙️
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-display font-bold text-lg text-slate-900">
                  {t('stories.speakingPromptTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {selectedStory.speakingPrompt}
                </p>
              </div>

              <div className="max-w-md mx-auto p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRetellRecording}
                    className="w-full inline-flex items-center justify-center gap-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm px-6 py-3.5 rounded-2xl transition-all cursor-pointer shadow-xs whitespace-nowrap"
                  >
                    <Mic className="w-5 h-5" />
                    <span>{userAudioUrl ? t('common.retry') : t('ai.startRecord')}</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2 text-rose-600 font-bold text-xs sm:text-sm font-mono tabular-nums">
                      <span>{retellSeconds}s</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleStopRetellRecording}
                      className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      {t('ai.stopRecord')}
                    </button>
                  </div>
                )}

                {micError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2 text-left">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{micError}</span>
                  </div>
                )}

                {userAudioUrl && !isRecording && (
                  <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const a = new Audio(userAudioUrl);
                        a.play();
                      }}
                      className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-emerald-700" />
                      <span>{t('common.listen')}</span>
                    </button>
                    <span className="text-[11px] text-slate-400">✓</span>
                  </div>
                )}
              </div>

              {retellAwarded && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 max-w-md mx-auto font-bold flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{t('common.correct')} +3 ⭐</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
