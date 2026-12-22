'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useInView } from 'framer-motion';
import type { UseEmblaCarouselType } from 'embla-carousel-react';

export interface UseViewportAutoplayOptions {
  /** Embla API instance returned by `useEmblaCarousel`. */
  emblaApi: UseEmblaCarouselType[1];
  /** Additional external pause condition (e.g. an open video modal). */
  paused?: boolean;
  /** Fraction of the section that must be visible before autoplay starts (default: 0.2). */
  amount?: number;
}

/**
 * Starts Embla's Autoplay plugin only when the section enters the viewport
 * (`useInView` with `amount: 0.2`, matching `HospitalsSection`), and stops it
 * when scrolled away or externally paused.
 *
 * Pair with `Autoplay({ ..., playOnInit: false })`.
 */
export function useViewportAutoplay<T extends HTMLElement = HTMLElement>({
  emblaApi,
  paused = false,
  amount = 0.2,
}: UseViewportAutoplayOptions): {
  sectionRef: RefObject<T | null>;
  isInView: boolean;
} {
  const sectionRef = useRef<T | null>(null);
  const isInView = useInView(sectionRef, { amount });

  const shouldPlay = isInView && !paused;
  const shouldPlayRef = useRef(shouldPlay);

  // Tracks whether Embla's own `stopOnInteraction: true` stopped autoplay.
  const stoppedByInteractionRef = useRef(false);
  const programmaticStopRef = useRef(false);

  useEffect(() => {
    shouldPlayRef.current = shouldPlay;
    if (!emblaApi) return;

    const stopSafely = () => {
      const autoplay = emblaApi.plugins()?.autoplay;
      if (!autoplay || !autoplay.isPlaying()) return;
      programmaticStopRef.current = true;
      autoplay.stop();
      programmaticStopRef.current = false;
    };

    const syncAutoplay = () => {
      const autoplay = emblaApi.plugins()?.autoplay;
      if (!autoplay) return;

      const canScroll = emblaApi.scrollSnapList().length > 1;
      if (!canScroll) {
        stopSafely();
        return;
      }

      if (shouldPlayRef.current && !stoppedByInteractionRef.current) {
        if (!autoplay.isPlaying()) {
          autoplay.play();
        }
      } else {
        stopSafely();
      }
    };

    const handleAutoplayPlay = () => {
      // Guard against Embla restarting on pointerUp/mouseleave/focusout while off-screen or paused.
      if (!shouldPlayRef.current || stoppedByInteractionRef.current) {
        queueMicrotask(() => {
          if (!shouldPlayRef.current || stoppedByInteractionRef.current) {
            stopSafely();
          }
        });
      }
    };

    const handleAutoplayStop = () => {
      const autoplay = emblaApi.plugins()?.autoplay;
      if (!autoplay) return;
      const respectsStopOnInteraction = autoplay.options?.stopOnInteraction !== false;
      const isTabVisible =
        typeof document === 'undefined' || document.visibilityState === 'visible';
      if (respectsStopOnInteraction && !programmaticStopRef.current && isTabVisible) {
        stoppedByInteractionRef.current = true;
      }
    };

    syncAutoplay();
    emblaApi.on('reInit', syncAutoplay);
    emblaApi.on('autoplay:play', handleAutoplayPlay);
    emblaApi.on('autoplay:stop', handleAutoplayStop);

    return () => {
      emblaApi.off('reInit', syncAutoplay);
      emblaApi.off('autoplay:play', handleAutoplayPlay);
      emblaApi.off('autoplay:stop', handleAutoplayStop);
    };
  }, [emblaApi, shouldPlay]);

  return { sectionRef, isInView };
}

export default useViewportAutoplay;
