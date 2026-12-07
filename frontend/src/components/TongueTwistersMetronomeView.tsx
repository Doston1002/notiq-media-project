'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Play,
  Square,
  Mic,
  CheckCircle2,
  Gauge,
  Volume2,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAppLanguage } from '../i18n';
import type { AppLanguage } from '../i18n/types';
import { TONGUE_TWISTERS_BY_LANG, TongueTwisterItem } from '../data/tongueTwistersData';
import { AudioButton } from './AudioButton';

interface TongueTwistersMetronomeViewProps {
  onBack: () => void;
  onAddStars: (amount: number, activityMeta?: { title: string; detail: string; targetSound?: string }) => void;
}

type SpeedPreset = 'slow' | 'medium' | 'fast';

const SPEED_BPM: Record<SpeedPreset, number> = {
  slow: 60,
  medium: 84,
  fast: 112,
};

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    allSounds: string;
    metronomeTitle: string;
    metronomeDesc: string;
    slow: string;
    medium: string;
    fast: string;
    startBeat: string;
    stopBeat: string;
    bpmLabel: string;
    soundTip: string;
    recordMe: string;
    stopRecord: string;
    listenSelf: string;
    completeBtn: string;
    completedMsg: string;
    repeatCount: string;
  }
> = {
  uz: {
    title: 'Tez aytishlar va Ritmik Metronom',
    subtitle: 'Bo‘g‘inlarni ritmga tushib ayting — talaffuz ravonligi va tezligini oshiring',
    allSounds: 'Barcha tovushlar',
    metronomeTitle: 'Ritmik bo‘g‘in metronomi',
    metronomeDesc: 'Yoritilgan bo‘g‘inga mos ravishda bir tekis va sokin talaffuz qiling (duduqlanishni kamaytiradi)',
    slow: 'Sekin (60)',
    medium: 'O‘rtacha (84)',
    fast: 'Tez (112)',
    startBeat: 'Metronomni boshlash',
    stopBeat: 'To‘xtatish',
    bpmLabel: 'Tezlik (BPM)',
    soundTip: 'Logoped maslahati',
    recordMe: 'O‘z ovozimni yozish',
    stopRecord: 'Yozishni to‘xtatish',
    listenSelf: 'O‘z yozuvimni eshitish',
    completeBtn: 'Muvaffaqiyatli aytdim (+8 ⭐)',
    completedMsg: 'Ajoyib ravonlik! (+8 ⭐)',
    repeatCount: 'Davralar',
  },
  ru: {
    title: 'Скороговорки и Ритмический метроном',
    subtitle: 'Проговаривайте слоги в ритме — развивайте плавность и дикцию',
    allSounds: 'Все звуки',
    metronomeTitle: 'Ритмический слоговой метроном',
    metronomeDesc: 'Произносите подсвеченный слог ровно в такт (помогает для плавности речи)',
    slow: 'Медленно (60)',
    medium: 'Средне (84)',
    fast: 'Быстро (112)',
    startBeat: 'Запустить метроном',
    stopBeat: 'Остановить',
    bpmLabel: 'Темп (BPM)',
    soundTip: 'Совет логопеда',
    recordMe: 'Записать себя',
    stopRecord: 'Остановить запись',
    listenSelf: 'Прослушать себя',
    completeBtn: 'Я чисто произнёс (+8 ⭐)',
    completedMsg: 'Отличная дикция! (+8 ⭐)',
    repeatCount: 'Кругов',
  },
  en: {
    title: 'Tongue Twisters & Rhythmic Metronome',
    subtitle: 'Speak syllables on the beat to build crisp articulation and speech fluency',
    allSounds: 'All Sounds',
    metronomeTitle: 'Rhythmic Syllable Metronome',
    metronomeDesc: 'Speak each highlighted syllable smoothly on the beat to support fluent pacing',
    slow: 'Slow (60)',
    medium: 'Medium (84)',
    fast: 'Fast (112)',
    startBeat: 'Start Metronome',
    stopBeat: 'Stop Beat',
    bpmLabel: 'Tempo (BPM)',
    soundTip: 'Therapist Tip',
    recordMe: 'Record Myself',
    stopRecord: 'Stop Recording',
    listenSelf: 'Play My Recording',
    completeBtn: 'Completed Cleanly (+8 ⭐)',
    completedMsg: 'Super fluency! (+8 ⭐)',
    repeatCount: 'Rounds',
  },
  kaa: {
    title: 'Жаңылтпашлар ҳәм Ритмик Метроном',
    subtitle: 'Буўынларды ритмге түсип айтың — нутқ раўанлығы ҳәм тезлигин арттырың',
    allSounds: 'Барлық дыбыслар',
    metronomeTitle: 'Ритмик буўын метрономы',
    metronomeDesc: 'Жарытылған буўынға сәйкес бир тегис ҳәм тыныш айтың (раўан нутқ ушын)',
    slow: 'Әсте (60)',
    medium: 'Орташа (84)',
    fast: 'Тез (112)',
    startBeat: 'Метрономды баслаў',
    stopBeat: 'Тоқтатыў',
    bpmLabel: 'Тезлик (BPM)',
    soundTip: 'Логопед мәсләҳәти',
    recordMe: 'Өз даўысымды жазыў',
    stopRecord: 'Жазыўды тоқтатыў',
    listenSelf: 'Өз жазыўымды тыңлаў',
    completeBtn: 'Табыслы айттым (+8 ⭐)',
    completedMsg: 'Әжайып раўанлық! (+8 ⭐)',
    repeatCount: 'Айланыў',
  },
};

