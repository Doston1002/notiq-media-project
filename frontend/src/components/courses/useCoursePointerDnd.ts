'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { InsertionDropTarget } from './courseDndUtils';

export interface ActivePointerDrag {
  kind: 'module' | 'lesson';
  moduleId: string;
  lessonIds: string[];
  label: string;
  x: number;
  y: number;
}

interface PendingDrag {
  kind: 'module' | 'lesson';
  moduleId: string;
  lessonIds: string[];
  label: string;
  startX: number;
  startY: number;
  pointerId: number;
}

interface UseCoursePointerDndOptions {
  scopeId: string;
  onDrop: (drag: ActivePointerDrag, target: InsertionDropTarget) => void;
  onAutoExpandModule?: (moduleId: string) => void;
}

const DRAG_THRESHOLD_PX = 5;
const AUTO_EXPAND_DELAY_MS = 450;

export function useCoursePointerDnd({
  scopeId,
  onDrop,
  onAutoExpandModule,
}: UseCoursePointerDndOptions) {
  const [activeDrag, setActiveDrag] = useState<ActivePointerDrag | null>(null);
  const [dropTarget, setDropTarget] = useState<InsertionDropTarget | null>(null);

  const pendingRef = useRef<PendingDrag | null>(null);
  const activeDragRef = useRef<ActivePointerDrag | null>(null);
  const dropTargetRef = useRef<InsertionDropTarget | null>(null);
  const autoExpandTimerRef = useRef<number | null>(null);
  const autoExpandModIdRef = useRef<string | null>(null);

  const onDropRef = useRef(onDrop);
  const onAutoExpandRef = useRef(onAutoExpandModule);
  useEffect(() => {
    onDropRef.current = onDrop;
    onAutoExpandRef.current = onAutoExpandModule;
  }, [onDrop, onAutoExpandModule]);

  const clearAutoExpandTimer = useCallback(() => {
    if (autoExpandTimerRef.current !== null) {
      window.clearTimeout(autoExpandTimerRef.current);
      autoExpandTimerRef.current = null;
    }
    autoExpandModIdRef.current = null;
  }, []);

  const resetAll = useCallback(() => {
    pendingRef.current = null;
    activeDragRef.current = null;
    dropTargetRef.current = null;
    clearAutoExpandTimer();
    setActiveDrag(null);
    setDropTarget(null);
    if (typeof document !== 'undefined') {
      document.body.style.userSelect = '';
    }
  }, [clearAutoExpandTimer]);

  const computeDropTarget = useCallback(
    (drag: ActivePointerDrag, clientX: number, clientY: number): InsertionDropTarget | null => {
      if (typeof document === 'undefined') return null;
      const elements = document.elementsFromPoint(clientX, clientY);

      if (drag.kind === 'module') {
        for (const el of elements) {
          const modEl = (el as HTMLElement).closest?.(
            `[data-dnd-scope="${scopeId}"][data-dnd-module]`
          ) as HTMLElement | null;
          if (!modEl) continue;
          const targetModuleId = modEl.getAttribute('data-dnd-module');
          if (!targetModuleId || targetModuleId === drag.moduleId) continue;
          const rect = modEl.getBoundingClientRect();
          const position = clientY < rect.top + rect.height / 2 ? 'before' : 'after';
          return { kind: 'module', targetModuleId, position };
        }
        return null;
      }

      // Lesson drag: first check specific lesson elements
      for (const el of elements) {
        const lesEl = (el as HTMLElement).closest?.(
          `[data-dnd-scope="${scopeId}"][data-dnd-lesson]`
        ) as HTMLElement | null;
        if (!lesEl) continue;
        const targetLessonId = lesEl.getAttribute('data-dnd-lesson');
        const targetModuleId = lesEl.getAttribute('data-dnd-lesson-module');
        if (!targetLessonId || !targetModuleId) continue;
        if (drag.lessonIds.includes(targetLessonId)) continue;
        const rect = lesEl.getBoundingClientRect();
        const position = clientY < rect.top + rect.height / 2 ? 'before' : 'after';
        clearAutoExpandTimer();
        return { kind: 'lesson', targetModuleId, targetLessonId, position };
      }

      // Otherwise check module container (supports empty modules, collapsed modules, or module end)
      for (const el of elements) {
        const modEl = (el as HTMLElement).closest?.(
          `[data-dnd-scope="${scopeId}"][data-dnd-module]`
        ) as HTMLElement | null;
        if (!modEl) continue;
        const targetModuleId = modEl.getAttribute('data-dnd-module');
        if (!targetModuleId) continue;

        const isCollapsed = modEl.getAttribute('data-dnd-collapsed') === 'true';
        if (isCollapsed && onAutoExpandRef.current) {
          if (autoExpandModIdRef.current !== targetModuleId) {
            clearAutoExpandTimer();
            autoExpandModIdRef.current = targetModuleId;
            autoExpandTimerRef.current = window.setTimeout(() => {
              onAutoExpandRef.current?.(targetModuleId);
              autoExpandTimerRef.current = null;
            }, AUTO_EXPAND_DELAY_MS);
          }
        } else {
          clearAutoExpandTimer();
        }

        return { kind: 'module-end', targetModuleId };
      }

      clearAutoExpandTimer();
      return null;
    },
    [scopeId, clearAutoExpandTimer]
  );

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const pending = pendingRef.current;
      let current = activeDragRef.current;

      if (!current && pending) {
        if (e.pointerId !== pending.pointerId) return;
        const dist = Math.hypot(e.clientX - pending.startX, e.clientY - pending.startY);
        if (dist < DRAG_THRESHOLD_PX) return;

        current = {
          kind: pending.kind,
          moduleId: pending.moduleId,
          lessonIds: pending.lessonIds,
          label: pending.label,
          x: e.clientX,
          y: e.clientY,
        };
        activeDragRef.current = current;
        pendingRef.current = null;
        document.body.style.userSelect = 'none';
      }

      if (!current) return;

      e.preventDefault();
      const updated: ActivePointerDrag = { ...current, x: e.clientX, y: e.clientY };
      activeDragRef.current = updated;
      setActiveDrag(updated);

      // Gentle viewport auto-scroll near edges
      const edge = 60;
      if (e.clientY < edge) {
        window.scrollBy({ top: -10, behavior: 'auto' });
      } else if (e.clientY > window.innerHeight - edge) {
        window.scrollBy({ top: 10, behavior: 'auto' });
      }

      const nextTarget = computeDropTarget(updated, e.clientX, e.clientY);
      dropTargetRef.current = nextTarget;
      setDropTarget(nextTarget);
    };

    const handlePointerUp = () => {
      const current = activeDragRef.current;
      const target = dropTargetRef.current;
      if (current && target) {
        onDropRef.current(current, target);
      }
      resetAll();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      if (typeof document !== 'undefined') {
        document.body.style.userSelect = '';
      }
    };
  }, [computeDropTarget, resetAll]);

  const startPointerDrag = useCallback(
    (
      e: React.PointerEvent,
      payload: {
        kind: 'module' | 'lesson';
        moduleId: string;
        lessonIds: string[];
        label: string;
      }
    ) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      pendingRef.current = {
        ...payload,
        startX: e.clientX,
        startY: e.clientY,
        pointerId: e.pointerId,
      };
    },
    []
  );

  return {
    activeDrag,
    dropTarget,
    startPointerDrag,
    cancelPointerDrag: resetAll,
  };
}
