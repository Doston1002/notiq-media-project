import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Stop } from 'react-native-svg';
import { Star } from 'lucide-react-native';
import { triggerGoalRingHaptic } from '../services/hapticsService';

export interface DailyGoalRingProps {
  completed: number;
  goal?: number;
  size?: number;
  surface?: 'gradient' | 'light';
  accessibilityLabel?: string;
  actionHint?: string;
  onPress?: () => void;
}

export const DailyGoalRing: React.FC<DailyGoalRingProps> = ({
  completed,
  goal = 3,
  size = 104,
  surface = 'gradient',
  accessibilityLabel,
  actionHint,
  onPress,
}) => {
  const uid = useId().replace(/:/g, '');
  const safeGoal = Math.max(1, Math.round(goal));
  const safeCompleted = Math.max(0, Math.round(completed));
  const clampedCompleted = Math.min(safeGoal, safeCompleted);
  const isComplete = safeCompleted >= safeGoal;
  const isGoalPending = safeCompleted < safeGoal;

  const [reduceMotion, setReduceMotion] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const breatheAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled: boolean) => {
        if (mounted) setReduceMotion(Boolean(enabled));
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled: boolean) => {
      setReduceMotion(Boolean(enabled));
    });

    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  // Celebratory golden star glow loop when 3/3 goal is achieved
  useEffect(() => {
    if (!isComplete || reduceMotion) {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [isComplete, reduceMotion, pulseAnim]);

  // Subtle breathing nudge animation strictly while todayExercisesDone < dailyGoal
  // Stops completely once goal is reached, on press, or when reduced motion is enabled
  useEffect(() => {
    const shouldBreathe = isGoalPending && Boolean(onPress) && !reduceMotion && !isPressed;
    if (!shouldBreathe) {
      breatheAnim.stopAnimation();
      Animated.timing(breatheAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }).start();
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(breatheAnim, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => {
      loop.stop();
    };
  }, [isGoalPending, onPress, reduceMotion, isPressed, breatheAnim]);

  const handlePressIn = () => {
    if (!onPress) return;
    setIsPressed(true);
    if (reduceMotion) return;
    Animated.timing(pressScale, {
      toValue: 0.95,
      duration: 110,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (!onPress) return;
    setIsPressed(false);
    if (reduceMotion) return;
    Animated.timing(pressScale, {
      toValue: 1,
      duration: 140,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (!onPress) return;
    void triggerGoalRingHaptic(isComplete ? 'success' : 'light');
    onPress();
  };

  const strokeWidth = Math.max(7, Math.round(size * 0.088));
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 4;
  const circumference = 2 * Math.PI * radius;

  // 3 distinct arc segments separated by crisp 14° gaps, starting at 12 o'clock (-90°)
  const segmentCount = Math.min(Math.max(safeGoal, 1), 6);
  const gapDegrees = segmentCount === 3 ? 14 : 10;
  const stepDegrees = 360 / segmentCount;
  const arcDegrees = Math.max(8, stepDegrees - gapDegrees);
  const arcLength = circumference * (arcDegrees / 360);

  const filledSegments =
    safeGoal === segmentCount
      ? clampedCompleted
      : Math.floor((clampedCompleted / safeGoal) * segmentCount);

  const trackColor =
    surface === 'gradient' ? 'rgba(255, 255, 255, 0.24)' : 'rgba(245, 158, 11, 0.18)';

  const gradId = `dailyGoalRingGrad-${uid}`;
  const glowOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.72],
  });
  const glowScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1.07],
  });

  const breatheScale = breatheAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.035],
  });
  const breatheHaloOpacity = breatheAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.22, 0.54],
  });
  const breatheHaloScale = breatheAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1.09],
  });

  const showBreathingHalo = isGoalPending && Boolean(onPress) && !reduceMotion;

  const starSize = Math.max(15, Math.round(size * 0.165));
  const countFontSize = Math.max(16, Math.round(size * 0.19));
  const denomFontSize = Math.max(11, Math.round(size * 0.125));

  const ringContent = (
    <Animated.View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          transform: [{ scale: pressScale }],
        },
      ]}
    >
      {/* Subtle breathing halo nudge while daily goal is incomplete (stops at 3/3) */}
      {showBreathingHalo && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glowAura,
            {
              width: size + 8,
              height: size + 8,
              borderRadius: (size + 8) / 2,
              backgroundColor:
                surface === 'gradient'
                  ? 'rgba(255, 255, 255, 0.26)'
                  : 'rgba(245, 158, 11, 0.24)',
              opacity: breatheHaloOpacity,
              transform: [{ scale: breatheHaloScale }],
            },
          ]}
        />
      )}

      {/* Golden star halo when 3/3 goal is achieved */}
      {isComplete && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glowAura,
            {
              width: size + 8,
              height: size + 8,
              borderRadius: (size + 8) / 2,
              backgroundColor:
                surface === 'gradient'
                  ? 'rgba(254, 240, 138, 0.32)'
                  : 'rgba(251, 191, 36, 0.28)',
              opacity: reduceMotion ? 0.55 : glowOpacity,
              transform: [{ scale: reduceMotion ? 1 : glowScale }],
            },
          ]}
        />
      )}

      <Animated.View
        style={[
          styles.wrapper,
          {
            width: size,
            height: size,
            transform: [{ scale: showBreathingHalo ? breatheScale : 1 }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              {surface === 'gradient' ? (
                <>
                  <Stop offset="0%" stopColor={isComplete ? '#fef08a' : '#ffffff'} />
                  <Stop offset="100%" stopColor={isComplete ? '#fde047' : '#fef3c7'} />
                </>
              ) : (
                <>
                  <Stop offset="0%" stopColor={isComplete ? '#f59e0b' : '#fb923c'} />
                  <Stop offset="100%" stopColor={isComplete ? '#eab308' : '#f59e0b'} />
                </>
              )}
            </LinearGradient>
          </Defs>

          {Array.from({ length: segmentCount }).map((_, idx) => {
            const startAngle = -90 + idx * stepDegrees + gapDegrees / 2;
            const isFilled = idx < filledSegments;

            return (
              <G key={idx} rotation={startAngle} origin={`${center}, ${center}`}>
                {/* Background Track Arc */}
                <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={trackColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={`${arcLength} ${circumference}`}
                />

                {/* Active Progress Arc */}
                {isFilled && (
                  <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${circumference}`}
                  />
                )}
              </G>
            );
          })}
        </Svg>

        {/* Center Star + Tabular Count */}
        <View pointerEvents="none" style={styles.centerOverlay}>
          <Star
            size={starSize}
            color={
              surface === 'gradient'
                ? isComplete
                  ? '#fef08a'
                  : 'rgba(255, 255, 255, 0.9)'
                : isComplete
                  ? '#f59e0b'
                  : '#fbbf24'
            }
            fill={
              isComplete
                ? surface === 'gradient'
                  ? '#fef08a'
                  : '#f59e0b'
                : 'transparent'
            }
          />

          <View style={styles.countRow}>
            <Text
              style={[
                styles.countValue,
                {
                  fontSize: countFontSize,
                  color: surface === 'gradient' ? '#ffffff' : '#0f172a',
                },
              ]}
            >
              {clampedCompleted}
            </Text>
            <Text
              style={[
                styles.countDenom,
                {
                  fontSize: denomFontSize,
                  color:
                    surface === 'gradient'
                      ? 'rgba(255, 255, 255, 0.82)'
                      : '#64748b',
                },
              ]}
            >
              /{safeGoal}
            </Text>
          </View>

          {actionHint ? (
            <Text
              numberOfLines={1}
              style={[
                styles.hintText,
                {
                  color:
                    surface === 'gradient'
                      ? isComplete
                        ? '#fef08a'
                        : 'rgba(255, 255, 255, 0.92)'
                      : isComplete
                        ? '#b45309'
                        : '#ea580c',
                },
              ]}
            >
              {actionHint}
            </Text>
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );

  if (!onPress) {
    return (
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={accessibilityLabel || `${clampedCompleted} / ${safeGoal}`}
        accessibilityValue={{ min: 0, max: safeGoal, now: clampedCompleted }}
      >
        {ringContent}
      </View>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || `${clampedCompleted} / ${safeGoal}`}
      accessibilityValue={{ min: 0, max: safeGoal, now: clampedCompleted }}
      style={styles.pressable}
    >
      {ringContent}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 88,
    minHeight: 88,
  },
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowAura: {
    position: 'absolute',
  },
  centerOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 1,
  },
  countValue: {
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    lineHeight: 22,
  },
  countDenom: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginLeft: 1,
  },
  hintText: {
    fontSize: 9.5,
    fontWeight: '800',
    marginTop: 1,
    letterSpacing: 0.2,
  },
});