export const TongueTwistersMetronomeView: React.FC<TongueTwistersMetronomeViewProps> = ({
  onBack,
  onAddStars,
}) => {
  const { lang } = useAppLanguage();
  const copy = COPY[lang] || COPY.uz;
  const items = useMemo(
    () => TONGUE_TWISTERS_BY_LANG[lang] || TONGUE_TWISTERS_BY_LANG.uz,
    [lang]
  );

  const uniqueSounds = useMemo(
    () => Array.from(new Set(items.map((i) => i.targetSound))),
    [items]
  );

  const [soundFilter, setSoundFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string>(() => items[0]?.id || '');
  const [bpm, setBpm] = useState<number>(SPEED_BPM.slow);
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>('slow');
  const [isPlayingBeat, setIsPlayingBeat] = useState(false);
  const [activeSyllableIdx, setActiveSyllableIdx] = useState<number>(-1);
  const [completedRounds, setCompletedRounds] = useState(0);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  // Self voice recorder
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  const filteredItems = useMemo(
    () =>
      soundFilter === 'ALL'
        ? items
        : items.filter((i) => i.targetSound === soundFilter),
    [items, soundFilter]
  );

  useEffect(() => {
    setSoundFilter('ALL');
    setSelectedId(items[0]?.id || '');
    setIsPlayingBeat(false);
    setActiveSyllableIdx(-1);
    setCompletedRounds(0);
  }, [lang, items]);

  const activeItem: TongueTwisterItem = useMemo(
    () =>
      filteredItems.find((i) => i.id === selectedId) ||
      filteredItems[0] ||
      items[0],
    [filteredItems, selectedId, items]
  );

  const playTickClick = (accent: boolean) => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(accent ? 760 : 520, ctx.currentTime);
      gain.gain.setValueAtTime(accent ? 0.22 : 0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Ignore audio autoplay block silently
    }
  };

  useEffect(() => {
    if (!isPlayingBeat) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const total = Math.max(1, activeItem.syllables.length);
    let step = 0;
    setActiveSyllableIdx(0);
    playTickClick(true);

    const ms = Math.round(60000 / Math.max(40, Math.min(140, bpm)));
    intervalRef.current = window.setInterval(() => {
      step = (step + 1) % total;
      setActiveSyllableIdx(step);
      playTickClick(step === 0);
      if (step === 0) {
        setCompletedRounds((r) => r + 1);
      }
    }, ms);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlayingBeat, bpm, activeItem]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, []);

  const handleSelectSpeed = (preset: SpeedPreset) => {
    setSpeedPreset(preset);
    setBpm(SPEED_BPM[preset]);
  };

  const handleToggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
        setRecordedAudioUrl(URL.createObjectURL(blob));
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setIsRecording(false);
    }
  };

  const handleCompleteTwister = () => {
    if (completedIds[activeItem.id]) return;
    setCompletedIds((prev) => ({ ...prev, [activeItem.id]: true }));
    setIsPlayingBeat(false);
    confetti({ particleCount: 55, spread: 60, origin: { y: 0.65 } });
    onAddStars(8, {
      title: `${copy.title} (${activeItem.targetSound})`,
      detail: activeItem.text,
      targetSound: activeItem.targetSound,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7 space-y-5">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-indigo-200/80 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-800 shrink-0 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{copy.subtitle}</p>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSoundFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
              soundFilter === 'ALL'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
            }`}
          >
            {copy.allSounds}
          </button>
          {uniqueSounds.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSoundFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                soundFilter === s
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left List of Tongue Twisters */}
        <div className="lg:col-span-4 space-y-2.5">
          {filteredItems.map((item) => {
            const isSelected = item.id === activeItem.id;
            const isDone = Boolean(completedIds[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setIsPlayingBeat(false);
                  setActiveSyllableIdx(-1);
                  setCompletedRounds(0);
                  setRecordedAudioUrl(null);
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-400 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-indigo-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-800">
                    <span>{item.emoji}</span>
                    <span>{item.targetSound}</span>
                  </span>
                  {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
                <p className="text-xs font-bold text-slate-800 line-clamp-2 leading-relaxed">
                  {item.text}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right Interactive Rhythmic Trainer */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-11 h-11 rounded-2xl bg-indigo-100 flex items-center justify-center text-2xl">
                {activeItem.emoji}
              </span>
              <div>
                <span className="text-xs font-extrabold text-indigo-700 block">
                  {copy.metronomeTitle} · {activeItem.targetSound}
                </span>
                <span className="text-[11px] text-slate-500">{copy.metronomeDesc}</span>
              </div>
            </div>
            <AudioButton
              textToSpeak={activeItem.text}
              size="sm"
              label=""
              intonation="story"
              targetSound={activeItem.targetSound}
            />
          </div>

          {/* Interactive Highlighted Syllable Board */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-indigo-50/80 via-white to-amber-50/70 border border-indigo-100 space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {activeItem.syllables.map((syl, idx) => {
                const isActive = isPlayingBeat && idx === activeSyllableIdx;
                return (
                  <span
                    key={`${activeItem.id}-syl-${idx}`}
                    className={`px-3.5 py-2 rounded-2xl text-base sm:text-lg font-black transition-all duration-100 ${
                      isActive
                        ? 'bg-indigo-600 text-white scale-110 shadow-md'
                        : 'bg-white text-slate-800 border border-slate-200'
                    }`}
                  >
                    {syl}
                  </span>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-3 text-xs font-bold text-slate-600 pt-2">
              <span className="tabular-nums">
                {copy.bpmLabel}: <strong className="text-indigo-700">{bpm}</strong>
              </span>
              <span>·</span>
              <span className="tabular-nums">
                {copy.repeatCount}: <strong className="text-emerald-700">{completedRounds}</strong>
              </span>
            </div>
          </div>

          {/* Speed Presets + Slider + Beat Start/Stop */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['slow', 'medium', 'fast'] as SpeedPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectSpeed(preset)}
                    className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-extrabold cursor-pointer border transition-colors ${
                      speedPreset === preset
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-indigo-50'
                    }`}
                  >
                    {copy[preset]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isPlayingBeat) {
                    setIsPlayingBeat(false);
                    setActiveSyllableIdx(-1);
                  } else {
                    setIsPlayingBeat(true);
                  }
                }}
                className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 ${
                  isPlayingBeat
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {isPlayingBeat ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingBeat ? copy.stopBeat : copy.startBeat}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <Gauge className="w-4 h-4 text-indigo-600 shrink-0" />
              <input
                type="range"
                min={40}
                max={130}
                step={2}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label={copy.bpmLabel}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <span className="text-xs font-extrabold tabular-nums text-slate-700 w-16 text-right">
                {bpm} BPM
              </span>
            </div>
          </div>

          {/* Therapist Tip */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs text-amber-950 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold block">{copy.soundTip}:</span>
              <span>{activeItem.tip}</span>
            </div>
          </div>

          {/* Voice Recording + Complete Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleRecording}
                className={`px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 border transition-colors ${
                  isRecording
                    ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>{isRecording ? copy.stopRecord : copy.recordMe}</span>
              </button>

              {recordedAudioUrl && (
                <div className="inline-flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-1.5">
                  <Volume2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <audio controls src={recordedAudioUrl} className="h-8 max-w-[180px]" />
                  <button
                    type="button"
                    onClick={() => setRecordedAudioUrl(null)}
                    className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label="Reset recording"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCompleteTwister}
              disabled={Boolean(completedIds[activeItem.id])}
              className="px-5 py-2.5 min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-100 disabled:text-emerald-800 text-white font-extrabold text-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {completedIds[activeItem.id] ? copy.completedMsg : copy.completeBtn}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
