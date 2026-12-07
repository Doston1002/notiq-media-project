'use client';

import React, { useEffect } from 'react';
import { UserProgress, ViewMode } from '../types';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';
import { 
  X, 
  Sparkles, 
  Star, 
  Trophy, 
  PartyPopper, 
  Award, 
  ArrowRight, 
  Flame,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: UserProgress;
  onNavigate?: (view: ViewMode) => void;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  isOpen,
  onClose,
  progress,
  onNavigate,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    // Play triumphant sound
    audioManager.playFanfareSound();

    // Fire fireworks / confetti barrage
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });

    const secondTimer = setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.5, x: 0.5 },
        zIndex: 9999,
      });
    }, 400);

    return () => clearTimeout(secondTimer);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCelebrateAgain = () => {
    audioManager.playSuccessSound();
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
      zIndex: 9999,
    });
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div 
        id="reward-modal-card"
        className="relative w-full max-w-lg bg-gradient-to-b from-amber-50 via-white to-amber-50/50 rounded-3xl border-2 border-amber-300 shadow-2xl p-6 sm:p-8 text-center overflow-hidden animate-scale-up"
      >
        {/* Decorative background radiating circles */}
        <div className="absolute -top-24 -left-24 w-56 h-56 bg-amber-300/30 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-56 h-56 bg-orange-300/30 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          id="close-reward-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Yopish"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Ribbon Badge */}
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-black px-4 py-1.5 rounded-full shadow-md shadow-orange-500/20 uppercase tracking-widest mb-4">
          <Sparkles className="w-4 h-4 text-yellow-200 fill-yellow-200" />
          <span>Kunlik Yulduz Tizimi</span>
          <Sparkles className="w-4 h-4 text-yellow-200 fill-yellow-200" />
        </div>

        {/* Animated Centerpiece Icon */}
        <div className="relative my-3 flex justify-center items-center">
          <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-200 p-1 shadow-xl shadow-amber-300/60 flex items-center justify-center animate-bounce">
            <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center">
              <span className="text-5xl leading-none select-none">🌟</span>
              <span className="text-[10px] font-black text-amber-600 uppercase tracking-wider mt-1">
                KUNLIK YULDUZ
              </span>
            </div>
          </div>
          
          <div className="absolute -bottom-2 bg-yellow-400 text-amber-950 font-black text-xs px-3 py-1 rounded-full border-2 border-white shadow-sm flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>3/3 BAJARILDI</span>
          </div>
        </div>

        {/* Title & Celebration Text */}
        <div className="mt-4 space-y-2">
          <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-800">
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
        <div className="grid grid-cols-3 gap-2 bg-white/80 backdrop-blur-xs p-3 rounded-2xl border border-amber-200 mb-6">
          <div className="text-center p-1">
            <div className="text-lg font-black text-amber-600 flex items-center justify-center gap-0.5">
              <span>🌟</span>
              <span>{progress.dailyStarsCount ?? 1}</span>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight block">
              Kunlik yulduz
            </span>
          </div>

          <div className="text-center p-1 border-x border-amber-100">
            <div className="text-lg font-black text-amber-500 flex items-center justify-center gap-0.5">
              <span>⭐</span>
              <span>{progress.stars}</span>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight block">
              Jami yulduz
            </span>
          </div>

          <div className="text-center p-1">
            <div className="text-lg font-black text-orange-500 flex items-center justify-center gap-0.5">
              <span>🔥</span>
              <span>{progress.streakDays}</span>
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight block">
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
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-98 text-white font-black text-sm shadow-md shadow-orange-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Rahmat, mashqlarni davom ettiraman!</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              id="reward-modal-confetti-btn"
              onClick={handleCelebrateAgain}
              className="text-xs font-bold text-orange-700 hover:text-orange-800 bg-orange-100/70 hover:bg-orange-200/80 px-4 py-2 rounded-xl border border-orange-200 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <PartyPopper className="w-3.5 h-3.5" />
              <span>Yana konfeti otish</span>
            </button>

            {onNavigate && (
              <button
                type="button"
                id="reward-modal-results-btn"
                onClick={handleGoToResults}
                className="text-xs font-bold text-purple-700 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-4 py-2 rounded-xl border border-purple-200 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Yutuqlarim</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
