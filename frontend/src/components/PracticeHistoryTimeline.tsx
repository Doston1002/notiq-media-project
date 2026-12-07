'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  UserProgress, 
  WarmUpSessionRecord, 
  WarmUpCategory, 
  ViewMode 
} from '../types';
import { 
  Timer, 
  Flame, 
  Sparkles, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Wind, 
  Smile, 
  Volume2, 
  VolumeX, 
  Play, 
  ArrowRight,
  TrendingUp,
  Award,
  ChevronRight
} from 'lucide-react';
import { audioManager } from '../utils/audio';

interface PracticeHistoryTimelineProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
}

export const PracticeHistoryTimeline: React.FC<PracticeHistoryTimelineProps> = ({
  progress,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | WarmUpCategory>('all');
  const [playingSessionId, setPlayingSessionId] = useState<string | null>(null);

  const history = progress.warmUpHistory || [];
  const totalSeconds = progress.totalWarmUpSeconds || 
    history.reduce((acc, item) => acc + (item.durationSeconds || 30), 0);
  
  const totalMinutes = Math.floor(totalSeconds / 60);
  const remainingSecs = totalSeconds % 60;

  // Filter history
  const filteredHistory = history.filter(item => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  // Category counts
  const breathingCount = history.filter(item => item.category === 'breathing').length;
  const lipCount = history.filter(item => item.category === 'lip_gymnastics').length;
  const breathingPercent = history.length > 0 ? Math.round((breathingCount / history.length) * 100) : 50;
  const lipPercent = history.length > 0 ? 100 - breathingPercent : 50;

  // Audio speech sample for warm-up
  const handlePlayVoice = (item: WarmUpSessionRecord) => {
    if (playingSessionId === item.id) {
      audioManager.stopSpeaking();
      setPlayingSessionId(null);
      return;
    }

    setPlayingSessionId(item.id);
    const textToSpeak = `${item.title}. Bu ${item.categoryLabel} mashg‘ulotida o‘quvchi o‘ttiz soniya davomida nafas va lab muskullarini qizdirgan. Barakalla!`;
    audioManager.speak(textToSpeak, 0.9, () => {
      setPlayingSessionId(null);
    });
  };

  // Group history by date display
  const groupTimeline = () => {
    const groups: { [key: string]: WarmUpSessionRecord[] } = {};
    filteredHistory.forEach(item => {
      let groupKey = 'Oldingi mashg‘ulotlar';
      if (item.dateFormatted.includes('Bugun') || item.dayName === 'Bugun') {
        groupKey = 'Bugungi qizdirishlar';
      } else if (item.dateFormatted.includes('Kecha') || item.dayName === 'Kecha') {
        groupKey = 'Kechagi mashg‘ulotlar';
      } else if (item.dateFormatted.includes('2 kun oldin') || item.dateFormatted.includes('3 kun oldin')) {
        groupKey = 'Shu hafta ichida';
      }
      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(item);
    });
    return groups;
  };

  const groupedTimeline = groupTimeline();

  // Weekly 7-day strip calculation
  const dayNamesShort = ['Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan', 'Yak'];
  const weeklyDays = dayNamesShort.map((day, idx) => {
    // 5 active days for Jasur
    const isActive = idx >= 1 && idx <= 5;
    const durationMins = isActive ? (idx === 5 ? '1:30' : '1:00') : '—';
    return { day, isActive, durationMins };
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      
      {/* 1. Header Overview & KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Metric 1: Total Warm-Up Time */}
        <div className="bg-white rounded-3xl p-5 border border-amber-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
              Sarflangan vaqt
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
              {totalMinutes} <span className="text-sm font-semibold text-slate-500">daq</span> {remainingSecs > 0 && <span className="text-lg font-bold text-amber-600">{remainingSecs}s</span>}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              Nutq apparatini qizdirish
            </p>
          </div>
        </div>

        {/* Metric 2: Completed Sessions */}
        <div className="bg-white rounded-3xl p-5 border border-emerald-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Bajarildi
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
              {history.length} <span className="text-sm font-semibold text-slate-500">mashq</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              30 soniyalik qizdirishlar
            </p>
          </div>
        </div>

        {/* Metric 3: Consistency Streak */}
        <div className="bg-white rounded-3xl p-5 border border-orange-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-orange-800 uppercase tracking-wider">
              Izchillik
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Flame className="w-4 h-4 fill-orange-500" />
            </div>
          </div>
          <div>
            <div className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
              {progress.streakDays || 5} <span className="text-sm font-semibold text-slate-500">kun</span>
            </div>
            <p className="text-[11px] text-emerald-600 mt-1 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Ketma-ket amaliyot</span>
            </p>
          </div>
        </div>

        {/* Metric 4: Bonus Stars */}
        <div className="bg-white rounded-3xl p-5 border border-purple-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-purple-800 uppercase tracking-wider">
              Bonus yulduzlar
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="font-display font-black text-2xl sm:text-3xl text-amber-500 tabular-nums flex items-center gap-1">
              ⭐ {history.length * 5}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">
              Har mashqda +5 yulduz
            </p>
          </div>
        </div>

      </div>

      {/* 2. Consistency & Progression Strip (Haftalik muntazamlik) */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full mb-1 border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Muntazamlik ko‘rsatkichi</span>
            </div>
            <h4 className="font-display font-black text-lg sm:text-xl text-slate-900">
              Haftalik Qizdirish Izchilligi
            </h4>
          </div>

          <div className="text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            Haftalik izchillik: <span className="text-emerald-600 font-extrabold">85%</span> (Muvaffaqiyatli)
          </div>
        </div>

        {/* 7-day timeline dots */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2">
          {weeklyDays.map((d, index) => (
            <div 
              key={index} 
              className={`p-1.5 sm:p-3 rounded-xl sm:rounded-2xl border text-center transition-all ${
                d.isActive 
                  ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-200/50 shadow-xs' 
                  : 'bg-slate-50/60 border-slate-200 opacity-60'
              }`}
            >
              <span className="block text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase truncate">
                {d.day}
              </span>
              <div className="my-1.5 flex justify-center">
                {d.isActive ? (
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-black shadow-xs">
                    ✓
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-xs font-bold">
                    —
                  </div>
                )}
              </div>
              <span className={`block text-[10px] font-bold ${d.isActive ? 'text-emerald-800' : 'text-slate-400'}`}>
                {d.durationMins}
              </span>
            </div>
          ))}
        </div>

        {/* Category Proportion Ratio Bars */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
            <span className="flex items-center gap-1.5 text-emerald-800">
              <Wind className="w-3.5 h-3.5" />
              <span>Nafas mashqlari: {breathingCount} ta ({breathingPercent}%)</span>
            </span>
            <span className="flex items-center gap-1.5 text-rose-800">
              <Smile className="w-3.5 h-3.5" />
              <span>Lab/Til gimnastikasi: {lipCount} ta ({lipPercent}%)</span>
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
            <div 
              className="bg-emerald-500 h-full transition-all duration-700"
              style={{ width: `${breathingPercent}%` }}
              title={`Nafas mashqlari: ${breathingPercent}%`}
            />
            <div 
              className="bg-rose-500 h-full transition-all duration-700"
              style={{ width: `${lipPercent}%` }}
              title={`Lab/Til gimnastikasi: ${lipPercent}%`}
            />
          </div>
        </div>

      </div>

      {/* 3. Interactive Chronological Timeline */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-6">
        
        {/* Timeline Header & Category Filter Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h4 className="font-display font-black text-lg text-slate-900">
              Xronologik Mashg‘ulotlar Oqimi
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Har bir 30 soniyalik qizdirish sessiyasi vaqt va yo‘nalish bo‘yicha saqlanadi
            </p>
          </div>

          {/* Segmented Filter Control */}
          <div className="flex items-center gap-1 p-1 bg-amber-50 rounded-2xl border border-amber-200/80 self-start sm:self-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-white text-amber-900 shadow-xs'
                  : 'text-amber-800 hover:text-amber-950'
              }`}
            >
              Barchasi ({history.length})
            </button>
            <button
              onClick={() => setSelectedCategory('breathing')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                selectedCategory === 'breathing'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-emerald-800 hover:text-emerald-950'
              }`}
            >
              <Wind className="w-3 h-3 text-emerald-600" />
              <span>Nafas ({breathingCount})</span>
            </button>
            <button
              onClick={() => setSelectedCategory('lip_gymnastics')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                selectedCategory === 'lip_gymnastics'
                  ? 'bg-white text-rose-800 shadow-xs'
                  : 'text-rose-800 hover:text-rose-950'
              }`}
            >
              <Smile className="w-3 h-3 text-rose-600" />
              <span>Lab/Til ({lipCount})</span>
            </button>
          </div>
        </div>

        {/* Timeline Nodes List */}
        {Object.keys(groupedTimeline).length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Timer className="w-10 h-10 mx-auto text-amber-300 opacity-80 mb-2" />
            <p className="font-bold text-sm text-slate-700">Hozircha mashg‘ulotlar tarixi yo‘q</p>
            <p className="text-xs mt-1">Bosh sahifadagi 30 soniyalik qizdirishni bajaring!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedTimeline).map(([groupTitle, items], gIdx) => (
              <div key={gIdx} className="space-y-3">
                
                {/* Date Group Header */}
                <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-bold">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{groupTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-500 font-semibold">{items.length} ta mashq</span>
                </div>

                {/* Timeline Items */}
                <div className="relative pl-6 space-y-3 border-l-2 border-amber-200/70 ml-3">
                  {items.map((item) => {
                    const isBreathing = item.category === 'breathing';
                    const isAudioPlaying = playingSessionId === item.id;

                    return (
                      <div 
                        key={item.id}
                        className="relative group bg-white hover:bg-amber-50/30 p-4 rounded-2xl border border-slate-200 hover:border-amber-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                      >
                        {/* Timeline Left Milestone Node */}
                        <div className={`absolute -left-[31px] top-4 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px] shadow-xs ${
                          isBreathing ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-rose-500 ring-4 ring-rose-100'
                        }`} />

                        {/* Event Details */}
                        <div className="flex items-start gap-3">
                          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                            isBreathing ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {item.emoji}
                          </div>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                isBreathing ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                              }`}>
                                {item.categoryLabel}
                              </span>

                              <span className="text-xs font-bold text-slate-500 flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{item.dateFormatted}</span>
                              </span>

                              <span className="text-[11px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 tabular-nums">
                                ⏱️ {item.durationSeconds}s
                              </span>

                              <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                                +{item.starsEarned} ⭐
                              </span>
                            </div>

                            <h5 className="font-display font-bold text-base text-slate-900 leading-snug">
                              {item.title}
                            </h5>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <button
                            onClick={() => handlePlayVoice(item)}
                            title={isAudioPlaying ? "Ovozni to‘xtatish" : "Tavsifni eshitish"}
                            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              isAudioPlaying
                                ? 'bg-amber-500 text-white border-amber-500 shadow-sm animate-pulse'
                                : 'bg-slate-50 hover:bg-amber-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <Volume2 className="w-4 h-4" />
                            <span className="hidden md:inline">{isAudioPlaying ? 'To‘xtatish' : 'Tinglash'}</span>
                          </button>

                          <button
                            onClick={() => onNavigate('home')}
                            className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer shadow-2xs"
                            title="Mashqni yana bir bor bajarish"
                          >
                            <span>Qayta bajarish</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* 4. Encouragement CTA Card */}
      <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 rounded-3xl p-6 text-white shadow-md shadow-orange-300/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
            🌬️
          </div>
          <div>
            <h4 className="font-display font-black text-lg text-white">
              Yangi 30 soniyalik qizdirishni boshlaysizmi?
            </h4>
            <p className="text-xs text-amber-50/90 font-medium mt-0.5">
              Har kuni mashq qilish orqali nutq a’zolaringizni baquvvat qiling va bonus yulduzlarni yig‘ing!
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('home')}
          className="bg-white text-orange-600 hover:bg-amber-50 font-bold text-xs px-5 py-3 rounded-2xl shadow-sm transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0"
        >
          <span>Qizdirishga o‘tish</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
