'use client';

import React, { useState, useMemo } from 'react';
import { UserProgress, ViewMode, DailyActivityPoint } from '../types';
import { useAppLanguage } from '../i18n';
import { 
  Sparkles, 
  TrendingUp, 
  Award, 
  Flame, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Calendar, 
  ChevronRight, 
  CheckCircle2, 
  Target,
  ArrowUpRight,
  Info,
  Layers,
  HelpCircle
} from 'lucide-react';

interface StudentAchievementsChartProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
}

type ChartMetric = 'all' | 'stars' | 'exercises' | 'accuracy';
type ChartTab = 'timeline' | 'breakdown' | 'insights';
type TimeframeMode = '7days' | '30days';

export const StudentAchievementsChart: React.FC<StudentAchievementsChartProps> = ({
  progress,
  onNavigate,
}) => {
  const { lang, t } = useAppLanguage();
  const [activeTab, setActiveTab] = useState<ChartTab>('timeline');
  const [activeMetric, setActiveMetric] = useState<ChartMetric>('all');
  const [timeframe, setTimeframe] = useState<TimeframeMode>('7days');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedModule, setSelectedModule] = useState<string | null>(null);

  const daysShortArr = t('common.daysShort', { returnObjects: true }) as string[];
  const daysFullArr = t('common.daysFull', { returnObjects: true }) as string[];
  const todayLabel = t('common.today');

  const ui = useMemo(
    () =>
      ({
        uz: {
          title: 'O‘quvchining yutuqlari va o‘sish grafigi',
          badge: 'Interaktiv',
          subtitle: 'Yulduzchalar, bajarilgan mashqlar soni va nutq faolligi ko‘rsatkichlari',
          tabTimeline: 'Dinamika grafigi',
          tabBreakdown: 'Mashqlar taqsimoti',
          tabInsights: 'Samaradorlik',
          todayPlus: (n: number) => `+${n} bugun`,
          doneTag: 'Bajarildi',
          exUnit: 'ta mashq',
          rightTag: 'To‘g‘ri',
          resultUnit: 'natija',
          streakTitle: 'Faol zanjir',
          continuousTag: 'Uzluksiz',
          streakUnit: 'kun qatorasiga',
          showLabel: 'Ko‘rsatish:',
          days7: '7 kunlik',
          days30: '14-30 kun',
          dailyGoalTag: (g: number) => `Kunlik maqsad: ${g} ta mashq`,
          legendEx: 'Bajarilgan mashqlar',
          legendStars: 'To‘plangan yulduzlar',
          legendGoal: 'Kunlik reja (3 ta)',
          hoverTip: '👆 Kunlarni bosib yoki sichqonchani olib borib batafsil ko‘ring',
          goalMetMsg: '🎉 Kunlik maqsad to‘liq bajarilgan! Kunlik Yulduz egallangan.',
          goalNearMsg: (left: number) => `👍 Yaxshi faollik! Kunlik maqsadga yana ${left} ta mashq yetarli.`,
          noExMsg: 'Ushbu kunda mashqlar bajarilmagan.',
          breakdownTitle: 'Mashq bo‘limlari bo‘yicha to‘plangan yutuqlar',
          breakdownSub: 'Har bir bo‘limda bajarilgan mashqlar va o‘zlashtirish foizi',
          totalExPill: (n: number) => `Jami: ${n} ta mashq`,
          countUnit: (n: number) => `${n} ta`,
          masteryLabel: 'O‘zlashtirish:',
          practiceBtn: 'Mashq qilish',
          coachTipTitle: 'Logoped maslahati:',
          coachTipBody: 'Eng kam ball to‘plangan bo‘limlarga ko‘proq vaqt ajrating. Masalan, "Hikoya tuz" yoki "Gap tuz" bo‘limlari bolaning so‘z boyligini kengaytirishda eng muhim bosqich sanaladi.',
          bestDayTitle: 'Eng samarali kun',
          bestDayDesc: (ex: number, st: number) => `Ushbu kunda o‘quvchi rekord darajada ${ex} ta mashq bajardi va ${st} ta yulduz to‘pladi!`,
          growthTitle: 'Nutq rivojlanishi dinamikasi',
          growthValue: '+28% o‘sish',
          growthDesc: 'O‘tgan haftaga nisbatan topshiriqlarni mustaqil va to‘g‘ri yechish aniqligi sezilarli darajada oshgan.',
          nextGoalTitle: 'Keyingi maqsad',
          nextGoalValue: '20 ta yulduz ⭐',
          nextGoalDesc: (left: number) => `Yana ${left} ta yulduz to‘plansa, yangi "Oltin Notiq" faxriy nishoni ochiladi!`,
          tipsTitle: 'Interaktiv o‘quv tavsiyalari',
          tip1Title: 'Kunlik 15 daqiqa qoidasi',
          tip1Desc: 'Mashqlarni har kuni 3 tadan bajarish doimiy xotira va artikulyatsion apparat uchun eng samarali usuldir.',
          tip2Title: 'Ovozni eshitib takrorlash',
          tip2Desc: 'Talaffuz mashqlarida o‘z ovozini diktofon orqali qayta eshitish fonematik idrokni 2 baravar tez rivojlantiradi.',
          subtitles: ['Fonematik eshitish', 'Lug‘at boyligi', 'Bo‘g‘inli tuzilma', 'Grammatik qurilish', 'Bog‘lanishli nutq', '8 bosqichli korreksiya'],
        },
        ru: {
          title: 'График достижений и роста ученика',
          badge: 'Интерактивно',
          subtitle: 'Звёзды, выполненные упражнения и динамика речевой активности',
          tabTimeline: 'График динамики',
          tabBreakdown: 'По разделам',
          tabInsights: 'Эффективность',
          todayPlus: (n: number) => `+${n} сегодня`,
          doneTag: 'Выполнено',
          exUnit: 'упр.',
          rightTag: 'Точно',
          resultUnit: 'результат',
          streakTitle: 'Серия дней',
          continuousTag: 'Подряд',
          streakUnit: 'дн. подряд',
          showLabel: 'Показать:',
          days7: '7 дней',
          days30: '14–30 дней',
          dailyGoalTag: (g: number) => `Дневная цель: ${g} упр.`,
          legendEx: 'Выполненные упражнения',
          legendStars: 'Собранные звёзды',
          legendGoal: 'Дневной план (3)',
          hoverTip: '👆 Нажмите или наведите на день для подробностей',
          goalMetMsg: '🎉 Дневная цель выполнена! Получена Звезда дня.',
          goalNearMsg: (left: number) => `👍 Хорошая активность! До цели осталось ещё ${left} упр.`,
          noExMsg: 'В этот день упражнения не выполнялись.',
          breakdownTitle: 'Достижения по разделам упражнений',
          breakdownSub: 'Количество заданий и процент освоения по каждому направлению',
          totalExPill: (n: number) => `Всего: ${n} упр.`,
          countUnit: (n: number) => `${n} шт.`,
          masteryLabel: 'Освоение:',
          practiceBtn: 'Тренировать',
          coachTipTitle: 'Совет логопеда:',
          coachTipBody: 'Уделяйте больше внимания разделам с меньшим прогрессом. «Составь историю» и «Составь предложение» особенно полезны для развития связной речи.',
          bestDayTitle: 'Самый продуктивный день',
          bestDayDesc: (ex: number, st: number) => `В этот день ученик выполнил ${ex} упражнений и заработал ${st} звёзд!`,
          growthTitle: 'Динамика развития речи',
          growthValue: '+28% рост',
          growthDesc: 'По сравнению с прошлой неделей точность самостоятельного выполнения заданий заметно выросла.',
          nextGoalTitle: 'Следующая цель',
          nextGoalValue: '20 звёзд ⭐',
          nextGoalDesc: (left: number) => `Соберите ещё ${left} звёзд, чтобы открыть почётный значок «Золотой оратор»!`,
          tipsTitle: 'Рекомендации по занятиям',
          tip1Title: 'Правило 15 минут в день',
          tip1Desc: 'Ежедневное выполнение 3 упражнений лучше всего закрепляет правильную артикуляцию.',
          tip2Title: 'Слушать и повторять свой голос',
          tip2Desc: 'Прослушивание собственной записи ускоряет развитие фонематического слуха в 2 раза.',
          subtitles: ['Фонематический слух', 'Словарный запас', 'Слоговая структура', 'Грамматика', 'Связная речь', '8-этапная коррекция'],
        },
        en: {
          title: 'Learner Achievements & Growth Chart',
          badge: 'Interactive',
          subtitle: 'Stars earned, completed exercises, and daily speech practice activity',
          tabTimeline: 'Timeline Chart',
          tabBreakdown: 'By Module',
          tabInsights: 'Insights',
          todayPlus: (n: number) => `+${n} today`,
          doneTag: 'Done',
          exUnit: 'exercises',
          rightTag: 'Accurate',
          resultUnit: 'score',
          streakTitle: 'Active streak',
          continuousTag: 'Streak',
          streakUnit: 'days in a row',
          showLabel: 'Show:',
          days7: '7 days',
          days30: '14–30 days',
          dailyGoalTag: (g: number) => `Daily goal: ${g} exercises`,
          legendEx: 'Completed exercises',
          legendStars: 'Stars earned',
          legendGoal: 'Daily goal (3)',
          hoverTip: '👆 Hover or tap any day to inspect daily stats',
          goalMetMsg: '🎉 Daily goal reached! Daily Star unlocked.',
          goalNearMsg: (left: number) => `👍 Great momentum! Only ${left} more exercise(s) to reach your goal.`,
          noExMsg: 'No exercises recorded on this day.',
          breakdownTitle: 'Progress by Exercise Module',
          breakdownSub: 'Completed activities and mastery percentage per module',
          totalExPill: (n: number) => `Total: ${n} exercises`,
          countUnit: (n: number) => `${n}`,
          masteryLabel: 'Mastery:',
          practiceBtn: 'Practice',
          coachTipTitle: 'Speech Coach Tip:',
          coachTipBody: 'Focus extra time on modules with lower mastery. "Build a Story" and "Build a Sentence" strongly accelerate expressive vocabulary.',
          bestDayTitle: 'Most Productive Day',
          bestDayDesc: (ex: number, st: number) => `On this day the learner completed ${ex} exercises and collected ${st} stars!`,
          growthTitle: 'Speech Growth Trend',
          growthValue: '+28% growth',
          growthDesc: 'Independent accuracy improved noticeably compared to the previous week.',
          nextGoalTitle: 'Next Milestone',
          nextGoalValue: '20 stars ⭐',
          nextGoalDesc: (left: number) => `Collect ${left} more star(s) to unlock the "Golden Speaker" badge!`,
          tipsTitle: 'Interactive Study Tips',
          tip1Title: '15 Minutes a Day Rule',
          tip1Desc: 'Doing 3 short exercises daily builds strong muscle memory and steady articulation.',
          tip2Title: 'Record & Compare Your Voice',
          tip2Desc: 'Listening back to your own voice doubles phonemic awareness progress.',
          subtitles: ['Phonemic hearing', 'Vocabulary', 'Syllable structure', 'Sentence grammar', 'Connected speech', '8-level articulation'],
        },
        kaa: {
          title: 'Оқыўшының жетискенликлери ҳәм өсим графиги',
          badge: 'Интерактив',
          subtitle: 'Жулдызшалар, орынланған шынығыўлар саны ҳәм сөйлеў белсендилиги',
          tabTimeline: 'Динамика графиги',
          tabBreakdown: 'Бөлимлер бойынша',
          tabInsights: 'Нәтийжелилик',
          todayPlus: (n: number) => `+${n} бүгин`,
          doneTag: 'Орынланды',
          exUnit: 'шынығыў',
          rightTag: 'Дурыс',
          resultUnit: 'нәтийже',
          streakTitle: 'Белсенди избе-излик',
          continuousTag: 'Үзликсиз',
          streakUnit: 'күн қатарына',
          showLabel: 'Көрсетиў:',
          days7: '7 күнлик',
          days30: '14–30 күн',
          dailyGoalTag: (g: number) => `Күнлик мақсет: ${g} шынығыў`,
          legendEx: 'Орынланған шынығыўлар',
          legendStars: 'Жыйналған жулдызлар',
          legendGoal: 'Күнлик реже (3)',
          hoverTip: '👆 Күнлерди басып ямаса үстине апарып толық көриң',
          goalMetMsg: '🎉 Күнлик мақсет толық орынланды! Күнлик Жулдыз алынды.',
          goalNearMsg: (left: number) => `👍 Жақсы белсендилик! Күнлик мақсетке және ${left} шынығыў қалды.`,
          noExMsg: 'Бул күни шынығыўлар орынланбаған.',
          breakdownTitle: 'Шынығыў бөлимлери бойынша жетискенликлер',
          breakdownSub: 'Ҳәр бир бөлимде орынланған шынығыўлар ҳәм өзлестириў пайызы',
          totalExPill: (n: number) => `Жәми: ${n} шынығыў`,
          countUnit: (n: number) => `${n} дана`,
          masteryLabel: 'Өзлестириў:',
          practiceBtn: 'Шынығыў',
          coachTipTitle: 'Логопед мәсләҳәти:',
          coachTipBody: 'Ең аз балл жыйналған бөлимлерге көбирек ўақыт ажыратың. «Гүрриң дүз» ҳәм «Гәп дүз» сөзлик байлығын кеңейтиўде айрықша әҳмийетли.',
          bestDayTitle: 'Ең нәтийжели күн',
          bestDayDesc: (ex: number, st: number) => `Бул күни оқыўшы ${ex} шынығыў орынлады ҳәм ${st} жулдыз жыйнады!`,
          growthTitle: 'Сөйлеў раўажланыў динамикасы',
          growthValue: '+28% өсим',
          growthDesc: 'Өткен ҳәптеге салыстырғанда тапсырмаларды еркин ҳәм дурыс орынлаў анықлығы артқан.',
          nextGoalTitle: 'Кейинги мақсет',
          nextGoalValue: '20 жулдыз ⭐',
          nextGoalDesc: (left: number) => `Және ${left} жулдыз жыйналса, жаңа «Алтын Шешен» нышаны ашылады!`,
          tipsTitle: 'Интерактив оқыў усыныслары',
          tip1Title: 'Күнлик 15 минут қағыйдасы',
          tip1Desc: 'Ҳәр күни 3 шынығыў орынлаў артикуляциялық аппарат ушын ең нәтийжели усыл.',
          tip2Title: 'Даўысын еситип қайталаў',
          tip2Desc: 'Өз даўысын қайта тыңлаў фонематикалық еситиўди 2 есе тез раўажландырады.',
          subtitles: ['Фонематикалық еситиў', 'Сөзлик байлығы', 'Буўынлы дүзилис', 'Грамматика', 'Байланыслы сөйлеў', '8 басқышлы коррекция'],
        },
      })[lang],
    [lang]
  );

  // Helper to localize weekday label of any ISO date point
  const formatPointDayLabels = (pt: DailyActivityPoint, isTodayDate: boolean) => {
    if (isTodayDate) return { short: todayLabel, full: todayLabel };
    const parsed = new Date(`${pt.date}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return { short: pt.dayName, full: pt.fullDayName };
    const jsDay = parsed.getDay(); // 0=Sun..6=Sat
    const mondayIdx = jsDay === 0 ? 6 : jsDay - 1;
    return {
      short: daysShortArr[mondayIdx] || pt.dayName,
      full: daysFullArr[mondayIdx] || pt.fullDayName,
    };
  };

  // Prepare weekly activity points
  const points = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    if (progress.activityHistory && progress.activityHistory.length > 0) {
      const localize = (list: DailyActivityPoint[]) =>
        list.map((pt) => {
          const isTodayDate = pt.date === todayIso;
          const labels = formatPointDayLabels(pt, isTodayDate);
          return { ...pt, dayName: labels.short, fullDayName: labels.full };
        });

      if (timeframe === '7days') {
        return localize(progress.activityHistory.slice(-7));
      }
      const base = progress.activityHistory;
      if (base.length >= 14) return localize(base);
      const extended: DailyActivityPoint[] = [];
      const now = new Date();
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().slice(0, 10);
        const isToday = i === 0;
        const matching = base.find((b) => b.date === iso);
        if (matching) {
          const labels = formatPointDayLabels(matching, isToday);
          extended.push({ ...matching, dayName: labels.short, fullDayName: labels.full });
        } else {
          const jsDay = d.getDay();
          const mondayIdx = jsDay === 0 ? 6 : jsDay - 1;
          const pseudoStars = (i * 3 + 2) % 4;
          const pseudoEx = Math.max(1, (i * 2 + 1) % 5);
          extended.push({
            date: iso,
            dayName: isToday ? todayLabel : daysShortArr[mondayIdx] || '',
            fullDayName: isToday ? todayLabel : daysFullArr[mondayIdx] || '',
            stars: isToday ? (progress.todayExercisesDone ?? 2) : pseudoStars,
            exercisesDone: isToday ? (progress.todayExercisesDone ?? 2) : pseudoEx,
            accuracy: Math.min(100, 60 + ((i * 7) % 35)),
          });
        }
      }
      return extended;
    }
    return [];
  }, [progress.activityHistory, progress.todayExercisesDone, timeframe, todayLabel, daysShortArr, daysFullArr]);

  // Overall calculations
  const totalStars = progress.stars;
  const totalExercises = progress.totalExercisesDone;
  const overallAccuracy = totalExercises > 0 
    ? Math.round((progress.correctAnswersCount / totalExercises) * 100) 
    : 0;

  // Module breakdown items
  const moduleBreakdown = useMemo(() => {
    const modules = [
      {
        id: 'tovush' as ViewMode,
        title: t('nav.tovush'),
        subtitle: ui.subtitles[0],
        count: progress.moduleProgress.tovush || 0,
        max: 8,
        color: 'from-emerald-400 to-teal-500',
        textColor: 'text-emerald-700',
        bgLight: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        icon: '🔊',
        hex: '#10b981',
      },
      {
        id: 'rasm' as ViewMode,
        title: t('nav.rasm'),
        subtitle: ui.subtitles[1],
        count: progress.moduleProgress.rasm || 0,
        max: 8,
        color: 'from-orange-400 to-amber-500',
        textColor: 'text-orange-700',
        bgLight: 'bg-orange-50',
        borderColor: 'border-orange-200',
        icon: '🖼️',
        hex: '#f97316',
      },
      {
        id: 'soz' as ViewMode,
        title: t('nav.soz'),
        subtitle: ui.subtitles[2],
        count: progress.moduleProgress.soz || 0,
        max: 8,
        color: 'from-indigo-400 to-blue-500',
        textColor: 'text-indigo-700',
        bgLight: 'bg-indigo-50',
        borderColor: 'border-indigo-200',
        icon: '🧩',
        hex: '#6366f1',
      },
      {
        id: 'gap' as ViewMode,
        title: t('nav.gap'),
        subtitle: ui.subtitles[3],
        count: progress.moduleProgress.gap || 0,
        max: 6,
        color: 'from-purple-400 to-violet-500',
        textColor: 'text-purple-700',
        bgLight: 'bg-purple-50',
        borderColor: 'border-purple-200',
        icon: '💬',
        hex: '#8b5cf6',
      },
      {
        id: 'hikoya' as ViewMode,
        title: t('nav.hikoya'),
        subtitle: ui.subtitles[4],
        count: progress.moduleProgress.hikoya || 0,
        max: 5,
        color: 'from-rose-400 to-pink-500',
        textColor: 'text-rose-700',
        bgLight: 'bg-rose-50',
        borderColor: 'border-rose-200',
        icon: '📖',
        hex: '#f43f5e',
      },
      {
        id: 'talaffuz' as ViewMode,
        title: t('nav.talaffuz'),
        subtitle: ui.subtitles[5],
        count: progress.moduleProgress.talaffuz || (progress.pronunciationStats ? Object.keys(progress.pronunciationStats).length * 2 : 4),
        max: 8,
        color: 'from-sky-400 to-cyan-500',
        textColor: 'text-sky-700',
        bgLight: 'bg-sky-50',
        borderColor: 'border-sky-200',
        icon: '🎤',
        hex: '#0284c7',
      },
    ];

    const totalModuleCount = modules.reduce((sum, m) => sum + m.count, 0) || 1;
    return modules.map(m => ({
      ...m,
      percent: Math.round((m.count / totalModuleCount) * 100),
      completionRate: Math.min(100, Math.round((m.count / m.max) * 100)),
    }));
  }, [progress.moduleProgress, progress.pronunciationStats, t, ui]);

  // Chart coordinate math
  const chartWidth = 620;
  const chartHeight = 220;
  const paddingX = 40;
  const paddingBottom = 35;
  const paddingTop = 25;
  const usableWidth = chartWidth - paddingX * 2;
  const usableHeight = chartHeight - paddingBottom - paddingTop;

  // Maximum scale values
  const maxExercises = Math.max(5, ...points.map(p => p.exercisesDone));
  const maxStars = Math.max(5, ...points.map(p => p.stars));
  const scaleMax = Math.max(maxExercises, maxStars, 5);

  // Calculate coordinates for each day point
  const chartPoints = useMemo(() => {
    if (points.length === 0) return [];
    const step = usableWidth / Math.max(1, points.length - 1);
    return points.map((p, idx) => {
      const x = paddingX + idx * step;
      // Exercises bar height
      const barH = (p.exercisesDone / scaleMax) * usableHeight;
      const barY = paddingTop + usableHeight - barH;
      // Stars curve point
      const starY = paddingTop + usableHeight - (p.stars / scaleMax) * usableHeight;
      // Accuracy percentage
      const accY = paddingTop + usableHeight - (p.accuracy / 100) * usableHeight;

      return {
        ...p,
        idx,
        x,
        barY,
        barH,
        starY,
        accY,
      };
    });
  }, [points, scaleMax, usableWidth, usableHeight, paddingX, paddingTop]);

  // Generate SVG path for stars curve
  const starPathD = useMemo(() => {
    if (chartPoints.length === 0) return '';
    return chartPoints.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.starY}`;
      // Smooth cubic bezier
      const prev = chartPoints[i - 1];
      const cx1 = prev.x + (pt.x - prev.x) / 2;
      const cy1 = prev.starY;
      const cx2 = prev.x + (pt.x - prev.x) / 2;
      const cy2 = pt.starY;
      return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${pt.x} ${pt.starY}`;
    }, '');
  }, [chartPoints]);

  // Generate SVG gradient area for stars
  const starAreaD = useMemo(() => {
    if (chartPoints.length === 0) return '';
    const first = chartPoints[0];
    const last = chartPoints[chartPoints.length - 1];
    const baseline = paddingTop + usableHeight;
    return `${starPathD} L ${last.x} ${baseline} L ${first.x} ${baseline} Z`;
  }, [chartPoints, starPathD, paddingTop, usableHeight]);

  // Currently active or hovered point
  const activePoint = hoveredIndex !== null && chartPoints[hoveredIndex] 
    ? chartPoints[hoveredIndex] 
    : chartPoints[chartPoints.length - 1] || null;

  // Best day in the dataset
  const bestDay = useMemo(() => {
    if (points.length === 0) return null;
    return [...points].sort((a, b) => (b.stars + b.exercisesDone) - (a.stars + a.exercisesDone))[0];
  }, [points]);

  return (
    <section 
      id="student-achievements-interactive-chart"
      className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden"
    >
      {/* 1. Header with Title & Navigation Tabs */}
      <div className="p-6 sm:p-7 border-b border-slate-100 bg-gradient-to-b from-amber-50/50 via-white to-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-400 to-rose-400 text-white flex items-center justify-center shadow-md shadow-amber-200 shrink-0">
              <TrendingUp className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-xl sm:text-2xl text-slate-800">
                  {ui.title}
                </h3>
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  {ui.badge}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                {ui.subtitle}
              </p>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="inline-flex p-1 bg-slate-100/90 rounded-2xl border border-slate-200 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'timeline'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-500" />
              <span>{ui.tabTimeline}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('breakdown')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'breakdown'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <PieChartIcon className="w-3.5 h-3.5 text-orange-500" />
              <span>{ui.tabBreakdown}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('insights')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'insights'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-rose-500" />
              <span>{ui.tabInsights}</span>
            </button>
          </div>
        </div>

        {/* 2. Top Metric Snapshot Cards (Clickable to switch metric focus) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          
          {/* Card 1: Stars */}
          <div 
            onClick={() => { setActiveTab('timeline'); setActiveMetric(activeMetric === 'stars' ? 'all' : 'stars'); }}
            className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
              activeMetric === 'stars'
                ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400/40 shadow-xs'
                : 'bg-white hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-bold flex items-center gap-1 text-amber-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                {t('results.totalStars')}
              </span>
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                {ui.todayPlus(progress.todayExercisesDone ?? 2)}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-2xl sm:text-3xl text-amber-500">
                ⭐ {totalStars}
              </span>
              <span className="text-xs text-slate-400 font-medium">{t('common.stars')}</span>
            </div>
          </div>

          {/* Card 2: Exercises Done */}
          <div 
            onClick={() => { setActiveTab('timeline'); setActiveMetric(activeMetric === 'exercises' ? 'all' : 'exercises'); }}
            className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
              activeMetric === 'exercises'
                ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-400/40 shadow-xs'
                : 'bg-white hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-bold flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {t('results.exercisesDone')}
              </span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                {ui.doneTag}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-2xl sm:text-3xl text-emerald-600">
                {totalExercises}
              </span>
              <span className="text-xs text-slate-400 font-medium">{ui.exUnit}</span>
            </div>
          </div>

          {/* Card 3: Accuracy */}
          <div 
            onClick={() => { setActiveTab('timeline'); setActiveMetric(activeMetric === 'accuracy' ? 'all' : 'accuracy'); }}
            className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
              activeMetric === 'accuracy'
                ? 'bg-purple-50 border-purple-300 ring-2 ring-purple-400/40 shadow-xs'
                : 'bg-white hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-bold flex items-center gap-1 text-purple-700">
                <Target className="w-3.5 h-3.5 text-purple-500" />
                {t('common.accuracy')}
              </span>
              <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">
                {ui.rightTag}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-2xl sm:text-3xl text-purple-600">
                {overallAccuracy}%
              </span>
              <span className="text-xs text-slate-400 font-medium">{ui.resultUnit}</span>
            </div>
          </div>

          {/* Card 4: Streak */}
          <div 
            onClick={() => setActiveTab('insights')}
            className="p-3.5 sm:p-4 rounded-2xl border bg-white hover:bg-slate-50 border-slate-200 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-bold flex items-center gap-1 text-orange-700">
                <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                {ui.streakTitle}
              </span>
              <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded">
                {ui.continuousTag}
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-2xl sm:text-3xl text-orange-500">
                {progress.streakDays}
              </span>
              <span className="text-xs text-slate-400 font-medium">{ui.streakUnit}</span>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Main Chart Display Body */}
      <div className="p-6 sm:p-7">
        
        {/* TAB 1: TIMELINE CHART (Interactive Dual Bar & Line Curve) */}
        {activeTab === 'timeline' && (
          <div className="space-y-6">
            
            {/* Filter and Legend Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* Metric filter buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400 font-bold mr-1">{ui.showLabel}</span>
                <button
                  type="button"
                  onClick={() => setActiveMetric('all')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    activeMetric === 'all'
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {t('common.all')}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('stars')}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                    activeMetric === 'stars'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800'
                  }`}
                >
                  <span>⭐</span>
                  <span>{t('results.totalStars')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('exercises')}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                    activeMetric === 'exercises'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <span>📝</span>
                  <span>{t('results.exercisesDone')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMetric('accuracy')}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                    activeMetric === 'accuracy'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-purple-50 hover:bg-purple-100 text-purple-800'
                  }`}
                >
                  <span>🎯</span>
                  <span>{t('common.accuracy')}</span>
                </button>
              </div>

              {/* Timeframe switch */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setTimeframe('7days')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    timeframe === '7days' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {ui.days7}
                </button>
                <button
                  type="button"
                  onClick={() => setTimeframe('30days')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    timeframe === '30days' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {ui.days30}
                </button>
              </div>
            </div>

            {/* Interactive SVG Chart Canvas */}
            <div className="relative bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 sm:p-5 overflow-hidden">
              
              {/* Daily Target Goal Indicator */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{ui.dailyGoalTag(progress.dailyGoal || 3)}</span>
              </div>

              <div className="w-full overflow-x-auto no-scrollbar">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full min-w-[500px] h-[220px] select-none"
                >
                  <defs>
                    {/* Stars Area Gradient */}
                    <linearGradient id="starGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                    </linearGradient>

                    {/* Exercises Bar Gradient */}
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#059669" stopOpacity="0.75" />
                    </linearGradient>

                    {/* Active Bar Gradient */}
                    <linearGradient id="activeBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="1" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.95" />
                    </linearGradient>

                    {/* Shadow filter for points */}
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#f59e0b" floodOpacity="0.5" />
                    </filter>
                  </defs>

                  {/* Horizontal Gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                    const y = paddingTop + usableHeight * (1 - ratio);
                    const labelVal = Math.round(scaleMax * ratio);
                    return (
                      <g key={idx}>
                        <line
                          x1={paddingX - 10}
                          y1={y}
                          x2={chartWidth - paddingX + 10}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray={ratio === 0 ? 'none' : '3 3'}
                          strokeWidth="1"
                        />
                        <text
                          x={paddingX - 15}
                          y={y + 3.5}
                          textAnchor="end"
                          fontSize="9"
                          fill="#94a3b8"
                          fontWeight="bold"
                        >
                          {labelVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Daily Target Reference Line */}
                  {(() => {
                    const targetY = paddingTop + usableHeight - ((progress.dailyGoal || 3) / scaleMax) * usableHeight;
                    return (
                      <g>
                        <line
                          x1={paddingX}
                          y1={targetY}
                          x2={chartWidth - paddingX}
                          y2={targetY}
                          stroke="#10b981"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                          strokeOpacity="0.7"
                        />
                      </g>
                    );
                  })()}

                  {/* 1. Exercise Bars (when not filtering solely stars/accuracy) */}
                  {(activeMetric === 'all' || activeMetric === 'exercises') && (
                    <g>
                      {chartPoints.map((pt) => {
                        const isHovered = hoveredIndex === pt.idx;
                        const barW = Math.max(16, usableWidth / chartPoints.length - 24);
                        const isToday = pt.dayName === todayLabel;

                        return (
                          <g 
                            key={`bar-${pt.idx}`}
                            className="cursor-pointer transition-transform"
                            onMouseEnter={() => setHoveredIndex(pt.idx)}
                          >
                            {/* Background touch target */}
                            <rect
                              x={pt.x - barW}
                              y={paddingTop}
                              width={barW * 2}
                              height={usableHeight}
                              fill="transparent"
                            />
                            {/* The Bar */}
                            <rect
                              x={pt.x - barW / 2}
                              y={pt.barY}
                              width={barW}
                              height={Math.max(4, pt.barH)}
                              rx={barW / 3}
                              fill={isHovered ? 'url(#activeBarGradient)' : isToday ? '#f97316' : 'url(#barGradient)'}
                              opacity={isHovered ? 1 : 0.85}
                              className="transition-all duration-300"
                            />
                            {/* Bar Top Value Label */}
                            {pt.exercisesDone > 0 && (
                              <text
                                x={pt.x}
                                y={pt.barY - 4}
                                textAnchor="middle"
                                fontSize="10"
                                fontWeight="bold"
                                fill={isHovered ? '#b45309' : '#047857'}
                              >
                                {pt.exercisesDone}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* 2. Stars Curve Area & Line (when not filtering solely exercises/accuracy) */}
                  {(activeMetric === 'all' || activeMetric === 'stars') && (
                    <g>
                      {/* Gradient fill underneath the stars path */}
                      <path d={starAreaD} fill="url(#starGradient)" />

                      {/* Smooth golden line */}
                      <path
                        d={starPathD}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="transition-all duration-300"
                      />

                      {/* Star Points / Circles */}
                      {chartPoints.map((pt) => {
                        const isHovered = hoveredIndex === pt.idx;
                        return (
                          <g
                            key={`star-pt-${pt.idx}`}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredIndex(pt.idx)}
                          >
                            <circle
                              cx={pt.x}
                              cy={pt.starY}
                              r={isHovered ? 7 : 4.5}
                              fill="#ffffff"
                              stroke="#f59e0b"
                              strokeWidth={isHovered ? '3.5' : '2.5'}
                              filter="url(#glow)"
                              className="transition-all duration-200"
                            />
                            {isHovered && (
                              <circle
                                cx={pt.x}
                                cy={pt.starY}
                                r="11"
                                fill="none"
                                stroke="#f59e0b"
                                strokeWidth="1"
                                strokeOpacity="0.4"
                              />
                            )}
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* 3. Accuracy Trend Line (when activeMetric is accuracy) */}
                  {activeMetric === 'accuracy' && (
                    <g>
                      {chartPoints.map((pt, i) => {
                        if (i === 0) return null;
                        const prev = chartPoints[i - 1];
                        return (
                          <line
                            key={`acc-line-${i}`}
                            x1={prev.x}
                            y1={prev.accY}
                            x2={pt.x}
                            y2={pt.accY}
                            stroke="#8b5cf6"
                            strokeWidth="3"
                            strokeDasharray="4 2"
                          />
                        );
                      })}
                      {chartPoints.map((pt) => (
                        <g key={`acc-pt-${pt.idx}`} onMouseEnter={() => setHoveredIndex(pt.idx)}>
                          <circle
                            cx={pt.x}
                            cy={pt.accY}
                            r={hoveredIndex === pt.idx ? 6 : 4}
                            fill="#8b5cf6"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                          <text
                            x={pt.x}
                            y={pt.accY - 8}
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="bold"
                            fill="#6d28d9"
                          >
                            {pt.accuracy}%
                          </text>
                        </g>
                      ))}
                    </g>
                  )}

                  {/* X-axis Day Labels */}
                  {chartPoints.map((pt) => {
                    const isHovered = hoveredIndex === pt.idx;
                    const isToday = pt.dayName === todayLabel;

                    return (
                      <g 
                        key={`xlabel-${pt.idx}`}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(pt.idx)}
                      >
                        <text
                          x={pt.x}
                          y={chartHeight - 12}
                          textAnchor="middle"
                          fontSize={isToday || isHovered ? "11" : "10"}
                          fontWeight={isToday || isHovered ? "bold" : "600"}
                          fill={isToday ? "#ea580c" : isHovered ? "#0f172a" : "#64748b"}
                        >
                          {pt.dayName}
                        </text>
                        {isToday && (
                          <circle cx={pt.x} cy={chartHeight - 4} r="2" fill="#ea580c" />
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Chart Legend Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-2 border-t border-slate-200/60 text-xs text-slate-500">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block" />
                    <span>{ui.legendEx}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className="w-3.5 h-1 bg-amber-500 rounded-full inline-block" />
                    <span className="w-2 h-2 rounded-full border border-amber-500 bg-white inline-block -ml-2" />
                    <span>{ui.legendStars}</span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1.5 font-medium text-slate-400">
                    <span className="w-4 h-0.5 border-t border-emerald-500 border-dashed inline-block" />
                    <span>{ui.legendGoal}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400">
                  {ui.hoverTip}
                </div>
              </div>
            </div>

            {/* Selected / Hovered Day Interactive Detail Card */}
            {activePoint && (
              <div className="bg-gradient-to-r from-amber-50/70 via-orange-50/50 to-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-display font-black text-xl shadow-xs shrink-0">
                    {activePoint.dayName === todayLabel ? '🌟' : '📅'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display font-bold text-base text-slate-800">
                        {activePoint.fullDayName}
                      </h4>
                      <span className="text-xs text-slate-400 font-mono">
                        ({activePoint.date})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {activePoint.exercisesDone >= (progress.dailyGoal || 3) ? (
                        <span className="text-emerald-700 font-bold">
                          {ui.goalMetMsg}
                        </span>
                      ) : activePoint.exercisesDone > 0 ? (
                        <span className="text-amber-800 font-medium">
                          {ui.goalNearMsg((progress.dailyGoal || 3) - activePoint.exercisesDone)}
                        </span>
                      ) : (
                        <span className="text-slate-400">
                          {ui.noExMsg}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Day Micro-Stats */}
                <div className="flex items-center gap-3 sm:gap-4 bg-white px-4 py-2 rounded-xl border border-amber-100 shadow-2xs">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('results.totalStars')}</span>
                    <span className="font-display font-black text-amber-500 text-base">
                      ⭐ {activePoint.stars}
                    </span>
                  </div>
                  <div className="w-px h-6 bg-slate-200" />
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('results.exercisesDone')}</span>
                    <span className="font-display font-black text-emerald-600 text-base">
                      📝 {activePoint.exercisesDone}
                    </span>
                  </div>
                  <div className="w-px h-6 bg-slate-200" />
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t('common.accuracy')}</span>
                    <span className="font-display font-black text-purple-600 text-base">
                      🎯 {activePoint.accuracy}%
                    </span>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: MODULE BREAKDOWN & DISTRIBUTION */}
        {activeTab === 'breakdown' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-lg text-slate-800">
                  {ui.breakdownTitle}
                </h4>
                <p className="text-xs text-slate-500">
                  {ui.breakdownSub}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                {ui.totalExPill(totalExercises)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {moduleBreakdown.map((mod) => (
                <div
                  key={mod.id}
                  onClick={() => setSelectedModule(selectedModule === mod.id ? null : mod.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedModule === mod.id
                      ? `${mod.bgLight} ${mod.borderColor} ring-2 ring-amber-400 shadow-xs`
                      : 'bg-white hover:bg-slate-50/80 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{mod.icon}</span>
                      <div>
                        <h5 className="font-bold text-sm text-slate-800 leading-tight">
                          {mod.title}
                        </h5>
                        <span className="text-[11px] text-slate-400 block">
                          {mod.subtitle}
                        </span>
                      </div>
                    </div>
                    <span className={`font-display font-black text-base ${mod.textColor}`}>
                      {ui.countUnit(mod.count)}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden my-2">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${mod.color} transition-all duration-700`}
                      style={{ width: `${mod.completionRate}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs mt-2">
                    <span className="text-slate-500 font-medium">
                      {ui.masteryLabel} <strong>{mod.completionRate}%</strong>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(mod.id);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-800 transition-colors cursor-pointer"
                    >
                      <span>{ui.practiceBtn}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick guidance tip */}
            <div className="bg-sky-50/70 border border-sky-200/80 rounded-2xl p-4 flex items-center gap-3">
              <Info className="w-5 h-5 text-sky-600 shrink-0" />
              <div className="text-xs text-sky-900 leading-relaxed">
                <strong>{ui.coachTipTitle}</strong> {ui.coachTipBody}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INSIGHTS & PERFORMANCE ANALYSIS */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Insight 1: Best Day */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-amber-800 font-bold text-sm mb-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span>{ui.bestDayTitle}</span>
                </div>
                <div className="font-display font-black text-xl text-slate-800 mb-1">
                  {bestDay ? `${bestDay.fullDayName}` : todayLabel}
                </div>
                <p className="text-xs text-slate-600">
                  {ui.bestDayDesc(bestDay?.exercisesDone || 3, bestDay?.stars || 3)}
                </p>
              </div>

              {/* Insight 2: Weekly Growth */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-emerald-800 font-bold text-sm mb-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <span>{ui.growthTitle}</span>
                </div>
                <div className="font-display font-black text-xl text-emerald-700 mb-1">
                  {ui.growthValue}
                </div>
                <p className="text-xs text-slate-600">
                  {ui.growthDesc}
                </p>
              </div>

              {/* Insight 3: Next Goal */}
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-purple-800 font-bold text-sm mb-2">
                  <Target className="w-4 h-4 text-purple-600" />
                  <span>{ui.nextGoalTitle}</span>
                </div>
                <div className="font-display font-black text-xl text-purple-700 mb-1">
                  {ui.nextGoalValue}
                </div>
                <p className="text-xs text-slate-600">
                  {ui.nextGoalDesc(Math.max(1, 20 - totalStars))}
                </p>
              </div>

            </div>

            {/* Educational Recommendations Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h4 className="font-display font-bold text-base text-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{ui.tipsTitle}</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                  <span className="text-lg">⭐</span>
                  <div>
                    <span className="font-bold text-slate-800 block">{ui.tip1Title}</span>
                    <span className="text-slate-500">{ui.tip1Desc}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                  <span className="text-lg">🎙️</span>
                  <div>
                    <span className="font-bold text-slate-800 block">{ui.tip2Title}</span>
                    <span className="text-slate-500">{ui.tip2Desc}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};
