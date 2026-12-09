'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Sparkles, X, Volume2, CheckCircle2, Award, RefreshCw, FileText, Bot } from 'lucide-react';
import confetti from 'canvas-confetti';
import { blobToBase64 } from '../utils/audioPcm';
import { saveTranscriptionToFirestore } from '../firebase/service';
import { auth } from '../firebase/config';
import { AudioButton } from './AudioButton';
import { resolveApiUrl } from '../utils/apiBase';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import { AiApiError, createSilentRecordingError, parseAiErrorResponse } from '../utils/aiError';

const TRANSCRIBE_COPY: Record<AppLanguage, {
  close: string;
  taskLabel: string;
  generalTask: string;
  soundsTask: string;
  twisterTask: string;
  recording: string;
  recorded: string;
  tapToRecord: string;
  sampleWords: string;
  analyzing: string;
  listenSummary: string;
  starsAdded: string;
  micError: string;
  serverError: string;
  transcribeError: string;
  recordTitle: string;
  prompts: {
    general: string;
    r_sound: string;
    tongue_twister: string;
  };
}> = {
  uz: {
    close: 'Yopish',
    taskLabel: 'Mashq turi:',
    generalTask: 'Erkin nutq',
    soundsTask: 'R / L tovushlari',
    twisterTask: 'Tez aytish',
    recording: 'Yozib olinmoqda...',
    recorded: 'Ovoz yozildi! Endi tekshirishingiz mumkin.',
    tapToRecord: 'Tugmani bosing va bolaning ovozini yozib oling',
    sampleWords: 'Namuna so‘zlar: "Arra, Ro‘mol, Qor, Bola, Lola, Sarvinoz"',
    analyzing: 'Gemini 3.5 Transcribe eshitmoqda...',
    listenSummary: 'Xulosani tinglash',
    starsAdded: '+3 Yulduz qo‘shildi!',
    micError: 'Mikrofondan foydalanishga ruxsat berilmadi yoki mikrofon topilmadi.',
    serverError: 'Server xatosi',
    transcribeError: 'Transkripsiya qilishda xatolik yuz berdi.',
    recordTitle: 'Ovozli yozuv',
    prompts: {
      general: "Ushbu bolaning nutqini o'zbek tilida aniq transkripsiya qil va logopedik baho ber.",
      r_sound: "Bola 'R' va 'L' tovushlarini qanday talaffuz qilayotganini tahlil qil. Qaysi so'zlar aytilganini yoz va o'zbek tilida iliq tavsiya ber.",
      tongue_twister: "Bola aytgan tez aytishni tekshir. So'zlarning tushib qolgan yoki xato aytilgan joylarini ko'rsat va o'zbek tilida rag'batlantir.",
    },
  },
  ru: {
    close: 'Закрыть',
    taskLabel: 'Тип упражнения:',
    generalTask: 'Свободная речь',
    soundsTask: 'Р/Рь, Л/Ль, С–Ц, Ш–Щ, Ы',
    twisterTask: 'Скороговорка',
    recording: 'Идёт запись...',
    recorded: 'Голос записан! Теперь можно проверить.',
    tapToRecord: 'Нажмите на кнопку и запишите голос ребёнка',
    sampleWords: 'Примеры слов: «Ракета, Река, Лимон, Цыплёнок, Щенок, Сыр»',
    analyzing: 'Gemini 3.5 Transcribe анализирует запись...',
    listenSummary: 'Прослушать вывод',
    starsAdded: '+3 звезды добавлены!',
    micError: 'Нет доступа к микрофону или микрофон не найден.',
    serverError: 'Ошибка сервера',
    transcribeError: 'Не удалось выполнить расшифровку речи.',
    recordTitle: 'Голосовая запись',
    prompts: {
      general: 'Точно расшифруй речь ребёнка на русском языке и дай тёплую логопедическую оценку.',
      r_sound: 'Проанализируй, как ребёнок произносит русские звуки из 4 групп: сонорные (Р, Рь, Л, Ль), свистящие (С, Сь, З, Зь, Ц), шипящие (Ш, Ж, Ч, Щ) и заднеязычные с Ы (К, Г, Х, Ы). Выпиши услышанные слова и дай добрые рекомендации на русском языке.',
      tongue_twister: 'Проверь скороговорку, которую сказал ребёнок. Отметь неточности мягко и поддержи ребёнка на русском языке.',
    },
  },
  en: {
    close: 'Close',
    taskLabel: 'Practice mode:',
    generalTask: 'Free speech',
    soundsTask: 'TH, R, L, S–J, NG/W/V',
    twisterTask: 'Tongue twister',
    recording: 'Recording...',
    recorded: 'Audio recorded! Ready to analyze.',
    tapToRecord: 'Tap the button and record the child speaking',
    sampleWords: 'Sample words: "Think, Rabbit, Ball, Treasure, Violin, Singing"',
    analyzing: 'Gemini 3.5 Transcribe is listening...',
    listenSummary: 'Listen to feedback',
    starsAdded: '+3 Stars earned!',
    micError: 'Microphone permission was denied or no microphone was found.',
    serverError: 'Server error',
    transcribeError: 'Failed to transcribe the audio.',
    recordTitle: 'Voice recording',
    prompts: {
      general: 'Accurately transcribe the child’s speech in English and give warm speech-therapy feedback.',
      r_sound: 'Analyze how the child pronounces English SLP sounds across all 5 groups: TH (/θ/, /ð/), R (/ɹ/), light/dark L, sibilants/affricates (S, Z, SH, ZH, CH, J), and NG, W, V. List spoken words and give gentle English coaching tips.',
      tongue_twister: 'Check the tongue twister spoken by the child. Gently note any missed sounds and encourage them in English.',
    },
  },
  kaa: {
    close: 'Жабыў',
    taskLabel: 'Шынығыў түри:',
    generalTask: 'Еркин сөйлеў',
    soundsTask: 'Р/Л, Қ–Ҳ, Ң, Ә/Ө/Ү/Ы',
    twisterTask: 'Жаңылтпаш',
    recording: 'Жазып алынбақта...',
    recorded: 'Даўыс жазылды! Енди тексериўиңиз мүмкин.',
    tapToRecord: 'Түймени басың ҳәм баланың даўысын жазып алың',
    sampleWords: 'Үлги сөзлер: «Ракета, Қарлығаш, Ғаз, Қоңыраў, Әке, Өзен, Үй, Балық»',
    analyzing: 'Gemini 3.5 Transcribe тыңламақта...',
    listenSummary: 'Жуўмақты тыңлаў',
    starsAdded: '+3 Жулдыз қосылды!',
    micError: 'Микрофоннан пайдаланыўға руқсат берилмеди ямаса микрофон табылмады.',
    serverError: 'Сервер қәтеси',
    transcribeError: 'Транскрипция ислеўде қәтелик жүз берди.',
    recordTitle: 'Даўыслы жазыў',
    prompts: {
      general: 'Бул баланың нутқын қарақалпақ тилинде (тек кирилл жазыўында) анық транскрипция исле ҳәм логопедиялық баҳа бер.',
      r_sound: 'Бала қарақалпақ тилиниң 5 топар дыбысларын (Р, Л; С, З, Ш, Ж, Ч; Қ, Ғ, Х, Ҳ; Ң; Ә, Ө, Ү, Ы) қалай айтып атырғанын таллап бер. Қайсы сөзлер айтылғанын жаз ҳәм қарақалпақ тилинде (кириллше) жыллы кеңес бер.',
      tongue_twister: 'Бала айтқан жаңылтпашты тексерип көр. Сөзлердиң түсип қалған ямаса қәте айтылған жерлерин жумсақ көрсет ҳәм қарақалпақ тилинде хошаметле.',
    },
  },
};

