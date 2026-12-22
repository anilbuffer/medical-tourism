'use client';

import { useEffect, useRef, type RefObject } from 'react';

export interface UseHorizontalWheelOptions {
  /** Direct DOM element for the carousel scroll area (e.g. `emblaApi?.rootNode()`). */
  target?: HTMLElement | null;
  /** Alternative ref to the carousel scroll area element. */
  targetRef?: RefObject<HTMLElement | null>;
  /** Whether the carousel currently has more than one position to scroll to. */
  canScroll: boolean | (() => boolean);
  /** Disable wheel handling temporarily (e.g. while a modal is open). */
  enabled?: boolean;
  /** Navigate to the previous item (`deltaX < 0`). */
  onPrev: () => void;
  /** Navigate to the next item (`deltaX > 0`). */
  onNext: () => void;
}

const TRIGGER_THRESHOLD_PX = 24;
const GESTURE_GAP_MS = 140;
const REVERSE_UNLOCK_MS = 220;
const SPIKE_UNLOCK_MS = 260;
const SPIKE_MIN_DELTA_PX = 22;
const SPIKE_RATIO = 1.65;
const CONTINUOUS_DRAG_UNLOCK_MS = 650;
const CONTINUOUS_DRAG_MIN_DELTA_PX = 8;
const CONTINUOUS_DRAG_THRESHOLD_PX = 45;

function normalizeWheelDelta(delta: number, deltaMode: number): number {
  if (deltaMode === 1) return delta * 16; // DOM_DELTA_LINE
  if (deltaMode === 2) return delta * 800; // DOM_DELTA_PAGE
  return delta;
}

/**
 * Adds laptop two-finger horizontal trackpad / wheel scrolling to any carousel
 * scroll area without breaking vertical page scroll, browser back/forward
 * swipe navigation, or double-advancing on OS trackpad inertia.
 */
export function useHorizontalWheel({
  target = null,
  targetRef,
  canScroll,
  enabled = true,
  onPrev,
  onNext,
}: UseHorizontalWheelOptions): void {
  const canScrollRef = useRef(canScroll);
  const onPrevRef = useRef(onPrev);
  const onNextRef = useRef(onNext);

  useEffect(() => {
    canScrollRef.current = canScroll;
    onPrevRef.current = onPrev;
    onNextRef.current = onNext;
  });

  useEffect(() => {
    if (!enabled) return;

    const element = target ?? targetRef?.current ?? null;
    if (!element) return;

    let accumulatedX = 0;
    let locked = false;
    let triggerDirection = 0;
    let lastTriggerTime = 0;
    let lastEventTime = 0;
    let prevAbsDelta = 0;
    let continuousAfterCooldown = 0;

    const resetGesture = () => {
      accumulatedX = 0;
      locked = false;
      triggerDirection = 0;
      prevAbsDelta = 0;
      continuousAfterCooldown = 0;
    };

    const triggerNavigation = (direction: number, now: number, absX: number) => {
      if (direction > 0) {
        onNextRef.current();
      } else {
        onPrevRef.current();
      }
      locked = true;
      triggerDirection = direction;
      lastTriggerTime = now;
      prevAbsDelta = absX;
      accumulatedX = 0;
      continuousAfterCooldown = 0;
    };

    const handleWheel = (event: WheelEvent) => {
      // Ignore browser pinch-to-zoom gestures.
      if (event.ctrlKey) return;

      const scrollable =
        typeof canScrollRef.current === 'function'
          ? canScrollRef.current()
          : canScrollRef.current;
      if (!scrollable) return;

      const deltaY = normalizeWheelDelta(event.deltaY, event.deltaMode);
      const rawDeltaX =
        event.deltaX !== 0
          ? event.deltaX
          : event.shiftKey
            ? event.deltaY
            : 0;
      const deltaX = normalizeWheelDelta(rawDeltaX, event.deltaMode);

      if (deltaX === 0) {
        if (Math.abs(deltaY) > 4) resetGesture();
        return;
      }

      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      // Keep vertical page scrolling completely unblocked.
      if (absX <= absY * 1.15) {
        if (absY > absX * 1.5) resetGesture();
        return;
      }

      // Prevent horizontal overscroll / accidental browser history back/forward swipe.
      event.preventDefault();

      const now = event.timeStamp || Date.now();
      const gap = now - lastEventTime;
      lastEventTime = now;

      if (gap >= GESTURE_GAP_MS) {
        resetGesture();
      }

      const direction = Math.sign(deltaX);

      if (locked) {
        const sinceTrigger = now - lastTriggerTime;

        if (direction !== triggerDirection && sinceTrigger >= REVERSE_UNLOCK_MS && absX >= 8) {
          locked = false;
          accumulatedX = 0;
          continuousAfterCooldown = 0;
        } else if (
          sinceTrigger >= SPIKE_UNLOCK_MS &&
          absX >= SPIKE_MIN_DELTA_PX &&
          absX > prevAbsDelta * SPIKE_RATIO
        ) {
          // Fresh flick started while previous momentum was decaying.
          locked = false;
          accumulatedX = 0;
          continuousAfterCooldown = 0;
        } else if (
          sinceTrigger >= CONTINUOUS_DRAG_UNLOCK_MS &&
          absX >= CONTINUOUS_DRAG_MIN_DELTA_PX
        ) {
          if (continuousAfterCooldown !== 0 && Math.sign(continuousAfterCooldown) !== direction) {
            continuousAfterCooldown = 0;
          }
          continuousAfterCooldown += deltaX;
          if (Math.abs(continuousAfterCooldown) >= CONTINUOUS_DRAG_THRESHOLD_PX) {
            triggerNavigation(Math.sign(continuousAfterCooldown), now, absX);
            return;
          }
        }

        prevAbsDelta = absX;
        if (locked) return;
      }

      if (accumulatedX !== 0 && Math.sign(accumulatedX) !== direction) {
        accumulatedX = 0;
      }
      accumulatedX += deltaX;

      if (Math.abs(accumulatedX) >= TRIGGER_THRESHOLD_PX) {
        triggerNavigation(Math.sign(accumulatedX), now, absX);
      }
    };

    element.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      element.removeEventListener('wheel', handleWheel);
    };
  }, [target, targetRef, enabled]);
}

export default useHorizontalWheel;
