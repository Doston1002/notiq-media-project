import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

interface SkeletonBlockProps {
  width?: number | `${number}%`;
  height: number;
  radius?: number;
  className?: string;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
  width = '100%',
  height,
  radius = 12,
  className = '',
}) => {
  const [reduceMotion, setReduceMotion] = useState(false);
  const pulse = useRef(new Animated.Value(0.45)).current;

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
      pulse.setValue(0.6);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.95,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.42,
          duration: 750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduceMotion]);

  return (
    <Animated.View
      className={className}
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: '#e2e8f0',
        opacity: pulse,
      }}
    />
  );
};

export const DashboardSkeleton: React.FC = () => (
  <View className="p-4 gap-4" accessibilityRole="progressbar">
    <View className="bg-white rounded-3xl p-4 border border-slate-200/80 gap-3">
      <View className="flex-row items-center gap-3">
        <SkeletonBlock width={48} height={48} radius={16} />
        <View className="flex-1 gap-2">
          <SkeletonBlock width="62%" height={16} radius={8} />
          <SkeletonBlock width="42%" height={12} radius={6} />
        </View>
      </View>
      <View className="flex-row gap-2.5 mt-1">
        <View className="flex-1">
          <SkeletonBlock height={68} radius={18} />
        </View>
        <View className="flex-1">
          <SkeletonBlock height={68} radius={18} />
        </View>
      </View>
    </View>

    {[1, 2, 3].map((i) => (
      <View key={i} className="bg-white rounded-3xl p-4 border border-slate-200/80 gap-2.5">
        <View className="flex-row items-center justify-between">
          <SkeletonBlock width="55%" height={15} radius={8} />
          <SkeletonBlock width={64} height={22} radius={8} />
        </View>
        <SkeletonBlock width="88%" height={12} radius={6} />
        <SkeletonBlock width="70%" height={12} radius={6} />
      </View>
    ))}
  </View>
);

export const ChatRoomsSkeleton: React.FC = () => (
  <View className="p-3 gap-2.5" accessibilityRole="progressbar">
    {[1, 2, 3, 4].map((i) => (
      <View
        key={i}
        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 flex-row items-center gap-3"
      >
        <SkeletonBlock width={44} height={44} radius={16} />
        <View className="flex-1 gap-2">
          <View className="flex-row justify-between items-center">
            <SkeletonBlock width="48%" height={14} radius={7} />
            <SkeletonBlock width={36} height={10} radius={5} />
          </View>
          <SkeletonBlock width="34%" height={11} radius={6} />
          <SkeletonBlock width="78%" height={11} radius={6} />
        </View>
      </View>
    ))}
  </View>
);

export const ChatMessagesSkeleton: React.FC = () => (
  <View className="p-4 gap-3" accessibilityRole="progressbar">
    <View className="items-start">
      <SkeletonBlock width="72%" height={54} radius={18} />
    </View>
    <View className="items-end">
      <SkeletonBlock width="64%" height={46} radius={18} />
    </View>
    <View className="items-start">
      <SkeletonBlock width="78%" height={64} radius={18} />
    </View>
    <View className="items-end">
      <SkeletonBlock width="56%" height={44} radius={18} />
    </View>
  </View>
);

export const Plan14DaySkeleton: React.FC = () => (
  <View className="p-4 gap-4" accessibilityRole="progressbar">
    <View className="bg-white rounded-3xl p-4 border border-slate-200/80 gap-2.5">
      <SkeletonBlock width="65%" height={18} radius={8} />
      <SkeletonBlock width="92%" height={12} radius={6} />
      <SkeletonBlock width="75%" height={12} radius={6} />
    </View>
    <View className="flex-row flex-wrap gap-2">
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <SkeletonBlock key={i} width={64} height={54} radius={14} />
      ))}
    </View>
    {[1, 2].map((i) => (
      <View key={i} className="bg-white rounded-2xl p-4 border border-slate-200/80 gap-2">
        <SkeletonBlock width="60%" height={14} radius={7} />
        <SkeletonBlock width="90%" height={12} radius={6} />
      </View>
    ))}
  </View>
);

export const ResultsSkeleton: React.FC = () => (
  <View className="p-4 gap-4" accessibilityRole="progressbar">
    <View className="flex-row gap-3">
      <View className="flex-1 bg-white rounded-3xl p-4 border border-slate-200/80 gap-2">
        <SkeletonBlock width="50%" height={12} radius={6} />
        <SkeletonBlock width="70%" height={28} radius={8} />
      </View>
      <View className="flex-1 bg-white rounded-3xl p-4 border border-slate-200/80 gap-2">
        <SkeletonBlock width="50%" height={12} radius={6} />
        <SkeletonBlock width="70%" height={28} radius={8} />
      </View>
    </View>
    <View className="flex-row flex-wrap gap-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <View
          key={i}
          style={{ width: '47%' }}
          className="bg-white rounded-2xl p-3.5 border border-slate-200/80 gap-2"
        >
          <SkeletonBlock width={36} height={36} radius={12} />
          <SkeletonBlock width="60%" height={14} radius={6} />
          <SkeletonBlock width="100%" height={8} radius={4} />
        </View>
      ))}
    </View>
  </View>
);
