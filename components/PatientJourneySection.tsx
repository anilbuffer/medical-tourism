'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { PATIENT_JOURNEY_DATA } from '@/data/journeyData';
import { useConsultation } from '@/components/providers/ConsultationProvider';

interface PatientJourneySectionProps {
  initialStop?: number;
}

export const PatientJourneySection: React.FC<PatientJourneySectionProps> = ({
  initialStop = 0,
}) => {
  const {
    headingBefore,
    headingAccent,
    subline,
    whatYouDoLabel,
    whatWeDoLabel,
    coordinator,
    controls,
    hints,
    stops,
  } = PATIENT_JOURNEY_DATA;

  const totalStops = stops.length;
  const clampedInitial = Math.max(0, Math.min(totalStops, initialStop));

  const [activeIndex, setActiveIndex] = useState<number>(clampedInitial);
  const [maxVisited, setMaxVisited] = useState<number>(clampedInitial);
  const [scrollyEnabled, setScrollyEnabled] = useState<boolean>(true);
  const [isShortViewport, setIsShortViewport] = useState<boolean>(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const programmaticScrollRef = useRef<{
    step: number;
    targetY: number;
    until: number;
  } | null>(null);

  const { setOpen: setConsultationOpen } = useConsultation();

  // Enable scrolly story when motion is allowed and viewport height comfortably fits the sticky stage
  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => {
      const short = window.innerHeight < 560;
      setIsShortViewport(short);
      setScrollyEnabled(!motionMq.matches && !short);
    };
    check();
    motionMq.addEventListener('change', check);
    window.addEventListener('resize', check);
    return () => {
      motionMq.removeEventListener('change', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const getScrollGeometry = useCallback(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return null;
    const rect = trackEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const isDesktop = window.innerWidth >= 1024;
    const headerOffset = isDesktop ? 0 : (headerRef.current?.offsetHeight ?? 0);
    const travelDistance = Math.max(0, rect.height - headerOffset - vh);
    return { rect, vh, headerOffset, travelDistance };
  }, []);

  // Sync active stop with scroll progress while inside the scrolly runway
  useEffect(() => {
    if (!scrollyEnabled) return;

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const geom = getScrollGeometry();
      if (!geom || geom.travelDistance <= 60) return;

      const { rect, headerOffset, travelDistance } = geom;

      // Clear programmatic lock once target is reached or timer expires
      const lock = programmaticScrollRef.current;
      if (lock) {
        const now = performance.now();
        if (Math.abs(window.scrollY - lock.targetY) <= 8 || now > lock.until) {
          programmaticScrollRef.current = null;
        } else {
          return;
        }
      }

      const rawProgress = -(rect.top + headerOffset) / travelDistance;
      const clampedProgress = Math.max(0, Math.min(1, rawProgress));
      const nextStep = Math.min(totalStops, Math.floor(clampedProgress * (totalStops + 1)));

      setActiveIndex((prev) => (prev === nextStep ? prev : nextStep));
      setMaxVisited((prev) => (nextStep > prev ? nextStep : prev));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    const cancelProgrammaticLock = () => {
      programmaticScrollRef.current = null;
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', cancelProgrammaticLock, { passive: true });
    window.addEventListener('touchstart', cancelProgrammaticLock, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', cancelProgrammaticLock);
      window.removeEventListener('touchstart', cancelProgrammaticLock);
    };
  }, [scrollyEnabled, getScrollGeometry, totalStops]);

  const goToStop = useCallback(
    (stepIndex: number) => {
      const clamped = Math.max(0, Math.min(totalStops, stepIndex));
      setActiveIndex(clamped);
      setMaxVisited((prev) => Math.max(prev, clamped));

      if (!scrollyEnabled) return;
      const geom = getScrollGeometry();
      if (!geom || geom.travelDistance <= 60) return;

      const { rect, headerOffset, travelDistance } = geom;
      const trackTopDoc = window.scrollY + rect.top;
      const targetProgress = (clamped + 0.5) / (totalStops + 1);
      const targetY = Math.max(0, trackTopDoc + headerOffset + targetProgress * travelDistance);

      programmaticScrollRef.current = {
        step: clamped,
        targetY,
        until: performance.now() + 900,
      };
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [scrollyEnabled, getScrollGeometry, totalStops]
  );

  const isFinished = activeIndex >= totalStops;
  const currentStopIndex = Math.min(activeIndex, totalStops - 1);
  const currentStop = stops[currentStopIndex];

  const coordLabel =
    activeIndex === 0 || activeIndex >= totalStops - 1
      ? coordinator.awayLabel
      : coordinator.withYouLabel;

  const progressDashOffset = 100 - currentStop.at;
  const planeOutColor = activeIndex >= 1 ? '#136d78' : '#8fb4bd';
  const planeHomeColor = activeIndex >= totalStops - 1 ? '#136d78' : '#8fb4bd';

  const canGoBack = activeIndex > 0;
  const nextButtonLabel =
    activeIndex === totalStops - 1
      ? controls.seeWholeTripLabel
      : `${controls.nextPrefix}${stops[Math.min(activeIndex + 1, totalStops - 1)].label}`;

  const hintText = isFinished
    ? hints.finished
    : maxVisited >= totalStops
      ? `${hints.stopPrefix}${activeIndex + 1}${hints.ofConnector}${totalStops}`
      : `${hints.stopPrefix}${activeIndex + 1}${hints.ofConnector}${totalStops}${hints.incompleteSuffix}`;

  const handleEnquiryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setConsultationOpen(true);
  };

  return (
    <section
      id="patient-journey"
      aria-labelledby="patient-journey-heading"
      className="bg-[#f4f9fa] text-[#475a5e] font-sans text-[17px] leading-[1.5]"
    >
      <div
        ref={trackRef}
        className={`relative flex flex-col ${
          !isShortViewport
            ? 'motion-safe:min-h-[340vh] motion-safe:lg:min-h-[380vh]'
            : ''
        }`}
      >
        <div
          className={`w-full ${
            !isShortViewport
              ? 'motion-safe:max-lg:flex-1 motion-safe:max-lg:flex motion-safe:max-lg:flex-col motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:min-h-[100svh] motion-safe:lg:flex motion-safe:lg:flex-col motion-safe:lg:justify-center'
              : ''
          } px-[20px] pt-[52px] pb-[44px] sm:px-[32px] lg:px-[48px] lg:pt-[clamp(24px,4vh,56px)] lg:pb-[clamp(24px,4vh,56px)]`}
        >
          <div
            className={`max-w-[1240px] w-full mx-auto flex flex-col gap-[22px] lg:gap-[clamp(18px,2.4vh,30px)] ${
              !isShortViewport ? 'motion-safe:max-lg:flex-1' : ''
            }`}
          >
            {/* Header */}
            <div
              ref={headerRef}
              className="flex flex-col gap-3 items-center text-center"
            >
              <h2
                id="patient-journey-heading"
                className="m-0 text-[clamp(30px,3.6vw,52px)] leading-[1.12] tracking-[-0.035em] font-semibold text-[#0b383e] text-balance"
              >
                {headingBefore}{' '}
                <span
                  className="rounded-[12px] px-[10px] py-[1px]"
                  style={{
                    backgroundColor: 'rgba(139, 210, 234, 0.3)',
                    boxDecorationBreak: 'clone',
                    WebkitBoxDecorationBreak: 'clone',
                  }}
                >
                  {headingAccent}
                </span>
              </h2>
              <p className="m-0 text-[16px] sm:text-[18px] leading-[1.5] text-[#475a5e] text-balance max-w-3xl">
                {subline}
              </p>
            </div>

            {/* Sticky interactive rail + stage on mobile/tablet when scrolly is enabled */}
            <div
              className={`flex flex-col gap-[20px] lg:gap-[clamp(18px,2.4vh,30px)] ${
                !isShortViewport
                  ? 'motion-safe:max-lg:sticky motion-safe:max-lg:top-0 motion-safe:max-lg:min-h-[100svh] motion-safe:max-lg:justify-center motion-safe:max-lg:py-3 motion-safe:max-lg:gap-3.5'
                  : ''
              }`}
            >
              {/* Journey Progress Rail */}
              <div className="pb-[12px] sm:pb-[16px] lg:pb-[34px]">
                <div className="relative w-full aspect-[1400/84] min-h-[28px]">
                  <svg
                    viewBox="0 0 1400 84"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full block overflow-visible"
                  >
                    <path
                      d="M300 66 H1100"
                      fill="none"
                      stroke="#c3d8dd"
                      strokeWidth="2.5"
                      className="stroke-[7] lg:stroke-[2.5]"
                    />
                    <path
                      d="M100 66 Q200 -14 300 66 M1100 66 Q1200 -14 1300 66"
                      fill="none"
                      stroke="#a9c8d0"
                      strokeWidth="2.5"
                      strokeDasharray="2 9"
                      strokeLinecap="round"
                      className="stroke-[7] lg:stroke-[2.5]"
                    />
                    <path
                      pathLength={100}
                      strokeDasharray="100 100"
                      strokeDashoffset={progressDashOffset}
                      d="M100 66 Q200 -14 300 66 H1100 Q1200 -14 1300 66"
                      fill="none"
                      stroke="#136d78"
                      strokeWidth="3"
                      className="stroke-[7] lg:stroke-[3] transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
                    />
                    <g
                      fill={planeOutColor}
                      transform="translate(200 26) rotate(90) scale(1.25) translate(-12 -12)"
                      className="hidden lg:block transition-colors duration-500"
                    >
                      <path
                        d="M21 15.5v-2l-7.5-4.7V4a1.5 1.5 0 0 0-3 0v4.8L3 13.5v2l7.5-2.3v4.3L8.5 19v1.5l3.5-.9 3.5.9V19l-2-1.5v-4.3z"
                        stroke="#f4f9fa"
                        strokeWidth="5"
                        paintOrder="stroke"
                      />
                    </g>
                    <g
                      fill={planeHomeColor}
                      transform="translate(1200 26) rotate(90) scale(1.25) translate(-12 -12)"
                      className="hidden lg:block transition-colors duration-500"
                    >
                      <path
                        d="M21 15.5v-2l-7.5-4.7V4a1.5 1.5 0 0 0-3 0v4.8L3 13.5v2l7.5-2.3v4.3L8.5 19v1.5l3.5-.9 3.5.9V19l-2-1.5v-4.3z"
                        stroke="#f4f9fa"
                        strokeWidth="5"
                        paintOrder="stroke"
                      />
                    </g>
                  </svg>

                  {stops.map((stop, k) => {
                    const isOn = k === activeIndex;
                    const isPast = k <= activeIndex;
                    const isLocked = k > maxVisited;
                    const leftPct = `${(k + 0.5) / 0.07}%`;

                    return (
                      <button
                        key={stop.id}
                        type="button"
                        aria-label={stop.label}
                        aria-pressed={isOn}
                        disabled={isLocked}
                        onClick={() => goToStop(k)}
                        style={{ left: leftPct, top: '78.5%' }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-[44px] h-[44px] p-0 border-0 bg-transparent flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#136d78] rounded-full ${
                          isLocked ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`box-border rounded-full bg-white transition-all duration-300 ${
                            isOn
                              ? 'w-[22px] h-[22px] sm:w-[28px] sm:h-[28px] border-[6px] sm:border-[8px]'
                              : 'w-[14px] h-[14px] sm:w-[16px] sm:h-[16px]'
                          }`}
                          style={{
                            borderStyle: 'solid',
                            borderWidth: isOn ? undefined : isPast ? '8px' : '3px',
                            borderColor: isPast ? '#136d78' : '#a9c8d0',
                            boxShadow: isOn
                              ? '0 0 0 7px rgba(139, 210, 234, 0.45)'
                              : '0 0 0 4px #f4f9fa',
                          }}
                        />
                        <span
                          className="hidden lg:block absolute top-[44px] left-1/2 -translate-x-1/2 whitespace-nowrap text-[17px] leading-[1.2] transition-colors"
                          style={{
                            fontWeight: isOn ? 800 : 600,
                            color: isPast ? '#0b383e' : '#5b6f73',
                          }}
                        >
                          {stop.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Stop Stage Card */}
              {!isFinished ? (
                <div
                  className="grid grid-cols-1 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] bg-white rounded-tl-[4px] rounded-tr-[48px] lg:rounded-tr-[76px] rounded-br-[4px] rounded-bl-[48px] lg:rounded-bl-[76px] overflow-hidden shadow-[0_24px_60px_rgba(11,56,62,0.1)]"
                >
                  {/* Photo Column */}
                  <div className="relative w-full min-w-0 h-[180px] sm:h-[260px] md:h-[310px] lg:h-full lg:min-h-[clamp(370px,48vh,490px)] bg-[#dbe9ec] overflow-hidden">
                    {stops.map((stop, k) => {
                      const isShow = k === currentStopIndex;
                      return (
                        <Image
                          key={stop.id}
                          src={stop.photo}
                          alt={isShow ? stop.alt : ''}
                          aria-hidden={!isShow}
                          fill
                          loading="eager"
                          sizes="(max-width: 1023px) 100vw, 62vw"
                          className="object-cover transition-opacity duration-700 ease-in-out motion-reduce:transition-none"
                          style={{
                            objectPosition: stop.pos,
                            opacity: isShow ? 1 : 0,
                          }}
                        />
                      );
                    })}

                    {/* Coordinator Badge */}
                    <div className="absolute right-3 bottom-3 sm:right-5 sm:bottom-5 z-10 flex items-center gap-2.5 sm:gap-3 bg-white rounded-full py-[5px] pr-[14px] pl-[5px] sm:py-[7px] sm:pr-[22px] sm:pl-[7px] text-[#0b383e] text-[13px] sm:text-[16px] leading-[1.25] font-bold shadow-sm max-w-[calc(100%-24px)]">
                      <Image
                        src={coordinator.photo}
                        alt=""
                        width={42}
                        height={42}
                        className="w-[34px] h-[34px] sm:w-[42px] sm:h-[42px] rounded-full object-cover shrink-0"
                        style={{ objectPosition: coordinator.pos }}
                      />
                      <span className="truncate">{coordLabel}</span>
                    </div>
                  </div>

                  {/* Details Panel */}
                  <div
                    aria-live="polite"
                    className="min-w-0 p-[20px] sm:p-[28px] lg:px-[44px] lg:py-[clamp(26px,3.5vh,40px)] flex flex-col gap-[14px] sm:gap-[20px] lg:gap-[22px] bg-white"
                  >
                    <h3 className="m-0 text-[26px] sm:text-[32px] lg:text-[clamp(30px,2.7vw,38px)] leading-[1.1] tracking-[-0.03em] font-semibold text-[#0b383e]">
                      {currentStop.label}
                    </h3>

                    <div>
                      <div className="text-[14px] sm:text-[16px] font-bold text-[#136d78] mb-1">
                        {whatYouDoLabel}
                      </div>
                      <div className="text-[18px] sm:text-[22px] leading-[1.35] font-semibold text-[#0b383e]">
                        {currentStop.you}
                      </div>
                    </div>

                    <div className="border-t border-[#dde8ea] pt-[14px] sm:pt-[20px] flex-1">
                      <div className="text-[14px] sm:text-[16px] font-bold text-[#136d78] mb-2 sm:mb-2.5">
                        {whatWeDoLabel}
                      </div>
                      <div className="flex flex-col gap-2 sm:gap-3">
                        {currentStop.we.map((line) => (
                          <div
                            key={line}
                            className="flex gap-2.5 sm:gap-3 text-[15px] sm:text-[17px] leading-[1.38] sm:leading-[1.4] text-[#475a5e]"
                          >
                            <Check
                              className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] text-[#136d78] shrink-0 mt-[2px]"
                              strokeWidth={2.5}
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex gap-3 pt-1">
                      {canGoBack && (
                        <button
                          type="button"
                          onClick={() => goToStop(activeIndex - 1)}
                          aria-label={controls.previousAriaLabel}
                          className="shrink-0 w-[46px] h-[46px] sm:w-[54px] sm:h-[54px] rounded-full border border-[#b9cfd4] bg-white text-[#0b383e] flex items-center justify-center cursor-pointer hover:bg-[#f4f9fa] transition-colors"
                        >
                          <ArrowLeft className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => goToStop(activeIndex + 1)}
                        className="flex-1 min-h-[46px] sm:min-h-[54px] px-5 border-0 rounded-full bg-[#0b383e] hover:bg-[#095458] text-white text-[15px] sm:text-[17px] font-bold flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
                      >
                        <span className="truncate">{nextButtonLabel}</span>
                        <ArrowRight
                          className="w-5 h-5 text-[#8bd2ea] shrink-0"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Whole Trip Summary Card (After Home again) */
                <div className="bg-white rounded-tl-[4px] rounded-tr-[48px] lg:rounded-tr-[76px] rounded-br-[4px] rounded-bl-[48px] lg:rounded-bl-[76px] overflow-hidden shadow-[0_24px_60px_rgba(11,56,62,0.1)]">
                  {/* Desktop 7 vertical slices */}
                  <div className="hidden lg:grid grid-cols-7 gap-1">
                    {stops.map((stop, k) => (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => goToStop(k)}
                        aria-label={stop.label}
                        className="group relative p-0 border-0 bg-transparent cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-[#136d78]"
                      >
                        <div className="relative w-full h-[clamp(250px,35vh,350px)] overflow-hidden">
                          <Image
                            src={stop.photo}
                            alt=""
                            fill
                            sizes="180px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            style={{ objectPosition: stop.crop }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Mobile / Tablet 2-column grid with full-width final stop */}
                  <div className="grid lg:hidden grid-cols-2 gap-1">
                    {stops.map((stop, k) => {
                      const isLast = k === totalStops - 1;
                      return (
                        <button
                          key={stop.id}
                          type="button"
                          onClick={() => goToStop(k)}
                          className={`p-0 pb-2 sm:pb-3 border-0 bg-white text-left text-[#0b383e] cursor-pointer ${
                            isLast ? 'col-span-2' : ''
                          }`}
                        >
                          <div className="relative w-full h-[72px] sm:h-[112px] overflow-hidden">
                            <Image
                              src={stop.photo}
                              alt=""
                              fill
                              sizes={isLast ? '100vw' : '50vw'}
                              className="object-cover"
                              style={{ objectPosition: stop.pos }}
                            />
                          </div>
                          <span className="block mt-1.5 sm:mt-2.5 mx-2.5 sm:mx-3.5 text-[13px] sm:text-[17px] leading-[1.25] font-bold">
                            {stop.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Coordinator Summary + CTAs */}
                  <div className="p-[16px] sm:p-[24px] lg:px-[44px] lg:py-[28px] flex flex-wrap items-center gap-[14px] sm:gap-[20px_28px]">
                    <div className="flex-1 basis-[260px] flex items-center gap-3.5 sm:gap-[18px]">
                      <Image
                        src={coordinator.photo}
                        alt={coordinator.alt}
                        width={72}
                        height={72}
                        className="shrink-0 w-[48px] h-[48px] sm:w-[72px] sm:h-[72px] rounded-full object-cover"
                        style={{ objectPosition: coordinator.pos }}
                      />
                      <div className="text-[16px] sm:text-[22px] leading-[1.3] tracking-[-0.01em] font-semibold text-[#0b383e] max-w-[420px]">
                        {coordinator.summaryText}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 sm:gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => goToStop(0)}
                        className="min-h-[44px] sm:min-h-[54px] px-5 sm:px-7 rounded-full border border-[#b9cfd4] bg-white hover:bg-[#f4f9fa] text-[#0b383e] text-[14px] sm:text-[17px] font-bold cursor-pointer transition-colors"
                      >
                        {controls.againLabel}
                      </button>
                      <a
                        href={controls.ctaHref}
                        onClick={handleEnquiryClick}
                        className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[54px] px-6 sm:px-8 rounded-full bg-[#8bd2ea] hover:bg-[#72c2dc] text-[#0b383e] text-[14px] sm:text-[17px] font-extrabold no-underline transition-colors cursor-pointer"
                      >
                        {controls.ctaLabel}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Hint */}
              <p className="m-0 text-center text-[14px] sm:text-[16px] font-semibold text-[#475a5e] text-balance">
                {hintText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
