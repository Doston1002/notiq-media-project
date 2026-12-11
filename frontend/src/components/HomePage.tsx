'use client';

import React from 'react';
import { ViewMode, UserProgress, User, DeviceViewMode } from '../types';
import { DailyGoalCard } from './DailyGoalCard';
import { LearningRoadmap } from './LearningRoadmap';
import { 
  Play, 
  Activity, 
  Award, 
  UserCheck, 
  Sparkles, 
  BookOpen, 
  Volume2, 
  Puzzle, 
  MessageSquare, 
  ArrowRight,
  CheckCircle2,
  Smile,
  Flame,
  Mic,
  BookText,
  FolderOpen,
  ShieldCheck,
  Users,
  Wind,
  Camera,
  Gauge,
  CalendarDays,
  Heart,
} from 'lucide-react';
import { AudioButton } from './AudioButton';
import { AudioWarmUp } from './AudioWarmUp';
import { LocalizedFaqSection } from './LocalizedFaqSection';
import { useAppLanguage } from '../i18n';
import {
  getArticulationGroups,
  getTargetSoundsMeta,
  getStoriesByLang,
  getTovushExercises,
  getRasmExercises,
  getSozTuzExercises,
  getGapTuzExercises,
  getHikoyaExercises,
} from '../data/contentRegistry';

