'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { UserProgress, ViewMode, StarPathDailySnapshot } from '../types';
import { TOTAL_PRONUNCIATION_LEVELS } from '../data/pronunciationData';
import { getArticulationGroups, getTargetSoundsMeta } from '../data/contentRegistry';
import { useAppLanguage, AppLanguage } from '../i18n';
import {
  WeeklyProgressIndicator,
  WeeklyComparisonData,
  WeeklyPhonemeGroupDelta,
} from './WeeklyProgressIndicator';
import {
  ChartAggregateLevelProgressBar,
  PhonemeAudioGuideButton,
  PhonemeLevelProgressBar,
  PhonemeSessionTrend,
  PhonemeTipPopover,
  PhonemeTrendArrow,
  computePhonemeSessionTrend,
  findPhonemeStat,
} from './PhonemeCoachingPrimitives';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Layers,
  Mic,
  Target,
  Sparkles,
  Play,
  Eye,
  RotateCcw,
  Calendar,
  Award,
  AlertCircle,
} from 'lucide-react';

import {
  PhonemeCategoryFilter,
  getPhonemeCategoryLabel,
  matchesPhonemeCategory,
} from '../utils/phonemeCategories';

interface PronunciationMasteryAnalyticsProps {
  progress: UserProgress;
  onNavigate: (view: ViewMode) => void;
  onStartLevel?: (sound: string, level: number) => void;
  selectedCategory?: PhonemeCategoryFilter;
  onResetCategory?: () => void;
}

type GroupingMode = 'groups' | 'sounds';
type TimeRangeKey = '7d' | '30d' | 'all';

interface SoundDefinition {
  id: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  groupId: string;
  color: string;
}

interface PhonemeGroupDefinition {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  sounds: string[];
  color: string;
}

interface DailySoundMetrics {
  accuracy: number;
  exercisesDone: number;
  completedStages: number;
  unlockedStage: number;
  totalStars: number;
}

interface SeriesPoint {
  date: string;
  dateObj: Date;
  accuracy: number;
  exercisesDone: number;
  completedStages: number;
  maxStages: number;
  totalStars: number;
}

interface ChartSeries {
  id: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  color: string;
  sounds: string[];
  points: SeriesPoint[];
  latestAccuracy: number;
  startAccuracy: number;
  delta: number;
  lastSessionDelta: number | null;
  previousSessionAccuracy: number | null;
  completedStages: number;
  maxStages: number;
  recommendedSound: string;
  recommendedLevel: number;
}

const SOUND_COLORS = [
  '#e11d48',
  '#f43f5e',
  '#d97706',
  '#ea580c',
  '#0284c7',
  '#0ea5e9',
  '#0d9488',
  '#059669',
  '#2563eb',
  '#4f46e5',
  '#7c3aed',
  '#9333ea',
  '#c026d3',
  '#db2777',
  '#65a30d',
  '#ca8a04',
  '#475569',
];

const MONTHS_SHORT_BY_LANG: Record<AppLanguage, string[]> = {
  uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'],
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  kaa: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
};

const MONTHS_FULL_BY_LANG: Record<AppLanguage, string[]> = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  kaa: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
};

const TODAY_WORD_BY_LANG: Record<AppLanguage, string> = {
  uz: 'Bugun',
  ru: 'Сегодня',
  en: 'Today',
  kaa: 'Бүгин',
};

const MASTERY_TARGET = 80;

function buildLocalizedSoundsAndGroups(
  lang: AppLanguage,
  selectedCategory: PhonemeCategoryFilter = 'all'
): {
  soundDefs: SoundDefinition[];
  phonemeGroups: PhonemeGroupDefinition[];
} {
  const meta = getTargetSoundsMeta(lang);
  const groups = getArticulationGroups(lang);

  const soundDefs: SoundDefinition[] = meta
    .map((item, idx) => ({
      id: item.sound,
      label: item.title,
      shortLabel: item.sound,
      subtitle: item.description,
      groupId: item.groupId,
      color: SOUND_COLORS[idx % SOUND_COLORS.length],
    }))
    .filter((item) => matchesPhonemeCategory(item.id, selectedCategory));

  const phonemeGroups: PhonemeGroupDefinition[] = groups
    .map((g) => {
      const groupSounds = soundDefs.filter((s) => s.groupId === g.id).map((s) => s.id);
      return {
        id: g.id,
        label: `${g.shortTitle} (${groupSounds.join(', ')})`,
        shortLabel: g.shortTitle,
        description: g.description,
        sounds: groupSounds,
        color: g.color,
      };
    })
    .filter((g) => g.sounds.length > 0);

  return { soundDefs, phonemeGroups };
}

function parseIsoDateLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

function toIsoDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatShortDate(d: Date, todayIso: string, lang: AppLanguage): string {
  if (toIsoDateLocal(d) === todayIso) return TODAY_WORD_BY_LANG[lang];
  const month = MONTHS_SHORT_BY_LANG[lang][d.getMonth()];
  return lang === 'en' ? `${month} ${d.getDate()}` : `${d.getDate()}-${month}`;
}

function formatFullDate(d: Date, todayIso: string, lang: AppLanguage): string {
  const month = MONTHS_FULL_BY_LANG[lang][d.getMonth()];
  const base =
    lang === 'en'
      ? `${month} ${d.getDate()}, ${d.getFullYear()}`
      : `${d.getDate()} ${month}, ${d.getFullYear()}`;
  return toIsoDateLocal(d) === todayIso ? `${base} · ${TODAY_WORD_BY_LANG[lang]}` : base;
}

/**
 * Generates deterministic multi-week sample snapshots strictly for preview mode
 * when a child has not yet recorded real pronunciation practice history.
 */
function buildSamplePreviewHistory(
  todayIso: string,
  soundDefs: SoundDefinition[]
): StarPathDailySnapshot[] {
  const today = parseIsoDateLocal(todayIso);
  const sampleDaysOffsets = [
    42, 38, 34, 29, 25, 21, 17, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
  ];

  const baseCurves = [
    { start: 34, end: 74, phase: 0.4, stages: 4 },
    { start: 46, end: 82, phase: 1.1, stages: 5 },
    { start: 56, end: 90, phase: 1.9, stages: 6 },
    { start: 50, end: 85, phase: 2.5, stages: 5 },
    { start: 44, end: 80, phase: 3.1, stages: 5 },
    { start: 48, end: 78, phase: 0.8, stages: 4 },
  ];

  const snapshots: StarPathDailySnapshot[] = [];

  sampleDaysOffsets.forEach((daysAgo, stepIdx) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    const dateStr = toIsoDateLocal(d);
    const ratio = stepIdx / Math.max(1, sampleDaysOffsets.length - 1);
    const eased = Math.pow(ratio, 0.92);

    soundDefs.forEach((sound, sIdx) => {
      const cfg = baseCurves[sIdx % baseCurves.length];
      const ripple = Math.sin(stepIdx * 0.85 + cfg.phase) * 2.5;
      const rawAcc = cfg.start + (cfg.end - cfg.start) * eased + ripple;
      const accuracy = Math.max(20, Math.min(98, Math.round(rawAcc)));
      const completedStages = Math.min(
        TOTAL_PRONUNCIATION_LEVELS,
        Math.max(0, Math.floor(cfg.stages * eased))
      );
      const unlockedStage = Math.min(TOTAL_PRONUNCIATION_LEVELS, completedStages + 1);
      const baseEx = daysAgo <= 6 ? 3 : 2;
      const exercisesDoneToday = baseEx + ((stepIdx + sIdx) % 3);
      const totalStars = Math.min(24, completedStages * 3 + ((stepIdx + sIdx) % 3));

      snapshots.push({
        date: dateStr,
        sound: sound.id,
        unlockedStage,
        completedStages,
        totalStars,
        exercisesDoneToday,
        accuracy,
      });
    });
  });

  return snapshots;
}