interface AudioTranscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAwardStars?: (count: number) => void;
}

export const AudioTranscriptionModal: React.FC<AudioTranscriptionModalProps> = ({
  isOpen,
  onClose,
  onAwardStars,
}) => {
  const { lang, t } = useAppLanguage();
  const copy = TRANSCRIBE_COPY[lang];

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [transcriptResult, setTranscriptResult] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<'general' | 'r_sound' | 'tongue_twister'>('general');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopRecording();
      setTranscriptResult(null);
      setAudioBlob(null);
      setAudioUrl(null);
      setErrorMessage(null);
    }
  }, [isOpen]);

  const startRecording = async () => {
    setErrorMessage(null);
    setTranscriptResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const fullBlob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(fullBlob);
        setAudioUrl(URL.createObjectURL(fullBlob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Mic access error:', err);
      setErrorMessage(copy.micError);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;
    if (audioBlob.size < 800) {
      const silentErr = createSilentRecordingError(lang);
      setErrorMessage(`${silentErr.title}: ${silentErr.message}`);
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const base64Audio = await blobToBase64(audioBlob);
      const customPrompt = copy.prompts[selectedTask];

      const response = await fetch(resolveApiUrl('/api/gemini/transcribe'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64Audio,
          mimeType: audioBlob.type || 'audio/webm',
          prompt: customPrompt,
          lang,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new AiApiError(
          parseAiErrorResponse({ httpStatus: response.status, data }, lang)
        );
      }

      setTranscriptResult(data.transcript);

      // Award stars
      if (onAwardStars) {
        onAwardStars(3);
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      }

      // Save to Firestore if user logged in
      const currentUid = auth.currentUser?.uid || 'guest';
      try {
        await saveTranscriptionToFirestore(currentUid, data.transcript, `${copy.recordTitle} (${new Date().toLocaleTimeString()})`);
      } catch (err) {
        console.warn('Firestore save optional warning:', err);
      }
    } catch (err: any) {
      console.error('Transcription call error:', err);
      const parsedErr = parseAiErrorResponse({ rawError: err }, lang);
      setErrorMessage(`${parsedErr.title}: ${parsedErr.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border-2 sm:border-4 border-amber-300 overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 p-4 sm:p-5 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner shrink-0">
              <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-bold font-comfortaa truncate">{t('ai.transcribeTitle')}</h3>
              <p className="text-xs text-amber-100 font-medium truncate">{t('ai.transcribeSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Preset Prompts */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{copy.taskLabel}</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedTask('general')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border-2 text-center cursor-pointer ${
                  selectedTask === 'general'
                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {copy.generalTask}
              </button>
              <button
                type="button"
                onClick={() => setSelectedTask('r_sound')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border-2 text-center cursor-pointer ${
                  selectedTask === 'r_sound'
                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {copy.soundsTask}
              </button>
              <button
                type="button"
                onClick={() => setSelectedTask('tongue_twister')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border-2 text-center cursor-pointer ${
                  selectedTask === 'tongue_twister'
                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {copy.twisterTask}
              </button>
            </div>
          </div>

          {/* Record Control Area */}
          <div className="bg-amber-50/60 border-2 border-dashed border-amber-200 rounded-2xl p-6 text-center space-y-4">
            <div className="relative inline-block">
              {isRecording && (
                <span className="absolute -inset-3 rounded-full bg-red-400/30 animate-ping"></span>
              )}
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isLoading}
                className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-transform transform active:scale-95 ${
                  isRecording
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-gradient-to-tr from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'
                }`}
              >
                {isRecording ? <Square className="w-8 h-8 fill-current" /> : <Mic className="w-9 h-9" />}
              </button>
            </div>

            <div>
              <div className="font-bold text-slate-800 text-base">
                {isRecording ? (
                  <span className="text-red-600 flex items-center justify-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
                    {copy.recording} {recordingSeconds}s
                  </span>
                ) : audioBlob ? (
                  <span className="text-emerald-700 font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    {copy.recorded}
                  </span>
                ) : (
                  <span>{copy.tapToRecord}</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {copy.sampleWords}
              </p>
            </div>

            {/* Audio Preview */}
            {audioUrl && !isRecording && (
              <div className="pt-2">
                <audio controls src={audioUrl} className="w-full max-w-sm mx-auto h-10" />
              </div>
            )}
          </div>

          {/* Error notice */}
          {errorMessage && (
            <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-medium border border-red-200">
              {errorMessage}
            </div>
          )}

          {/* Transcribe Action */}
          {audioBlob && !isRecording && (
            <button
              onClick={handleTranscribe}
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>{copy.analyzing}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-200" />
                  <span>{t('ai.analyzeAudio')}</span>
                </>
              )}
            </button>
          )}

          {/* Result */}
          {transcriptResult && (
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                  <Bot className="w-4 h-4 text-amber-600" />
                  <span>{t('ai.transcriptResult')}</span>
                </div>
                <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                  gemini-3.5-transcribe
                </span>
              </div>
              <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed font-medium">
                {transcriptResult}
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                <AudioButton
                  textToSpeak={transcriptResult}
                  label={copy.listenSummary}
                  size="sm"
                  variant="subtle"
                  rate={0.88}
                />
                <div className="flex items-center gap-1.5 text-xs text-amber-700 font-bold">
                  <Award className="w-4 h-4" />
                  <span>{copy.starsAdded}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
