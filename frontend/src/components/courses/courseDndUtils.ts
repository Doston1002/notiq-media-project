'use client';

import type { CourseLessonRecord, CourseModuleRecord } from '../../services/coursesApi';

export type DropPosition = 'before' | 'after';

export type CourseDragPayload =
  | { kind: 'module'; moduleId: string }
  | { kind: 'lesson'; sourceModuleId: string; lessonId: string };

export type CourseDropTarget =
  | { kind: 'module'; targetModuleId: string; position?: DropPosition }
  | { kind: 'lesson'; targetModuleId: string; targetLessonId: string; position?: DropPosition }
  | { kind: 'module-end'; targetModuleId: string };

export type InsertionDropTarget =
  | { kind: 'module'; targetModuleId: string; position: DropPosition }
  | { kind: 'lesson'; targetModuleId: string; targetLessonId: string; position: DropPosition }
  | { kind: 'module-end'; targetModuleId: string };

export const COURSE_DND_MIME = 'application/x-notiq-course-dnd';

export function serializeCourseDragPayload(payload: CourseDragPayload): string {
  return JSON.stringify(payload);
}

export function parseCourseDragPayload(raw: string): CourseDragPayload | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.kind === 'module' && typeof parsed.moduleId === 'string') {
      return { kind: 'module', moduleId: parsed.moduleId };
    }
    if (
      parsed?.kind === 'lesson' &&
      typeof parsed.sourceModuleId === 'string' &&
      typeof parsed.lessonId === 'string'
    ) {
      return {
        kind: 'lesson',
        sourceModuleId: parsed.sourceModuleId,
        lessonId: parsed.lessonId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function reindexCourseModules(modules: CourseModuleRecord[]): CourseModuleRecord[] {
  return modules.map((mod, mIdx) => ({
    ...mod,
    order: mIdx,
    lessons: mod.lessons.map((les, lIdx) => ({
      ...les,
      order: lIdx,
    })),
  }));
}

export function reorderModulesWithPosition(
  modules: CourseModuleRecord[],
  draggedModuleId: string,
  targetModuleId: string,
  position: DropPosition
): CourseModuleRecord[] {
  if (draggedModuleId === targetModuleId) return modules;
  const fromIdx = modules.findIndex((m) => m.id === draggedModuleId);
  if (fromIdx < 0) return modules;

  const next = [...modules];
  const [moved] = next.splice(fromIdx, 1);
  const targetIdxAfterRemoval = next.findIndex((m) => m.id === targetModuleId);
  if (targetIdxAfterRemoval < 0) return modules;

  const insertAt = position === 'after' ? targetIdxAfterRemoval + 1 : targetIdxAfterRemoval;
  next.splice(insertAt, 0, moved);

  const unchanged = next.every((m, idx) => m.id === modules[idx]?.id);
  if (unchanged) return modules;
  return reindexCourseModules(next);
}

export function reorderModulesById(
  modules: CourseModuleRecord[],
  draggedModuleId: string,
  targetModuleId: string
): CourseModuleRecord[] {
  const fromIdx = modules.findIndex((m) => m.id === draggedModuleId);
  const toIdx = modules.findIndex((m) => m.id === targetModuleId);
  if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return modules;
  return reorderModulesWithPosition(
    modules,
    draggedModuleId,
    targetModuleId,
    fromIdx < toIdx ? 'after' : 'before'
  );
}

/**
 * Moves one or multiple lessons (preserving their relative curriculum order)
 * to an exact before/after position inside any module, or to the end of a module.
 */
export function moveLessonsWithPosition(
  modules: CourseModuleRecord[],
  lessonIds: string[],
  targetModuleId: string,
  targetLessonId?: string,
  position: DropPosition = 'before'
): CourseModuleRecord[] {
  const uniqueIds = new Set(lessonIds);
  if (uniqueIds.size === 0) return modules;
  if (targetLessonId && uniqueIds.has(targetLessonId)) return modules;

  const targetExists = modules.some((m) => m.id === targetModuleId);
  if (!targetExists) return modules;

  // Collect moving lessons in their original curriculum order
  const extracted: CourseLessonRecord[] = [];
  for (const mod of modules) {
    for (const les of mod.lessons) {
      if (uniqueIds.has(les.id)) {
        extracted.push(les);
      }
    }
  }
  if (extracted.length === 0) return modules;

  // Remove extracted lessons from all modules, then insert at exact target position
  const nextModules = modules.map((mod) => {
    const remaining = mod.lessons.filter((l) => !uniqueIds.has(l.id));
    if (mod.id !== targetModuleId) {
      return { ...mod, lessons: remaining };
    }

    const updatedLessons = [...remaining];
    if (!targetLessonId) {
      updatedLessons.push(...extracted);
    } else {
      const targetIdx = updatedLessons.findIndex((l) => l.id === targetLessonId);
      if (targetIdx < 0) {
        updatedLessons.push(...extracted);
      } else {
        const insertAt = position === 'after' ? targetIdx + 1 : targetIdx;
        updatedLessons.splice(insertAt, 0, ...extracted);
      }
    }

    return { ...mod, lessons: updatedLessons };
  });

  // Check if order actually changed
  const prevSig = modules.map((m) => `${m.id}:${m.lessons.map((l) => l.id).join(',')}`).join('|');
  const nextSig = nextModules
    .map((m) => `${m.id}:${m.lessons.map((l) => l.id).join(',')}`)
    .join('|');
  if (prevSig === nextSig) return modules;

  return reindexCourseModules(nextModules);
}

export function moveLessonById(
  modules: CourseModuleRecord[],
  sourceModuleId: string,
  lessonId: string,
  targetModuleId: string,
  targetLessonId?: string
): CourseModuleRecord[] {
  if (sourceModuleId === targetModuleId && targetLessonId === lessonId) {
    return modules;
  }
  let pos: DropPosition = 'before';
  if (sourceModuleId === targetModuleId && targetLessonId) {
    const mod = modules.find((m) => m.id === sourceModuleId);
    if (mod) {
      const fromIdx = mod.lessons.findIndex((l) => l.id === lessonId);
      const toIdx = mod.lessons.findIndex((l) => l.id === targetLessonId);
      if (fromIdx >= 0 && toIdx >= 0 && fromIdx < toIdx) {
        pos = 'after';
      }
    }
  }
  return moveLessonsWithPosition(modules, [lessonId], targetModuleId, targetLessonId, pos);
}
