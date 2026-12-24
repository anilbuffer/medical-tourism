'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Play,
  Video,
  X,
} from 'lucide-react';
import { useViewportAutoplay } from '@/hooks/useViewportAutoplay';
import { useHorizontalWheel } from '@/hooks/useHorizontalWheel';
import { getYouTubeEmbedUrl } from '@/lib/website/video';
import { YouTubeThumbnail } from '@/components/YouTubeThumbnail';
import type { ProcedureVideo } from '@/data/procedureVideosData';

interface ProcedureVideosSectionProps {
  treatmentName: string;
  videos: ProcedureVideo[];
}

export const ProcedureVideosSection: React.FC<ProcedureVideosSectionProps> = ({
  treatmentName,
  videos,
}) => {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      dragFree: false,
      loop: false,
      duration: 30,
    },
    [
      Autoplay({
        delay: 5000,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ],
  );

  const { sectionRef } = useViewportAutoplay<HTMLElement>({
    emblaApi,
    paused: Boolean(activeVideoId),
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
    emblaApi.scrollTo(0);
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
    enabled: true,
    onPrev: scrollPrev,
    onNext: scrollNext,
  });

  if (videos.length === 0) {
    return null;
  }

  const handlePlay = (videoId: string) => {
    setActiveVideoId(videoId);
    emblaApi?.plugins()?.autoplay?.stop();
  };

  const showArrows = !prevBtnDisabled || !nextBtnDisabled;

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-24 bg-[#f4f9f8] border-t border-[#e2ece9]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Carousel Arrows */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 sm:mb-10 pb-6 border-b border-[#dde8e5]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-3">
              <Video className="w-3.5 h-3.5 text-emerald-600" />
              <span>Specialist Procedure Explainers</span>
            </div>

            <h2 className="text-[26px] sm:text-[34px] font-bold tracking-tight text-[#0b383e] leading-tight">
              Understanding{' '}
              <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold">
                {treatmentName}
              </span>
            </h2>

            <p className="mt-2 text-sm sm:text-base text-gray-600 max-w-2xl font-normal leading-relaxed">
              Watch specialist explainer videos covering what to expect with{' '}
              {treatmentName.toLowerCase()}.
            </p>
          </div>

          {showArrows && (
            <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-end">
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
          )}
        </div>

        {/* Embla Carousel Viewport */}
        <div
          className="overflow-hidden overscroll-x-contain w-full -mx-4 px-4 sm:mx-0 sm:px-0 py-3 cursor-grab active:cursor-grabbing"
          ref={emblaRef}
        >
          <div className="flex -ml-5 sm:-ml-6 touch-pan-y items-stretch">
            {videos.map((video, index) => {
              const isPlaying = activeVideoId === video.id;
              const cardTitle = `${treatmentName} · Explainer ${index + 1}`;

              return (
                <div
                  key={video.id}
                  className="pl-5 sm:pl-6 min-w-0 flex-[0_0_88%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] flex flex-col select-none"
                >
                  <article className="group bg-white border border-[#e6ecea] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
                    {/* Video Frame (Testimonial Poster Facade -> Inline YouTube Iframe) */}
                    <div className="relative aspect-video w-full overflow-hidden bg-[#0b383e]">
                      {isPlaying ? (
                        <iframe
                          src={getYouTubeEmbedUrl(video.youtubeUrl, { autoplay: true })}
                          title={cardTitle}
                          className="absolute inset-0 w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePlay(video.id)}
                          className="relative w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8bd2ea]"
                          aria-label={`Play ${cardTitle}`}
                        >
                          <YouTubeThumbnail
                            youtubeUrl={video.youtubeUrl}
                            alt={`${cardTitle} video thumbnail`}
                            sizes="(max-width: 640px) 88vw, (max-width: 1024px) 50vw, 400px"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/35 pointer-events-none" />

                          {/* Category Pill matching Testimonials */}
                          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold border border-white/15 shadow-sm pointer-events-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#8bd2ea]" />
                            <span>Procedure Explainer</span>
                          </div>

                          {/* Centered Brand Play Button */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div
                              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform"
                              style={{
                                backgroundColor: 'var(--color-secondary)',
                                color: 'var(--color-primary)',
                              }}
                            >
                              <Play className="w-6 h-6 fill-current ml-0.5" />
                            </div>
                          </div>
                        </button>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="px-5 py-4 flex items-center justify-between gap-3 border-t border-[#f1f4f4] bg-white">
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold uppercase tracking-wider mb-0.5 text-[#095458]">
                          Procedure Explainer
                        </span>
                        <h3 className="text-[15px] font-bold text-[#0b383e] truncate">
                          {cardTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isPlaying ? (
                          <button
                            type="button"
                            onClick={() => setActiveVideoId(null)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#eef6f5] text-[#0b383e] hover:bg-[#dceceb] transition-colors cursor-pointer"
                            aria-label={`Close ${cardTitle} player`}
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Close</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePlay(video.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#eef6f5] text-[#0b383e] hover:bg-[#8bd2ea]/40 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Watch</span>
                          </button>
                        )}

                        <a
                          href={video.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-8 h-8 rounded-full border border-[#e6ecea] flex items-center justify-center text-gray-500 hover:text-[#0b383e] hover:border-[#0b383e] transition-colors"
                          aria-label={`Open ${cardTitle} on YouTube`}
                          title="Open on YouTube"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
