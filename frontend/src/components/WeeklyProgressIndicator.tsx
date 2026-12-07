'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { useAppLanguage } from '../i18n';
import {
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Calendar,
  Activity,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';

export interface WeeklyPhonemeGroupDelta {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  currentAccuracy: number;
  previousAccuracy: number;
  delta: number;
  currentExercises: number;
  previousExercises: number;
}

export interface WeeklyComparisonData {
  currentAccuracy: number;
  previousAccuracy: number;
  accuracyDelta: number;
  currentExercises: number;
  previousExercises: number;
  exercisesDeltaPercent: number | null;
  exercisesDeltaCount: number;
  currentPeriodLabel: string;
  previousPeriodLabel: string;
  isBaselineFallback: boolean;
  groups: WeeklyPhonemeGroupDelta[];
}

interface WeeklyProgressIndicatorProps {
  data: WeeklyComparisonData;
  focusedGroupId: string | null;
  onFocusGroup: (groupId: string | null) => void;
  onSelectGroup?: (groupId: string | null) => void;
}

const MASTERY_TARGET = 80;
const FULL_CIRCLE = Math.PI * 2;
const GAUGE_SIZE = 180;
const GAUGE_CENTER = GAUGE_SIZE / 2;

export const WeeklyProgressIndicator: React.FC<WeeklyProgressIndicatorProps> = ({
  data,
  focusedGroupId,
  onFocusGroup,
  onSelectGroup,
}) => {
  const { lang } = useAppLanguage();
  const [hoveredGauge, setHoveredGauge] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const ui = useMemo(
    () =>
      ({
        uz: {
          overallTitle: 'Umumiy talaffuz aniqligi',
          overallSubtitle: 'Barcha 6 ta maqsadli tovush bo‘yicha haftalik o‘rtacha',
          sectionTitle: 'Haftalik o‘sish ko‘rsatkichi',
          thisWeek: 'Bu hafta',
          prevWeek: 'O‘tgan hafta',
          baseline: 'Boshlang‘ich',
          overallBtn: 'Umumiy ko‘rsatkich',
          replayBtn: 'Qayta ko‘rish',
          replayTitle: 'Halqa va o‘sish animatsiyasini qayta ko‘rish',
          prevShort: 'O‘tgan: ',
          baselineShort: 'Boshl.: ',
          deltaUp: (d: number) => `Tashqi halqadagi yashil qism o‘tgan haftaga nisbatan +${d} foiz punkt o‘sishni ko‘rsatadi.`,
          deltaDown: (d: number) => `O‘tgan haftaga nisbatan ${d} foiz punkt pasayish qayd etildi.`,
          deltaSame: 'Natija o‘tgan hafta darajasida barqaror saqlanmoqda.',
          innerKey: 'Ichki: o‘tgan h.',
          outerKey: 'Tashqi: bu hafta',
          weeklyExTitle: 'Haftalik mashqlar',
          prevShortBar: 'O‘tgan h.',
          olderBar: 'Oldingi',
          unitEx: 'ta',
          groupsHeading: 'Fonetik guruhlar bo‘yicha haftalik siljish',
          groupsSub: 'Istalgan guruhni bosing — chapdagi D3 halqa shu guruh uchun qayta animatsiya qilinadi',
          targetLine: `${MASTERY_TARGET}% maqsad chizig‘i`,
          changeCol: 'O‘zgarish',
          exThisWeek: (n: number) => `${n} mashq bu hafta`,
          fromTo: (a: number, b: number) => `${a}% dan ${b}% ga`,
          exCompare: (a: number, b: number) => `Mashqlar: ${a} → ${b} ta`,
          footerNote: 'Barcha 3 fonetik guruh o‘tgan 7 kunlik baza bilan taqqoslangan.',
        },
        ru: {
          overallTitle: 'Общая точность произношения',
          overallSubtitle: 'Недельное среднее по всем 6 целевым звукам',
          sectionTitle: 'Недельный прогресс произношения',
          thisWeek: 'Эта неделя',
          prevWeek: 'Прошлая неделя',
          baseline: 'Базовый уровень',
          overallBtn: 'Общий показатель',
          replayBtn: 'Повторить',
          replayTitle: 'Повторить анимацию кольца прогресса',
          prevShort: 'Прошл.: ',
          baselineShort: 'База: ',
          deltaUp: (d: number) => `Зелёный сегмент внешнего кольца показывает рост на +${d} п.п. к прошлой неделе.`,
          deltaDown: (d: number) => `Зафиксировано снижение на ${d} п.п. относительно прошлой недели.`,
          deltaSame: 'Результат стабильно держится на уровне прошлой недели.',
          innerKey: 'Внутр.: прошл. нед.',
          outerKey: 'Внешн.: эта нед.',
          weeklyExTitle: 'Упражнения за неделю',
          prevShortBar: 'Прошл. н.',
          olderBar: 'Ранее',
          unitEx: 'упр.',
          groupsHeading: 'Недельный сдвиг по фонетическим группам',
          groupsSub: 'Нажмите на любую группу — кольцо слева перестроится для неё',
          targetLine: `Цель ${MASTERY_TARGET}%`,
          changeCol: 'Изменение',
          exThisWeek: (n: number) => `${n} упр. за неделю`,
          fromTo: (a: number, b: number) => `с ${a}% до ${b}%`,
          exCompare: (a: number, b: number) => `Упражнения: ${a} → ${b}`,
          footerNote: 'Все 3 фонетические группы сопоставлены с предыдущей 7-дневной базой.',
        },
        en: {
          overallTitle: 'Overall pronunciation accuracy',
          overallSubtitle: 'Weekly average across all 6 target sounds',
          sectionTitle: 'Weekly Growth Indicator',
          thisWeek: 'This week',
          prevWeek: 'Last week',
          baseline: 'Baseline',
          overallBtn: 'Overall view',
          replayBtn: 'Replay',
          replayTitle: 'Replay ring growth animation',
          prevShort: 'Prev: ',
          baselineShort: 'Base: ',
          deltaUp: (d: number) => `The green outer segment highlights a +${d} percentage-point gain over last week.`,
          deltaDown: (d: number) => `A ${d} percentage-point dip was recorded compared to last week.`,
          deltaSame: 'Accuracy is holding steady at last week’s level.',
          innerKey: 'Inner: last wk',
          outerKey: 'Outer: this wk',
          weeklyExTitle: 'Weekly exercises',
          prevShortBar: 'Last wk',
          olderBar: 'Earlier',
          unitEx: 'ex',
          groupsHeading: 'Weekly shift by phonetic group',
          groupsSub: 'Click any group to animate the radial ring for that sound family',
          targetLine: `${MASTERY_TARGET}% mastery line`,
          changeCol: 'Change',
          exThisWeek: (n: number) => `${n} exercises this week`,
          fromTo: (a: number, b: number) => `${a}% to ${b}%`,
          exCompare: (a: number, b: number) => `Exercises: ${a} → ${b}`,
          footerNote: 'All 3 phonetic groups compared against the previous 7-day baseline.',
        },
        kaa: {
          overallTitle: 'Улыўма талаппыз анықлығы',
          overallSubtitle: 'Барлық 6 мақсетли сес бойынша ҳәптелик орташа',
          sectionTitle: 'Ҳәптелик өсим көрсеткиши',
          thisWeek: 'Усы ҳәпте',
          prevWeek: 'Өткен ҳәпте',
          baseline: 'Басланғыш',
          overallBtn: 'Улыўма көрсеткиш',
          replayBtn: 'Қайта көриў',
          replayTitle: 'Шеңбер ҳәм өсим анимациясын қайта көриў',
          prevShort: 'Өткен: ',
          baselineShort: 'Басл.: ',
          deltaUp: (d: number) => `Сыртқы шеңбердеги жасыл бөлек өткен ҳәптеге салыстырғанда +${d} пайыз өсимди көрсетеди.`,
          deltaDown: (d: number) => `Өткен ҳәптеге салыстырғанда ${d} пайыз төменлеў дизимге алынды.`,
          deltaSame: 'Нәтийже өткен ҳәпте дәрежесинде турақлы сақланбақта.',
          innerKey: 'Ишки: өткен ҳ.',
          outerKey: 'Сыртқы: усы ҳ.',
          weeklyExTitle: 'Ҳәптелик шынығыўлар',
          prevShortBar: 'Өткен ҳ.',
          olderBar: 'Алдынғы',
          unitEx: 'дана',
          groupsHeading: 'Фонетикалық топарлар бойынша ҳәптелик өзгерис',
          groupsSub: 'Қәлеген топарды басың — шептеги шеңбер сол топар ушын қайта анимацияланады',
          targetLine: `${MASTERY_TARGET}% мақсет сызығы`,
          changeCol: 'Өзгерис',
          exThisWeek: (n: number) => `усы ҳәпте ${n} шынығыў`,
          fromTo: (a: number, b: number) => `${a}% дан ${b}% ға`,
          exCompare: (a: number, b: number) => `Шынығыўлар: ${a} → ${b}`,
          footerNote: 'Барлық 3 фонетикалық топар өткен 7 күнлик база менен салыстырылған.',
        },
      })[lang],
    [lang]
  );

  // Animated tabular counter readouts driven by D3 transitions
  const [displayAccuracy, setDisplayAccuracy] = useState<number>(data.currentAccuracy);
  const [displayPrevAccuracy, setDisplayPrevAccuracy] = useState<number>(data.previousAccuracy);
  const [displayDelta, setDisplayDelta] = useState<number>(data.accuracyDelta);

  // SVG element refs for native D3 attrTween transitions
  const innerArcRef = useRef<SVGPathElement | null>(null);
  const outerArcRef = useRef<SVGPathElement | null>(null);
  const deltaArcRef = useRef<SVGPathElement | null>(null);
  const transitionNodeRef = useRef<SVGGElement | null>(null);

  const tracksContainerRef = useRef<HTMLDivElement | null>(null);
  const [trackContainerWidth, setTrackContainerWidth] = useState<number>(360);

  useEffect(() => {
    const el = tracksContainerRef.current;
    if (!el) return;

    const measure = () => {
      const next = Math.max(180, Math.floor(el.getBoundingClientRect().width));
      setTrackContainerWidth(next);
    };
    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(() => measure());
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Resolve active gauge metrics (Overall vs Selected Phoneme Group)
  const activeScope = useMemo(() => {
    const selectedGroup = selectedGroupId
      ? data.groups.find((g) => g.id === selectedGroupId) || null
      : null;

    if (selectedGroup) {
      const exDeltaCount = selectedGroup.currentExercises - selectedGroup.previousExercises;
      const exDeltaPercent =
        selectedGroup.previousExercises > 0
          ? Math.round((exDeltaCount / selectedGroup.previousExercises) * 100)
          : null;

      return {
        id: selectedGroup.id,
        title: selectedGroup.label,
        subtitle: selectedGroup.description,
        isOverall: false,
        currentAccuracy: selectedGroup.currentAccuracy,
        previousAccuracy: selectedGroup.previousAccuracy,
        delta: selectedGroup.delta,
        currentExercises: selectedGroup.currentExercises,
        previousExercises: selectedGroup.previousExercises,
        exercisesDeltaPercent: exDeltaPercent,
        accentColor: selectedGroup.color,
      };
    }

    return {
      id: 'overall',
      title: ui.overallTitle,
      subtitle: ui.overallSubtitle,
      isOverall: true,
      currentAccuracy: data.currentAccuracy,
      previousAccuracy: data.previousAccuracy,
      delta: data.accuracyDelta,
      currentExercises: data.currentExercises,
      previousExercises: data.previousExercises,
      exercisesDeltaPercent: data.exercisesDeltaPercent,
      accentColor:
        data.accuracyDelta > 0
          ? '#059669'
          : data.accuracyDelta < 0
          ? '#e11d48'
          : '#0284c7',
    };
  }, [data, selectedGroupId, ui]);

  // Static background tracks & 80% target tick geometry via D3 arc
  const staticGaugeGeometry = useMemo(() => {
    const outerBg = d3
      .arc<unknown>()
      .innerRadius(67)
      .outerRadius(81)
      .startAngle(0)
      .endAngle(FULL_CIRCLE)({});

    const innerBg = d3
      .arc<unknown>()
      .innerRadius(51)
      .outerRadius(60)
      .startAngle(0)
      .endAngle(FULL_CIRCLE)({});

    const targetAngle = (MASTERY_TARGET / 100) * FULL_CIRCLE - Math.PI / 2;
    return {
      outerBg: outerBg || '',
      innerBg: innerBg || '',
      targetTick: {
        x1: Math.cos(targetAngle) * 63,
        y1: Math.sin(targetAngle) * 63,
        x2: Math.cos(targetAngle) * 85,
        y2: Math.sin(targetAngle) * 85,
      },
    };
  }, []);

  // Staged Radial Transition (tree-shaking safe: uses d3.arc + d3.easeCubicOut + d3.interpolateNumber
  // over requestAnimationFrame instead of d3-transition prototype patching):
  // Stage 1 (0–460ms): Inner baseline ring (O'tgan hafta) sweeps 0° -> prevAngle
  // Stage 2 (320–1060ms): Outer current ring (Bu hafta) sweeps 0° -> currAngle,
  //                       delta highlight segment sweeps prevAngle -> currAngle,
  //                       and tabular counters animate smoothly via d3.interpolateNumber.
  useEffect(() => {
    const innerEl = innerArcRef.current;
    const outerEl = outerArcRef.current;
    const deltaEl = deltaArcRef.current;

    if (!innerEl || !outerEl || !deltaEl) return;

    const clampedPrev = Math.max(0, Math.min(100, activeScope.previousAccuracy));
    const clampedCurr = Math.max(0, Math.min(100, activeScope.currentAccuracy));
    const targetDelta = activeScope.delta;

    const prevAngle = (clampedPrev / 100) * FULL_CIRCLE;
    const currAngle = (clampedCurr / 100) * FULL_CIRCLE;

    const innerArcGen = d3
      .arc<number>()
      .innerRadius(51)
      .outerRadius(60)
      .startAngle(0)
      .endAngle((a) => a)
      .cornerRadius(4.5);

    const outerArcGen = d3
      .arc<number>()
      .innerRadius(67)
      .outerRadius(81)
      .startAngle(0)
      .endAngle((a) => a)
      .cornerRadius(7);

    const deltaArcGen = d3
      .arc<{ start: number; end: number }>()
      .innerRadius(67)
      .outerRadius(81)
      .startAngle((d) => d.start)
      .endAngle((d) => d.end)
      .cornerRadius(7);

    const applyFinalState = () => {
      innerEl.setAttribute('d', clampedPrev > 0 ? innerArcGen(prevAngle) || '' : '');
      outerEl.setAttribute('d', clampedCurr > 0 ? outerArcGen(currAngle) || '' : '');
      if (targetDelta !== 0) {
        const startA = Math.min(prevAngle, currAngle);
        const endA = Math.max(prevAngle, currAngle);
        deltaEl.setAttribute('d', deltaArcGen({ start: startA, end: endA }) || '');
        deltaEl.setAttribute('opacity', '0.95');
      } else {
        deltaEl.setAttribute('d', '');
        deltaEl.setAttribute('opacity', '0');
      }
      setDisplayPrevAccuracy(clampedPrev);
      setDisplayAccuracy(clampedCurr);
      setDisplayDelta(targetDelta);
      setIsAnimating(false);
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      applyFinalState();
      return;
    }

    // Initialize starting frame at 0°
    setIsAnimating(true);
    setDisplayPrevAccuracy(0);
    setDisplayAccuracy(0);
    setDisplayDelta(0);

    innerEl.setAttribute('d', '');
    outerEl.setAttribute('d', '');
    deltaEl.setAttribute('d', '');
    deltaEl.setAttribute('opacity', '0');

    const stage1Duration = 460;
    const stage2Delay = 320;
    const stage2Duration = 740;
    const deltaDelay = stage2Delay + 200;
    const deltaDuration = stage2Duration - 120;
    const totalDuration = Math.max(stage1Duration, stage2Delay + stage2Duration, deltaDelay + deltaDuration);

    const interpPrevAngle = d3.interpolateNumber(0, prevAngle);
    const interpPrevNum = d3.interpolateNumber(0, clampedPrev);
    const interpCurrAngle = d3.interpolateNumber(0, currAngle);
    const interpAccNum = d3.interpolateNumber(0, clampedCurr);
    const interpDeltaNum = d3.interpolateNumber(0, targetDelta);
    const deltaStart = targetDelta > 0 ? prevAngle : currAngle;
    const deltaEnd = targetDelta > 0 ? currAngle : prevAngle;
    const interpDeltaEnd = d3.interpolateNumber(deltaStart, deltaEnd);

    let rafId: number | null = null;
    let cancelled = false;
    const startTime = performance.now();
    let lastPrevVal = 0;
    let lastAccVal = 0;
    let lastDeltaVal = 0;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;

      // STAGE 1: Inner Previous-Week Ring (0ms -> 460ms)
      if (clampedPrev > 0) {
        const t1 = d3.easeCubicOut(Math.max(0, Math.min(1, elapsed / stage1Duration)));
        innerEl.setAttribute('d', innerArcGen(interpPrevAngle(t1)) || '');
        const nextPrev = Math.round(interpPrevNum(t1));
        if (nextPrev !== lastPrevVal) {
          lastPrevVal = nextPrev;
          setDisplayPrevAccuracy(nextPrev);
        }
      }

      // STAGE 2: Outer Current-Week Ring + Center Counters (320ms -> 1060ms)
      if (elapsed >= stage2Delay) {
        const t2 = d3.easeCubicOut(
          Math.max(0, Math.min(1, (elapsed - stage2Delay) / stage2Duration))
        );
        if (clampedCurr > 0) {
          outerEl.setAttribute('d', outerArcGen(interpCurrAngle(t2)) || '');
        }
        const nextAcc = Math.round(interpAccNum(t2));
        if (nextAcc !== lastAccVal) {
          lastAccVal = nextAcc;
          setDisplayAccuracy(nextAcc);
        }
        const nextDelta = Math.round(interpDeltaNum(t2));
        if (nextDelta !== lastDeltaVal) {
          lastDeltaVal = nextDelta;
          setDisplayDelta(nextDelta);
        }
      }

      // Highlighted Growth / Change Arc Segment spanning strictly between prevAngle and currAngle
      if (targetDelta !== 0 && elapsed >= deltaDelay) {
        const tDelta = d3.easeCubicOut(
          Math.max(0, Math.min(1, (elapsed - deltaDelay) / deltaDuration))
        );
        const endNow = interpDeltaEnd(tDelta);
        deltaEl.setAttribute('opacity', '1');
        if (Math.abs(endNow - deltaStart) < 0.005) {
          deltaEl.setAttribute('d', '');
        } else {
          deltaEl.setAttribute('d', deltaArcGen({ start: deltaStart, end: endNow }) || '');
        }
      }

      if (elapsed < totalDuration) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        applyFinalState();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      setIsAnimating(false);
    };
  }, [
    activeScope.id,
    activeScope.currentAccuracy,
    activeScope.previousAccuracy,
    activeScope.delta,
    replayNonce,
  ]);

  // Semantic colors (always paired with explicit directional arrows + signed text)
  const deltaHighlightColor =
    activeScope.delta > 0
      ? '#10b981'
      : activeScope.delta < 0
      ? '#f43f5e'
      : activeScope.accentColor;

  // D3 horizontal linear scale for Phoneme Group Dumbbell Tracks
  const trackPaddingX = 10;
  const xTrackScale = useMemo(
    () =>
      d3
        .scaleLinear()
        .domain([0, 100])
        .range([
          trackPaddingX,
          Math.max(trackPaddingX + 100, trackContainerWidth - trackPaddingX),
        ]),
    [trackContainerWidth]
  );

  // Comparative horizontal bar scaling for Weekly Exercises
  const exerciseMax = Math.max(
    1,
    activeScope.currentExercises,
    activeScope.previousExercises
  );
  const currentExercisePct = Math.round(
    (activeScope.currentExercises / exerciseMax) * 100
  );
  const prevExercisePct = Math.round(
    (activeScope.previousExercises / exerciseMax) * 100
  );

  const renderDeltaBadge = (
    deltaValue: number,
    suffix = '%',
    size: 'sm' | 'md' = 'sm'
  ) => {
    const isUp = deltaValue > 0;
    const isDown = deltaValue < 0;
    const colorClass = isUp
      ? 'text-emerald-700'
      : isDown
      ? 'text-rose-600'
      : 'text-slate-500';
    const textSize = size === 'md' ? 'text-sm' : 'text-xs';
    const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

    return (
      <span
        className={`inline-flex items-center gap-0.5 font-extrabold tabular-nums whitespace-nowrap shrink-0 ${colorClass} ${textSize}`}
      >
        {isUp ? (
          <ArrowUpRight className={iconSize} aria-hidden="true" />
        ) : isDown ? (
          <ArrowDownRight className={iconSize} aria-hidden="true" />
        ) : (
          <Minus className={iconSize} aria-hidden="true" />
        )}
        <span>{isUp ? `+${deltaValue}${suffix}` : `${deltaValue}${suffix}`}</span>
      </span>
    );
  };

  const handleRowSelect = (groupId: string) => {
    const nextId = selectedGroupId === groupId ? null : groupId;
    setSelectedGroupId(nextId);
    onSelectGroup?.(nextId);
  };

  const handleResetToOverall = () => {
    setSelectedGroupId(null);
    onSelectGroup?.(null);
    onFocusGroup(null);
  };

  const handleReplay = () => {
    setReplayNonce((n) => n + 1);
  };

  const contextGroup = useMemo(
    () =>
      data.groups.find(
        (g) => g.id === (hoveredRowId || selectedGroupId || focusedGroupId)
      ) || null,
    [data.groups, hoveredRowId, selectedGroupId, focusedGroupId]
  );

  return (
    <div
      id="weekly-progress-indicator"
      className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5 space-y-4"
      aria-label={ui.sectionTitle}
    >
      {/* Header Row — Quiet unboxed metadata + Replay & Scope Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-3 border-b border-slate-200/80">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Activity className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{ui.sectionTitle}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 font-medium tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{ui.thisWeek}: {data.currentPeriodLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {data.isBaselineFallback ? ui.baseline : ui.prevWeek}:{' '}
              {data.previousPeriodLabel}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {selectedGroupId !== null && (
            <button
              type="button"
              id="btn-gauge-scope-overall"
              onClick={handleResetToOverall}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {ui.overallBtn}
            </button>
          )}
          <button
            type="button"
            id="btn-replay-progress-ring"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={ui.replayTitle}
          >
            <RotateCcw
              className={`w-3.5 h-3.5 transition-transform duration-500 ${
                isAnimating ? '-rotate-180 text-emerald-600' : 'text-slate-500'
              }`}
            />
            <span>{ui.replayBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Zone Comparison Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT ZONE: Staged D3 Animated Dual-Ring Radial Progress Indicator */}
        <div
          className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-4 xl:gap-5 bg-white rounded-2xl border border-slate-200/80 p-4"
          onMouseEnter={() => setHoveredGauge(true)}
          onMouseLeave={() => setHoveredGauge(false)}
        >
          <div
            className="relative shrink-0"
            style={{ width: GAUGE_SIZE, height: GAUGE_SIZE }}
          >
            <svg
              width={GAUGE_SIZE}
              height={GAUGE_SIZE}
              viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE}`}
              role="img"
              aria-label={`${activeScope.title}: bu hafta ${activeScope.currentAccuracy}%, o‘tgan haftaga nisbatan ${
                activeScope.delta > 0 ? `+${activeScope.delta}%` : `${activeScope.delta}%`
              }`}
              className="block overflow-visible"
            >
              <g
                ref={transitionNodeRef}
                transform={`translate(${GAUGE_CENTER}, ${GAUGE_CENTER})`}
              >
                {/* Outer Ring Background Track (Current Week) */}
                <path d={staticGaugeGeometry.outerBg} fill="#f1f5f9" />

                {/* Inner Ring Background Track (Previous Week Baseline) */}
                <path d={staticGaugeGeometry.innerBg} fill="#f8fafc" />

                {/* Stage 1 Animated Inner Ring: Previous Week Baseline */}
                <path
                  ref={innerArcRef}
                  fill="#94a3b8"
                  opacity={hoveredGauge ? 0.92 : 0.72}
                  className="transition-opacity duration-200"
                />

                {/* Stage 2 Animated Outer Ring: Current Week Accuracy */}
                <path
                  ref={outerArcRef}
                  fill={activeScope.isOverall ? '#0284c7' : activeScope.accentColor}
                  opacity={activeScope.delta !== 0 ? 0.85 : 0.96}
                />

                {/* Stage 2 Animated Delta Highlight Segment (Exact Week-over-Week Shift) */}
                <path
                  ref={deltaArcRef}
                  fill={deltaHighlightColor}
                  stroke="#ffffff"
                  strokeWidth={1.25}
                />

                {/* 80% Mastery Reference Tick */}
                <line
                  x1={staticGaugeGeometry.targetTick.x1}
                  y1={staticGaugeGeometry.targetTick.y1}
                  x2={staticGaugeGeometry.targetTick.x2}
                  y2={staticGaugeGeometry.targetTick.y2}
                  stroke="#0f172a"
                  strokeWidth={2}
                  strokeLinecap="round"
                  opacity={0.45}
                />
              </g>
            </svg>

            {/* Center Animated Tabular Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              <span className="font-display font-black text-3xl text-slate-900 leading-none tabular-nums">
                {displayAccuracy}%
              </span>
              <div className="mt-1">
                {renderDeltaBadge(displayDelta, '%', 'md')}
              </div>
              <span className="text-[10px] font-semibold text-slate-400 mt-0.5 tabular-nums">
                {data.isBaselineFallback ? ui.baselineShort : ui.prevShort}
                {displayPrevAccuracy}%
              </span>
            </div>
          </div>

          {/* Radial Legend, Context & Weekly Exercises Volume */}
          <div className="flex-1 w-full space-y-3 min-w-0">
            <div className="space-y-1 text-center sm:text-left lg:text-center xl:text-left">
              <div className="text-xs font-bold text-slate-900 truncate">
                {activeScope.title}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {activeScope.delta > 0
                  ? ui.deltaUp(activeScope.delta)
                  : activeScope.delta < 0
                  ? ui.deltaDown(activeScope.delta)
                  : ui.deltaSame}
              </p>
              {/* Unboxed Ring Key */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-2 pt-0.5 text-[10px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
                  <span>{ui.innerKey}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-700">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: deltaHighlightColor }}
                  />
                  <span>{ui.outerKey}</span>
                </span>
              </div>
            </div>

            {/* Weekly Exercises Volume Comparison */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-700">
                  {ui.weeklyExTitle}
                </span>
                {activeScope.exercisesDeltaPercent !== null ? (
                  renderDeltaBadge(activeScope.exercisesDeltaPercent, '%', 'sm')
                ) : (
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    +{activeScope.currentExercises} {ui.unitEx}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-slate-600 w-16 shrink-0">
                    {ui.thisWeek}
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-600 transition-all duration-300"
                      style={{ width: `${Math.max(6, currentExercisePct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-extrabold text-slate-900 w-11 text-right shrink-0">
                    {activeScope.currentExercises} {ui.unitEx}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-slate-400 w-16 shrink-0">
                    {data.isBaselineFallback ? ui.olderBar : ui.prevShortBar}
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-300 transition-all duration-300"
                      style={{
                        width: `${Math.max(
                          activeScope.previousExercises > 0 ? 6 : 0,
                          prevExercisePct
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 w-11 text-right shrink-0">
                    {activeScope.previousExercises} {ui.unitEx}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT ZONE: D3 Horizontal Dumbbell Growth Tracks per Phoneme Group */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                {ui.groupsHeading}
              </h4>
              <p className="text-[11px] text-slate-500">
                {ui.groupsSub}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
              {ui.targetLine}
            </span>
          </div>

          {/* Shared D3 Axis Header + 3 Dumbbell Rows */}
          <div className="space-y-2.5">
            {/* Axis ticks aligned with tracks */}
            <div className="hidden sm:grid sm:grid-cols-12 items-center gap-3">
              <div className="sm:col-span-4" />
              <div className="sm:col-span-5 relative h-4">
                <svg
                  width={trackContainerWidth}
                  height={16}
                  viewBox={`0 0 ${trackContainerWidth} 16`}
                  className="block w-full overflow-visible"
                  aria-hidden="true"
                >
                  {[0, 25, 50, 80, 100].map((tick) => (
                    <text
                      key={tick}
                      x={xTrackScale(tick)}
                      y={12}
                      textAnchor="middle"
                      fill={tick === MASTERY_TARGET ? '#059669' : '#94a3b8'}
                      fontSize={10}
                      fontWeight={tick === MASTERY_TARGET ? 700 : 600}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {tick}%
                    </text>
                  ))}
                </svg>
              </div>
              <div className="sm:col-span-3 text-right text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {ui.changeCol}
              </div>
            </div>

            {data.groups.map((group, groupIdx) => {
              const isSelected = selectedGroupId === group.id;
              const isHighlighted =
                isSelected || hoveredRowId === group.id || focusedGroupId === group.id;
              const prevX = xTrackScale(group.previousAccuracy);
              const currX = xTrackScale(group.currentAccuracy);
              const lineStart = Math.min(prevX, currX);
              const lineEnd = Math.max(prevX, currX);
              const segmentColor =
                group.delta > 0
                  ? '#10b981'
                  : group.delta < 0
                  ? '#f43f5e'
                  : '#94a3b8';

              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => {
                    setHoveredRowId(group.id);
                    onFocusGroup(group.id);
                  }}
                  onMouseLeave={() => {
                    setHoveredRowId(null);
                    onFocusGroup(selectedGroupId);
                  }}
                  onClick={() => handleRowSelect(group.id)}
                  className={`w-full text-left grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3 rounded-xl px-3 py-2.5 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50/70 border-sky-300'
                      : isHighlighted
                      ? 'bg-slate-50 border-slate-300'
                      : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/60'
                  }`}
                >
                  {/* Group Name */}
                  <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: group.color }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {group.label}
                        </div>
                        <div className="text-[10px] text-slate-500 tabular-nums">
                          {ui.exThisWeek(group.currentExercises)}
                        </div>
                      </div>
                    </div>

                    {/* Mobile inline delta readout */}
                    <div className="flex sm:hidden items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {group.previousAccuracy}% →{' '}
                        <strong className="text-slate-900">{group.currentAccuracy}%</strong>
                      </span>
                      {renderDeltaBadge(group.delta, '%', 'sm')}
                    </div>
                  </div>

                  {/* D3 Horizontal Dumbbell Growth Track */}
                  <div
                    ref={groupIdx === 0 ? tracksContainerRef : undefined}
                    className="sm:col-span-5 w-full"
                  >
                    <svg
                      width={trackContainerWidth}
                      height={24}
                      viewBox={`0 0 ${trackContainerWidth} 24`}
                      className="block w-full overflow-visible"
                      aria-hidden="true"
                    >
                      {/* Full 0-100% baseline track */}
                      <line
                        x1={xTrackScale(0)}
                        x2={xTrackScale(100)}
                        y1={12}
                        y2={12}
                        stroke="#e2e8f0"
                        strokeWidth={4}
                        strokeLinecap="round"
                      />

                      {/* 80% Mastery vertical guide */}
                      <line
                        x1={xTrackScale(MASTERY_TARGET)}
                        x2={xTrackScale(MASTERY_TARGET)}
                        y1={3}
                        y2={21}
                        stroke="#10b981"
                        strokeWidth={1.5}
                        strokeDasharray="2 2"
                        opacity={0.7}
                      />

                      {/* Week-over-Week Growth / Shift Connecting Segment */}
                      <line
                        x1={lineStart}
                        x2={lineEnd}
                        y1={12}
                        y2={12}
                        stroke={segmentColor}
                        strokeWidth={5}
                        strokeLinecap="round"
                      />

                      {/* Previous Week Anchor Dot */}
                      <circle
                        cx={prevX}
                        cy={12}
                        r={4.5}
                        fill="#ffffff"
                        stroke="#94a3b8"
                        strokeWidth={2}
                      />

                      {/* Current Week Prominent Dot */}
                      <circle
                        cx={currX}
                        cy={12}
                        r={isHighlighted ? 6.5 : 5.5}
                        fill={group.color}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>

                  {/* Desktop Right-Aligned Numeric Comparison */}
                  <div className="hidden sm:flex sm:col-span-3 items-center justify-end gap-2 tabular-nums">
                    <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                      {group.previousAccuracy}%→
                      <strong className="text-slate-900">{group.currentAccuracy}%</strong>
                    </span>
                    {renderDeltaBadge(group.delta, '%', 'sm')}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quiet Interactive Context Footer */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            {contextGroup ? (
              <div className="flex flex-wrap items-center gap-1.5 text-slate-700 font-medium tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <strong className="text-slate-900">{contextGroup.label}:</strong>
                <span>
                  {ui.fromTo(contextGroup.previousAccuracy, contextGroup.currentAccuracy)}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {ui.exCompare(contextGroup.previousExercises, contextGroup.currentExercises)}
                </span>
              </div>
            ) : (
              <span>
                {ui.footerNote}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