interface HomePageProps {
  onNavigate: (view: ViewMode) => void;
  progress: UserProgress;
  onOpenRewardModal?: () => void;
  currentUser?: User;
  viewMode?: DeviceViewMode;
  onStartLevel?: (sound: string, level: number) => void;
  onOpenTranscribe?: () => void;
  onOpenLiveVoice?: () => void;
  onOpenChatbot?: () => void;
  onEarnStars?: (count: number) => void;
  onWarmUpCompleted?: (exercise: any) => void;
  onOpenMasteryModal?: (sound: string) => void;
  onRequireAuth?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ 
  onNavigate, 
  progress, 
  onOpenRewardModal,
  currentUser,
  viewMode = 'desktop',
  onStartLevel,
  onOpenTranscribe,
  onOpenLiveVoice,
  onOpenChatbot,
  onEarnStars,
  onWarmUpCompleted,
  onOpenMasteryModal,
  onRequireAuth,
}) => {
  const { lang, t } = useAppLanguage();
  const isMobile = viewMode === 'mobile';
  const articulationGroups = getArticulationGroups(lang);
  const targetSounds = getTargetSoundsMeta(lang);
  const langStories = getStoriesByLang(lang);
  const tovushList = getTovushExercises(lang);
  const rasmList = getRasmExercises(lang);
  const sozList = getSozTuzExercises(lang);
  const gapList = getGapTuzExercises(lang);
  const hikoyaList = getHikoyaExercises(lang);

  return (
    <div className="space-y-10 pb-16">
      
      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 rounded-3xl p-5 sm:p-8 lg:p-10 text-white shadow-xl shadow-amber-200/50">
        
        {/* Soft background floating shapes */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-12 w-64 h-64 bg-yellow-300/20 rounded-full blur-2xl pointer-events-none" />
        
        <div className={`relative z-10 grid grid-cols-1 ${!isMobile ? 'xl:grid-cols-[minmax(0,1fr)_240px]' : ''} gap-6 items-center`}>
          <div className="min-w-0">
            {/* Welcome Tag with Audio speech */}
            <div className="inline-flex flex-wrap items-center gap-2 bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-2xl sm:rounded-full text-xs sm:text-sm font-semibold mb-4 border border-white/30 max-w-full">
              <Sparkles className="w-4 h-4 text-yellow-200 fill-yellow-200 shrink-0" />
              <span className="leading-snug">{t('app.title')}</span>
              <AudioButton 
                textToSpeak={`${t('home.heroTitle')} ${t('app.tagline')}`} 
                size="sm"
                variant="pill"
                className="text-slate-800 py-1 px-2 shrink-0"
              />
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl xl:text-6xl tracking-tight leading-tight mb-2.5 text-balance">
              Notiq-<span className="text-amber-100 underline decoration-amber-300/60 decoration-wavy decoration-4">Kids</span>
            </h1>

            <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-amber-50 mb-2 tracking-wide font-display text-balance">
              {t('home.heroTitle')}
            </h2>

            <p className="text-base sm:text-xl lg:text-2xl font-bold text-yellow-200 mb-3 sm:mb-4 tracking-wide font-display">
              «{t('app.tagline')}»
            </p>

            <p className="text-amber-50/90 text-sm sm:text-base max-w-2xl leading-relaxed mb-6 sm:mb-8 font-medium">
              {t('home.heroSubtitle')}
            </p>

            {/* 5 Main Action Buttons */}
            <div className={`grid ${isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3'}`}>
              
              {/* 0. 30s Warm-Up */}
              <button
                id="hero-btn-warmup"
                type="button"
                onClick={() => {
                  if (onRequireAuth) {
                    onRequireAuth();
                    return;
                  }
                  const el = document.getElementById('audio-warmup-section');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                className="group flex items-center justify-center gap-2 min-h-[46px] bg-gradient-to-r from-amber-100 to-amber-200 text-amber-950 hover:bg-amber-100 font-bold px-3 py-2.5 rounded-2xl shadow-md active:scale-98 transition-all cursor-pointer text-xs sm:text-sm"
              >
                <div className="w-7 h-7 rounded-xl bg-amber-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs shrink-0">
                  <Wind className="w-4 h-4" />
                </div>
                <span className="truncate">{t('warmup.title')}</span>
              </button>

              {/* 1. Talaffuz mashqi */}
              <button
                id="hero-btn-start-pronunciation"
                type="button"
                onClick={() => onNavigate('talaffuz')}
                className="group flex items-center justify-center gap-2 min-h-[46px] bg-white text-rose-600 hover:bg-rose-50 font-bold px-3 py-2.5 rounded-2xl shadow-md active:scale-98 transition-all cursor-pointer text-xs sm:text-sm"
              >
                <div className="w-7 h-7 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 group-hover:scale-110 transition-transform shrink-0">
                  <Mic className="w-4 h-4" />
                </div>
                <span className="truncate">{t('nav.talaffuz')}</span>
              </button>

              {/* 2. Hikoyalar */}
              <button
                id="hero-btn-start-stories"
                type="button"
                onClick={() => onNavigate('hikoyachalar')}
                className="group flex items-center justify-center gap-2 min-h-[46px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-2.5 rounded-2xl shadow-md active:scale-98 transition-all cursor-pointer text-xs sm:text-sm border border-indigo-500"
              >
                <div className="w-7 h-7 rounded-xl bg-indigo-500/50 flex items-center justify-center text-white group-hover:scale-110 transition-transform shrink-0">
                  <BookText className="w-4 h-4" />
                </div>
                <span className="truncate">{t('nav.hikoyachalar')}</span>
              </button>

              {/* 3. Diagnostika */}
              <button
                id="hero-btn-start-diagnostic"
                type="button"
                onClick={() => onNavigate('diagnostika')}
                className="group flex items-center justify-center gap-2 min-h-[46px] bg-sky-500 hover:bg-sky-600 text-white font-bold px-3 py-2.5 rounded-2xl shadow-md active:scale-98 transition-all cursor-pointer text-xs sm:text-sm border border-sky-400"
              >
                <div className="w-7 h-7 rounded-xl bg-sky-400/50 flex items-center justify-center text-white group-hover:scale-110 transition-transform shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <span className="truncate">{t('nav.diagnostika')}</span>
              </button>

              {/* 4. Resurslar kutubxonasi */}
              <button
                id="hero-btn-resources"
                type="button"
                onClick={() => onNavigate('kutubxona')}
                className="group flex items-center justify-center gap-2 min-h-[46px] bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold px-3 py-2.5 rounded-2xl border border-white/40 active:scale-98 transition-all cursor-pointer text-xs sm:text-sm col-span-2 sm:col-span-2 lg:col-span-1"
              >
                <div className="w-7 h-7 rounded-xl bg-white/30 flex items-center justify-center text-white group-hover:scale-110 transition-transform shrink-0">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <span className="truncate">{t('nav.kutubxona')}</span>
              </button>

            </div>
          </div>

          {/* Friendly speech illustrations card */}
          {!isMobile && (
            <div className="hidden xl:flex flex-col items-center justify-center bg-white/15 backdrop-blur-md p-6 rounded-3xl border border-white/25 text-center w-60 shrink-0">
              <div className="text-6xl mb-2">🧒💬</div>
              <div className="text-sm font-bold text-white mb-1">{t('app.motto')}</div>
              <p className="text-xs text-amber-100/90 leading-tight">
                {t('app.tagline')}
              </p>
            </div>
          )}
        </div>

      </section>

      {/* AI Modules */}
      <section className="bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-emerald-500/10 p-4 sm:p-6 rounded-3xl border-2 border-amber-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-3 py-1 rounded-full mb-1">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">{t('nav.aiHelper')}</span>
            </div>
            <h3 className="font-display font-black text-lg sm:text-2xl text-slate-800">
              {t('ai.chatTitle')} & {t('ai.liveTitle')}
            </h3>
          </div>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4'}`}>
          {/* Card 1: Transcribe */}
          <div 
            onClick={onOpenTranscribe}
            className="group bg-white p-4 sm:p-5 rounded-2xl border-2 border-amber-200 hover:border-amber-400 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className={isMobile ? "flex items-start gap-3.5" : "space-y-3"}>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-200 group-hover:scale-110 transition-transform shrink-0">
                <Mic className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm sm:text-base text-slate-800 mt-1 group-hover:text-amber-700 transition-colors">
                  {t('ai.transcribeTitle')}
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {t('ai.transcribeSubtitle')}
                </p>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-amber-600">
              <span>{t('common.start')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 2: Live Voice */}
          <div 
            onClick={onOpenLiveVoice}
            className="group bg-white p-4 sm:p-5 rounded-2xl border-2 border-emerald-200 hover:border-emerald-400 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className={isMobile ? "flex items-start gap-3.5" : "space-y-3"}>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-200 group-hover:scale-110 transition-transform shrink-0">
                <Volume2 className="w-6 h-6 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm sm:text-base text-slate-800 mt-1 group-hover:text-emerald-700 transition-colors">
                  {t('ai.liveTitle')}
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {t('ai.liveSubtitle')}
                </p>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600">
              <span>{t('ai.liveConnect')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 3: Multi-turn Chatbot */}
          <div 
            onClick={onOpenChatbot}
            className={`group bg-white p-4 sm:p-5 rounded-2xl border-2 border-indigo-200 hover:border-indigo-400 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between ${isMobile ? '' : 'sm:col-span-2 lg:col-span-1'}`}
          >
            <div className={isMobile ? "flex items-start gap-3.5" : "space-y-3"}>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-200 group-hover:scale-110 transition-transform shrink-0">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm sm:text-base text-slate-800 mt-1 group-hover:text-indigo-700 transition-colors">
                  {t('ai.chatTitle')}
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {t('ai.chatSubtitle')}
                </p>
              </div>
            </div>
            <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
              <span>{t('common.start')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Speech Therapy Labs (Articulation Mirror, Tongue Twisters, 14-Day AI Plan, Virtual Friend) */}
      {(() => {
        const labsCopy = {
          uz: {
            kicker: 'Interaktiv nutq laboratoriyalari',
            heading: 'O‘yin orqali talaffuz va motivatsiya',
            mirrorTitle: 'Artikulyatsiya oynasi va nafas',
            mirrorDesc: 'Veb-kamera oyna, til anatomiyasi sxemasi va 3 ta ovozli nafas o‘yini.',
            twisterTitle: 'Tez aytishlar va metronom',
            twisterDesc: '4 tilda tez aytishlar, ritmik bo‘g‘in metronomi va ovoz yozish.',
            planTitle: '14 kunlik shaxsiy AI reja',
            planDesc: 'Diagnostika va qiyin tovushlar asosida kunlik moslashuvchan reja.',
            petTitle: 'Virtual do‘st va do‘kon',
            petDesc: 'Yulduzchalar bilan do‘stingizni bezating, boqing va darajasini oshiring.',
          },
          ru: {
            kicker: 'Интерактивные лого-лаборатории',
            heading: 'Дыхание, ритм, ИИ-план и мотивация',
            mirrorTitle: 'Зеркало и дыхательные игры',
            mirrorDesc: 'Веб-камера, схема артикуляции языка и 3 голосовые игры на выдох.',
            twisterTitle: 'Скороговорки и метроном',
            twisterDesc: 'Скороговорки на 4 языках, слоговой метроном (3 темпа) и запись голоса.',
            planTitle: 'ИИ-план на 14 дней',
            planDesc: 'Персональная программа занятий по слабым звукам и диагностике.',
            petTitle: 'Виртуальный друг и магазин',
            petDesc: 'Тратьте звёзды на аксессуары, угощения и повышайте уровень друга.',
          },
          en: {
            kicker: 'Interactive Therapy Labs',
            heading: 'Playful Articulation, Rhythm & Rewards',
            mirrorTitle: 'Articulation Mirror & Breath',
            mirrorDesc: 'Webcam mirror, live tongue anatomy guide & 3 voice-driven breath games.',
            twisterTitle: 'Tongue Twisters & Metronome',
            twisterDesc: '4-language twisters, rhythmic syllable metronome & self-recording.',
            planTitle: '14-Day Personal AI Plan',
            planDesc: 'Adaptive daily speech plan built around your weak sounds & diagnostics.',
            petTitle: 'Virtual Friend & Star Shop',
            petDesc: 'Spend earned stars on hats, treats, and room themes for your companion.',
          },
          kaa: {
            kicker: 'Интерактив сөйлеў лабораториялары',
            heading: 'Ойын арқалы айтылыў ҳәм мотивация',
            mirrorTitle: 'Артикуляция айнасы ҳәм дем',
            mirrorDesc: 'Веб-камера айнасы, тил схемасы ҳәм 3 даўыслы дем ойыны.',
            twisterTitle: 'Жаңылтпашлар ҳәм метроном',
            twisterDesc: '4 тилде жаңылтпашлар, ритмли буўын метрономы ҳәм даўыс жазыў.',
            planTitle: '14 күнлик жеке AI реже',
            planDesc: 'Диагностика ҳәм қыйын дыбыслар тийкарында күнлик бейимлесиўшең реже.',
            petTitle: 'Виртуал дос ҳәм дүкан',
            petDesc: 'Жулдызшалар менен досыңызды безең, азықландырың ҳәм дәрежесин асырың.',
          },
        }[lang];

        const labCards = [
          {
            id: 'card-lab-mirror',
            view: 'artikulyatsiya' as ViewMode,
            title: labsCopy.mirrorTitle,
            desc: labsCopy.mirrorDesc,
            icon: Camera,
            badge: '🪞 3D/SVG + 🎈',
            gradient: 'from-sky-500 to-cyan-600',
            border: 'border-sky-200 hover:border-sky-400',
            ctaText: 'text-sky-700',
          },
          {
            id: 'card-lab-twisters',
            view: 'tez_aytish' as ViewMode,
            title: labsCopy.twisterTitle,
            desc: labsCopy.twisterDesc,
            icon: Gauge,
            badge: '🥁 60–112 BPM',
            gradient: 'from-emerald-500 to-teal-600',
            border: 'border-emerald-200 hover:border-emerald-400',
            ctaText: 'text-emerald-700',
          },
          {
            id: 'card-lab-plan',
            view: 'reja' as ViewMode,
            title: labsCopy.planTitle,
            desc: labsCopy.planDesc,
            icon: CalendarDays,
            badge: progress.personalPlan14Day
              ? `📅 ${progress.personalPlan14Day.days.filter((d) => d.tasks.every((tk) => tk.completed)).length}/14`
              : '✨ AI 14',
            gradient: 'from-indigo-600 to-violet-600',
            border: 'border-indigo-200 hover:border-indigo-400',
            ctaText: 'text-indigo-700',
          },
          {
            id: 'card-lab-pet',
            view: 'dost' as ViewMode,
            title: labsCopy.petTitle,
            desc: labsCopy.petDesc,
            icon: Heart,
            badge: `⭐ ${Math.max(0, progress.stars - (progress.virtualPet?.starsSpent || 0))}`,
            gradient: 'from-rose-500 to-amber-500',
            border: 'border-rose-200 hover:border-rose-400',
            ctaText: 'text-rose-700',
          },
        ];

        return (
          <section className="space-y-4">
            <div>
              <span className="text-sky-600 font-bold text-xs uppercase tracking-widest block mb-0.5">
                {labsCopy.kicker}
              </span>
              <h2 className="font-display font-black text-xl sm:text-2xl text-slate-800">
                {labsCopy.heading}
              </h2>
            </div>

            <div
              className={`grid ${
                isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4'
              }`}
            >
              {labCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    id={card.id}
                    type="button"
                    onClick={() => onNavigate(card.view)}
                    className={`group text-left bg-white rounded-3xl p-4 sm:p-5 border-2 ${card.border} shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${card.gradient} text-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform shrink-0`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-xl whitespace-nowrap">
                          {card.badge}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-slate-900 leading-snug">
                          {card.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold ${card.ctaText}`}
                    >
                      <span>{t('common.start')}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Kunlik Maqsad (Daily Goal: at least 3 exercises with celebration animation) */}
      <DailyGoalCard 
        progress={progress} 
        onNavigate={onNavigate} 
        onOpenRewardModal={onOpenRewardModal}
        onStartLevel={onStartLevel}
        onRequireAuth={onRequireAuth}
        isMobile={isMobile}
      />

      {/* 30-Second Audio Warm-up: Breathing & Lip-Gymnastics */}
      <AudioWarmUp 
        onEarnStars={onEarnStars}
        onNavigateToExercises={() => onNavigate('talaffuz')}
        onWarmUpCompleted={onWarmUpCompleted}
        isMobile={isMobile}
        onRequireAuth={onRequireAuth}
      />

      {/* Visually Prominent 'My Learning Roadmap' (Mening O‘rganish Xaritam) */}
      <LearningRoadmap
        onNavigate={onNavigate}
        onStartLevel={onStartLevel}
        soundProgress={progress.pronunciationStats}
        studentName={progress.studentName}
        isMobile={isMobile}
        onOpenMasteryModal={onOpenMasteryModal}
      />

      {/* FEATURE SECTION: 2-STAGE PRONUNCIATION & INTERACTIVE STORIES */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-rose-600 font-bold text-xs uppercase tracking-widest block mb-0.5">
              {t('home.coreModulesTitle')}
            </span>
            <h2 className="font-display font-black text-2xl text-slate-800">
              {t('home.modules.talaffuzTitle')} & {t('home.modules.hikoyachalarTitle')}
            </h2>
          </div>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6'}`}>
          
          {/* Feature 1: 2-Stage Pronunciation Trainer */}
          <div 
            onClick={() => onNavigate('talaffuz')}
            className="group relative overflow-hidden bg-gradient-to-br from-rose-500 via-rose-600 to-amber-600 text-white rounded-3xl p-5 sm:p-6 lg:p-7 shadow-lg shadow-rose-200/50 cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shrink-0">
                  🎤
                </span>
                <span className="bg-white/20 text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-white/30">
                  {t('talaffuz.stagePathTitle')}
                </span>
              </div>

              <h3 className="font-display font-black text-xl sm:text-2xl">
                {t('home.modules.talaffuzTitle')}
              </h3>

              <p className="text-rose-100 text-xs sm:text-sm leading-relaxed">
                {t('home.modules.talaffuzDesc')}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold text-rose-950">
                {articulationGroups.map((group) => {
                  const groupSounds = targetSounds
                    .filter((s) => s.groupId === group.id)
                    .map((s) => s.sound)
                    .join(', ');
                  return (
                    <span
                      key={group.id}
                      className="bg-white/90 px-2.5 py-0.5 rounded-lg"
                    >
                      {group.shortTitle}: {groupSounds}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 mt-4 border-t border-white/20">
              <span className="text-xs font-semibold text-rose-100">
                {t('talaffuz.subtitle')}
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 font-bold text-xs bg-white text-rose-700 px-3.5 py-2 min-h-[38px] rounded-xl group-hover:bg-rose-50 transition-colors shadow-xs whitespace-nowrap">
                <span>{t('common.start')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Feature 2: Interactive Stories */}
          <div 
            onClick={() => onNavigate('hikoyachalar')}
            className="group relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white rounded-3xl p-5 sm:p-6 lg:p-7 shadow-lg shadow-indigo-200/50 cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shrink-0">
                  📚
                </span>
                <span className="bg-white/20 text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-white/30">
                  {langStories.length} {t('nav.hikoyachalar')}
                </span>
              </div>

              <h3 className="font-display font-black text-xl sm:text-2xl">
                {t('home.modules.hikoyachalarTitle')}
              </h3>

              <p className="text-indigo-100 text-xs sm:text-sm leading-relaxed">
                {t('home.modules.hikoyachalarDesc')}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold text-indigo-950">
                {langStories.slice(0, 4).map((st) => (
                  <span key={st.id} className="bg-white/90 px-2.5 py-0.5 rounded-full">
                    {st.emojiCover} {st.title}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 mt-4 border-t border-white/20">
              <span className="text-xs font-semibold text-indigo-100">
                {t('stories.subtitle')}
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 font-bold text-xs bg-white text-indigo-800 px-3.5 py-2 min-h-[38px] rounded-xl group-hover:bg-indigo-50 transition-colors shadow-xs whitespace-nowrap">
                <span>{t('common.start')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* Gamification / Streak Banner */}
      <section className={`bg-white rounded-3xl p-4 sm:p-6 border border-amber-100 shadow-sm flex flex-col ${isMobile ? 'gap-4' : 'md:flex-row md:items-center justify-between gap-4 lg:gap-6'}`}>
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center text-2xl font-black shrink-0">
            <Flame className="w-7 h-7 sm:w-8 sm:h-8 text-amber-500 fill-amber-500 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg text-slate-800">
                {t('home.streakLabel')}: <span className="text-amber-600">{progress.streakDays}</span>
              </h3>
            </div>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              {t('results.exercisesDone')}: {progress.totalExercisesDone}
            </p>
          </div>
        </div>

        <div className={`flex items-center gap-4 sm:gap-6 w-full ${isMobile ? 'justify-between pt-2 border-t border-slate-100' : 'md:w-auto justify-between md:justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0'}`}>
          <div className="text-center md:text-right">
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider block">{t('home.totalStarsLabel')}</span>
            <span className="text-xl sm:text-2xl font-black text-amber-600 font-display flex items-center gap-1 justify-center md:justify-end tabular-nums">
              ⭐ {progress.stars}
            </span>
          </div>
          <div className="h-8 sm:h-10 w-px bg-slate-200" />
          <div className="text-center md:text-right">
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider block">{t('results.badgesTab')}</span>
            <span className="text-xl sm:text-2xl font-black text-purple-600 font-display flex items-center gap-1 justify-center md:justify-end tabular-nums">
              🏆 {progress.unlockedBadges.length}
            </span>
          </div>
          <button
            onClick={() => onNavigate('natijalar')}
            className="text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3.5 py-2.5 min-h-[40px] rounded-xl border border-amber-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            {t('common.all')}
          </button>
        </div>
      </section>

      {/* Main Learning Modules Grid (5 Core Modules) */}
      <section id="home-exercise-sections" className="space-y-5 sm:space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-amber-600 font-bold text-xs uppercase tracking-widest block mb-1">
              {t('nav.mashqlar')}
            </span>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-800">
              {t('home.playGamesTitle')}
            </h2>
          </div>
          <p className="text-sm text-slate-500 hidden md:block max-w-sm text-right">
            {t('home.playGamesSubtitle')}
          </p>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6'}`}>

          {/* Module 1: Tovushni top */}
          <div 
            id="card-module-tovush"
            onClick={() => onNavigate('tovush')}
            className="group bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 hover:border-emerald-300 shadow-xs hover:shadow-lg hover:shadow-emerald-50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-13 h-13 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  👂
                </span>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                  {tovushList.length} {t('common.exercises')}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800 group-hover:text-emerald-600 transition-colors mb-2">
                1. {t('home.modules.tovushTitle')}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-4">
                {t('home.modules.tovushDesc')}
              </p>
              {tovushList[0] && (
                <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-100 text-xs text-emerald-900 font-medium mb-4">
                  <span className="font-bold">«{tovushList[0].question}»</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400">
                {progress.moduleProgress.tovush}/{tovushList.length}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
                {t('common.start')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Module 2: Rasmini nomla */}
          <div 
            id="card-module-rasm"
            onClick={() => onNavigate('rasm')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-orange-300 shadow-xs hover:shadow-lg hover:shadow-orange-50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-13 h-13 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  🖼️
                </span>
                <span className="text-xs font-bold bg-orange-50 text-orange-700 px-3 py-1 rounded-full border border-orange-200">
                  {rasmList.length} {t('common.exercises')}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800 group-hover:text-orange-600 transition-colors mb-2">
                2. {t('home.modules.rasmTitle')}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-4">
                {t('home.modules.rasmDesc')}
              </p>
              {rasmList[0] && (
                <div className="bg-orange-50/70 p-3 rounded-2xl border border-orange-100 text-xs text-orange-900 font-medium mb-4">
                  {rasmList[0].emoji} <span className="font-bold">{rasmList[0].syllables.join(' - ')}</span> → {rasmList[0].word}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400">
                {progress.moduleProgress.rasm}/{rasmList.length}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-orange-600 group-hover:translate-x-1 transition-transform">
                {t('common.start')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Module 3: So‘zni tuz */}
          <div 
            id="card-module-soz"
            onClick={() => onNavigate('soz')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-lg hover:shadow-indigo-50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-13 h-13 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  🧩
                </span>
                <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200">
                  {sozList.length} {t('common.exercises')}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800 group-hover:text-indigo-600 transition-colors mb-2">
                3. {t('home.modules.sozTitle')}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-4">
                {t('home.modules.sozDesc')}
              </p>
              {sozList[0] && (
                <div className="bg-indigo-50/70 p-3 rounded-2xl border border-indigo-100 text-xs text-indigo-900 font-medium mb-4">
                  {sozList[0].syllables.map((s) => `«${s}»`).join(' + ')} → <span className="font-bold">{sozList[0].word}</span> {sozList[0].emoji}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400">
                {progress.moduleProgress.soz}/{sozList.length}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 group-hover:translate-x-1 transition-transform">
                {t('common.start')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Module 4: Gap tuz */}
          <div 
            id="card-module-gap"
            onClick={() => onNavigate('gap')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-purple-300 shadow-xs hover:shadow-lg hover:shadow-purple-50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-13 h-13 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  ✍️
                </span>
                <span className="text-xs font-bold bg-purple-50 text-purple-700 px-3 py-1 rounded-full border border-purple-200">
                  {gapList.length} {t('common.exercises')}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800 group-hover:text-purple-600 transition-colors mb-2">
                4. {t('home.modules.gapTitle')}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-4">
                {t('home.modules.gapDesc')}
              </p>
              {gapList[0] && (
                <div className="bg-purple-50/70 p-3 rounded-2xl border border-purple-100 text-xs text-purple-900 font-medium mb-4">
                  <span className="font-bold">«{gapList[0].correctSentence}»</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400">
                {progress.moduleProgress.gap}/{gapList.length}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-purple-600 group-hover:translate-x-1 transition-transform">
                {t('common.start')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Module 5: Hikoya tuz */}
          <div 
            id="card-module-hikoya"
            onClick={() => onNavigate('hikoya')}
            className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-rose-300 shadow-xs hover:shadow-lg hover:shadow-rose-50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-13 h-13 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  📖
                </span>
                <span className="text-xs font-bold bg-rose-50 text-rose-700 px-3 py-1 rounded-full border border-rose-200">
                  {hikoyaList.length} {t('nav.hikoyachalar')}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-slate-800 group-hover:text-rose-600 transition-colors mb-2">
                5. {t('home.modules.hikoyaTitle')}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-4">
                {t('home.modules.hikoyaDesc')}
              </p>
              {hikoyaList[0] && (
                <div className="bg-rose-50/70 p-3 rounded-2xl border border-rose-100 text-xs text-rose-900 font-medium mb-4">
                  <span className="font-bold">{hikoyaList[0].title}</span> — {hikoyaList[0].theme}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-400">
                {progress.moduleProgress.hikoya}/{hikoyaList.length}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-rose-600 group-hover:translate-x-1 transition-transform">
                {t('common.start')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Module 6: Logopedik Diagnostika Quick Card */}
          <div 
            id="card-module-diagnostika"
            onClick={() => onNavigate('diagnostika')}
            className="group bg-gradient-to-br from-sky-500 to-blue-600 text-white rounded-3xl p-6 shadow-sm hover:shadow-lg hover:shadow-sky-100 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  🎯
                </span>
                <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full border border-white/30">
                  {t('nav.diagnostika')}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl text-white mb-2">
                {t('home.modules.diagnostikaTitle')}
              </h3>
              <p className="text-sky-100 text-sm leading-relaxed mb-4">
                {t('home.modules.diagnostikaDesc')}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/20">
              <span className="text-xs font-semibold text-sky-100">
                {t('diagnostika.startTest')}
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-white group-hover:translate-x-1 transition-transform">
                {t('common.start')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

        </div>

      </section>

      {/* 4 User Roles Access Showcase */}
      <section className="bg-white rounded-3xl p-4 sm:p-6 lg:p-8 border border-slate-200 shadow-sm space-y-4">
        <div>
          <span className="text-indigo-600 font-bold text-xs uppercase tracking-widest block mb-1">
            Notiq-Kids
          </span>
          <h3 className="font-display font-bold text-lg sm:text-xl text-slate-800">
            {t('auth.welcomeSubtitle')}
          </h3>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3.5' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4'} pt-2`}>
          
          {/* 1. Student */}
          <div 
            id="card-role-student"
            onClick={() => onNavigate('talaffuz')}
            className="group p-5 rounded-2xl bg-amber-50/80 border border-amber-200 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-3xl group-hover:scale-110 transition-transform">👦</span>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">{t('roles.student')}</span>
              </div>
              <h4 className="font-bold text-sm text-slate-800">{t('roles.student')}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t('home.heroSubtitle')}
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-amber-200/60 flex items-center justify-between text-xs font-bold text-amber-700 group-hover:text-amber-900">
              <span>{t('common.start')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 2. Teacher / Logoped */}
          <div 
            id="card-role-logoped"
            onClick={() => onNavigate('logoped')}
            className="group p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-3xl group-hover:scale-110 transition-transform">👩‍🏫</span>
                <span className="text-[10px] font-bold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">{t('roles.teacher')}</span>
              </div>
              <h4 className="font-bold text-sm text-slate-800">{t('dashboards.logopedTitle')}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t('dashboards.logopedSubtitle')}
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-900">
              <span>{t('common.continue')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 3. Parent */}
          <div 
            id="card-role-parent"
            onClick={() => onNavigate('parent_dashboard')}
            className="group p-5 rounded-2xl bg-indigo-50/80 border border-indigo-200 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-3xl group-hover:scale-110 transition-transform">👨‍👩‍👧</span>
                <span className="text-[10px] font-bold bg-indigo-200 text-indigo-900 px-2 py-0.5 rounded-full">{t('roles.parent')}</span>
              </div>
              <h4 className="font-bold text-sm text-slate-800">{t('dashboards.parentTitle')}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t('dashboards.parentSubtitle')}
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-indigo-200/60 flex items-center justify-between text-xs font-bold text-indigo-700 group-hover:text-indigo-900">
              <span>{t('common.continue')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 4. SuperAdmin */}
          <div 
            id="card-role-superadmin"
            onClick={() => onNavigate('superadmin_dashboard')}
            className="group p-5 rounded-2xl bg-rose-50/80 border border-rose-200 hover:border-rose-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-3xl group-hover:scale-110 transition-transform">👑</span>
                <span className="text-[10px] font-bold bg-rose-200 text-rose-900 px-2 py-0.5 rounded-full">{t('roles.superadmin')}</span>
              </div>
              <h4 className="font-bold text-sm text-slate-800">{t('dashboards.superadminTitle')}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t('dashboards.superadminSubtitle')}
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-rose-200/60 flex items-center justify-between text-xs font-bold text-rose-700 group-hover:text-rose-900">
              <span>{t('common.continue')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* Visible Multilingual FAQ & Regional SEO Section */}
      <LocalizedFaqSection onNavigate={onNavigate} isMobile={isMobile} />

    </div>
  );
};
