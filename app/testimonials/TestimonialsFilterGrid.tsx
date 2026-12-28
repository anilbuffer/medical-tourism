'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  Globe,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  getStoryCountryFilters,
  normalizeStoryCountry,
  resolveStoryCountryParam,
  toStoryCountryKey,
  type StoryCard,
} from '@/data/storiesData';
import { CountryFlag } from '@/components/CountryFlag';
import { YouTubeThumbnail } from '@/components/YouTubeThumbnail';
import { StoryVideoModal, type ActiveStoryVideo } from '@/components/StoryVideoModal';

interface TestimonialsFilterGridProps {
  cards: StoryCard[];
  initialCountry?: string;
}

export const TestimonialsFilterGrid: React.FC<TestimonialsFilterGridProps> = ({
  cards,
  initialCountry = 'all',
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountry);
  const [prevInitialCountry, setPrevInitialCountry] = useState<string>(initialCountry);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState<boolean>(false);
  const [activeVideo, setActiveVideo] = useState<ActiveStoryVideo | null>(null);

  if (initialCountry !== prevInitialCountry) {
    setPrevInitialCountry(initialCountry);
    setSelectedCountry(initialCountry);
    setIsDropdownOpen(false);
  }

  const headingRef = useRef<HTMLHeadingElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const countryOptions = useMemo(() => getStoryCountryFilters(cards), [cards]);

  // Sync if user navigates browser history (Back/Forward) across ?country= states
  useEffect(() => {
    const syncFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('country');
      setSelectedCountry(resolveStoryCountryParam(param, countryOptions));
    };

    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [countryOptions]);

  // Mirror SiteHeader's scroll hide/reveal so the sticky filter moves into the header slot when hidden
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      const vh = window.innerHeight;
      const headerExpanded = Boolean(
        document.querySelector('header [aria-expanded="true"]'),
      );

      if (headerExpanded || y < vh * 0.9) {
        setIsHeaderHidden(false);
        lastY = y;
      } else if (dy > 8) {
        setIsHeaderHidden(true);
        lastY = y;
      } else if (dy < -4) {
        setIsHeaderHidden(false);
        lastY = y;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as Element | null)?.closest('header')) {
        setIsHeaderHidden(false);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, []);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  const filteredCards = useMemo(() => {
    if (selectedCountry === 'all') return cards;
    if (selectedCountry === 'other') {
      return cards.filter((card) => normalizeStoryCountry(card.originCountry) === null);
    }
    return cards.filter((card) => {
      const normalized = normalizeStoryCountry(card.originCountry);
      return normalized !== null && toStoryCountryKey(normalized) === selectedCountry;
    });
  }, [cards, selectedCountry]);

  const activeCountryOption = useMemo(
    () => countryOptions.find((opt) => opt.key === selectedCountry) ?? null,
    [countryOptions, selectedCountry],
  );

  const handleSelectCountry = (key: string) => {
    setSelectedCountry(key);
    setIsDropdownOpen(false);

    // Sync ?country= in URL cleanly so filtered views are shareable
    try {
      const url = new URL(window.location.href);
      if (key === 'all') {
        url.searchParams.delete('country');
      } else {
        url.searchParams.set('country', key);
      }
      window.history.replaceState(null, '', url.pathname + url.search);
    } catch {
      // Ignore history API restrictions
    }

    // If user scrolled deep down the grid, bring the top of the results back into view
    if (headingRef.current) {
      const rect = headingRef.current.getBoundingClientRect();
      if (rect.top < 0) {
        headingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleMoveToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* Section Heading */}
      <div className="mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-3">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Verified Video Testimonials</span>
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-[30px] sm:text-[40px] font-bold tracking-tight leading-tight scroll-mt-28 focus:outline-hidden"
          style={{ color: 'var(--color-primary)' }}
        >
          Filter stories{' '}
          <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.25)] font-semibold">
            by country
          </span>
        </h2>

        <p className="mt-2 text-sm sm:text-base text-gray-600 max-w-2xl">
          Select a patient origin country to explore recovery experiences from travellers like you, or browse all{' '}
          {cards.length} verified patient videos.
        </p>
      </div>

      {/* Sticky Country-Based Dropdown Filter Bar */}
      <div
        role="region"
        aria-label="Filter patient testimonials by country"
        className={`sticky z-30 mb-8 sm:mb-10 transition-[top] duration-300 ease-out ${
          isHeaderHidden ? 'top-0' : 'top-[74px] sm:top-[84px]'
        }`}
      >
        <div className="bg-white/95 backdrop-blur-md border border-[#dde8e5] rounded-[20px] sm:rounded-[26px] px-3.5 py-2.5 sm:px-5 sm:py-4 shadow-[0_12px_32px_-12px_rgba(11,56,62,0.14)] grid grid-cols-[auto_1fr] items-center gap-x-2 gap-y-2 sm:flex sm:flex-row sm:justify-between sm:gap-3.5">
          {/* Country Label */}
          <label
            id="testimonial-country-label"
            className="col-start-1 row-start-1 sm:order-1 inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold text-[#0b383e] shrink-0"
          >
            <Globe className="w-4 h-4 text-[#008329] shrink-0" />
            <span>Country:</span>
          </label>

          {/* Dropdown Control */}
          <div
            ref={dropdownRef}
            className="relative col-span-2 row-start-2 w-full sm:order-2 sm:w-[320px] sm:mr-auto"
          >
            <button
              type="button"
              aria-labelledby="testimonial-country-label"
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className={`w-full h-10 sm:h-11 px-3.5 sm:px-4 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                isDropdownOpen
                  ? 'border-[#0b383e] bg-white ring-4 ring-[#8bd2ea]/30'
                  : 'border-[#dde8e5] bg-[#f8fafa] hover:border-[#8bd2ea] hover:bg-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {activeCountryOption?.flagCode ? (
                  <CountryFlag code={activeCountryOption.flagCode} />
                ) : (
                  <span className="inline-flex items-center justify-center w-[22px] h-[15px] sm:w-[24px] sm:h-[16px] rounded-[3px] bg-[#0b383e] text-white shrink-0">
                    <Globe className="w-3 h-3" />
                  </span>
                )}
                <span className="text-sm font-bold text-[#0b383e] truncate">
                  {activeCountryOption ? activeCountryOption.label : 'All Countries'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#eef6f5] text-[#095458] border border-[#d6e9e4] shrink-0">
                  {filteredCards.length}
                </span>
              </span>

              <ChevronDown
                className={`w-4 h-4 text-[#0b383e] shrink-0 transition-transform duration-200 ${
                  isDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  role="listbox"
                  aria-labelledby="testimonial-country-label"
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 bg-white rounded-2xl border border-[#dde8e5] shadow-xl overflow-hidden py-1.5 max-h-72 overflow-y-auto overscroll-contain"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedCountry === 'all'}
                    onClick={() => handleSelectCountry('all')}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                      selectedCountry === 'all'
                        ? 'bg-[#edf6f3] text-[#0b383e] font-bold'
                        : 'hover:bg-gray-50 text-[#131a1b] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex items-center justify-center w-[22px] h-[15px] sm:w-[24px] sm:h-[16px] rounded-[3px] bg-[#0b383e] text-white shrink-0">
                        <Globe className="w-3 h-3" />
                      </span>
                      <span className="text-sm truncate">All Countries</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#eef6f5] text-[#095458]">
                        {cards.length}
                      </span>
                      {selectedCountry === 'all' && (
                        <Check className="w-4 h-4 text-[#0b383e]" />
                      )}
                    </span>
                  </button>

                  {countryOptions.map((option) => {
                    const isSelected = selectedCountry === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectCountry(option.key)}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#edf6f3] text-[#0b383e] font-bold'
                            : 'hover:bg-gray-50 text-[#131a1b] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          {option.flagCode && <CountryFlag code={option.flagCode} />}
                          <span className="text-sm truncate">{option.label}</span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#eef6f5] text-[#095458]">
                            {option.count}
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-[#0b383e]" />}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Live Result Count & Reset */}
          <div className="col-start-2 row-start-1 justify-self-end sm:order-3 flex items-center justify-end gap-2 sm:gap-3 text-xs sm:text-sm min-w-0">
            <span className="text-gray-600 font-medium truncate">
              Showing <strong className="text-[#0b383e] font-bold">{filteredCards.length}</strong> of{' '}
              {cards.length}
              <span className="hidden sm:inline"> testimonials</span>
            </span>

            {selectedCountry !== 'all' && (
              <button
                type="button"
                onClick={() => handleSelectCountry('all')}
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#095458] hover:text-[#0b383e] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#eef6f5] hover:bg-[#dceceb] transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Testimonials Grid */}
      {filteredCards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredCards.map((story, index) => {
            const normalizedCountry = normalizeStoryCountry(story.originCountry);
            const modalTitle = story.modalTitle ?? `${story.treatment} | Patient Story`;
            const imageLoading = index < 3 ? 'eager' : undefined;

            return (
              <article
                key={story.id}
                className="group bg-white border border-[#e6ecea] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 hover:border-[#8bd2ea] transition-all duration-300 flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveVideo({
                      url: story.videoUrl,
                      title: modalTitle,
                      originCountry: normalizedCountry,
                      originFlagCode: story.originFlagCode,
                    })
                  }
                  aria-label={`Play video testimonial: ${story.treatment}`}
                  className="flex-1 flex flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#095458]"
                >
                  {/* Video Poster Frame */}
                  <div className="relative aspect-video w-full overflow-hidden bg-[#0b383e]">
                    {story.poster?.src ? (
                      <>
                        {/* Blurred ambient backdrop for portrait 9:16 posters */}
                        <Image
                          src={story.poster.src}
                          alt=""
                          aria-hidden="true"
                          fill
                          loading={imageLoading}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                          className="object-cover scale-110 blur-xl opacity-65 pointer-events-none"
                        />
                        <Image
                          src={story.poster.src}
                          alt={`${story.treatment} patient video testimonial`}
                          fill
                          loading={imageLoading}
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                          className="object-contain transition-transform duration-500 group-hover:scale-[1.03] pointer-events-none"
                        />
                      </>
                    ) : (
                      <YouTubeThumbnail
                        youtubeUrl={story.videoUrl}
                        alt={`${story.treatment} patient video testimonial`}
                        loading={imageLoading}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                      />
                    )}

                    {/* Gradient Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/35 pointer-events-none" />

                    {/* Top Left Country Flag Pill */}
                    {normalizedCountry && (
                      <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 bg-black/65 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold border border-white/15 shadow-md pointer-events-none">
                        {story.originFlagCode && <CountryFlag code={story.originFlagCode} />}
                        <span>{normalizedCountry}</span>
                      </div>
                    )}

                    {/* Top Right Video Duration Pill */}
                    {story.videoDuration && (
                      <div className="absolute top-3.5 right-3.5 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[11px] font-semibold border border-white/15 pointer-events-none">
                        {story.videoDuration}
                      </div>
                    )}

                    {/* Centered Brand Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: 'var(--color-secondary)',
                          color: 'var(--color-primary)',
                        }}
                      >
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between w-full">
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#008329] mb-1.5">
                        {normalizedCountry
                          ? `Patient from ${normalizedCountry}`
                          : 'Verified Patient Story'}
                      </span>
                      <h3 className="text-[17px] sm:text-[18px] font-bold tracking-tight text-[#0b383e] group-hover:text-[#095458] transition-colors leading-snug line-clamp-2">
                        {story.treatment}
                      </h3>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="w-full px-5 sm:px-6 pb-5 pt-3 border-t border-[#f1f4f4] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#095458] group-hover:text-[#0b383e] transition-colors">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Watch story</span>
                    </span>
                    {story.videoDuration && (
                      <span className="text-xs font-semibold text-gray-500">
                        {story.videoDuration}
                      </span>
                    )}
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-white border border-[#e6ecea] rounded-[24px]">
          <p className="text-gray-500 text-base">
            No patient testimonials found for this country filter.
          </p>
          <button
            type="button"
            onClick={() => handleSelectCountry('all')}
            className="mt-4 px-5 py-2.5 rounded-full text-xs font-bold bg-[#0b383e] text-white hover:bg-[#0e484f] transition-colors cursor-pointer"
          >
            Show All Testimonials
          </button>
        </div>
      )}

      {/* Video Player Modal */}
      <StoryVideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />

      {/* Floating Move to Top Button (matching DoctorsGrid standard) */}
      <button
        type="button"
        onClick={handleMoveToTop}
        title="Move to top"
        aria-label="Move to top"
        className="fixed right-4 sm:right-6 bottom-[82px] sm:bottom-[92px] z-[890] inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-[#0b383e] text-white border border-[#0b383e] shadow-lg hover:bg-[#0e484f] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group"
      >
        <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
        <span>Move to top</span>
      </button>
    </div>
  );
};