export const PronunciationMasteryAnalytics: React.FC<PronunciationMasteryAnalyticsProps> = ({
  progress,
  onNavigate,
  onStartLevel,
  selectedCategory = 'all',
  onResetCategory,
}) => {
  const { lang } = useAppLanguage();
  const { soundDefs, phonemeGroups } = useMemo(
    () => buildLocalizedSoundsAndGroups(lang, selectedCategory),
    [lang, selectedCategory]
  );

  const [groupingMode, setGroupingMode] = useState<GroupingMode>('groups');
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('30d');
  const [hiddenSeriesIds, setHiddenSeriesIds] = useState<Record<string, boolean>>({});
  const [focusedSeriesId, setFocusedSeriesId] = useState<string | null>(null);
  const [hoveredDateIdx, setHoveredDateIdx] = useState<number | null>(null);
  const [showSamplePreview, setShowSamplePreview] = useState<boolean>(true);

  useEffect(() => {
    setHiddenSeriesIds({});
    setFocusedSeriesId(null);
    setHoveredDateIdx(null);
  }, [lang, selectedCategory]);

  const ui = useMemo(
    () =>
      ({
        uz: {
          eyebrow: 'Talaffuz mahorati diagrammasi',
          title: 'Talaffuz mahorati tahlili',
          subtitle: 'Fonetik guruhlar va alohida tovushlar bo‘yicha talaffuz aniqligining vaqt davomida o‘sish dinamikasi.',
          groupsBtn: 'Fonetik guruhlar',
          soundsBtn: 'Alohida tovushlar',
          r7: '7 kun',
          r30: '30 kun',
          rAll: 'Barchasi',
          r7Long: 'Oxirgi 7 kun',
          r30Long: 'Oxirgi 30 kun',
          rAllLong: 'Barcha davr',
          sampleTag: 'Namuna ko‘rinishi:',
          sampleDesc: 'Hali talaffuz mashqlari yozilmagan. Birinchi mashqni bajarganingizda grafik avtomatik real natijalaringizga o‘tadi.',
          realTag: 'Real ma’lumotlar kutilmoqda:',
          realDesc: 'Grafik to‘lishi uchun talaffuz mashqlarini boshlang.',
          hideSample: 'Namuna yashirish',
          showSample: 'Namunani ko‘rish',
          startPractice: 'Mashqni boshlash',
          emptyTitle: 'Hali talaffuz statistikasi to‘planmagan',
          emptyDesc: `${soundDefs.map((s) => s.shortLabel).join(', ')} tovushlaridan birortasini mashq qiling — har bir urinish fonetik aniqlik grafigida avtomatik aks etadi.`,
          startPronBtn: 'Talaffuz mashqini boshlash',
          viewSampleBtn: 'Namuna grafigini ko‘rish',
          kpiAvg: 'O‘rtacha aniqlik',
          kpiTarget: `/ ${MASTERY_TARGET}% maqsad`,
          kpiStable: 'Barqaror yuqori natija',
          kpiLeft: (n: number) => `Maqsadgacha ${n}% qoldi`,
          kpiStrong: 'Eng kuchli',
          kpiNoData: 'Ma’lumot yo‘q',
          kpiFocus: 'Diqqat markazi',
          kpiDelta: 'Davr o‘sishi',
          duringSuffix: 'davomida',
          showAll: 'Barchasini ko‘rsatish',
          hoverHint: 'Chiziqlar ustiga kursorni olib boring yoki ekranga bosing — kunlik aniqlik tafsilotlari ochiladi',
          targetLabel: `${MASTERY_TARGET}% barqaror talaffuz maqsadi`,
          targetShort: `${MASTERY_TARGET}% maqsad`,
          allHiddenTitle: 'Barcha chiziqlar yashirilgan',
          allHiddenDesc: 'Grafikni ko‘rish uchun yuqoridan kamida bitta tovush yoki guruhni yoqing.',
          enableAll: 'Barchasini yoqish',
          tooltipEx: 'Mashqlar:',
          tooltipUnit: 'ta',
          tooltipStage: 'Bosqich:',
          groupBreakdownTitle: 'Fonetik guruhlar taqqoslovi',
          soundBreakdownTitle: 'Alohida tovushlar bo‘yicha tafsilot',
          stagesLabel: 'Bosqichlar:',
          reachedGoal: 'Maqsadga yetdi',
          leftPct: (n: number) => `${n}% qoldi`,
          recLabel: 'Tavsiya:',
          stageSuffix: (lvl: number) => `${lvl}-bosqich`,
          practiceBtn: 'Mashq qilish',
        },
        ru: {
          eyebrow: 'Аналитика произношения',
          title: 'Динамика мастерства произношения',
          subtitle: 'Рост точности произношения по фонетическим группам и отдельным звукам во времени.',
          groupsBtn: 'Фонетические группы',
          soundsBtn: 'Отдельные звуки',
          r7: '7 дней',
          r30: '30 дней',
          rAll: 'Всё время',
          r7Long: 'Последние 7 дней',
          r30Long: 'Последние 30 дней',
          rAllLong: 'За весь период',
          sampleTag: 'Демо-график:',
          sampleDesc: 'Упражнения по произношению ещё не записаны. После первой попытки график переключится на реальные результаты.',
          realTag: 'Ожидаются реальные данные:',
          realDesc: 'Начните тренировку звуков, чтобы заполнить график.',
          hideSample: 'Скрыть пример',
          showSample: 'Показать пример',
          startPractice: 'Начать тренировку',
          emptyTitle: 'Статистика произношения пока не собрана',
          emptyDesc: `Потренируйте любой из звуков (${soundDefs.map((s) => s.shortLabel).join(', ')}) — каждая попытка автоматически отобразится на графике.`,
          startPronBtn: 'Начать упражнение',
          viewSampleBtn: 'Показать пример графика',
          kpiAvg: 'Средняя точность',
          kpiTarget: `/ цель ${MASTERY_TARGET}%`,
          kpiStable: 'Стабильно высокий результат',
          kpiLeft: (n: number) => `До цели осталось ${n}%`,
          kpiStrong: 'Сильнейший',
          kpiNoData: 'Нет данных',
          kpiFocus: 'Зона внимания',
          kpiDelta: 'Рост за период',
          duringSuffix: '',
          showAll: 'Показать все',
          hoverHint: 'Наведите курсор или коснитесь графика, чтобы увидеть подробности по дням',
          targetLabel: `Цель ${MASTERY_TARGET}% уверенного произношения`,
          targetShort: `Цель ${MASTERY_TARGET}%`,
          allHiddenTitle: 'Все линии скрыты',
          allHiddenDesc: 'Включите хотя бы один звук или группу выше, чтобы увидеть график.',
          enableAll: 'Включить все',
          tooltipEx: 'Упражнения:',
          tooltipUnit: 'шт.',
          tooltipStage: 'Этапы:',
          groupBreakdownTitle: 'Сравнение фонетических групп',
          soundBreakdownTitle: 'Детализация по отдельным звукам',
          stagesLabel: 'Этапы:',
          reachedGoal: 'Цель достигнута',
          leftPct: (n: number) => `Осталось ${n}%`,
          recLabel: 'Рекомендация:',
          stageSuffix: (lvl: number) => `этап ${lvl}`,
          practiceBtn: 'Тренировать',
        },
        en: {
          eyebrow: 'Pronunciation Mastery Analytics',
          title: 'Pronunciation Mastery Trends',
          subtitle: 'Track pronunciation accuracy growth across phonetic groups and individual target sounds over time.',
          groupsBtn: 'Phonetic groups',
          soundsBtn: 'Individual sounds',
          r7: '7 days',
          r30: '30 days',
          rAll: 'All time',
          r7Long: 'Last 7 days',
          r30Long: 'Last 30 days',
          rAllLong: 'All time',
          sampleTag: 'Sample preview:',
          sampleDesc: 'No real pronunciation attempts recorded yet. Complete your first exercise to replace this preview with live results.',
          realTag: 'Waiting for real data:',
          realDesc: 'Start practicing target sounds to populate your mastery chart.',
          hideSample: 'Hide sample',
          showSample: 'Show sample',
          startPractice: 'Start practice',
          emptyTitle: 'No pronunciation stats yet',
          emptyDesc: `Practice any target sound (${soundDefs.map((s) => s.shortLabel).join(', ')}) and each attempt will appear on your accuracy chart.`,
          startPronBtn: 'Start Pronunciation Practice',
          viewSampleBtn: 'View sample chart',
          kpiAvg: 'Average accuracy',
          kpiTarget: `/ ${MASTERY_TARGET}% target`,
          kpiStable: 'Strong, steady mastery',
          kpiLeft: (n: number) => `${n}% away from target`,
          kpiStrong: 'Strongest',
          kpiNoData: 'No data',
          kpiFocus: 'Focus area',
          kpiDelta: 'Period growth',
          duringSuffix: '',
          showAll: 'Show all',
          hoverHint: 'Hover or tap the chart lines to inspect daily pronunciation details',
          targetLabel: `${MASTERY_TARGET}% steady pronunciation goal`,
          targetShort: `${MASTERY_TARGET}% goal`,
          allHiddenTitle: 'All series are hidden',
          allHiddenDesc: 'Turn on at least one sound or group above to view the chart.',
          enableAll: 'Show all',
          tooltipEx: 'Exercises:',
          tooltipUnit: '',
          tooltipStage: 'Stages:',
          groupBreakdownTitle: 'Phonetic Group Comparison',
          soundBreakdownTitle: 'Individual Sound Breakdown',
          stagesLabel: 'Stages:',
          reachedGoal: 'Goal reached',
          leftPct: (n: number) => `${n}% left`,
          recLabel: 'Next step:',
          stageSuffix: (lvl: number) => `Level ${lvl}`,
          practiceBtn: 'Practice',
        },
        kaa: {
          eyebrow: 'Талаппыз шеберлиги диаграммасы',
          title: 'Талаппыз шеберлиги таллаўы',
          subtitle: 'Фонетикалық топарлар ҳәм айрықша сеслер бойынша талаппыз анықлығының ўақыт даўамында өсиў динамикасы.',
          groupsBtn: 'Фонетикалық топарлар',
          soundsBtn: 'Айрықша сеслер',
          r7: '7 күн',
          r30: '30 күн',
          rAll: 'Барлығы',
          r7Long: 'Соңғы 7 күн',
          r30Long: 'Соңғы 30 күн',
          rAllLong: 'Барлық дәўир',
          sampleTag: 'Үлги көриниси:',
          sampleDesc: 'Ҳәзирше талаппыз шынығыўлары жазылмаған. Биринши шынығыўды орынлағаныңызда график автомат түрде реал нәтийжелерге өтеди.',
          realTag: 'Реал мағлыўматлар күтилмекте:',
          realDesc: 'График толыўы ушын талаппыз шынығыўларын баслаң.',
          hideSample: 'Үлгини жасырыў',
          showSample: 'Үлгини көриў',
          startPractice: 'Шынығыўды баслаў',
          emptyTitle: 'Ҳәзирше талаппыз статистикасы жыйналмаған',
          emptyDesc: `${soundDefs.map((s) => s.shortLabel).join(', ')} сеслеринен биреўин шынығың — ҳәр бир урыныс графикте автомат сәўлеленеди.`,
          startPronBtn: 'Талаппыз шынығыўын баслаў',
          viewSampleBtn: 'Үлги графигин көриў',
          kpiAvg: 'Орташа анықлық',
          kpiTarget: `/ ${MASTERY_TARGET}% мақсет`,
          kpiStable: 'Турақлы жоқары нәтийже',
          kpiLeft: (n: number) => `Мақсетке ${n}% қалды`,
          kpiStrong: 'Ең күшли',
          kpiNoData: 'Мағлыўмат жоқ',
          kpiFocus: 'Дыққат орайы',
          kpiDelta: 'Дәўир өсими',
          duringSuffix: 'даўамында',
          showAll: 'Барлығын көрсетиў',
          hoverHint: 'Сызықлар үстине курсорды апарың ямаса экранды басың — күнлик анықлық ашылады',
          targetLabel: `${MASTERY_TARGET}% турақлы талаппыз мақсети`,
          targetShort: `${MASTERY_TARGET}% мақсет`,
          allHiddenTitle: 'Барлық сызықлар жасырылған',
          allHiddenDesc: 'Графикти көриў ушын жоқарыдан кеминде бир сес ямаса топарды қосың.',
          enableAll: 'Барлығын қосыў',
          tooltipEx: 'Шынығыўлар:',
          tooltipUnit: 'дана',
          tooltipStage: 'Басқыш:',
          groupBreakdownTitle: 'Фонетикалық топарлар салыстырыўы',
          soundBreakdownTitle: 'Айрықша сеслер бойынша мағлыўмат',
          stagesLabel: 'Басқышлар:',
          reachedGoal: 'Мақсетке жетти',
          leftPct: (n: number) => `${n}% қалды`,
          recLabel: 'Усыныс:',
          stageSuffix: (lvl: number) => `${lvl}-басқыш`,
          practiceBtn: 'Шынығыў',
        },
      })[lang],
    [lang, soundDefs]
  );

  const chartWrapperRef = useRef<HTMLDivElement | null>(null);
  const xAxisRef = useRef<SVGGElement | null>(null);
  const yAxisRef = useRef<SVGGElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(680);

  const todayIso = useMemo(() => toIsoDateLocal(new Date()), []);

  // Measure chart container responsively for sm/md/lg viewports
  useEffect(() => {
    const el = chartWrapperRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(260, Math.floor(el.getBoundingClientRect().width));
      setContainerWidth(next);
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Detect whether genuine persisted pronunciation history or stats exist
  const hasRealData = useMemo(() => {
    if (progress.starPathHistory && progress.starPathHistory.length > 0) {
      return true;
    }
    const stats = progress.pronunciationStats || {};
    return Object.values(stats).some(
      (s) => s && (s.totalAttempts > 0 || s.accuracy > 0 || (s.completedLevels?.length ?? 0) > 0)
    );
  }, [progress.starPathHistory, progress.pronunciationStats]);

  // Reset hidden series & hover state cleanly when switching grouping mode
  const handleGroupingChange = (nextMode: GroupingMode) => {
    setGroupingMode(nextMode);
    setHiddenSeriesIds({});
    setFocusedSeriesId(null);
    setHoveredDateIdx(null);
  };

  // Build unified chronological snapshots (real data when available, optional preview otherwise)
  const { allSortedDates, timelineDates, perDateSoundMap, isUsingSampleData } = useMemo(() => {
    const usingSample = !hasRealData && showSamplePreview;
    const rawSnapshots: StarPathDailySnapshot[] = usingSample
      ? buildSamplePreviewHistory(todayIso, soundDefs)
      : [...(progress.starPathHistory || [])];

    // Merge live pronunciationStats for today when using real data so latest attempts appear immediately
    if (!usingSample && hasRealData) {
      const stats = progress.pronunciationStats || {};
      soundDefs.forEach((def) => {
        const st = stats[def.id];
        if (!st || (st.totalAttempts === 0 && st.accuracy === 0 && !(st.completedLevels?.length))) {
          return;
        }
        const existingIdx = rawSnapshots.findIndex(
          (snap) => snap.date === todayIso && snap.sound === def.id
        );
        const completedStages = st.completedLevels?.length || 0;
        const totalPassed = Object.values(st.completedExercisesByLevel || {}).reduce(
          (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
          0
        );
        const liveSnap: StarPathDailySnapshot = {
          date: todayIso,
          sound: def.id,
          unlockedStage: st.currentLevel || 1,
          completedStages,
          totalStars: Math.min(24, totalPassed),
          exercisesDoneToday:
            existingIdx >= 0
              ? Math.max(rawSnapshots[existingIdx].exercisesDoneToday, st.totalAttempts > 0 ? 1 : 0)
              : Math.max(1, Math.min(st.totalAttempts, 6)),
          accuracy: st.accuracy,
        };
        if (existingIdx >= 0) {
          rawSnapshots[existingIdx] = liveSnap;
        } else {
          rawSnapshots.push(liveSnap);
        }
      });
    }

    if (rawSnapshots.length === 0) {
      return {
        allSortedDates: [] as string[],
        timelineDates: [] as string[],
        perDateSoundMap: new Map<string, Record<string, DailySoundMetrics>>(),
        isUsingSampleData: usingSample,
      };
    }

    // Group raw snapshots by date -> sound
    const rawByDate = new Map<string, Record<string, StarPathDailySnapshot>>();
    rawSnapshots.forEach((snap) => {
      if (!snap.date || !snap.sound) return;
      const bucket = rawByDate.get(snap.date) || {};
      bucket[snap.sound] = snap;
      rawByDate.set(snap.date, bucket);
    });

    const allSortedDates = Array.from(rawByDate.keys()).sort();

    // Carry forward each sound's most recent known mastery state across timeline dates
    // so group averages remain continuous when a child practices different sounds on different days
    const carriedMap = new Map<string, Record<string, DailySoundMetrics>>();
    const lastKnown: Record<string, DailySoundMetrics> = {};

    allSortedDates.forEach((dateStr) => {
      const dayRaw = rawByDate.get(dateStr) || {};
      const dayMetrics: Record<string, DailySoundMetrics> = {};

      soundDefs.forEach((def) => {
        const snap = dayRaw[def.id];
        if (snap) {
          const metric: DailySoundMetrics = {
            accuracy: Math.max(0, Math.min(100, Math.round(snap.accuracy))),
            exercisesDone: snap.exercisesDoneToday || 0,
            completedStages: snap.completedStages || 0,
            unlockedStage: snap.unlockedStage || 1,
            totalStars: snap.totalStars || 0,
          };
          lastKnown[def.id] = metric;
          dayMetrics[def.id] = metric;
        } else if (lastKnown[def.id]) {
          dayMetrics[def.id] = {
            ...lastKnown[def.id],
            exercisesDone: 0,
          };
        }
      });

      carriedMap.set(dateStr, dayMetrics);
    });

    // Apply selected time window filter
    let filteredDates = allSortedDates;
    if (timeRange !== 'all' && allSortedDates.length > 0) {
      const daysWindow = timeRange === '7d' ? 7 : 30;
      const cutoffDate = parseIsoDateLocal(todayIso);
      cutoffDate.setDate(cutoffDate.getDate() - (daysWindow - 1));
      const cutoffIso = toIsoDateLocal(cutoffDate);
      const inRange = allSortedDates.filter((d) => d >= cutoffIso);
      // If user has real data only older than the cutoff, show their most recent checkpoint(s)
      filteredDates = inRange.length > 0 ? inRange : allSortedDates.slice(-Math.min(allSortedDates.length, 5));
    }

    return {
      allSortedDates,
      timelineDates: filteredDates,
      perDateSoundMap: carriedMap,
      isUsingSampleData: usingSample,
    };
  }, [hasRealData, showSamplePreview, progress.starPathHistory, progress.pronunciationStats, todayIso, timeRange, soundDefs]);

  // Compute Week-over-Week Comparison Data (Current 7 days vs Previous 7 days)
  const weeklyComparisonData: WeeklyComparisonData | null = useMemo(() => {
    if (allSortedDates.length === 0) return null;

    const todayObj = parseIsoDateLocal(todayIso);
    const currentStartObj = new Date(todayObj);
    currentStartObj.setDate(currentStartObj.getDate() - 6);
    const prevEndObj = new Date(todayObj);
    prevEndObj.setDate(prevEndObj.getDate() - 7);
    const prevStartObj = new Date(todayObj);
    prevStartObj.setDate(prevStartObj.getDate() - 13);

    const currentStartIso = toIsoDateLocal(currentStartObj);
    const prevStartIso = toIsoDateLocal(prevStartObj);
    const prevEndIso = toIsoDateLocal(prevEndObj);

    const currentWeekDates = allSortedDates.filter(
      (d) => d >= currentStartIso && d <= todayIso
    );
    const prevWeekDates = allSortedDates.filter(
      (d) => d >= prevStartIso && d <= prevEndIso
    );

    const effectiveCurrentDates =
      currentWeekDates.length > 0 ? currentWeekDates : [allSortedDates[allSortedDates.length - 1]];

    const isBaselineFallback = prevWeekDates.length === 0;
    const effectivePrevDates = !isBaselineFallback
      ? prevWeekDates
      : allSortedDates.filter((d) => d < effectiveCurrentDates[0]).length > 0
      ? [allSortedDates.filter((d) => d < effectiveCurrentDates[0]).slice(-1)[0]]
      : [effectiveCurrentDates[0]];

    const summarizeWindow = (dates: string[], sounds: string[]) => {
      const dayAverages: number[] = [];
      let totalExercises = 0;

      dates.forEach((d) => {
        const dayMap = perDateSoundMap.get(d) || {};
        const present = sounds
          .map((s) => dayMap[s])
          .filter((m): m is DailySoundMetrics => Boolean(m));
        if (present.length > 0) {
          const avg = present.reduce((sum, m) => sum + m.accuracy, 0) / present.length;
          dayAverages.push(avg);
          totalExercises += present.reduce((sum, m) => sum + m.exercisesDone, 0);
        }
      });

      const accuracy =
        dayAverages.length > 0
          ? Math.round(dayAverages.reduce((sum, v) => sum + v, 0) / dayAverages.length)
          : 0;
      return { accuracy, totalExercises };
    };

    const allSoundIds = soundDefs.map((s) => s.id);
    const currOverall = summarizeWindow(effectiveCurrentDates, allSoundIds);
    const prevOverall = summarizeWindow(effectivePrevDates, allSoundIds);

    const groups: WeeklyPhonemeGroupDelta[] = phonemeGroups.map((group) => {
      const currG = summarizeWindow(effectiveCurrentDates, group.sounds);
      const prevG = summarizeWindow(effectivePrevDates, group.sounds);
      return {
        id: group.id,
        label: group.label,
        shortLabel: group.shortLabel,
        description: group.description,
        color: group.color,
        currentAccuracy: currG.accuracy,
        previousAccuracy: prevG.accuracy,
        delta: currG.accuracy - prevG.accuracy,
        currentExercises: currG.totalExercises,
        previousExercises: prevG.totalExercises,
      };
    });

    const exercisesDeltaCount = currOverall.totalExercises - prevOverall.totalExercises;
    const exercisesDeltaPercent =
      prevOverall.totalExercises > 0
        ? Math.round((exercisesDeltaCount / prevOverall.totalExercises) * 100)
        : null;

    const currentPeriodLabel = `${formatShortDate(currentStartObj, todayIso, lang)} – ${formatShortDate(todayObj, todayIso, lang)}`;
    const previousPeriodLabel = isBaselineFallback
      ? formatShortDate(parseIsoDateLocal(effectivePrevDates[0]), todayIso, lang)
      : `${formatShortDate(prevStartObj, todayIso, lang)} – ${formatShortDate(prevEndObj, todayIso, lang)}`;

    return {
      currentAccuracy: currOverall.accuracy,
      previousAccuracy: prevOverall.accuracy,
      accuracyDelta: currOverall.accuracy - prevOverall.accuracy,
      currentExercises: currOverall.totalExercises,
      previousExercises: prevOverall.totalExercises,
      exercisesDeltaPercent,
      exercisesDeltaCount,
      currentPeriodLabel,
      previousPeriodLabel,
      isBaselineFallback,
      groups,
    };
  }, [allSortedDates, perDateSoundMap, todayIso, soundDefs, phonemeGroups, lang]);

  // Build series array for either Linguistic Groups or Individual Sounds
  const allSeries: ChartSeries[] = useMemo(() => {
    if (timelineDates.length === 0) return [];

    const liveStats = progress.pronunciationStats || {};

    if (groupingMode === 'groups') {
      return phonemeGroups.map((group) => {
        const points: SeriesPoint[] = [];

        timelineDates.forEach((dateStr) => {
          const dayMap = perDateSoundMap.get(dateStr) || {};
          const present = group.sounds
            .map((s) => ({ sound: s, m: dayMap[s] }))
            .filter((item): item is { sound: string; m: DailySoundMetrics } => Boolean(item.m));

          if (present.length === 0) return;

          const avgAcc = Math.round(
            present.reduce((sum, item) => sum + item.m.accuracy, 0) / present.length
          );
          const totalEx = present.reduce((sum, item) => sum + item.m.exercisesDone, 0);
          const totalCompleted = present.reduce((sum, item) => sum + item.m.completedStages, 0);
          const totalStars = present.reduce((sum, item) => sum + item.m.totalStars, 0);

          points.push({
            date: dateStr,
            dateObj: parseIsoDateLocal(dateStr),
            accuracy: avgAcc,
            exercisesDone: totalEx,
            completedStages: totalCompleted,
            maxStages: group.sounds.length * TOTAL_PRONUNCIATION_LEVELS,
            totalStars,
          });
        });

        const latest = points[points.length - 1];
        const prev = points.length >= 2 ? points[points.length - 2] : null;
        const first = points[0];

        // Pick the sound within this group that currently needs the most practice
        const lastDateMap = perDateSoundMap.get(timelineDates[timelineDates.length - 1]) || {};
        const weakestInGroup = [...group.sounds].sort((a, b) => {
          const accA = lastDateMap[a]?.accuracy ?? liveStats[a]?.accuracy ?? 0;
          const accB = lastDateMap[b]?.accuracy ?? liveStats[b]?.accuracy ?? 0;
          return accA - accB;
        })[0];
        const recLevel = liveStats[weakestInGroup]?.currentLevel || 1;

        return {
          id: group.id,
          label: group.label,
          shortLabel: group.shortLabel,
          subtitle: group.description,
          color: group.color,
          sounds: group.sounds,
          points,
          latestAccuracy: latest ? latest.accuracy : 0,
          startAccuracy: first ? first.accuracy : 0,
          delta: latest && first ? latest.accuracy - first.accuracy : 0,
          lastSessionDelta: latest && prev ? latest.accuracy - prev.accuracy : null,
          previousSessionAccuracy: prev ? prev.accuracy : null,
          completedStages: latest ? latest.completedStages : 0,
          maxStages: group.sounds.length * TOTAL_PRONUNCIATION_LEVELS,
          recommendedSound: weakestInGroup,
          recommendedLevel: recLevel,
        };
      }).filter((s) => s.points.length > 0);
    }

    return soundDefs.map((soundDef) => {
      const points: SeriesPoint[] = [];

      timelineDates.forEach((dateStr) => {
        const dayMap = perDateSoundMap.get(dateStr) || {};
        const m = dayMap[soundDef.id];
        if (!m) return;
        points.push({
          date: dateStr,
          dateObj: parseIsoDateLocal(dateStr),
          accuracy: m.accuracy,
          exercisesDone: m.exercisesDone,
          completedStages: m.completedStages,
          maxStages: TOTAL_PRONUNCIATION_LEVELS,
          totalStars: m.totalStars,
        });
      });

      const latest = points[points.length - 1];
      const prev = points.length >= 2 ? points[points.length - 2] : null;
      const first = points[0];
      const recLevel = liveStats[soundDef.id]?.currentLevel || 1;

      return {
        id: soundDef.id,
        label: soundDef.label,
        shortLabel: soundDef.shortLabel,
        subtitle: soundDef.subtitle,
        color: soundDef.color,
        sounds: [soundDef.id],
        points,
        latestAccuracy: latest ? latest.accuracy : 0,
        startAccuracy: first ? first.accuracy : 0,
        delta: latest && first ? latest.accuracy - first.accuracy : 0,
        lastSessionDelta: latest && prev ? latest.accuracy - prev.accuracy : null,
        previousSessionAccuracy: prev ? prev.accuracy : null,
        completedStages: latest ? latest.completedStages : 0,
        maxStages: TOTAL_PRONUNCIATION_LEVELS,
        recommendedSound: soundDef.id,
        recommendedLevel: recLevel,
      };
    }).filter((s) => s.points.length > 0);
  }, [groupingMode, timelineDates, perDateSoundMap, progress.pronunciationStats, phonemeGroups, soundDefs]);

  const visibleSeries = useMemo(
    () => allSeries.filter((s) => !hiddenSeriesIds[s.id]),
    [allSeries, hiddenSeriesIds]
  );

  const anyHidden = useMemo(
    () => allSeries.some((s) => Boolean(hiddenSeriesIds[s.id])),
    [allSeries, hiddenSeriesIds]
  );

  // KPI computations across visible series (or allSeries if user hid everything)
  const kpiSummary = useMemo(() => {
    const pool = visibleSeries.length > 0 ? visibleSeries : allSeries;
    if (pool.length === 0) {
      return {
        overallAccuracy: 0,
        strongest: null as ChartSeries | null,
        focusArea: null as ChartSeries | null,
        avgDelta: 0,
      };
    }

    const overallAccuracy = Math.round(
      pool.reduce((sum, s) => sum + s.latestAccuracy, 0) / pool.length
    );
    const sorted = [...pool].sort((a, b) => b.latestAccuracy - a.latestAccuracy);
    const strongest = sorted[0];
    const focusArea = sorted[sorted.length - 1];
    const avgDelta = Math.round(
      pool.reduce((sum, s) => sum + s.delta, 0) / pool.length
    );

    return { overallAccuracy, strongest, focusArea, avgDelta };
  }, [visibleSeries, allSeries]);

  // Responsive SVG geometry
  const isCompact = containerWidth < 520;
  const svgHeight = isCompact ? 265 : 320;
  const margin = useMemo(
    () =>
      isCompact
        ? { top: 20, right: 16, bottom: 36, left: 40 }
        : { top: 24, right: 24, bottom: 40, left: 46 },
    [isCompact]
  );
  const innerWidth = Math.max(160, containerWidth - margin.left - margin.right);
  const innerHeight = Math.max(140, svgHeight - margin.top - margin.bottom);

  // Date objects for D3 time scale & bisection
  const timelineDateObjects = useMemo(
    () => timelineDates.map(parseIsoDateLocal),
    [timelineDates]
  );

  // Genuine D3 scales & monotone line path generator
  const { xScale, yScale, lineGenerator, areaGenerator } = useMemo(() => {
    let domainStart = timelineDateObjects[0] || parseIsoDateLocal(todayIso);
    let domainEnd =
      timelineDateObjects[timelineDateObjects.length - 1] || parseIsoDateLocal(todayIso);

    if (domainStart.getTime() === domainEnd.getTime()) {
      domainStart = new Date(domainStart.getTime() - 12 * 3600 * 1000);
      domainEnd = new Date(domainEnd.getTime() + 12 * 3600 * 1000);
    }

    const x = d3.scaleTime().domain([domainStart, domainEnd]).range([0, innerWidth]);
    const y = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);

    const line = d3
      .line<SeriesPoint>()
      .x((d) => x(d.dateObj))
      .y((d) => y(d.accuracy))
      .curve(d3.curveMonotoneX);

    const area = d3
      .area<SeriesPoint>()
      .x((d) => x(d.dateObj))
      .y0(innerHeight)
      .y1((d) => y(d.accuracy))
      .curve(d3.curveMonotoneX);

    return { xScale: x, yScale: y, lineGenerator: line, areaGenerator: area };
  }, [timelineDateObjects, todayIso, innerWidth, innerHeight]);

  // Render D3 bottom (time) and left (% accuracy) axes cleanly
  useEffect(() => {
    if (xAxisRef.current && timelineDateObjects.length > 0) {
      const desiredTickCount = Math.min(
        timelineDateObjects.length,
        isCompact ? 4 : Math.min(7, Math.max(4, Math.floor(innerWidth / 95)))
      );

      // Pick evenly distributed actual recorded dates so ticks stay crisp and legible
      const tickValues: Date[] = [];
      if (timelineDateObjects.length <= desiredTickCount) {
        tickValues.push(...timelineDateObjects);
      } else {
        for (let i = 0; i < desiredTickCount; i++) {
          const idx = Math.round(
            (i * (timelineDateObjects.length - 1)) / Math.max(1, desiredTickCount - 1)
          );
          const dt = timelineDateObjects[idx];
          if (dt && !tickValues.some((v) => v.getTime() === dt.getTime())) {
            tickValues.push(dt);
          }
        }
      }

      const xAxis = d3
        .axisBottom<Date>(xScale)
        .tickValues(tickValues)
        .tickSize(0)
        .tickPadding(12)
        .tickFormat((d) => formatShortDate(d, todayIso, lang));

      const gX = d3.select(xAxisRef.current);
      gX.call(xAxis);
      gX.select('.domain').attr('stroke', '#e2e8f0').attr('stroke-width', 1);
      gX.selectAll('text')
        .attr('fill', '#64748b')
        .attr('font-size', isCompact ? '10px' : '11px')
        .attr('font-weight', '600');
    }

    if (yAxisRef.current) {
      const yAxis = d3
        .axisLeft<number>(yScale)
        .tickValues([0, 25, 50, 75, 100])
        .tickSize(0)
        .tickPadding(10)
        .tickFormat((v) => `${v}%`);

      const gY = d3.select(yAxisRef.current);
      gY.call(yAxis);
      gY.select('.domain').remove();
      gY.selectAll('text')
        .attr('fill', '#94a3b8')
        .attr('font-size', isCompact ? '10px' : '11px')
        .attr('font-weight', '600')
        .style('font-variant-numeric', 'tabular-nums');
    }
  }, [xScale, yScale, timelineDateObjects, isCompact, innerWidth, todayIso, lang]);

  // D3 bisector for pointer/touch hover snapping
  const bisectDate = useMemo(
    () => d3.bisector<Date, Date>((d) => d).center,
    []
  );

  const handleChartPointer = (clientX: number, rectLeft: number) => {
    if (timelineDateObjects.length === 0) return;
    const pointerX = Math.max(0, Math.min(innerWidth, clientX - rectLeft));
    const hoveredDate = xScale.invert(pointerX);
    const idx = bisectDate(timelineDateObjects, hoveredDate);
    setHoveredDateIdx(Math.max(0, Math.min(timelineDateObjects.length - 1, idx)));
  };

  const toggleSeries = (id: string) => {
    setHiddenSeriesIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handlePracticeSound = (sound: string, level: number) => {
    if (onStartLevel) {
      onStartLevel(sound, level);
    } else {
      onNavigate('talaffuz');
    }
  };

  // Active hover snapshot details for tooltip & crosshair
  const hoveredDateIso =
    hoveredDateIdx !== null ? timelineDates[hoveredDateIdx] ?? null : null;
  const hoveredDateObj =
    hoveredDateIdx !== null ? timelineDateObjects[hoveredDateIdx] ?? null : null;
  const hoveredX = hoveredDateObj ? xScale(hoveredDateObj) : null;

  const tooltipRows = useMemo(() => {
    if (!hoveredDateIso) return [];
    return visibleSeries
      .map((series) => {
        const ptIdx = series.points.findIndex((p) => p.date === hoveredDateIso);
        if (ptIdx < 0) return null;
        const pt = series.points[ptIdx];
        const prevPt = ptIdx > 0 ? series.points[ptIdx - 1] : null;
        return {
          id: series.id,
          label: series.shortLabel,
          fullLabel: series.label,
          color: series.color,
          accuracy: pt.accuracy,
          stepDelta: prevPt ? pt.accuracy - prevPt.accuracy : null,
          exercisesDone: pt.exercisesDone,
          completedStages: pt.completedStages,
          maxStages: pt.maxStages,
          yPos: yScale(pt.accuracy),
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null)
      .sort((a, b) => b.accuracy - a.accuracy);
  }, [hoveredDateIso, visibleSeries, yScale]);

  const highlightedSeriesForArea = useMemo(() => {
    if (focusedSeriesId) {
      return visibleSeries.find((s) => s.id === focusedSeriesId) || null;
    }
    if (visibleSeries.length === 1) {
      return visibleSeries[0];
    }
    return null;
  }, [focusedSeriesId, visibleSeries]);

  const timeRangeLabel =
    timeRange === '7d' ? ui.r7Long : timeRange === '30d' ? ui.r30Long : ui.rAllLong;

  const isEmptyCategory = selectedCategory !== 'all' && soundDefs.length === 0;
  const showEmptyState = !hasRealData && !showSamplePreview;
  const categoryEmptyCopy =
    lang === 'ru'
      ? {
          title: `В категории «${getPhonemeCategoryLabel(selectedCategory, lang)}» нет звуков для этого языка`,
          desc: 'Выберите другую категорию выше или сбросьте фильтр, чтобы увидеть динамику всех звуков.',
          reset: 'Показать все звуки',
        }
      : lang === 'en'
        ? {
            title: `No phonemes in "${getPhonemeCategoryLabel(selectedCategory, lang)}" for this language`,
            desc: 'Choose another phonetic category above or reset the filter to inspect all phoneme trends.',
            reset: 'Show all phonemes',
          }
        : lang === 'kaa'
          ? {
              title: `«${getPhonemeCategoryLabel(selectedCategory, lang)}» топарында усы тилде сеслер жоқ`,
              desc: 'Жоқарыдан басқа топарды таңлаң ямаса барлық сеслерди көриў ушын фильтрди тазалаң.',
              reset: 'Барлық сеслерди көрсетиў',
            }
          : {
              title: `“${getPhonemeCategoryLabel(selectedCategory, lang)}” toifasida joriy tilda tovushlar yo‘q`,
              desc: 'Yuqoridan boshqa toifani tanlang yoki barcha tovushlar dinamikasini ko‘rish uchun filtrni tozalang.',
              reset: 'Barcha tovushlarni ko‘rsatish',
            };

  return (
    <section
      id="pronunciation-mastery-analytics"
      className="space-y-5 animate-in fade-in"
      aria-label={ui.eyebrow}
    >
      {/* Main Analytics Surface */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 lg:p-7 space-y-6">
        {/* Top Header + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700">
              <TrendingUp className="w-4 h-4 text-sky-600 shrink-0" />
              <span>{ui.eyebrow}</span>
            </div>
            <h3 className="font-display font-black text-xl sm:text-2xl text-slate-900 leading-tight">
              {ui.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              {ui.subtitle}
            </p>
          </div>

          {/* Grouping Mode & Time Range Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Grouping Toggle */}
            <div
              role="group"
              aria-label={ui.groupsBtn}
              className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80"
            >
              <button
                type="button"
                id="btn-mode-groups"
                onClick={() => handleGroupingChange('groups')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  groupingMode === 'groups'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{ui.groupsBtn}</span>
              </button>
              <button
                type="button"
                id="btn-mode-sounds"
                onClick={() => handleGroupingChange('sounds')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  groupingMode === 'sounds'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{ui.soundsBtn}</span>
              </button>
            </div>

            {/* Time Range Filter */}
            <div
              role="group"
              aria-label={timeRangeLabel}
              className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80"
            >
              {(
                [
                  { key: '7d', label: ui.r7 },
                  { key: '30d', label: ui.r30 },
                  { key: 'all', label: ui.rAll },
                ] as { key: TimeRangeKey; label: string }[]
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  id={`btn-range-${item.key}`}
                  onClick={() => {
                    setTimeRange(item.key);
                    setHoveredDateIdx(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    timeRange === item.key
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transparent Preview Mode Banner (only shown before first real pronunciation attempt) */}
        {!hasRealData && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-sky-50/80 border border-sky-200/80 px-4 py-3">
            <div className="flex items-start sm:items-center gap-2.5 text-xs text-sky-950">
              <Sparkles className="w-4 h-4 text-sky-600 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                {isUsingSampleData ? (
                  <>
                    <strong className="font-bold">{ui.sampleTag}</strong> {ui.sampleDesc}
                  </>
                ) : (
                  <>
                    <strong className="font-bold">{ui.realTag}</strong> {ui.realDesc}
                  </>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSamplePreview((prev) => !prev)}
                className="text-xs font-bold text-sky-800 hover:text-sky-950 bg-white border border-sky-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showSamplePreview ? ui.hideSample : ui.showSample}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('talaffuz')}
                className="text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{ui.startPractice}</span>
              </button>
            </div>
          </div>
        )}

        {isEmptyCategory ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center space-y-3">
            <h4 className="font-display font-bold text-base sm:text-lg text-slate-800">
              {categoryEmptyCopy.title}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {categoryEmptyCopy.desc}
            </p>
            {onResetCategory && (
              <div className="pt-1">
                <button
                  type="button"
                  id="d3-analytics-reset-category-btn"
                  onClick={onResetCategory}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-5 py-2.5 min-h-[40px] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  {categoryEmptyCopy.reset}
                </button>
              </div>
            )}
          </div>
        ) : showEmptyState ? (
          /* Clean Empty State when no real data & preview hidden */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <Mic className="w-7 h-7" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h4 className="font-display font-bold text-lg text-slate-800">
                {ui.emptyTitle}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500">
                {ui.emptyDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handlePracticeSound(soundDefs[0]?.id || 'R', 1)}
                className="bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{ui.startPronBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSamplePreview(true)}
                className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>{ui.viewSampleBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* 4-Metric KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {/* KPI 1: Overall Accuracy */}
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3.5 sm:p-4 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <span>{ui.kpiAvg}</span>
                  <Target className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-black text-2xl sm:text-3xl text-slate-900 tabular-nums">
                    {kpiSummary.overallAccuracy}%
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {ui.kpiTarget}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {kpiSummary.overallAccuracy >= MASTERY_TARGET
                    ? ui.kpiStable
                    : ui.kpiLeft(MASTERY_TARGET - kpiSummary.overallAccuracy)}
                </p>
              </div>

              {/* KPI 2: Strongest Group / Sound */}
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3.5 sm:p-4 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <span>{ui.kpiStrong}</span>
                  <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-black text-2xl sm:text-3xl text-emerald-700 tabular-nums">
                    {kpiSummary.strongest ? `${kpiSummary.strongest.latestAccuracy}%` : '—'}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-700 truncate">
                  {kpiSummary.strongest ? kpiSummary.strongest.label : ui.kpiNoData}
                </p>
              </div>

              {/* KPI 3: Focus Area */}
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3.5 sm:p-4 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <span>{ui.kpiFocus}</span>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display font-black text-2xl sm:text-3xl text-amber-700 tabular-nums">
                    {kpiSummary.focusArea ? `${kpiSummary.focusArea.latestAccuracy}%` : '—'}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-700 truncate">
                  {kpiSummary.focusArea ? kpiSummary.focusArea.label : ui.kpiNoData}
                </p>
              </div>

              {/* KPI 4: Period Net Improvement */}
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3.5 sm:p-4 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <span>{ui.kpiDelta}</span>
                  <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`font-display font-black text-2xl sm:text-3xl tabular-nums ${
                      kpiSummary.avgDelta > 0
                        ? 'text-emerald-600'
                        : kpiSummary.avgDelta < 0
                        ? 'text-rose-600'
                        : 'text-slate-700'
                    }`}
                  >
                    {kpiSummary.avgDelta > 0 ? `+${kpiSummary.avgDelta}%` : `${kpiSummary.avgDelta}%`}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {timeRangeLabel}{ui.duringSuffix ? ` ${ui.duringSuffix}` : ''}
                </p>
              </div>
            </div>

            {/* Dedicated Week-over-Week D3 Progress Indicator (Above Main Line Chart) */}
            {weeklyComparisonData && (
              <WeeklyProgressIndicator
                data={weeklyComparisonData}
                focusedGroupId={groupingMode === 'groups' ? focusedSeriesId : null}
                onFocusGroup={(groupId) => {
                  if (groupingMode === 'groups') {
                    setFocusedSeriesId(groupId);
                  }
                }}
                onSelectGroup={(groupId) => {
                  if (groupId === null) {
                    setFocusedSeriesId(null);
                    return;
                  }
                  if (groupingMode !== 'groups') {
                    handleGroupingChange('groups');
                    setFocusedSeriesId(groupId);
                  } else {
                    setFocusedSeriesId(groupId);
                  }
                }}
              />
            )}

            {/* Interactive Series Visibility Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              {allSeries.map((series) => {
                const isHidden = Boolean(hiddenSeriesIds[series.id]);
                const isFocused = focusedSeriesId === series.id;
                return (
                  <button
                    key={series.id}
                    type="button"
                    aria-pressed={!isHidden}
                    onClick={() => toggleSeries(series.id)}
                    onMouseEnter={() => !isHidden && setFocusedSeriesId(series.id)}
                    onMouseLeave={() => setFocusedSeriesId(null)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isHidden
                        ? 'bg-slate-50 border-slate-200 text-slate-400 line-through opacity-70 hover:opacity-100'
                        : isFocused
                        ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: isHidden ? '#cbd5e1' : series.color,
                      }}
                    />
                    <span>{series.label}</span>
                    <span
                      className={`tabular-nums font-extrabold ${
                        isHidden
                          ? 'text-slate-400'
                          : isFocused
                          ? 'text-slate-200'
                          : 'text-slate-900'
                      }`}
                    >
                      {series.latestAccuracy}%
                    </span>
                  </button>
                );
              })}

              {anyHidden && (
                <button
                  type="button"
                  onClick={() => setHiddenSeriesIds({})}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-sky-700 hover:text-sky-900 hover:bg-sky-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{ui.showAll}</span>
                </button>
              )}
            </div>

            {/* D3 Interactive Multi-Series Line Chart */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-[11px] text-slate-500 font-medium">
                <span>
                  {ui.hoverHint}
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold whitespace-nowrap">
                  <span className="w-4 border-t-2 border-dashed border-emerald-500 inline-block" />
                  <span>{ui.targetLabel}</span>
                </span>
              </div>

              <div
                id="pronunciation-analytics-chart-wrapper"
                ref={chartWrapperRef}
                className="relative w-full select-none"
              >
                {visibleSeries.length === 0 ? (
                  <div className="h-[260px] flex flex-col items-center justify-center text-center gap-2 text-slate-500">
                    <p className="text-sm font-bold text-slate-700">
                      {ui.allHiddenTitle}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ui.allHiddenDesc}
                    </p>
                    <button
                      type="button"
                      onClick={() => setHiddenSeriesIds({})}
                      className="mt-1 text-xs font-bold bg-slate-900 text-white px-3.5 py-1.5 rounded-xl cursor-pointer"
                    >
                      {ui.enableAll}
                    </button>
                  </div>
                ) : (
                  <>
                    <svg
                      width={containerWidth}
                      height={svgHeight}
                      viewBox={`0 0 ${containerWidth} ${svgHeight}`}
                      className="block w-full overflow-visible"
                      role="img"
                      aria-label="Fonetik aniqlik dinamikasi D3 chiziqli grafigi"
                    >
                      <defs>
                        {highlightedSeriesForArea && (
                          <linearGradient
                            id={`area-grad-${highlightedSeriesForArea.id}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor={highlightedSeriesForArea.color}
                              stopOpacity={0.18}
                            />
                            <stop
                              offset="100%"
                              stopColor={highlightedSeriesForArea.color}
                              stopOpacity={0.01}
                            />
                          </linearGradient>
                        )}
                      </defs>

                      <g transform={`translate(${margin.left}, ${margin.top})`}>
                        {/* Subtle Horizontal Gridlines */}
                        {[25, 50, 75, 100].map((tick) => (
                          <line
                            key={tick}
                            x1={0}
                            x2={innerWidth}
                            y1={yScale(tick)}
                            y2={yScale(tick)}
                            stroke="#e2e8f0"
                            strokeWidth={1}
                            strokeDasharray="3 3"
                          />
                        ))}

                        {/* 80% Mastery Target Reference Line */}
                        <line
                          x1={0}
                          x2={innerWidth}
                          y1={yScale(MASTERY_TARGET)}
                          y2={yScale(MASTERY_TARGET)}
                          stroke="#10b981"
                          strokeWidth={1.5}
                          strokeDasharray="6 4"
                          opacity={0.75}
                        />
                        <text
                          x={innerWidth - 4}
                          y={yScale(MASTERY_TARGET) - 6}
                          textAnchor="end"
                          fill="#059669"
                          fontSize={isCompact ? 9.5 : 10.5}
                          fontWeight={700}
                        >
                          {ui.targetShort}
                        </text>

                        {/* D3 Rendered Axes */}
                        <g ref={yAxisRef} />
                        <g ref={xAxisRef} transform={`translate(0, ${innerHeight})`} />

                        {/* Optional Subtle Area Fill for Single Visible or Focused Series */}
                        {highlightedSeriesForArea && highlightedSeriesForArea.points.length > 1 && (
                          <path
                            d={areaGenerator(highlightedSeriesForArea.points) || ''}
                            fill={`url(#area-grad-${highlightedSeriesForArea.id})`}
                            className="transition-opacity duration-200 pointer-events-none"
                          />
                        )}

                        {/* D3 Monotone Curves per Visible Series */}
                        {visibleSeries.map((series) => {
                          const isDimmed =
                            focusedSeriesId !== null && focusedSeriesId !== series.id;
                          const isHighlighted = focusedSeriesId === series.id;
                          const pathD = lineGenerator(series.points) || '';

                          return (
                            <g key={series.id}>
                              {series.points.length > 1 && (
                                <path
                                  d={pathD}
                                  fill="none"
                                  stroke={series.color}
                                  strokeWidth={isHighlighted ? 3.4 : 2.5}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  opacity={isDimmed ? 0.18 : 0.95}
                                  className="transition-opacity duration-200"
                                />
                              )}

                              {/* Checkpoint Nodes */}
                              {series.points.map((pt, idx) => {
                                const isLast = idx === series.points.length - 1;
                                const showDot =
                                  series.points.length <= 10 ||
                                  isLast ||
                                  hoveredDateIso === pt.date;
                                if (!showDot) return null;

                                const isHoveredPt = hoveredDateIso === pt.date;
                                return (
                                  <circle
                                    key={`${series.id}-${pt.date}`}
                                    cx={xScale(pt.dateObj)}
                                    cy={yScale(pt.accuracy)}
                                    r={isHoveredPt ? 5.5 : isLast ? 4 : 3}
                                    fill={isHoveredPt ? '#ffffff' : series.color}
                                    stroke={series.color}
                                    strokeWidth={isHoveredPt ? 2.75 : 1.5}
                                    opacity={isDimmed ? 0.2 : 1}
                                    className="transition-all duration-150"
                                  />
                                );
                              })}
                            </g>
                          );
                        })}

                        {/* Hover Crosshair Guide Line */}
                        {hoveredX !== null && (
                          <line
                            x1={hoveredX}
                            x2={hoveredX}
                            y1={0}
                            y2={innerHeight}
                            stroke="#475569"
                            strokeWidth={1.25}
                            strokeDasharray="4 3"
                            className="pointer-events-none"
                          />
                        )}

                        {/* Interactive Pointer & Touch Capture Overlay */}
                        <rect
                          x={0}
                          y={0}
                          width={innerWidth}
                          height={innerHeight}
                          fill="transparent"
                          className="cursor-crosshair touch-pan-y"
                          onMouseMove={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            handleChartPointer(e.clientX, rect.left);
                          }}
                          onMouseLeave={() => setHoveredDateIdx(null)}
                          onPointerDown={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            handleChartPointer(e.clientX, rect.left);
                          }}
                          onTouchMove={(e) => {
                            const touch = e.touches[0];
                            if (!touch) return;
                            const rect = e.currentTarget.getBoundingClientRect();
                            handleChartPointer(touch.clientX, rect.left);
                          }}
                        />
                      </g>
                    </svg>

                    {/* Edge-Aware Interactive Floating Tooltip */}
                    {hoveredX !== null && hoveredDateObj && tooltipRows.length > 0 && (
                      <div
                        className="pointer-events-none absolute top-2 z-20 w-[210px] sm:w-[235px] rounded-2xl bg-slate-900/95 text-white p-3 shadow-xl border border-slate-700/80 backdrop-blur-xs transition-all duration-75"
                        style={{
                          left:
                            margin.left + hoveredX > containerWidth * 0.54
                              ? Math.max(8, margin.left + hoveredX - (isCompact ? 220 : 248))
                              : Math.min(
                                  containerWidth - (isCompact ? 216 : 242),
                                  margin.left + hoveredX + 14
                                ),
                        }}
                      >
                        <div className="text-[11px] font-bold text-slate-300 border-b border-slate-700/80 pb-1.5 mb-2 flex items-center justify-between">
                          <span>{formatFullDate(hoveredDateObj, todayIso, lang)}</span>
                        </div>
                        <div className="space-y-1.5">
                          {tooltipRows.map((row) => (
                            <div
                              key={row.id}
                              className="flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: row.color }}
                                />
                                <span className="font-semibold text-slate-100 truncate">
                                  {row.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                                <span className="font-extrabold text-white">
                                  {row.accuracy}%
                                </span>
                                {row.stepDelta !== null && row.stepDelta !== 0 && (
                                  <span
                                    className={`text-[10px] font-bold ${
                                      row.stepDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                                    }`}
                                  >
                                    {row.stepDelta > 0 ? `+${row.stepDelta}` : row.stepDelta}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 pt-1.5 border-t border-slate-700/70 flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
                          <span>
                            {ui.tooltipEx}{' '}
                            <strong className="text-slate-200">
                              {tooltipRows.reduce((s, r) => s + r.exercisesDone, 0)}{ui.tooltipUnit ? ` ${ui.tooltipUnit}` : ''}
                            </strong>
                          </span>
                          <span>
                            {ui.tooltipStage}{' '}
                            <strong className="text-slate-200">
                              {tooltipRows[0].completedStages}/{tooltipRows[0].maxStages}
                            </strong>
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Visual 8-Level Practice Completion Progress Bar beneath the D3 timeline chart */}
              <div className="px-4 sm:px-5 pb-4">
                <ChartAggregateLevelProgressBar
                  sounds={Array.from(new Set(visibleSeries.flatMap((s) => s.sounds)))}
                  statsMap={progress.pronunciationStats}
                />
              </div>
            </div>

            {/* Phoneme Comparison Breakdown & Practice Shortcuts */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-bold text-base text-slate-800">
                  {groupingMode === 'groups'
                    ? ui.groupBreakdownTitle
                    : ui.soundBreakdownTitle}
                </h4>
                <span className="text-xs text-slate-500 font-medium">
                  {timeRangeLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {allSeries.map((series, idx) => {
                  const isHidden = Boolean(hiddenSeriesIds[series.id]);
                  const isMastered = series.latestAccuracy >= MASTERY_TARGET;
                  const tipSound = series.recommendedSound || series.sounds[0] || series.shortLabel;
                  const tipSoundStat = findPhonemeStat(progress.pronunciationStats, tipSound);
                  const popoverAlign = idx % 3 === 2 ? 'right' : 'left';
                  const seriesSessionTrend: PhonemeSessionTrend =
                    series.lastSessionDelta !== null && series.previousSessionAccuracy !== null
                      ? {
                          delta: series.lastSessionDelta,
                          direction:
                            series.lastSessionDelta > 0
                              ? 'up'
                              : series.lastSessionDelta < 0
                                ? 'down'
                                : 'flat',
                          previousAccuracy: series.previousSessionAccuracy,
                          currentAccuracy: series.latestAccuracy,
                        }
                      : computePhonemeSessionTrend(
                          tipSound,
                          series.latestAccuracy,
                          progress.starPathHistory,
                          tipSoundStat
                        );

                  return (
                    <div
                      key={series.id}
                      onMouseEnter={() => !isHidden && setFocusedSeriesId(series.id)}
                      onMouseLeave={() => setFocusedSeriesId(null)}
                      className={`rounded-2xl border p-4 transition-all space-y-3 ${
                        isHidden
                          ? 'bg-slate-50/50 border-slate-200/70 opacity-60'
                          : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span
                              className="w-3 h-3 rounded-full shrink-0 mr-0.5"
                              style={{ backgroundColor: series.color }}
                            />
                            <h5 className="font-display font-bold text-sm text-slate-900 truncate mr-0.5">
                              {series.label}
                            </h5>
                            <PhonemeAudioGuideButton sound={tipSound} stat={tipSoundStat} />
                            <PhonemeTipPopover
                              sound={tipSound}
                              stat={tipSoundStat}
                              align={popoverAlign}
                              onPractice={(s, lvl) => handlePracticeSound(s, lvl)}
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {series.subtitle}
                          </p>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <div className="inline-flex items-baseline justify-end gap-1">
                            <span className="font-display font-black text-xl text-slate-900 leading-none">
                              {series.latestAccuracy}%
                            </span>
                            <PhonemeTrendArrow trend={seriesSessionTrend} />
                          </div>
                          {series.delta !== 0 && series.delta !== seriesSessionTrend.delta && (
                            <span
                              className={`flex items-center justify-end gap-0.5 text-[10px] font-semibold mt-1 ${
                                series.delta > 0
                                  ? 'text-emerald-600/80'
                                  : 'text-rose-600/80'
                              }`}
                            >
                              <span>
                                {series.delta > 0 ? `+${series.delta}%` : `${series.delta}%`}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Accuracy Progress Bar + Segmented 8-Level Completion Progress Bar */}
                      <div className="space-y-2.5">
                        <div className="space-y-1">
                          <div className="relative w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.max(4, series.latestAccuracy)}%`,
                                backgroundColor: series.color,
                              }}
                            />
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-slate-400/70"
                              style={{ left: `${MASTERY_TARGET}%` }}
                              title="80%"
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                            <span>
                              {ui.stagesLabel}{' '}
                              <strong className="text-slate-700">
                                {series.completedStages}/{series.maxStages}
                              </strong>
                            </span>
                            <span
                              className={
                                isMastered ? 'text-emerald-700 font-semibold' : 'text-slate-500'
                              }
                            >
                              {isMastered
                                ? ui.reachedGoal
                                : ui.leftPct(MASTERY_TARGET - series.latestAccuracy)}
                            </span>
                          </div>
                        </div>

                        <PhonemeLevelProgressBar
                          sound={tipSound}
                          stat={tipSoundStat}
                          accentColor={series.color}
                          onSelectLevel={(s, lvl) => handlePracticeSound(s, lvl)}
                        />
                      </div>

                      {/* Direct Practice CTA */}
                      <div className="pt-1 flex items-center justify-between gap-2 border-t border-slate-100">
                        <span className="text-[11px] text-slate-500 truncate">
                          {ui.recLabel}{' '}
                          <strong className="text-slate-700">
                            {series.recommendedSound} ({ui.stageSuffix(series.recommendedLevel)})
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handlePracticeSound(series.recommendedSound, series.recommendedLevel)
                          }
                          className="text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>{ui.practiceBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
