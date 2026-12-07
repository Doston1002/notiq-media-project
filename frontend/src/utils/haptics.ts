export type HapticFeedbackType = 'light' | 'success';

/**
 * Triggers subtle tactile feedback on supported browsers via the Web Vibration API.
 * Gracefully no-ops on desktop browsers or platforms without vibration support.
 */
export function triggerWebHaptic(type: HapticFeedbackType = 'light'): void {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      return;
    }

    if (type === 'success') {
      // Celebratory double pulse when the 3/3 daily goal is reached
      navigator.vibrate([18, 45, 28]);
    } else {
      // Crisp, gentle tap while daily exercises are still in progress
      navigator.vibrate(14);
    }
  } catch {
    // Ignore unsupported or blocked vibration calls silently
  }
}
