import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MessageCircle } from 'lucide-react-native';
import { useMobileLang } from '../i18n';

interface NotiqVoiceWaveLoaderProps {
  variant?: 'splash' | 'card' | 'inline';
  label?: string;
  sublabel?: string;
  accent?: 'brand' | 'ai' | 'emerald';
}

const BAR_COLORS: Record<'brand' | 'ai' | 'emerald', string[]> = {
  brand: ['#f59e0b', '#ea580c', '#e11d48', '#f59e0b', '#059669'],
  ai: ['#4f46e5', '#6366f1', '#8b5cf6', '#0ea5e9', '#4f46e5'],
  emerald: ['#10b981', '#059669', '#0d9488', '#10b981', '#f59e0b'],
};

const BAR_HEIGHTS = [18, 30, 38, 28, 20];

export const NotiqVoiceWaveLoader: React.FC<NotiqVoiceWaveLoaderProps> = ({
  variant = 'card',
  label,
  sublabel,
  accent = 'brand',
}) => {
  const { dict } = useMobileLang();
  const [reduceMotion, setReduceMotion] = useState(false);

  const barAnims = useRef(BAR_HEIGHTS.map(() => new Animated.Value(0.35))).current;
  const ringAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) setReduceMotion(Boolean(enabled));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      barAnims.forEach((v) => v.setValue(0.75));
      ringAnim.setValue(0.5);
      return;
    }

    const barLoops = barAnims.map((anim, idx) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(idx * 95),
          Animated.timing(anim, {
            toValue: 1,
            duration: 360 + (idx % 2) * 80,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.28,
            duration: 360 + (idx % 2) * 80,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      )
    );

    const ringLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ringAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ])
    );

    barLoops.forEach((l) => l.start());
    if (variant === 'splash') ringLoop.start();

    return () => {
      barLoops.forEach((l) => l.stop());
      ringLoop.stop();
    };
  }, [barAnims, ringAnim, reduceMotion, variant]);

  const colors = BAR_COLORS[accent];
  const scaleFactor = variant === 'inline' ? 0.55 : variant === 'card' ? 0.8 : 1;

  if (variant === 'inline') {
    return (
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label || dict.loadingData}
        className="flex-row items-center gap-2.5 py-1"
      >
        <View className="flex-row items-center gap-1" style={{ height: 22 }}>
          {barAnims.map((anim, idx) => (
            <Animated.View
              key={idx}
              style={{
                width: 3.5,
                height: Math.round(BAR_HEIGHTS[idx] * scaleFactor),
                borderRadius: 99,
                backgroundColor: colors[idx],
                transform: [{ scaleY: anim }],
              }}
            />
          ))}
        </View>
        {label ? <Text className="text-xs font-bold text-slate-600">{label}</Text> : null}
      </View>
    );
  }

  if (variant === 'card') {
    return (
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label || dict.loadingData}
        className="bg-white border border-amber-200/80 rounded-3xl px-5 py-6 items-center justify-center"
      >
        <View className="flex-row items-center gap-1.5 mb-3" style={{ height: 34 }}>
          {barAnims.map((anim, idx) => (
            <Animated.View
              key={idx}
              style={{
                width: 5,
                height: Math.round(BAR_HEIGHTS[idx] * scaleFactor),
                borderRadius: 99,
                backgroundColor: colors[idx],
                transform: [{ scaleY: anim }],
              }}
            />
          ))}
        </View>
        <Text className="text-sm font-extrabold text-slate-800 text-center">
          {label || dict.loadingData}
        </Text>
        {sublabel ? (
          <Text className="text-xs text-slate-500 text-center mt-1">{sublabel}</Text>
        ) : null}
      </View>
    );
  }

  // Full-screen brand boot splash
  const ringScale = ringAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1.55],
  });
  const ringOpacity = ringAnim.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.45, 0.15, 0],
  });

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label || dict.loadingApp}
      style={{ backgroundColor: '#FFFDF7' }}
      className="flex-1 items-center justify-center px-6"
    >
      <View className="items-center justify-center mb-6" style={{ width: 112, height: 112 }}>
        <Animated.View
          style={{
            position: 'absolute',
            width: 84,
            height: 84,
            borderRadius: 28,
            borderWidth: 2,
            borderColor: '#f59e0b',
            opacity: ringOpacity,
            transform: [{ scale: ringScale }],
          }}
        />
        <LinearGradient
          colors={['#f59e0b', '#ea580c', '#e11d48']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 74,
            height: 74,
            borderRadius: 24,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#ea580c',
            shadowOpacity: 0.25,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 6 },
            elevation: 6,
          }}
        >
          <MessageCircle size={36} color="#ffffff" strokeWidth={2.5} />
        </LinearGradient>
      </View>

      <Text className="text-2xl font-extrabold text-slate-900 tracking-tight">
        Notiq<Text className="text-orange-600">-Kids</Text>
      </Text>
      <Text className="text-xs font-semibold text-amber-800/80 mt-1 mb-6 text-center">
        {sublabel || dict.tagline}
      </Text>

      <View className="flex-row items-center gap-2 mb-4" style={{ height: 42 }}>
        {barAnims.map((anim, idx) => (
          <Animated.View
            key={idx}
            style={{
              width: 6,
              height: BAR_HEIGHTS[idx],
              borderRadius: 99,
              backgroundColor: colors[idx],
              transform: [{ scaleY: anim }],
            }}
          />
        ))}
      </View>

      <Text className="text-xs font-bold text-slate-500">{label || dict.loadingApp}</Text>
    </View>
  );
};

export const TopTransitionBar: React.FC<{ triggerKey: string }> = ({ triggerKey }) => {
  const progress = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0.15);
    opacity.setValue(1);
    const anim = Animated.sequence([
      Animated.timing(progress, {
        toValue: 1,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [triggerKey, progress, opacity]);

  return (
    <View className="w-full h-[3px] overflow-hidden bg-transparent pointer-events-none">
      <Animated.View
        style={{
          height: 3,
          width: '100%',
          backgroundColor: '#ea580c',
          opacity,
          transform: [{ scaleX: progress }],
        }}
      />
    </View>
  );
};
