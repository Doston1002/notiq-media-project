'use client';

import React, { useEffect, useState } from 'react';
import { UserProgress, ViewMode } from '../types';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';
import { fireStarConfettiBurst } from './ExerciseCelebrationOverlay';
import {
  X,
  Sparkles,
  Award,
  ArrowRight,
  CheckCircle2,
  PartyPopper,
} from 'lucide-react';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  onNavigate?: (view: ViewMode) => void;
}

const MODAL_STAR_PARTICLES = [
  { id: 1, tx: -96, apexY: -82, dropY: 28, rot: -165, delayMs: 0, size: 17, color: '#f59e0b' },
  { id: 2, tx: -54, apexY: -116, dropY: 34, rot: 150, delayMs: 24, size: 20, color: '#fde047' },
  { id: 3, tx: 0, apexY: -128, dropY: 38, rot: -130, delayMs: 12, size: 16, color: '#fbbf24' },
  { id: 4, tx: 56, apexY: -114, dropY: 34, rot: 160, delayMs: 36, size: 19, color: '#f59e0b' },
  { id: 5, tx: 98, apexY: -80, dropY: 28, rot: -170, delayMs: 20, size: 17, color: '#10b981' },
  { id: 6, tx: -108, apexY: -36, dropY: 24, rot: 140, delayMs: 48, size: 14, color: '#fb923c' },
  { id: 7, tx: 108, apexY: -38, dropY: 24, rot: -140, delayMs: 56, size: 14, color: '#38bdf8' },
];

const ORBITING_GLINTS = [
  { id: 1, className: 'top-2 left-4', delay: '0ms', size: 14 },
  { id: 2, className: 'top-4 right-3', delay: '450ms', size: 16 },
  { id: 3, className: 'bottom-6 left-2', delay: '900ms', size: 12 },
  { id: 4, className: 'bottom-5 right-4', delay: '1300ms', size: 15 },
];

