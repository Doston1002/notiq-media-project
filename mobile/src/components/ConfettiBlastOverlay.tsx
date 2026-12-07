import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  View,
} from 'react-native';

interface ConfettiBlastOverlayProps {
  blastId: number;
}

interface ParticleSpec {
  id: number;
  originX: number;
  originY: number;
  dx: number;
  dy: number;
  width: number;
  height: number;
  color: string;
  isCircle: boolean;
  delay: number;
  duration: number;
  rotations: number;
}

const COLORS = ['#f59e0b', '#fbbf24', '#f97316', '#f43f5e', '#10b981', '#38bdf8', '#a855f7'];
const PARTICLE_COUNT = 36;

export const ConfettiBlastOverlay: React.FC<ConfettiBlastOverlayProps> = ({ blastId }) => {
  const [visible, setVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const anims = useRef<Animated.Value[]>(
    Array.from({ length: PARTICLE_COUNT }, () => new Animated.Value(0))
  ).current;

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

  const particles = useMemo<ParticleSpec[]>(() => {
    const { width, height } = Dimensions.get('window');
    return Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
      // Distribute across 3 cannons: Left (0..11), Right (12..23), Top-Center (24..35)
      const cannon = i < 12 ? 'left' : i < 24 ? 'right' : 'center';
      const localIdx = i % 12;
      const spreadFactor = (localIdx - 5.5) / 5.5;

      let originX = width * 0.5;
      let originY = height * 0.22;
      let dx = spreadFactor * width * 0.45;
      let dy = height * (0.45 + (localIdx % 4) * 0.09);
      let delay = 180 + (localIdx % 5) * 35;

      if (cannon === 'left') {
        originX = width * 0.08;
        originY = height * 0.68;
        dx = width * (0.28 + (localIdx % 5) * 0.12);
        dy = -height * (0.28 + (localIdx % 4) * 0.08);
        delay = (localIdx % 4) * 40;
      } else if (cannon === 'right') {
        originX = width * 0.92;
        originY = height * 0.68;
        dx = -width * (0.28 + (localIdx % 5) * 0.12);
        dy = -height * (0.28 + (localIdx % 4) * 0.08);
        delay = (localIdx % 4) * 40;
      }

      const isCircle = i % 3 === 0;
      return {
        id: i,
        originX,
        originY,
        dx,
        dy,
        width: isCircle ? 9 : 11,
        height: isCircle ? 9 : 6,
        color: COLORS[i % COLORS.length],
        isCircle,
        delay,
        duration: 1150 + (i % 5) * 140,
        rotations: (i % 2 === 0 ? 1 : -1) * (2 + (i % 3)),
      };
    });
  }, []);

  useEffect(() => {
    if (blastId <= 0 || reduceMotion) return;

    setVisible(true);
    anims.forEach((a) => a.setValue(0));

    const animations = anims.map((anim, idx) =>
      Animated.sequence([
        Animated.delay(particles[idx].delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: particles[idx].duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );

    const parallel = Animated.parallel(animations);
    parallel.start(({ finished }: { finished: boolean }) => {
      if (finished) {
        setVisible(false);
      }
    });

    return () => {
      parallel.stop();
    };
  }, [blastId, reduceMotion, anims, particles]);

  if (!visible || reduceMotion) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.overlay}>
      {particles.map((p, idx) => {
        const progress = anims[idx];
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, p.dx],
        });
        const translateY = progress.interpolate({
          inputRange: [0, 0.45, 1],
          outputRange: [0, p.dy, p.dy + 220],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.08, 0.78, 1],
          outputRange: [0, 1, 1, 0],
        });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', `${p.rotations * 360}deg`],
        });
        const scale = progress.interpolate({
          inputRange: [0, 0.2, 1],
          outputRange: [0.5, 1.15, 0.85],
        });

        return (
          <Animated.View
            key={p.id}
            style={{
              position: 'absolute',
              left: p.originX,
              top: p.originY,
              width: p.width,
              height: p.height,
              borderRadius: p.isCircle ? p.width / 2 : 2,
              backgroundColor: p.color,
              opacity,
              transform: [{ translateX }, { translateY }, { rotate }, { scale }],
            }}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
    elevation: 999,
  },
});
