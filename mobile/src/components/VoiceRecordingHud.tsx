import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, Text, View } from 'react-native';
import { AlertTriangle, Pause, Play, Square, Trash2 } from 'lucide-react-native';

export interface VoiceRecordingHudLabels {
  recording: string;
  paused: string;
  cancel: string;
  pause: string;
  resume: string;
  stop: string;
  remainingWarning: (remainingSec: number) => string;
}

export interface VoiceRecordingHudProps {
  elapsedMs: number;
  maxDurationSec: number;
  warningThresholdSec?: number;
  isPaused: boolean;
  meteringLevels: number[];
  labels: VoiceRecordingHudLabels;
  onCancel: () => void;
  onTogglePause: () => void;
  onStop: () => void;
}

export function formatStopwatchMMSS(totalMs: number): string {
  const safeSec = Math.max(0, Math.floor(totalMs / 1000));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const WAVE_BAR_COUNT = 24;

export const VoiceRecordingHud: React.FC<VoiceRecordingHudProps> = ({
  elapsedMs,
  maxDurationSec,
  warningThresholdSec = 10,
  isPaused,
  meteringLevels,
  labels,
  onCancel,
  onTogglePause,
  onStop,
}) => {
  const [reduceMotion, setReduceMotion] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(Boolean(enabled));
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled) => {
      if (mounted) setReduceMotion(Boolean(enabled));
    });

    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    if (isPaused || reduceMotion) {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 520,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 520,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [isPaused, reduceMotion, pulseAnim]);

  const maxMs = Math.max(1000, maxDurationSec * 1000);
  const clampedMs = Math.max(0, Math.min(maxMs, elapsedMs));
  const elapsedSec = Math.floor(clampedMs / 1000);
  const remainingSec = Math.max(0, maxDurationSec - elapsedSec);
  const isWarning = remainingSec <= warningThresholdSec;
  const isCriticalWarning = isWarning && !isPaused;
  const progressPct = Math.max(0, Math.min(100, (clampedMs / maxMs) * 100));

  // Normalize waveform bar array to exact WAVE_BAR_COUNT
  const bars: number[] = [];
  const startIdx = Math.max(0, meteringLevels.length - WAVE_BAR_COUNT);
  const padCount = Math.max(0, WAVE_BAR_COUNT - meteringLevels.length);
  for (let i = 0; i < padCount; i++) {
    bars.push(0.1);
  }
  for (let i = startIdx; i < meteringLevels.length; i++) {
    bars.push(meteringLevels[i]);
  }

  // Semantic state colors (paired with explicit status & warning text — never hue-only)
  const containerBg = isCriticalWarning
    ? '#FFF1F2'
    : isPaused
      ? '#FFFBEB'
      : '#F0FDF4';
  const containerBorder = isCriticalWarning
    ? '#FDA4AF'
    : isPaused
      ? '#FCD34D'
      : '#86EFAC';
  const progressColor = isCriticalWarning
    ? '#DC2626'
    : isPaused
      ? '#D97706'
      : '#059669';
  const progressTrackBg = isCriticalWarning
    ? '#FECDD3'
    : isPaused
      ? '#FDE68A'
      : '#DCFCE7';
  const waveBarColor = isCriticalWarning
    ? '#E11D48'
    : isPaused
      ? '#CBD5E1'
      : '#10B981';
  const timerPrimaryColor = isCriticalWarning
    ? '#B91C1C'
    : isPaused
      ? '#92400E'
      : '#0F172A';

  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      style={{
        backgroundColor: containerBg,
        borderColor: containerBorder,
        borderWidth: 1,
        borderRadius: 18,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 10,
      }}
    >
      {/* Top Row: Live Status / Warning Text + Tabular Stopwatch (00:12 / 01:00) */}
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-2 flex-1 min-w-0">
          {isCriticalWarning ? (
            <AlertTriangle size={15} color="#DC2626" />
          ) : (
            <Animated.View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: isPaused ? '#D97706' : '#EF4444',
                opacity: isPaused ? 1 : pulseAnim,
              }}
            />
          )}

          <Text
            numberOfLines={1}
            style={{
              color: isCriticalWarning ? '#B91C1C' : isPaused ? '#92400E' : '#065F46',
            }}
            className="text-xs font-extrabold flex-shrink"
          >
            {isPaused
              ? labels.paused
              : isCriticalWarning
                ? labels.remainingWarning(remainingSec)
                : labels.recording}
          </Text>
        </View>

        <View className="flex-row items-baseline gap-1">
          <Text
            style={{
              fontVariant: ['tabular-nums'],
              color: timerPrimaryColor,
            }}
            className="text-base font-extrabold tracking-tight"
          >
            {formatStopwatchMMSS(clampedMs)}
          </Text>
          <Text
            style={{ fontVariant: ['tabular-nums'] }}
            className="text-xs font-bold text-slate-500"
          >
            / {formatStopwatchMMSS(maxMs)}
          </Text>
        </View>
      </View>

      {/* Middle Section: Live Audio Metering Waveform + Progress Track */}
      <View style={{ gap: 8 }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            height: 30,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 4,
          }}
        >
          {bars.map((rawLevel, idx) => {
            const safeLevel = Math.max(0.08, Math.min(1, rawLevel || 0.08));
            const height = isPaused
              ? Math.max(4, Math.round(safeLevel * 12))
              : Math.max(5, Math.round(safeLevel * 28));
            const isRecent = idx >= bars.length - 6;
            return (
              <View
                key={idx}
                style={{
                  width: 4,
                  height,
                  borderRadius: 99,
                  backgroundColor: waveBarColor,
                  opacity: isPaused ? 0.55 : isRecent ? 1 : 0.72,
                }}
              />
            );
          })}
        </View>

        {/* Progress Bar */}
        <View
          style={{
            height: 6,
            borderRadius: 99,
            backgroundColor: progressTrackBg,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              width: `${progressPct}%`,
              height: '100%',
              borderRadius: 99,
              backgroundColor: progressColor,
            }}
          />
        </View>
      </View>

      {/* Bottom Row: Ergonomic >= 44x44px Thumb-Zone Controls */}
      <View className="flex-row items-center gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={labels.cancel}
          onPress={onCancel}
          className="w-11 h-11 rounded-xl bg-white border border-rose-200 items-center justify-center"
        >
          <Trash2 size={18} color="#E11D48" />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPaused ? labels.resume : labels.pause}
          onPress={onTogglePause}
          className={`flex-1 min-h-[44px] px-3 rounded-xl flex-row items-center justify-center gap-1.5 border ${
            isPaused
              ? 'bg-amber-500 border-amber-500'
              : 'bg-white border-slate-300'
          }`}
        >
          {isPaused ? (
            <Play size={15} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <Pause size={15} color="#334155" />
          )}
          <Text
            className={`text-xs font-extrabold ${
              isPaused ? 'text-white' : 'text-slate-800'
            }`}
          >
            {isPaused ? labels.resume : labels.pause}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={labels.stop}
          onPress={onStop}
          style={{
            backgroundColor: isCriticalWarning ? '#DC2626' : '#EA580C',
          }}
          className="min-h-[44px] px-4 rounded-xl flex-row items-center justify-center gap-1.5"
        >
          <Square size={13} color="#FFFFFF" fill="#FFFFFF" />
          <Text className="text-xs font-extrabold text-white">{labels.stop}</Text>
        </Pressable>
      </View>
    </View>
  );
};
