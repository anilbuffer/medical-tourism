'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, Play, Video, X } from 'lucide-react';
import { useViewportAutoplay } from '@/hooks/useViewportAutoplay';
import { useHorizontalWheel } from '@/hooks/useHorizontalWheel';
import { getYouTubeEmbedUrl, isDirectVideoUrl } from '@/lib/website/video';
import type { EntityVideo } from '@/types';

interface EntityVideosSectionProps {
  videos: EntityVideo[];
  title: string;
  subtitle?: string;
}

export const EntityVideosSection: React.FC<EntityVideosSectionProps> = ({
  videos,
  title,
  subtitle,
}) => {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [activeVideo, setActiveVideo] = useState<EntityVideo | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      dragFree: false,
      loop: false,
      duration: 30,
    },
    [
      Autoplay({
        delay: 4500,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ],
  );

  const { sectionRef } = useViewportAutoplay({
    emblaApi,
    paused: Boolean(activeVideo),
  });

  const onSelect = useCallback((api: UseEmblaCarouselType[1]) => {
    if (!api) return;
    const canScroll = api.scrollSnapList().length > 1;
    setPrevBtnDisabled(!canScroll || !api.canScrollPrev());
    setNextBtnDisabled(!canScroll);
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    queueMicrotask(() => {
      onSelect(emblaApi);
    });
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('resize', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
      emblaApi.off('resize', onSelect);
    };
  }, [emblaApi, onSelect, videos]);

  useEffect(() => {
    if (!activeVideo) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideo]);

  const scrollPrev = useCallback(() => {
    if (emblaApi && emblaApi.canScrollPrev()) {
      emblaApi.scrollPrev();
      emblaApi.plugins()?.autoplay?.reset();
    }
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (!emblaApi) return;
    if (emblaApi.canScrollNext()) {
      emblaApi.scrollNext();
    } else {
      emblaApi.scrollTo(0);
    }
    emblaApi.plugins()?.autoplay?.reset();
  }, [emblaApi]);

  useHorizontalWheel({
    target: emblaApi?.rootNode() ?? null,
    canScroll: () => Boolean(emblaApi && emblaApi.scrollSnapList().length > 1),
    enabled: !activeVideo,
    onPrev: scrollPrev,
    onNext: scrollNext,
  });

  if (videos.length === 0) return null;

  const showArrows = !prevBtnDisabled || !nextBtnDisabled;

  return (
    <section ref={sectionRef}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2
            className="text-[24px] sm:text-[28px] font-bold tracking-tight flex items-center gap-2.5"
            style={{ color: 'var(--color-primary)' }}
          >
            <Video className="w-6 h-6 text-[#095458]" />
            <span>{title}</span>
          </h2>
          {subtitle ? (
            <p className="text-sm text-medium mt-1">{subtitle}</p>
          ) : null}
        </div>

        {showArrows ? (
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-end">
            <button
              type="button"
              onClick={scrollPrev}
              disabled={prevBtnDisabled}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                !prevBtnDisabled
                  ? 'border-gray-300 bg-white text-gray-900 shadow-xs hover:border-gray-900 hover:bg-gray-50'
                  : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-40'
              }`}
              aria-label="Previous video"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              disabled={nextBtnDisabled}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                !nextBtnDisabled
                  ? 'border-gray-300 bg-white text-gray-900 shadow-xs hover:border-gray-900 hover:bg-gray-50'
                  : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-40'
              }`}
              aria-label="Next video"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>

      <div
        className="overflow-hidden overscroll-x-contain w-full cursor-grab active:cursor-grabbing py-1"
        ref={emblaRef}
      >
        <div className="flex -ml-5 touch-pan-y">
          {videos.map((video) => (
            <div
              key={video.id}
              className="pl-5 min-w-0 flex-[0_0_84%] sm:flex-[0_0_50%] md:flex-[0_0_46%]"
            >
              <button
                type="button"
                onClick={() => setActiveVideo(video)}
                className="relative h-[380px] sm:h-[420px] w-full group rounded-[24px] overflow-hidden border border-[#e6ecea] bg-[#0b383e] shadow-sm hover:shadow-xl transition-all duration-300 text-left cursor-pointer"
              >
                {video.posterUrl ? (
                  <Image
                    src={video.posterUrl}
                    alt={video.title}
                    fill
                    draggable={false}
                    className="object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                    sizes="(max-width: 640px) 84vw, (max-width: 1024px) 50vw, 360px"
                  />
                ) : (
                  <video
                    src={`${video.videoUrl}#t=0.5`}
                    preload="metadata"
                    muted
                    playsInline
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35 pointer-events-none" />

                {video.tag ? (
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold border border-white/15 pointer-events-none">
                    {video.tag}
                  </div>
                ) : null}

                {video.duration ? (
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[11px] font-semibold border border-white/15 pointer-events-none">
                    {video.duration}
                  </div>
                ) : null}

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform"
                    style={{
                      backgroundColor: 'var(--color-secondary)',
                      color: 'var(--color-primary)',
                    }}
                  >
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 pointer-events-none">
                  <p className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2">
                    {video.title}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeVideo ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            onClick={() => setActiveVideo(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={`relative w-full ${
                isDirectVideoUrl(activeVideo.videoUrl) ? 'max-w-md sm:max-w-lg' : 'max-w-4xl'
              } bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20`}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 bg-zinc-900 border-b border-zinc-800 text-white">
                <span className="text-sm font-bold truncate max-w-lg">
                  {activeVideo.title}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="p-1 rounded-full text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close video"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isDirectVideoUrl(activeVideo.videoUrl) ? (
                <div className="relative w-full bg-black flex items-center justify-center">
                  <video
                    src={activeVideo.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full max-h-[75vh] object-contain bg-black"
                  />
                </div>
              ) : (
                <div className="relative pt-[56.25%] w-full bg-zinc-950">
                  <iframe
                    src={getYouTubeEmbedUrl(activeVideo.videoUrl)}
                    title={activeVideo.title}
                    className="absolute inset-0 w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
};
