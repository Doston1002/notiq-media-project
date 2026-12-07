'use client';

import React, { useState, useMemo } from 'react';
import { ViewMode, UserProgress, Badge } from '../types';
import { getBadgesByLang } from '../data/contentRegistry';
import { getMasteredSounds } from '../utils/storage';
import { useAppLanguage } from '../i18n';
import { 
  Award, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  ArrowRight, 
  Volume2, 
  BookOpen, 
  Zap, 
  Puzzle, 
  MessageSquare, 
  Star, 
  Flame, 
  Mic, 
  Trophy, 
  Crown,
  Play,
  X,
  Info,
  Target
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioManager } from '../utils/audio';
import { AudioButton } from './AudioButton';

interface BadgesDisplayProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
  onOpenMasteryModal?: (sound: string) => void;
  className?: string;
}

export const BadgesDisplay: React.FC<BadgesDisplayProps> = ({
  progress,
  onNavigate,
  onOpenMasteryModal,
  className = '',
}) => {
  const { lang, option, t } = useAppLanguage();
  const badges = useMemo(() => getBadgesByLang(lang), [lang]);

  const [filter, setFilter] = useState<'all' | 'gold' | 'silver' | 'bronze' | 'earned' | 'locked'>('all');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(null);
  const masteredSounds = getMasteredSounds(progress.pronunciationStats);

  const unlockedBadgeIds = progress.unlockedBadges || [];
  const earnedCount = badges.filter(b => unlockedBadgeIds.includes(b.id)).length;
  const totalCount = badges.length;
  const progressPercent = Math.round((earnedCount / Math.max(1, totalCount)) * 100);

  // Tier counts
  const goldBadges = badges.filter(b => b.tier === 'gold');
  const silverBadges = badges.filter(b => b.tier === 'silver');
  const bronzeBadges = badges.filter(b => b.tier === 'bronze');

  const earnedGoldCount = goldBadges.filter(b => unlockedBadgeIds.includes(b.id)).length;
  const earnedSilverCount = silverBadges.filter(b => unlockedBadgeIds.includes(b.id)).length;
  const earnedBronzeCount = bronzeBadges.filter(b => unlockedBadgeIds.includes(b.id)).length;

  // Filtered badges
  const filteredBadges = badges.filter((badge) => {
    const isEarned = unlockedBadgeIds.includes(badge.id);
    if (filter === 'gold') return badge.tier === 'gold';
    if (filter === 'silver') return badge.tier === 'silver';
    if (filter === 'bronze') return badge.tier === 'bronze';
    if (filter === 'earned') return isEarned;
    if (filter === 'locked') return !isEarned;
    return true;
  });

  // Selected Badge details
  const selectedBadge = badges.find(b => b.id === selectedBadgeId) || null;
  const isSelectedBadgeEarned = selectedBadge ? unlockedBadgeIds.includes(selectedBadge.id) : false;

  const ui = useMemo(
    () =>
      ({
        uz: {
          eyebrow: 'Mening Yutuqlarim va Medallarim',
          title: 'Yutuqlar Medallari',
          subtitle: 'Har bir mashq o‘quvchiga yangi medal va faxrli unvon olib keladi. Qat’iyat bilan shug‘ullaning va barcha medallarni zabt eting!',
          listenMedals: 'Medallarni eshitish',
          ttsIntro: `Mening yutuqlar medali bo‘limi. Siz jami ${earnedCount} ta medal qo‘lga kiritdingiz!`,
          gold: 'Oltin',
          silver: 'Kumush',
          bronze: 'Bronza',
          total: 'Jami',
          earned: 'Erishilgan',
          locked: 'Kutilayotgan',
          pending: 'Kutilmoqda',
          goldMedal: 'Oltin medal',
          masterShelfTitle: (n: number) => `«Notiq Ustasi» raqamli nishonlari (${n}/6)`,
          masterShelfDesc: '8/8 bosqichni to‘liq yakunlagan tovush nishoningizni ochish yoki yuklab olish uchun bosing',
          soundMasterBtn: (s: string) => `«${s}» Ustasi`,
          pronLevel: 'Talaffuz darajasi:',
          activityLevel: 'Faollik ko‘rsatkichi:',
          tapHint: 'Medal ustiga bosib, ovozli tabrikni eshiting ✨',
          progressLabel: 'Taraqqiyot:',
          earnedRibbon: 'Qo‘lga kiritildi ✨',
          lockedRibbon: (pct: number) => `Qulflangan (${pct}%) 🔒`,
          bannerTitle: 'Izchil ta’lim — ravon nutq kalitidir!',
          bannerTag: 'Odat kuchi',
          bannerDesc: 'Til va nutq mushaklari doimiy mashqni yoqtiradi. Kuniga 10 daqiqa mashq qilib, barcha oltin medallarni qo‘lga kiriting!',
          startPractice: 'Mashqni boshlash',
          howToUnlock: 'Qanday qo‘lga kiritiladi: ',
          currentResult: 'Joriy natija:',
          modalEarnedMsg: 'Siz ushbu medalni faxr bilan qo‘lga kiritgansiz!',
          modalLockedMsg: 'Ushbu medalni ochish uchun bugun mashq qiling!',
          listenVoice: 'Ovozli eshitish',
          goPractice: 'Mashqqa o‘tish',
          earnedTts: (b: Badge) => `Barakalla! Siz «${b.title}» medalini qo‘lga kiritgansiz!`,
          lockedTts: (b: Badge) => `Ushbu «${b.title}» medalini ochish uchun: ${b.hint}`,
        },
        ru: {
          eyebrow: 'Мои достижения и медали',
          title: 'Медали и награды',
          subtitle: 'Каждое упражнение приносит новую медаль и звание. Занимайтесь регулярно и соберите всю коллекцию!',
          listenMedals: 'Послушать о медалях',
          ttsIntro: `Раздел наград. Вы уже получили ${earnedCount} медалей!`,
          gold: 'Золото',
          silver: 'Серебро',
          bronze: 'Бронза',
          total: 'Всего',
          earned: 'Получено',
          locked: 'Впереди',
          pending: 'В процессе',
          goldMedal: 'Золотая медаль',
          masterShelfTitle: (n: number) => `Цифровые значки «Мастер речи» (${n}/6)`,
          masterShelfDesc: 'Нажмите на звук, пройденный на 8/8 этапов, чтобы открыть грамоту и поздравление',
          soundMasterBtn: (s: string) => `Мастер «${s}»`,
          pronLevel: 'Точность речи:',
          activityLevel: 'Уровень активности:',
          tapHint: 'Нажмите на медаль, чтобы послушать поздравление ✨',
          progressLabel: 'Прогресс:',
          earnedRibbon: 'Получено ✨',
          lockedRibbon: (pct: number) => `Закрыто (${pct}%) 🔒`,
          bannerTitle: 'Регулярность — ключ к чистой речи!',
          bannerTag: 'Сила привычки',
          bannerDesc: 'Мышцы речи любят постоянную тренировку. Занимайтесь по 10 минут в день и соберите все золотые медали!',
          startPractice: 'Начать тренировку',
          howToUnlock: 'Как получить: ',
          currentResult: 'Текущий результат:',
          modalEarnedMsg: 'Вы с гордостью заслужили эту медаль!',
          modalLockedMsg: 'Потренируйтесь сегодня, чтобы открыть эту медаль!',
          listenVoice: 'Прослушать',
          goPractice: 'К упражнению',
          earnedTts: (b: Badge) => `Молодец! Ты получил медаль «${b.title}»!`,
          lockedTts: (b: Badge) => `Чтобы открыть медаль «${b.title}»: ${b.hint}`,
        },
        en: {
          eyebrow: 'My Achievements & Medals',
          title: 'Achievement Badges',
          subtitle: 'Every exercise unlocks new medals and titles. Practice steadily to collect every golden badge!',
          listenMedals: 'Listen summary',
          ttsIntro: `Achievement badges showcase. You have earned ${earnedCount} badges so far!`,
          gold: 'Gold',
          silver: 'Silver',
          bronze: 'Bronze',
          total: 'Total',
          earned: 'Earned',
          locked: 'Locked',
          pending: 'In progress',
          goldMedal: 'Gold Medal',
          masterShelfTitle: (n: number) => `Speech Master Digital Badges (${n}/6)`,
          masterShelfDesc: 'Click any mastered sound (8/8 levels) to view or download its certificate',
          soundMasterBtn: (s: string) => `"${s}" Master`,
          pronLevel: 'Pronunciation score:',
          activityLevel: 'Activity progress:',
          tapHint: 'Tap any badge to hear voice praise ✨',
          progressLabel: 'Progress:',
          earnedRibbon: 'Unlocked ✨',
          lockedRibbon: (pct: number) => `Locked (${pct}%) 🔒`,
          bannerTitle: 'Consistent Practice Builds Clear Speech!',
          bannerTag: 'Habit Power',
          bannerDesc: 'Speech muscles grow stronger with daily practice. Spend 10 minutes a day to unlock every gold medal!',
          startPractice: 'Start practicing',
          howToUnlock: 'How to earn: ',
          currentResult: 'Current progress:',
          modalEarnedMsg: 'You proudly earned this badge!',
          modalLockedMsg: 'Practice today to unlock this badge!',
          listenVoice: 'Listen aloud',
          goPractice: 'Go to practice',
          earnedTts: (b: Badge) => `Awesome job! You earned the ${b.title} badge!`,
          lockedTts: (b: Badge) => `To unlock ${b.title}: ${b.hint}`,
        },
        kaa: {
          eyebrow: 'Мениң жетискенликлерим ҳәм медальларым',
          title: 'Жетискенлик медальлары',
          subtitle: 'Ҳәр бир шынығыў жаңа медаль ҳәм атақ алып келеди. Турақлы шуғылланып, барлық медальларды қолға киргизиң!',
          listenMedals: 'Медальларды тыңлаў',
          ttsIntro: `Жетискенлик медальлары бөлими. Сиз жәми ${earnedCount} медаль қолға киргиздиңиз!`,
          gold: 'Алтын',
          silver: 'Гүмис',
          bronze: 'Қола',
          total: 'Жәми',
          earned: 'Ерисилген',
          locked: 'Күтилип атырған',
          pending: 'Күтилмекте',
          goldMedal: 'Алтын медаль',
          masterShelfTitle: (n: number) => `«Шешен Устасы» санлы нышанлары (${n}/6)`,
          masterShelfDesc: '8/8 басқышты толық жуўмақлаған сес нышанын ашыў ушын басың',
          soundMasterBtn: (s: string) => `«${s}» Устасы`,
          pronLevel: 'Талаппыз дәрежеси:',
          activityLevel: 'Белсендилик көрсеткиши:',
          tapHint: 'Медаль үстине басып, даўыслы қутлықлаўды еситиң ✨',
          progressLabel: 'Өсим:',
          earnedRibbon: 'Қолға киргизилди ✨',
          lockedRibbon: (pct: number) => `Қулпланған (${pct}%) 🔒`,
          bannerTitle: 'Избе-из билим — раўан сөйлеў гилти!',
          bannerTag: 'Әдет күши',
          bannerDesc: 'Тил ҳәм сөйлеў бұлшықетлери турақлы шынығыўды жақсы көреди. Күнине 10 минут шынығып, барлық алтын медальларды алың!',
          startPractice: 'Шынығыўды баслаў',
          howToUnlock: 'Қалай қолға киргизиледи: ',
          currentResult: 'Ҳәзирги нәтийже:',
          modalEarnedMsg: 'Сиз усы медальды мақтаныш пенен қолға киргиздиңиз!',
          modalLockedMsg: 'Бул медальды ашыў ушын бүгин шынығың!',
          listenVoice: 'Даўыслы тыңлаў',
          goPractice: 'Шынығыўға өтиў',
          earnedTts: (b: Badge) => `Бәрекелла! Сиз «${b.title}» медальын қолға киргиздиңиз!`,
          lockedTts: (b: Badge) => `Бул «${b.title}» медальын ашыў ушын: ${b.hint}`,
        },
      })[lang],
    [lang, earnedCount]
  );

  // Calculate dynamic criteria progress towards unlocking each medal
  const getMedalProgress = (badge: Badge) => {
    const isEarned = unlockedBadgeIds.includes(badge.id);
    const totalEx = progress.totalExercisesDone || 0;
    const correct = progress.correctAnswersCount || 0;
    const acc = totalEx > 0 ? Math.round((correct / totalEx) * 100) : 0;
    const streak = progress.streakDays || 0;
    const mods = progress.moduleProgress || { tovush: 0, rasm: 0, soz: 0, gap: 0, hikoya: 0 };

    switch (badge.id) {
      case 'notiq_ustasi': {
        const cur = masteredSounds.length;
        const target = 6;
        const pct = Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'tovush' };
      }
      case 'best_pronouncer': {
        const cur = acc;
        const target = 80;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: '% aniqlik' };
      }
      case 'most_active': {
        const cur = totalEx;
        const target = 10;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'mashq' };
      }
      case 'streak_fire': {
        const cur = streak;
        const target = 3;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'kun' };
      }
      case 'sound_master': {
        const cur = mods.tovush;
        const target = 5;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'mashq' };
      }
      case 'builder_star': {
        const cur = mods.soz;
        const target = 5;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'so‘z' };
      }
      case 'vocab_champ': {
        const cur = mods.rasm;
        const target = 5;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'rasm' };
      }
      case 'sentence_wizard': {
        const cur = mods.gap;
        const target = 4;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'gap' };
      }
      case 'story_teller': {
        const cur = mods.hikoya;
        const target = 3;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'hikoya' };
      }
      case 'voice_wizard': {
        const cur = (mods.talaffuz || 0) + (mods.tovush >= 2 ? 1 : 0);
        const target = 3;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'mashq' };
      }
      case 'super_bilimdon': {
        const cur = mods.gap + mods.hikoya;
        const target = 5;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'bosqich' };
      }
      case 'diagnostic_hero': {
        const cur = progress.diagnosticHistory?.length || 0;
        const target = 1;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'test' };
      }
      case 'daily_star': {
        const cur = progress.dailyStarsCount || 0;
        const target = 1;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'kunlik' };
      }
      case 'first_step': {
        const cur = totalEx;
        const target = 1;
        const pct = isEarned ? 100 : Math.min(100, Math.round((cur / target) * 100));
        return { cur, target, pct, unit: 'mashq' };
      }
      default: {
        return { cur: isEarned ? 1 : 0, target: 1, pct: isEarned ? 100 : 0, unit: '' };
      }
    }
  };

  // Render SVG icon helper based on Lucide
  const renderBadgeIcon = (iconName: string = 'Award', isEarned: boolean, sizeClass: string = "w-7 h-7") => {
    switch (iconName) {
      case 'Volume2':
        return <Volume2 className={sizeClass} />;
      case 'BookOpen':
        return <BookOpen className={sizeClass} />;
      case 'Zap':
        return <Zap className={sizeClass} />;
      case 'Puzzle':
        return <Puzzle className={sizeClass} />;
      case 'Sparkles':
        return <Sparkles className={sizeClass} />;
      case 'MessageSquare':
        return <MessageSquare className={sizeClass} />;
      case 'Flame':
        return <Flame className={sizeClass} />;
      case 'Mic':
        return <Mic className={sizeClass} />;
      case 'Crown':
        return <Crown className={sizeClass} />;
      case 'Star':
        return <Star className={`${sizeClass} ${isEarned ? 'fill-amber-300 text-amber-500' : ''}`} />;
      case 'Award':
      case 'Trophy':
      default:
        return <Trophy className={sizeClass} />;
    }
  };

  // Medal styling classes based on Tier & Unlock State
  const getMedalStyle = (badge: Badge, isEarned: boolean) => {
    if (!isEarned) {
      return {
        cardBg: 'bg-white/80 hover:bg-white border-slate-200/90 shadow-2xs hover:border-slate-300',
        medallionBg: 'bg-slate-100 text-slate-400 border border-slate-200 ring-2 ring-slate-100',
        textColor: 'text-slate-800',
        ribbonBg: 'bg-slate-100 text-slate-500 border border-slate-200',
        tierBadgeBg: 'bg-slate-100 text-slate-500',
      };
    }

    if (badge.tier === 'gold') {
      return {
        cardBg: 'bg-gradient-to-b from-amber-50/95 via-yellow-50/40 to-white border-amber-300 ring-1 ring-amber-200/80 shadow-md shadow-amber-100/70',
        medallionBg: 'bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-amber-950 ring-4 ring-amber-200 shadow-lg shadow-amber-200/60',
        textColor: 'text-amber-950',
        ribbonBg: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-amber-950 font-black shadow-xs',
        tierBadgeBg: 'bg-amber-100 text-amber-900 border border-amber-300',
      };
    }

    if (badge.tier === 'silver') {
      return {
        cardBg: 'bg-gradient-to-b from-slate-50/95 via-sky-50/40 to-white border-slate-300 ring-1 ring-slate-200 shadow-md shadow-slate-100/70',
        medallionBg: 'bg-gradient-to-br from-slate-200 via-sky-200 to-slate-400 text-slate-800 ring-4 ring-slate-200 shadow-md shadow-slate-200/60',
        textColor: 'text-slate-900',
        ribbonBg: 'bg-gradient-to-r from-slate-300 via-slate-200 to-slate-400 text-slate-900 font-black shadow-xs',
        tierBadgeBg: 'bg-slate-100 text-slate-800 border border-slate-300',
      };
    }

    // Bronze
    return {
      cardBg: 'bg-gradient-to-b from-orange-50/95 via-amber-50/40 to-white border-amber-400/70 ring-1 ring-orange-200 shadow-md shadow-orange-100/70',
      medallionBg: 'bg-gradient-to-br from-amber-600 via-orange-500 to-amber-700 text-white ring-4 ring-amber-200 shadow-md shadow-amber-200/50',
      textColor: 'text-amber-950',
      ribbonBg: 'bg-gradient-to-r from-amber-700 via-orange-600 to-amber-800 text-amber-50 font-black shadow-xs',
      tierBadgeBg: 'bg-orange-100 text-orange-900 border border-orange-300',
    };
  };

  // Handle medal click interaction
  const handleBadgeClick = (badge: Badge, isEarned: boolean) => {
    if (badge.id === 'notiq_ustasi' && masteredSounds.length > 0 && onOpenMasteryModal) {
      onOpenMasteryModal(masteredSounds[masteredSounds.length - 1]);
      return;
    }

    setSelectedBadgeId(badge.id);

    if (isEarned) {
      confetti({
        particleCount: 45,
        spread: 70,
        origin: { y: 0.6 },
      });
      audioManager.playSuccessSound();
      audioManager.speakUzbekWithProfile(ui.earnedTts(badge), {
        lang,
        locale: option.locale,
        intonation: 'celebration',
      });
    } else {
      audioManager.speakUzbekWithProfile(ui.lockedTts(badge), {
        lang,
        locale: option.locale,
        intonation: 'instruction',
      });
    }
  };

  return (
    <section 
      id="student-dashboard-medals-area" 
      className={`bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-7 ${className}`}
    >
      {/* 1. Header & Mastery Progress Overview */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-slate-100 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-amber-100 text-amber-700 shadow-2xs">
              <Trophy className="w-5 h-5 text-amber-700" />
            </span>
            <span className="text-amber-700 font-bold text-xs uppercase tracking-widest block">
              {ui.eyebrow}
            </span>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-800 mt-1">
            {ui.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            {ui.subtitle}
          </p>
        </div>

        {/* Medals Tally Bar & Audio Button */}
        <div className="flex flex-wrap items-center gap-3">
          <AudioButton 
            textToSpeak={ui.ttsIntro}
            size="md"
            variant="pill"
            label={ui.listenMedals}
          />

          {/* Quick Medals Scoreboard */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2.5">
            <div className="text-center px-2">
              <span className="text-[10px] font-bold text-amber-700 block">🥇 {ui.gold}</span>
              <span className="font-black text-sm text-amber-950">{earnedGoldCount}/{goldBadges.length}</span>
            </div>
            <div className="w-px h-6 bg-slate-200" />
            <div className="text-center px-2">
              <span className="text-[10px] font-bold text-slate-600 block">🥈 {ui.silver}</span>
              <span className="font-black text-sm text-slate-800">{earnedSilverCount}/{silverBadges.length}</span>
            </div>
            <div className="w-px h-6 bg-slate-200" />
            <div className="text-center px-2">
              <span className="text-[10px] font-bold text-orange-700 block">🥉 {ui.bronze}</span>
              <span className="font-black text-sm text-orange-950">{earnedBronzeCount}/{bronzeBadges.length}</span>
            </div>
            <div className="w-px h-6 bg-slate-200" />
            <div className="text-center px-2">
              <span className="text-[10px] font-bold text-indigo-600 block">{ui.total}</span>
              <span className="font-black text-sm text-indigo-700">{progressPercent}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 1.5 Earned Notiq Ustasi Digital Badges Shelf (8/8 Mastered Sounds) */}
      {masteredSounds.length > 0 && onOpenMasteryModal && (
        <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 border border-amber-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-white">
                {ui.masterShelfTitle(masteredSounds.length)}
              </h3>
              <p className="text-xs text-slate-300">
                {ui.masterShelfDesc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {masteredSounds.map((sound) => (
              <button
                key={sound}
                type="button"
                onClick={() => onOpenMasteryModal(sound)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>{ui.soundMasterBtn(sound)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Top Prestigious Spotlight Medals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Spotlight 1 */}
        {(() => {
          const b = badges.find(item => item.id === 'best_pronouncer') || badges[0];
          const isEarned = unlockedBadgeIds.includes(b.id);
          const p = getMedalProgress(b);

          return (
            <div 
              id="spotlight-best-pronouncer"
              onClick={() => handleBadgeClick(b, isEarned)}
              className="group relative overflow-hidden bg-gradient-to-br from-amber-100/90 via-amber-50 to-yellow-100/40 border-2 border-amber-400 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-start gap-4"
            >
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-amber-950 flex items-center justify-center shadow-lg shadow-amber-200/70 ring-4 ring-amber-200 group-hover:scale-105 transition-transform">
                  <Mic className="w-8 h-8" />
                </div>
                <span className="absolute -bottom-1 -right-1 text-base">🥇</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-black text-base text-amber-950 truncate">
                      {b.title}
                    </h3>
                  </div>
                  <span className={`inline-flex items-center gap-1 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-2xs ${
                    isEarned ? 'bg-amber-400 text-amber-950' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isEarned ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-amber-950" />
                        <span>{ui.goldMedal}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 text-slate-600" />
                        <span>{ui.pending}</span>
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-amber-900/80 mt-1 leading-relaxed">
                  {b.description}
                </p>

                {/* Progress bar towards medal */}
                <div className="mt-3 pt-2 border-t border-amber-200/80">
                  <div className="flex items-center justify-between text-[11px] font-bold text-amber-900 mb-1">
                    <span>{ui.pronLevel}</span>
                    <span className="text-amber-950 font-black">{p.cur} / {p.target} ({p.pct}%)</span>
                  </div>
                  <div className="w-full bg-amber-200/70 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-amber-500 to-yellow-500 h-full rounded-full transition-all duration-700" 
                      style={{ width: `${p.pct}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Spotlight 2 */}
        {(() => {
          const b = badges.find(item => item.id === 'most_active') || badges[1];
          const isEarned = unlockedBadgeIds.includes(b.id);
          const p = getMedalProgress(b);

          return (
            <div 
              id="spotlight-most-active"
              onClick={() => handleBadgeClick(b, isEarned)}
              className="group relative overflow-hidden bg-gradient-to-br from-yellow-100/90 via-amber-50 to-orange-100/40 border-2 border-yellow-400 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-start gap-4"
            >
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 via-amber-400 to-orange-500 text-amber-950 flex items-center justify-center shadow-lg shadow-yellow-200/70 ring-4 ring-yellow-200 group-hover:scale-105 transition-transform">
                  <Trophy className="w-8 h-8" />
                </div>
                <span className="absolute -bottom-1 -right-1 text-base">🌟</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-black text-base text-yellow-950 truncate">
                      {b.title}
                    </h3>
                  </div>
                  <span className={`inline-flex items-center gap-1 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-2xs ${
                    isEarned ? 'bg-yellow-400 text-amber-950' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isEarned ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-amber-950" />
                        <span>{ui.goldMedal}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 text-slate-600" />
                        <span>{ui.pending}</span>
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-yellow-900/80 mt-1 leading-relaxed">
                  {b.description}
                </p>

                {/* Progress bar towards medal */}
                <div className="mt-3 pt-2 border-t border-yellow-200/80">
                  <div className="flex items-center justify-between text-[11px] font-bold text-yellow-900 mb-1">
                    <span>{ui.activityLevel}</span>
                    <span className="text-amber-950 font-black">{p.cur} / {p.target} ({p.pct}%)</span>
                  </div>
                  <div className="w-full bg-yellow-200/70 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-yellow-500 to-orange-500 h-full rounded-full transition-all duration-700" 
                      style={{ width: `${p.pct}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      </div>

      {/* 3. Filter Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
          <button
            id="medals-filter-all"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              filter === 'all' 
                ? 'bg-white text-indigo-950 shadow-xs ring-1 ring-slate-200' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('common.all')} ({totalCount})
          </button>

          <button
            id="medals-filter-gold"
            onClick={() => setFilter('gold')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
              filter === 'gold' 
                ? 'bg-amber-400 text-amber-950 shadow-xs' 
                : 'text-amber-800 hover:text-amber-950'
            }`}
          >
            <span>🥇 {ui.gold} ({goldBadges.length})</span>
          </button>

          <button
            id="medals-filter-silver"
            onClick={() => setFilter('silver')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
              filter === 'silver' 
                ? 'bg-slate-300 text-slate-900 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>🥈 {ui.silver} ({silverBadges.length})</span>
          </button>

          <button
            id="medals-filter-bronze"
            onClick={() => setFilter('bronze')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
              filter === 'bronze' 
                ? 'bg-orange-600 text-white shadow-xs' 
                : 'text-orange-800 hover:text-orange-950'
            }`}
          >
            <span>🥉 {ui.bronze} ({bronzeBadges.length})</span>
          </button>

          <button
            id="medals-filter-earned"
            onClick={() => setFilter('earned')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
              filter === 'earned' 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{ui.earned} ({earnedCount})</span>
          </button>

          <button
            id="medals-filter-locked"
            onClick={() => setFilter('locked')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
              filter === 'locked' 
                ? 'bg-slate-800 text-white shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{ui.locked} ({totalCount - earnedCount})</span>
          </button>
        </div>

        <span className="text-xs font-semibold text-slate-400">
          {ui.tapHint}
        </span>
      </div>

      {/* 4. Complete Badges Grid with High-Quality Medallions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredBadges.map((badge) => {
          const isEarned = unlockedBadgeIds.includes(badge.id);
          const style = getMedalStyle(badge, isEarned);
          const p = getMedalProgress(badge);

          return (
            <div
              key={badge.id}
              id={`medal-card-${badge.id}`}
              onClick={() => handleBadgeClick(badge, isEarned)}
              className={`relative rounded-3xl p-4 sm:p-5 border text-center transition-all duration-300 cursor-pointer flex flex-col items-center justify-between group ${style.cardBg} ${
                isEarned ? 'hover:-translate-y-1 hover:shadow-lg' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {/* Corner Status Indicator */}
              <div className="absolute top-2.5 right-2.5">
                {isEarned ? (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xs text-[10px] font-black">
                    ✓
                  </span>
                ) : (
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-[10px]">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
              </div>

              {/* Tier Ribbon Pill */}
              <div className="absolute top-2.5 left-2.5">
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${style.tierBadgeBg}`}>
                  {badge.tier === 'gold' ? `🥇 ${ui.gold}` : badge.tier === 'silver' ? `🥈 ${ui.silver}` : `🥉 ${ui.bronze}`}
                </span>
              </div>

              {/* 3D Medal Medallion */}
              <div className="relative my-4">
                <div className={`w-18 h-18 rounded-3xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${style.medallionBg}`}>
                  {renderBadgeIcon(badge.iconName, isEarned, "w-9 h-9")}
                </div>

                {/* Animated sparkle for earned badges */}
                {isEarned && (
                  <span className="absolute -top-1.5 -right-1.5 text-base animate-bounce pointer-events-none">
                    ✨
                  </span>
                )}
              </div>

              {/* Title & Category */}
              <div className="space-y-1 w-full">
                <h4 className={`font-display font-black text-sm sm:text-base leading-tight truncate ${style.textColor}`}>
                  {badge.title}
                </h4>

                <span className="inline-block text-[10px] font-bold text-slate-400">
                  {badge.category}
                </span>

                <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug mt-1 min-h-[28px]">
                  {badge.description}
                </p>
              </div>

              {/* Dynamic Progress Bar */}
              <div className="w-full mt-3 pt-2 border-t border-slate-100 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                  <span>{ui.progressLabel}</span>
                  <span className={isEarned ? 'text-emerald-600 font-black' : 'text-slate-700'}>
                    {p.cur} / {p.target}
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ${
                      isEarned 
                        ? 'bg-emerald-500' 
                        : badge.tier === 'gold' 
                          ? 'bg-amber-400' 
                          : 'bg-indigo-500'
                    }`} 
                    style={{ width: `${p.pct}%` }} 
                  />
                </div>
              </div>

              {/* Bottom State Ribbon */}
              <div className="mt-2.5 w-full">
                {isEarned ? (
                  <span className={`w-full block py-1 px-2 rounded-xl text-[10px] text-center ${style.ribbonBg}`}>
                    {ui.earnedRibbon}
                  </span>
                ) : (
                  <span className="w-full block py-1 px-2 rounded-xl text-[10px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 text-center">
                    {ui.lockedRibbon(p.pct)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 5. Pedagogical Callout Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-5 sm:p-6 text-white shadow-md shadow-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 shadow-inner">
            <Flame className="w-7 h-7 text-amber-200 fill-amber-200 animate-pulse" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg">
                {ui.bannerTitle}
              </h3>
              <span className="text-[10px] bg-white/25 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                {ui.bannerTag}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-amber-50/90 mt-0.5 max-w-xl leading-relaxed">
              {ui.bannerDesc}
            </p>
          </div>
        </div>

        <button
          id="btn-medals-start-practice"
          onClick={() => onNavigate('talaffuz')}
          className="flex items-center justify-center gap-2 bg-white hover:bg-amber-50 text-amber-900 font-black px-5 py-3 rounded-2xl shadow-md transition-all active:scale-98 shrink-0 text-xs sm:text-sm cursor-pointer"
        >
          <Play className="w-4 h-4 fill-amber-900 text-amber-900" />
          <span>{ui.startPractice}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 6. Interactive Medal Details Modal */}
      {selectedBadge && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setSelectedBadgeId(null)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {selectedBadge.tierLabel || ui.title}
                </span>
                <span className="text-xs text-slate-400 font-bold">• {selectedBadge.category}</span>
              </div>
              <button
                onClick={() => setSelectedBadgeId(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Medal Showcase */}
            <div className="flex flex-col items-center text-center space-y-3">
              <div className={`w-24 h-24 rounded-3xl flex items-center justify-center shadow-xl ring-4 ${
                isSelectedBadgeEarned 
                  ? selectedBadge.tier === 'gold'
                    ? 'bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-amber-950 ring-amber-200 shadow-amber-200' 
                    : 'bg-gradient-to-br from-slate-200 via-sky-200 to-slate-400 text-slate-800 ring-slate-200'
                  : 'bg-slate-100 text-slate-400 ring-slate-200'
              }`}>
                {renderBadgeIcon(selectedBadge.iconName, isSelectedBadgeEarned, "w-12 h-12")}
              </div>

              <div>
                <h3 className="font-display font-black text-xl text-slate-900">
                  {selectedBadge.title}
                </h3>
                <span className="inline-block mt-0.5 text-xs font-bold text-amber-800 bg-amber-100 px-3 py-0.5 rounded-full">
                  {selectedBadge.tier === 'gold' ? `🥇 ${ui.gold}` : selectedBadge.tier === 'silver' ? `🥈 ${ui.silver}` : `🥉 ${ui.bronze}`}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed px-2">
                {selectedBadge.description}
              </p>
            </div>

            {/* Pedagogical Benefit & Requirement */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-800">{ui.howToUnlock}</strong>
                  <span className="text-slate-600">{selectedBadge.hint}</span>
                </div>
              </div>

              {/* Progress readout */}
              {(() => {
                const p = getMedalProgress(selectedBadge);
                return (
                  <div className="pt-2 border-t border-slate-200">
                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                      <span>{ui.currentResult}</span>
                      <span className="text-indigo-600">{p.cur} / {p.target} ({p.pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-amber-400 to-indigo-600 h-full rounded-full" style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                );
              })()}

              {isSelectedBadgeEarned ? (
                <div className="flex items-center gap-1.5 text-emerald-700 font-bold pt-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{ui.modalEarnedMsg}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-amber-700 font-bold pt-1.5">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span>{ui.modalLockedMsg}</span>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => {
                  audioManager.speakUzbekWithProfile(
                    `${selectedBadge.title}. ${selectedBadge.description}. ${selectedBadge.hint}`,
                    { lang, locale: option.locale, intonation: 'instruction' }
                  );
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-3 rounded-2xl transition-colors cursor-pointer text-xs"
              >
                <Volume2 className="w-4 h-4" />
                <span>{ui.listenVoice}</span>
              </button>

              <button
                onClick={() => {
                  setSelectedBadgeId(null);
                  if (selectedBadge.targetView) {
                    onNavigate(selectedBadge.targetView);
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-3 rounded-2xl shadow-md transition-colors cursor-pointer text-xs"
              >
                <span>{ui.goPractice}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
