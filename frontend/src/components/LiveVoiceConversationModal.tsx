'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { PhoneCall, PhoneOff, Mic, Volume2, Sparkles, X, Radio, AlertCircle } from 'lucide-react';
import { floatTo16BitPCMBase64, pcmBase64ToAudioBuffer } from '../utils/audioPcm';
import { resolveWsUrl } from '../utils/apiBase';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';

const LIVE_COPY: Record<AppLanguage, {
  ready: string;
  connecting: string;
  active: string;
  ended: string;
  finished: string;
  wsError: string;
  micError: string;
  close: string;
  description: string;
  teacherLabel: string;
  youLabel: string;
  tryHeading: string;
  prompts: string[];
}> = {
  uz: {
    ready: 'Ulanishga tayyor',
    connecting: 'Serverga ulanmoqda...',
    active: 'Jonli ovozli suhbat faol! Gapiring...',
    ended: 'Suhbat tugatildi',
    finished: 'Suhbat yakunlandi',
    wsError: 'Jonli ovozli serverga ulanishda xatolik yuz berdi.',
    micError: "Mikrofon yoki tarmoqqa ulanib bo'lmadi",
    close: 'Yopish',
    description: "Notiq-Kids bilan jonli o'zbek tilida bevosita suhbatlashing. Savol bering yoki birgalikda mashq qiling!",
    teacherLabel: 'Ustoz:',
    youLabel: 'Siz:',
    tryHeading: "💡 Sinab ko'rish uchun so'zlar:",
    prompts: [
      '"Salom, menga qisqa ertak aytib ber"',
      '"R tovushiga qiziq mashq qilamizmi?"',
      '"Bitta qiyin tez aytish ayt!"',
    ],
  },
  ru: {
    ready: 'Готово к подключению',
    connecting: 'Подключение к серверу...',
    active: 'Живой голосовой диалог активен! Говорите...',
    ended: 'Диалог завершён',
    finished: 'Разговор окончен',
    wsError: 'Ошибка подключения к серверу голосового диалога.',
    micError: 'Не удалось подключить микрофон или сеть',
    close: 'Закрыть',
    description: 'Общайтесь с ИИ-логопедом Notiq-Kids вживую на русском языке. Задайте вопрос или потренируйте звуки вместе!',
    teacherLabel: 'Логопед:',
    youLabel: 'Вы:',
    tryHeading: '💡 Попробуйте сказать:',
    prompts: [
      '"Привет, расскажи мне короткую сказку"',
      '"Давай потренируем звук Р!"',
      '"Скажи весёлую скороговорку!"',
    ],
  },
  en: {
    ready: 'Ready to connect',
    connecting: 'Connecting to server...',
    active: 'Live voice session active! Speak now...',
    ended: 'Conversation ended',
    finished: 'Session finished',
    wsError: 'Failed to connect to the live voice server.',
    micError: 'Could not access microphone or network',
    close: 'Close',
    description: 'Talk directly with the Notiq-Kids AI speech coach in English. Ask a question or practice sounds together!',
    teacherLabel: 'Coach:',
    youLabel: 'You:',
    tryHeading: '💡 Try saying:',
    prompts: [
      '"Hi, tell me a short story"',
      '"Can we practice the R and TH sounds?"',
      '"Give me a fun tongue twister!"',
    ],
  },
  kaa: {
    ready: 'Жалғаныўға таяр',
    connecting: 'Серверге жалғанбақта...',
    active: 'Жанлы даўыслы сәўбет белсенди! Сөйлең...',
    ended: 'Сәўбет тоқтатылды',
    finished: 'Сәўбет жуўмақланды',
    wsError: 'Жанлы даўыслы серверге жалғаныўда қәтелик жүз берди.',
    micError: 'Микрофон ямаса тармаққа жалғанып болмады',
    close: 'Жабыў',
    description: 'Notiq-Kids пенен жанлы қарақалпақ тилинде тиккелей сәўбетлесиң. Сораў бериң ямаса биргеликте шынығыў ислең!',
    teacherLabel: 'Устаз:',
    youLabel: 'Сиз:',
    tryHeading: '💡 Сынап көриў ушын сөзлер:',
    prompts: [
      '"Сәлем, маған қысқа ертек айтып бер"',
      '"Р ҳәм Қ сеслерине қызықлы шынығыў ислеймиз бе?"',
      '"Бир жаңылтпаш айтып бер!"',
    ],
  },
};