export const RewardModal: React.FC<RewardModalProps> = ({
  isOpen,
  onClose,
  progress,
  onNavigate,
}) => {
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    setBurstKey((prev) => prev + 1);
    audioManager.playFanfareSound();
    fireStarConfettiBurst('badge');

    const secondTimer = window.setTimeout(() => {
      fireStarConfettiBurst('level');
    }, 280);

    return () => window.clearTimeout(secondTimer);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCelebrateAgain = () => {
    setBurstKey((prev) => prev + 1);
    audioManager.playSuccessSound();
    fireStarConfettiBurst('badge');
  };

  const handleGoToResults = () => {
    onClose();
    if (onNavigate) {
      onNavigate('natijalar');
    }
  };

  const studentName = progress.studentName || 'O‘quvchi';
  const congratulationText = `Tabriklaymiz, ${studentName}! Siz bugun 3 ta mashqni muvaffaqiyatli yakunlab, faxrli Kunlik Yulduz sohibi bo‘ldingiz! Yangi yutuqlaringiz muborak bo‘lsin!`;

  return (
    <div
      id="reward-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-mastery-overlay"
      role="dialog"
      aria-modal="true"
    >
      <div
        id="reward-modal-card"
        className="relative w-full max-w-lg bg-gradient-to-b from-amber-50 via-white to-amber-50/50 rounded-3xl border-2 border-amber-300 shadow-2xl p-6 sm:p-8 text-center overflow-hidden animate-mastery-card"
      >
        {/* Decorative background radiating circles */}
        <div className="absolute -top-24 -left-24 w-56 h-56 bg-amber-300/30 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-56 h-56 bg-orange-300/30 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          id="close-reward-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Yopish"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header Kicker */}
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-black px-4 py-1.5 rounded-full shadow-md shadow-orange-500/20 tracking-wide mb-3">
          <Sparkles className="w-4 h-4 text-yellow-200 fill-yellow-200" />
          <span>Kunlik Yulduz Tizimi</span>
          <Sparkles className="w-4 h-4 text-yellow-200 fill-yellow-200" />
        </div>

        {/* Animated Centerpiece Medallion with Sun Rays, Flying Stars & Sheen */}
        <div className="relative my-2 mx-auto w-44 h-44 flex justify-center items-center select-none">
          {/* Rotating golden sun-rays halo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full animate-mastery-rays pointer-events-none opacity-85"
          >
            <g transform="translate(100,100)">
              {Array.from({ length: 16 }).map((_, idx) => (
                <polygon
                  key={idx}
                  points="0,-96 6,-54 -6,-54"
                  fill={idx % 2 === 0 ? 'rgba(245,158,11,0.30)' : 'rgba(253,224,71,0.18)'}
                  transform={`rotate(${idx * 22.5})`}
                />
              ))}
            </g>
          </svg>

          {/* Expanding halo & shockwave burst keyed to replay */}
          <div key={`burst-${burstKey}`} aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-36 h-36 rounded-full bg-radial from-amber-300/65 via-yellow-200/25 to-transparent animate-celebration-halo" />
            <div className="absolute w-28 h-28 rounded-full border-2 border-amber-400/80 animate-celebration-ripple" />
            {MODAL_STAR_PARTICLES.map((p) => (
              <span
                key={p.id}
                className="absolute animate-star-flight"
                style={
                  {
                    '--tx': `${p.tx}px`,
                    '--apex-y': `${p.apexY}px`,
                    '--drop-y': `${p.dropY}px`,
                    '--rot': `${p.rot}deg`,
                    '--delay': `${p.delayMs}ms`,
                  } as React.CSSProperties
                }
              >
                <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                  <path d="M12 2l2.92 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 7.08-1.01L12 2z" />
                </svg>
              </span>
            ))}
          </div>

          {/* Twinkling orbital golden star glints */}
          {ORBITING_GLINTS.map((g) => (
            <span
              key={g.id}
              aria-hidden="true"
              className={`absolute pointer-events-none animate-star-twinkle ${g.className}`}
              style={{ '--delay': g.delay } as React.CSSProperties}
            >
              <svg width={g.size} height={g.size} viewBox="0 0 24 24" fill="#f59e0b">
                <path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" />
              </svg>
            </span>
          ))}

          {/* Sculpted Star Medallion */}
          <div
            key={`emblem-${burstKey}`}
            className="relative z-10 w-32 h-32 animate-mastery-crest"
          >
            <div className="relative w-full h-full rounded-full bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-200 p-1.5 shadow-xl shadow-amber-300/65 flex items-center justify-center animate-mastery-float overflow-hidden">
              {/* Diagonal metallic sheen sweep */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-transparent via-white/75 to-transparent animate-mastery-sheen"
              />
              <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center border border-amber-200">
                <span className="text-5xl leading-none select-none">🌟</span>
                <span className="text-[10px] font-black text-amber-700 tracking-wider mt-1">
                  Kunlik Yulduz
                </span>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-1 z-20 bg-amber-400 text-amber-950 font-black text-xs px-3 py-1 rounded-full border-2 border-white shadow-sm flex items-center gap-1 tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" />
            <span>3/3 Bajarildi</span>
          </div>
        </div>

        {/* Title & Celebration Text */}
        <div className="mt-4 space-y-2">
          <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-800 text-balance">
            Ofarin, <span className="text-orange-600 underline decoration-amber-300">{studentName}!</span>
          </h2>

          <p className="text-sm sm:text-base font-bold text-amber-700">
            Bugungi kunlik maqsad zabt etildi! 🎉
          </p>

          <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
            Siz bugun 3 ta mashqni muvaffaqiyatli yakunlab, faxrli <strong className="text-slate-800">«Kunlik Yulduz»</strong> nishoni
            va <strong className="text-amber-600">+3 qo‘shimcha yulduzcha</strong> sovrinini qo‘lga kiritdingiz!
          </p>
        </div>

        {/* Audio Speech Button */}
        <div className="flex justify-center my-4">
          <AudioButton
            textToSpeak={congratulationText}
            label="Tabrikni tinglash"
            size="md"
            variant="pill"
            className="text-slate-800 border border-amber-200 bg-amber-100/80 hover:bg-amber-200"
          />
        </div>

        {/* Progress Stats Summary Box */}
        <div className="grid grid-cols-3 gap-2 bg-white/85 backdrop-blur-xs p-3 rounded-2xl border border-amber-200 mb-6 tabular-nums">
          <div className="text-center p-1">
            <div className="text-lg font-black text-amber-600 flex items-center justify-center gap-0.5">
              <span>🌟</span>
              <span>{progress.dailyStarsCount ?? 1}</span>
            </div>
            <span className="text-[11px] font-bold text-slate-500 block">
              Kunlik yulduz
            </span>
          </div>

          <div className="text-center p-1 border-x border-amber-100">
            <div className="text-lg font-black text-amber-500 flex items-center justify-center gap-0.5">
              <span>⭐</span>
              <span>{progress.stars}</span>
            </div>
            <span className="text-[11px] font-bold text-slate-500 block">
              Jami yulduz
            </span>
          </div>

          <div className="text-center p-1">
            <div className="text-lg font-black text-orange-500 flex items-center justify-center gap-0.5">
              <span>🔥</span>
              <span>{progress.streakDays}</span>
            </div>
            <span className="text-[11px] font-bold text-slate-500 block">
              Kun ketma-ket
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            id="reward-modal-continue-btn"
            onClick={onClose}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-[0.98] text-white font-black text-sm shadow-md shadow-orange-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <span>Rahmat, mashqlarni davom ettiraman!</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              id="reward-modal-confetti-btn"
              onClick={handleCelebrateAgain}
              className="min-h-[40px] text-xs font-bold text-orange-700 hover:text-orange-800 bg-orange-100/70 hover:bg-orange-200/80 px-4 py-2 rounded-xl border border-orange-200 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <PartyPopper className="w-3.5 h-3.5 shrink-0" />
              <span>Yana konfeti otish</span>
            </button>

            {onNavigate && (
              <button
                type="button"
                id="reward-modal-results-btn"
                onClick={handleGoToResults}
                className="min-h-[40px] text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl border border-indigo-200 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Yutuqlarim</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
