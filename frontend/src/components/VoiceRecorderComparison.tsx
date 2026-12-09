'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Square, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  Check, 
  Sparkles, 
  AlertCircle,
  ThumbsUp,
  Headphones,
  Loader2
} from 'lucide-react';
import { audioManager } from '../utils/audio';
import { RealtimeAudioVisualizer } from './RealtimeAudioVisualizer';
import { PronunciationFeedbackCard } from './PronunciationFeedbackCard';
import { useAppLanguage } from '../i18n';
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

interface VoiceRecorderComparisonProps {
  targetWord: string;
  syllables: string[];
  onBonusStar?: () => void;
}

export const VoiceRecorderComparison: React.FC<VoiceRecorderComparisonProps> = ({
  targetWord,
  syllables,
  onBonusStar,
}) => {
  const { lang, option, t } = useAppLanguage();
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'recorded' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [lastRecordedBlob, setLastRecordedBlob] = useState<Blob | null>(null);
  const [isPlayingUserAudio, setIsPlayingUserAudio] = useState(false);
  const [isPlayingModelAudio, setIsPlayingModelAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [hasAwardedBonus, setHasAwardedBonus] = useState(false);
  const [selfFeedback, setSelfFeedback] = useState<'great' | 'retry' | null>(null);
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

  // Clean up audio blob URL and live stream on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (timerIntervalRef.current) {
        window.clearInterval(timerIntervalRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
      }
    };
  }, [audioUrl]);

  // Reset states when targetWord changes
  useEffect(() => {
    evaluationTokenRef.current += 1;
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach((track) => track.stop());
      activeStreamRef.current = null;
    }
    setActiveStream(null);
    setLastRecordedBlob(null);
    setRecordingState('idle');
    setErrorMessage(null);
    setRecordingSeconds(0);
    setIsPlayingUserAudio(false);
    setIsPlayingModelAudio(false);
    setHasAwardedBonus(false);
    setSelfFeedback(null);
    setIsEvaluatingAi(false);
    setAiEvaluation(null);
    setAiError(null);
    setAcousticSummary(null);
    acousticSummaryRef.current = null;
  }, [targetWord]);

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
        targetPhrase: targetWord,
        levelTitle: `${t('exercises.rasmTitle')} (${syllables.join('-')})`,
        acousticSummary: summary,
        lang,
      });

      if (token !== evaluationTokenRef.current) return;
      setAiEvaluation(result);
      setIsEvaluatingAi(false);
      if (result.isSuccess) {
        audioManager.playSuccessSound();
      }
    } catch (err: any) {
      if (token !== evaluationTokenRef.current) return;
      setIsEvaluatingAi(false);
      setAiError(parseAiErrorResponse({ rawError: err }, lang));
    }
  };

  // Start Voice Recording via MediaRecorder API
  const startRecording = async () => {
    try {
      evaluationTokenRef.current += 1;
      setErrorMessage(null);
      setSelfFeedback(null);
      setAiEvaluation(null);
      setAiError(null);
      setIsEvaluatingAi(false);
      setAcousticSummary(null);
      acousticSummaryRef.current = null;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Brauzeringiz ovoz yozib olish (MediaRecorder) xizmatini qo‘llab-quvvatlamaydi.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStreamRef.current = stream;
      setActiveStream(stream);
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        // Stop audio tracks so the mic indicator turns off
        stream.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
        setActiveStream(null);

        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
        const newUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(newUrl);
        setLastRecordedBlob(audioBlob);
        setRecordingState('recorded');

        // Play subtle sound to indicate recording saved
        audioManager.playPopSound();

        // Award bonus once per exercise
        if (!hasAwardedBonus && onBonusStar) {
          onBonusStar();
          setHasAwardedBonus(true);
        }

        // Run server-side Gemini Uzbek pronunciation analysis
        window.setTimeout(() => {
          runGeminiEvaluation(audioBlob, acousticSummaryRef.current);
        }, 60);
      };

      recorder.start();
      setRecordingState('recording');
      setRecordingSeconds(0);

      // Start elapsed timer (max 5 seconds for a single word)
      let sec = 0;
      timerIntervalRef.current = window.setInterval(() => {
        sec += 1;
        setRecordingSeconds(sec);
        if (sec >= 5) {
          stopRecording();
        }
      }, 1000);

    } catch (err: any) {
      console.error("Mic error:", err);
      setRecordingState('error');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage("Mikrofon ruxsati berilmadi. Iltimos, brauzer sozlamalaridan mikrofonni yoqing.");
      } else {
        setErrorMessage("Mikrofon bilan ulanishda xatolik yuz berdi. Qurilmangizni tekshirib ko‘ring.");
      }
    }
  };

  // Stop Voice Recording
  const stopRecording = () => {
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  // Play Model/Teacher pronunciation in native Uzbek ('uz-UZ') with word-stress intonation
  const playModelAudio = () => {
    if (isPlayingModelAudio) {
      audioManager.stopSpeaking();
      setIsPlayingModelAudio(false);
      return;
    }

    setIsPlayingModelAudio(true);
    audioManager.speakUzbekWithProfile(
      targetWord,
      {
        lang,
        locale: option.locale,
        intonation: 'word',
        rate: 0.8,
      },
      {
        onStart: () => setIsPlayingModelAudio(true),
        onEnd: () => setIsPlayingModelAudio(false),
      }
    );
  };

  // Play User's recorded voice
  const playUserAudio = () => {
    if (!audioUrl) return;

    if (!userAudioPlayerRef.current) {
      userAudioPlayerRef.current = new Audio(audioUrl);
    } else {
      userAudioPlayerRef.current.src = audioUrl;
    }

    const audio = userAudioPlayerRef.current;
    setIsPlayingUserAudio(true);

    audio.onended = () => {
      setIsPlayingUserAudio(false);
    };

    audio.onerror = () => {
      setIsPlayingUserAudio(false);
    };

    audio.play().catch((e) => {
      console.error("Playback failed:", e);
      setIsPlayingUserAudio(false);
    });
  };

  const handleSelfEvaluate = (status: 'great' | 'retry') => {
    setSelfFeedback(status);
    if (status === 'great') {
      audioManager.playSuccessSound();
    } else {
      audioManager.playPopSound();
    }
  };

  return (
    <div className="bg-amber-50/70 border border-amber-200/80 rounded-3xl p-5 sm:p-6 space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display font-bold text-slate-800 text-sm sm:text-base">
              {t('talaffuz.title')}
            </h4>
            <p className="text-xs text-slate-500">
              {t('talaffuz.listenModel')}
            </p>
          </div>
        </div>

        {hasAwardedBonus && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full animate-in fade-in">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            +1 ⭐
          </span>
        )}
      </div>

      <div className="text-center space-y-4">
        <RealtimeAudioVisualizer
          mediaStream={activeStream}
          isRecording={recordingState === 'recording'}
          recordingSeconds={recordingSeconds}
          maxSeconds={5}
          targetPhrase={targetWord}
          compact={true}
          resetSignal={targetWord}
          onSummaryReady={(summary) => {
            acousticSummaryRef.current = summary;
            setAcousticSummary(summary);
          }}
        />
        
        {recordingState === 'idle' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              <strong>«{targetWord}»</strong>
            </p>
            <button
              type="button"
              id="start-voice-record-btn"
              onClick={startRecording}
              className="inline-flex items-center gap-2.5 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-5 h-5" />
              <span>{t('talaffuz.recordVoice')}</span>
            </button>
          </div>
        )}

        {recordingState === 'recording' && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <span className="font-display font-bold text-rose-700 text-sm">
              «{targetWord}»
            </span>
            <button
              type="button"
              id="stop-voice-record-btn"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
              <span>{t('talaffuz.stopRecording')}</span>
            </button>
          </div>
        )}

        {recordingState === 'recorded' && (
          <div className="space-y-4">
            {isEvaluatingAi && (
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold">
                <Loader2 className="w-4 h-4 text-sky-600 animate-spin shrink-0" />
                <span>{t('talaffuz.analyzing')}</span>
              </div>
            )}

            {aiError && !isEvaluatingAi && (() => {
              const isWarning = aiError.tone === 'warning';
              const isSilent = aiError.code === 'SILENT_AUDIO';
              return (
                <div
                  role="alert"
                  className={`p-4 rounded-2xl border text-left text-xs space-y-2.5 ${
                    isWarning
                      ? 'bg-amber-50/90 border-amber-200 text-amber-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isWarning ? 'text-amber-600' : 'text-rose-600'
                      }`}
                    />
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <p className="font-bold text-xs sm:text-sm">{aiError.title}</p>
                      <p className={isWarning ? 'text-amber-900' : 'text-rose-800'}>
                        {aiError.message}
                      </p>
                      {aiError.hint && (
                        <p className={`text-[11px] font-medium ${isWarning ? 'text-amber-800/90' : 'text-rose-700/90'}`}>
                          {aiError.hint}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isSilent ? (
                      <button
                        type="button"
                        onClick={startRecording}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                      >
                        <Mic className="w-3.5 h-3.5 shrink-0" />
                        <span>{aiErrorCopy.recordAgainBtn}</span>
                      </button>
                    ) : (
                      lastRecordedBlob && (
                        <button
                          type="button"
                          onClick={() => runGeminiEvaluation(lastRecordedBlob, acousticSummary)}
                          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl text-white font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
                            isWarning
                              ? 'bg-amber-600 hover:bg-amber-700'
                              : 'bg-rose-600 hover:bg-rose-700'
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
                acousticSummary={acousticSummary}
                autoPlayAudio={autoPlayAiFeedback}
                onToggleAutoPlay={() => setAutoPlayAiFeedback((prev) => !prev)}
                compact={true}
              />
            )}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-amber-200 text-left space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-amber-600" />
                    {t('talaffuz.listenModel')}
                  </span>
                </div>

                <div>
                  <span className="font-display font-black text-xl text-slate-800 block">
                    {targetWord}
                  </span>
                  <span className="text-xs text-slate-400">
                    {t('talaffuz.syllablesLabel')}: {syllables.join(' - ')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={playModelAudio}
                  disabled={isPlayingModelAudio}
                  className="w-full flex items-center justify-center gap-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-amber-600" />
                  <span>{isPlayingModelAudio ? t('common.loading') : t('common.listen')}</span>
                </button>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-rose-200 text-left space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-rose-600" />
                    {t('talaffuz.recordVoice')}
                  </span>
                </div>

                <div>
                  <span className="font-display font-black text-xl text-slate-800 block">
                    «{targetWord}»
                  </span>
                  <span className="text-xs text-slate-400">
                    ~{recordingSeconds || 2}s
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={playUserAudio}
                    className="flex-1 flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer shadow-2xs"
                  >
                    {isPlayingUserAudio ? (
                      <>
                        <Pause className="w-4 h-4 fill-white" />
                        <span>{t('common.stop')}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-white" />
                        <span>{t('common.listen')}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={startRecording}
                    title={t('common.retry')}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer border border-slate-200"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white/80 p-3.5 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelfEvaluate('great')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selfFeedback === 'great'
                      ? 'bg-emerald-500 text-white shadow-2xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{t('common.correct')}</span>
                </button>

                <button
                  type="button"
                  onClick={startRecording}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('common.retry')}</span>
                </button>
              </div>
            </div>

            {selfFeedback === 'great' && (
              <p className="text-xs text-emerald-700 font-bold text-center animate-in fade-in">
                🎉 {t('common.correct')}
              </p>
            )}
          </div>
        )}

        {recordingState === 'error' && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs sm:text-sm text-left space-y-2">
            <div className="flex items-center gap-2 font-bold text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Mic</span>
            </div>
            <p>{errorMessage}</p>
            <button
              onClick={startRecording}
              className="mt-2 inline-flex items-center gap-1.5 bg-rose-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl hover:bg-rose-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t('common.retry')}
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