interface LiveVoiceConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveVoiceConversationModal: React.FC<LiveVoiceConversationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { lang, t } = useAppLanguage();
  const copy = LIVE_COPY[lang];

  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [statusMessage, setStatusMessage] = useState(copy.ready);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveCaptions, setLiveCaptions] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  // Audio queue & precise scheduling
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  useEffect(() => {
    if (!isOpen) {
      handleEndCall();
    }
  }, [isOpen]);

  useEffect(() => {
    handleEndCall();
    setLiveCaptions([]);
    setErrorMsg(null);
    setStatusMessage(LIVE_COPY[lang].ready);
  }, [lang]);

  const handleStartCall = async () => {
    setErrorMsg(null);
    setLiveCaptions([]);
    setStatusMessage(copy.connecting);

    try {
      // 1. Setup AudioContexts (16kHz for Mic Input, 24kHz for Gemini Live Output)
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000,
      });

      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      // 2. Open Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      // 3. Setup WebSocket connection with active language
      const wsUrl = resolveWsUrl(`/ws/live?lang=${encodeURIComponent(lang)}`);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setStatusMessage(copy.active);
        
        // Connect mic audio pipeline
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0);
            const base64PCM = floatTo16BitPCMBase64(inputData);
            ws.send(JSON.stringify({ audio: base64PCM }));
          }
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.ready) {
            setIsConnected(true);
            setStatusMessage(copy.active);
            return;
          }
          if (data.error) {
            setErrorMsg(data.error);
            if (data.retryable === false) {
              setIsConnected(false);
              setStatusMessage(copy.ended);
            }
            return;
          }

          if (data.interrupted) {
            // Cancel current playback
            activeSourcesRef.current.forEach((src) => {
              try {
                src.stop();
              } catch {}
            });
            activeSourcesRef.current = [];
            if (outputAudioCtxRef.current) {
              nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
            }
            setIsSpeaking(false);
          }

          if (data.inputTranscript) {
            setLiveCaptions((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.role === 'user') {
                return [...prev.slice(0, -1), { role: 'user', text: `${last.text}${data.inputTranscript}` }];
              }
              return [...prev.slice(-3), { role: 'user', text: data.inputTranscript }];
            });
          }

          if (data.outputTranscript) {
            setLiveCaptions((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.role === 'ai') {
                return [...prev.slice(0, -1), { role: 'ai', text: `${last.text}${data.outputTranscript}` }];
              }
              return [...prev.slice(-3), { role: 'ai', text: data.outputTranscript }];
            });
          }

          if (data.audio && outputAudioCtxRef.current) {
            setIsSpeaking(true);
            const ctx = outputAudioCtxRef.current;
            const buffer = pcmBase64ToAudioBuffer(ctx, data.audio, 24000);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);

            const currentTime = ctx.currentTime;
            const startTime = Math.max(currentTime, nextStartTimeRef.current);
            source.start(startTime);
            nextStartTimeRef.current = startTime + buffer.duration;

            activeSourcesRef.current.push(source);
            source.onended = () => {
              activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
              if (activeSourcesRef.current.length === 0) {
                setIsSpeaking(false);
              }
            };
          }
        } catch (err) {
          console.error('Error handling live message:', err);
        }
      };

      ws.onerror = (e) => {
        console.error('Live WebSocket error:', e);
        setErrorMsg(copy.wsError);
      };

      ws.onclose = () => {
        setIsConnected(false);
        setStatusMessage(copy.ended);
      };
    } catch (err: any) {
      console.error('Live Call Setup Error:', err);
      setErrorMsg(err.message || copy.micError);
      handleEndCall();
    }
  };

  const handleEndCall = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    activeSourcesRef.current = [];
    setIsConnected(false);
    setIsSpeaking(false);
    setStatusMessage(LIVE_COPY[lang].finished);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92dvh] shadow-2xl border-2 sm:border-4 border-emerald-300 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 p-4 sm:p-5 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner shrink-0">
              <Radio className={`w-5 h-5 sm:w-6 sm:h-6 text-white ${isConnected ? 'animate-pulse' : ''}`} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-bold font-comfortaa truncate">{t('ai.liveTitle')}</h3>
              <p className="text-xs text-emerald-100 font-medium truncate">{t('ai.liveSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              handleEndCall();
              onClose();
            }}
            aria-label={copy.close}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto text-center space-y-5">
          {/* Animated Mascot / Orb */}
          <div className="relative py-2 sm:py-4 flex items-center justify-center">
            {isConnected && (
              <div
                className={`absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full transition-all duration-300 ${
                  isSpeaking
                    ? 'bg-emerald-400/30 scale-125 animate-ping'
                    : 'bg-teal-400/20 scale-100 animate-pulse'
                }`}
              />
            )}
            <div
              className={`relative w-28 h-28 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center shadow-xl transition-all duration-300 border-4 ${
                isConnected
                  ? isSpeaking
                    ? 'bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 border-white text-white'
                    : 'bg-gradient-to-tr from-teal-500 to-emerald-500 border-white text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
            >
              {isSpeaking ? (
                <Volume2 className="w-14 h-14 animate-bounce" />
              ) : isConnected ? (
                <Mic className="w-14 h-14 animate-pulse" />
              ) : (
                <PhoneOff className="w-12 h-12" />
              )}
              <span className="text-xs font-bold mt-1">
                {isSpeaking ? t('ai.liveSpeaking') : isConnected ? t('ai.liveListening') : t('ai.liveIdle')}
              </span>
            </div>
          </div>

          {/* Status Message */}
          <div>
            <h4 className="text-lg font-bold text-slate-800 font-comfortaa">{statusMessage}</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {copy.description}
            </p>
          </div>

          {/* Live Captions */}
          {liveCaptions.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-left space-y-2 max-h-32 overflow-y-auto">
              {liveCaptions.map((cap, idx) => (
                <div key={idx} className="text-xs leading-relaxed">
                  <span className={`font-bold mr-1.5 ${cap.role === 'ai' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {cap.role === 'ai' ? copy.teacherLabel : copy.youLabel}
                  </span>
                  <span className="text-slate-700">{cap.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-medium border border-red-200 flex items-center gap-2 text-left">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Suggested Prompts */}
          <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 text-left">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-2">
              {copy.tryHeading}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {copy.prompts.map((promptText, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-white text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 font-medium"
                >
                  {promptText}
                </span>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2">
            {!isConnected ? (
              <button
                onClick={handleStartCall}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-98"
              >
                <PhoneCall className="w-5 h-5" />
                <span>{t('ai.liveConnect')}</span>
              </button>
            ) : (
              <button
                onClick={handleEndCall}
                className="w-full py-3.5 px-6 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/25 flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-98"
              >
                <PhoneOff className="w-5 h-5" />
                <span>{t('ai.liveDisconnect')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
