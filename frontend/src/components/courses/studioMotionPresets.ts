/**
 * Balanced, smooth spring physics presets for Teacher Studio drag-and-drop,
 * collapsible analytics panels, and the Student Preview Modal.
 * All presets target compositor-friendly transforms & opacity and pair cleanly
 * with <MotionConfig reducedMotion="user">.
 */

export const SPRING_LAYOUT = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_MODAL = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
  mass: 0.85,
};

export const SPRING_PANEL = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const SPRING_GHOST = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 34,
  mass: 0.6,
};

export const SPRING_INSERTION = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 30,
  mass: 0.65,
};

export const BACKDROP_TRANSITION = {
  duration: 0.18,
  ease: [0.16, 1, 0.3, 1] as const,
};
