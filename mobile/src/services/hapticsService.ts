import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

export type MobileHapticType = 'light' | 'success';

/**
 * Triggers native tactile feedback via Expo Haptics (Taptic Engine on iOS /
 * native haptic motor on Android), with a safe Vibration fallback on Android
 * and graceful no-op on unsupported platforms.
 */
export async function triggerGoalRingHaptic(
  type: MobileHapticType = 'light'
): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(type === 'success' ? [18, 45, 28] : 14);
      }
    } catch {
      // ignore unsupported web vibration
    }
    return;
  }

  try {
    if (type === 'success') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Graceful fallback if native haptics module is unavailable
    try {
      if (Platform.OS === 'android') {
        Vibration.vibrate(type === 'success' ? [0, 18, 45, 28] : 14);
      }
    } catch {
      // ignore
    }
  }
}
