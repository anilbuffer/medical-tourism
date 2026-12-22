'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import useEmblaCarousel, { UseEmblaCarouselType } from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { BLOGS } from '@/data/blogsData';
import { useViewportAutoplay } from '@/hooks/useViewportAutoplay';
import { useHorizontalWheel } from '@/hooks/useHorizontalWheel';
import { BlogCard } from './BlogCard';

const MAX_CAROUSEL_BLOGS = 10;

export const BlogsSection: React.FC = () => {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      dragFree: false,
      loop: false,
      duration: 30,
    },
    [
      Autoplay({
        delay: 4000,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ]
  );

  const { sectionRef } = useViewportAutoplay({ emblaApi });

  const latestBlogs = useMemo(() => {
    return [...BLOGS]
      .map((post, index) => ({
        post,
        index,
        timestamp: post.publishedAt ? Date.parse(post.publishedAt) || 0 : 0,
      }))
      .sort((a, b) => {
        if (b.timestamp !== a.timestamp) {
          return b.timestamp - a.timestamp;
        }
        return b.index - a.index;
      })
      .slice(0, MAX_CAROUSEL_BLOGS)
      .map((item) => item.post);
  }, []);

  const onSelect = useCallback((api: UseEmblaCarouselType[1]) => {
    if (!api) return;
    const canScroll = api.scrollSnapList().length > 1;
    // Single direction: Previous is disabled at the start (index 0) or when there is nowhere to scroll
    setPrevBtnDisabled(!canScroll || !api.canScrollPrev());
    // Next: enabled when scrolling is needed (cycles to start from the end); disabled when all items fit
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
  }, [emblaApi, onSelect, latestBlogs]);

  const scrollPrev = useCallback(() => {
    if (emblaApi && emblaApi.canScrollPrev()) {
      emblaApi.scrollPrev();
      emblaApi.plugins()?.autoplay?.reset();
    }
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) {
      if (emblaApi.canScrollNext()) {
        emblaApi.scrollNext();
      } else {
        // Complete first cycle -> restart from starting point
        emblaApi.scrollTo(0);
      }
      emblaApi.plugins()?.autoplay?.reset();
    }
  }, [emblaApi]);

  useHorizontalWheel({
    target: emblaApi?.rootNode() ?? null,
    canScroll: () => Boolean(emblaApi && emblaApi.scrollSnapList().length > 1),
    onPrev: scrollPrev,
    onNext: scrollNext,
  });

  if (latestBlogs.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="blogs"
      className="py-20 lg:py-28 bg-surface-base overflow-hidden border-t border-b border-gray-100"
    >
      {/* Top Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7 }}
          className="pb-6 border-b"
          style={{ borderColor: 'var(--color-surface-outline)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 bg-emerald-50 text-emerald-800 border border-emerald-200">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                <span>Medical Travel Insights</span>
              </div>
              <h2
                className="text-v2-title font-semibold tracking-[-1px] lg:tracking-[-2px] leading-[40px] lg:leading-[1.1] text-balance text-left"
                style={{ color: 'var(--color-primary)' }}
              >
                Latest from our{' '}
                <span
                  className="px-2.5 py-0.5 rounded-xl inline-block font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor:
                      'var(--color-heading-highlight, rgba(139, 210, 234, 0.25))',
                    color: 'var(--color-primary)',
                  }}
                >
                  blog
                </span>
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-6 text-medium font-normal max-w-xl">
                Medical travel articles, visa updates, clinical insights, and practical guidance from Your Medicare Trip.
              </p>
            </div>

            {/* Right Controls: View All & Carousel Navigation */}
            <div className="flex items-center gap-3 shrink-0 self-start sm:self-end">
              <Link
                href="/blog"
                className="h-[40px] px-5 rounded-full text-sm font-semibold inline-flex items-center justify-center transition-all border border-gray-300 hover:border-gray-900 text-gray-800 hover:text-gray-950 bg-white shadow-2xs hover:shadow-xs"
              >
                View all &rarr;
              </Link>

              {/* Carousel Previous / Next Arrows */}
              <div className="flex items-center gap-1.5">
                <motion.button
                  type="button"
                  onClick={scrollPrev}
                  disabled={prevBtnDisabled}
                  whileHover={!prevBtnDisabled ? { scale: 1.08 } : {}}
                  whileTap={!prevBtnDisabled ? { scale: 0.95 } : {}}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                    !prevBtnDisabled
                      ? 'border-gray-300 bg-white text-gray-900 shadow-xs hover:border-gray-900 hover:bg-gray-50'
                      : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-40'
                  }`}
                  aria-label="Previous blog post"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={scrollNext}
                  disabled={nextBtnDisabled}
                  whileHover={!nextBtnDisabled ? { scale: 1.08 } : {}}
                  whileTap={!nextBtnDisabled ? { scale: 0.95 } : {}}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                    !nextBtnDisabled
                      ? 'border-gray-300 bg-white text-gray-900 shadow-xs hover:border-gray-900 hover:bg-gray-50'
                      : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-40'
                  }`}
                  aria-label="Next blog post"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Full-Width Embla Slider Viewport */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.6 }}
        className="w-full relative"
      >
        <div
          className="overflow-hidden overscroll-x-contain w-full cursor-grab active:cursor-grabbing px-4 sm:px-6 lg:px-8 xl:px-[calc((100vw-80rem)/2+2rem)] py-3"
          ref={emblaRef}
        >
          <div className="flex -ml-6 touch-pan-y items-stretch">
            {latestBlogs.map((post) => (
              <div
                key={post.slug}
                className="pl-6 min-w-0 flex-[0_0_88%] sm:flex-[0_0_54%] md:flex-[0_0_46%] lg:flex-[0_0_33.333%] xl:flex-[0_0_31%] flex flex-col select-none"
              >
                <BlogCard post={post} headingTag="h3" />
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};
