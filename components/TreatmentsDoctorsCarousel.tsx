'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Stethoscope, ArrowRight, User, Building2 } from 'lucide-react';
import useEmblaCarousel, { UseEmblaCarouselType } from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { useViewportAutoplay } from '@/hooks/useViewportAutoplay';
import { useHorizontalWheel } from '@/hooks/useHorizontalWheel';
import type { Doctor, Hospital, SpecialtyItem } from '@/types';

interface TreatmentsDoctorsCarouselProps {
  activeFilter: string;
  /** The website's doctors, hospitals, and specialties, read from the API by the page. */
  doctors: Doctor[];
  hospitals?: Hospital[];
  specialties?: SpecialtyItem[];
  /** Optional hospital slug (e.g. from `?hospital=`) to show specialists from that hospital only. */
  hospitalFilter?: string | null;
}

const SPECIALTY_MAP: Record<string, { group: string; label: string }> = {
  all: { group: 'all', label: 'Specialist' },
  cosmetic: { group: 'cosmetic', label: 'Cosmetic Surgery' },
  plastic: { group: 'cosmetic', label: 'Cosmetic Surgery' },
  orthopaedics: { group: 'ortho', label: 'Orthopaedics' },
  ortho: { group: 'ortho', label: 'Orthopaedics' },
  cardiac: { group: 'cardiac', label: 'Cardiac Care' },
  fertility: { group: 'fertility', label: 'Fertility & IVF' },
  eye: { group: 'eye', label: 'Ophthalmology' },
  dental: { group: 'dental', label: 'Dental' },
};

export const TreatmentsDoctorsCarousel: React.FC<TreatmentsDoctorsCarouselProps> = ({
  activeFilter,
  doctors,
  hospitals = [],
  specialties = [],
  hospitalFilter = null,
}) => {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);

  const hospitalNames = useMemo(() => {
    const map: Record<string, string> = {};
    for (const h of hospitals) {
      map[h.slug] = h.short || h.name;
    }
    return map;
  }, [hospitals]);

  const activeHospital = useMemo(() => {
    if (!hospitalFilter) return null;
    const normalized = hospitalFilter.trim().toLowerCase();
    return hospitals.find((h) => h.slug.toLowerCase() === normalized) ?? null;
  }, [hospitalFilter, hospitals]);

  const apiSpecialtyName = specialties.find((s) => s.id === activeFilter)?.name;
  const specialtyInfo = SPECIALTY_MAP[activeFilter] || {
    group: activeFilter,
    label: apiSpecialtyName || 'Specialist',
  };

  const filteredDoctors = useMemo(() => {
    const bySpecialty =
      specialtyInfo.group === 'all'
        ? doctors
        : doctors.filter(
            (doc: Doctor) =>
              doc.group === specialtyInfo.group ||
              doc.group === activeFilter ||
              doc.specialtySlug === activeFilter,
          );

    const byHospital = activeHospital
      ? bySpecialty.filter((doc: Doctor) => doc.hospital === activeHospital.slug)
      : bySpecialty;

    return specialtyInfo.group === 'all' && !activeHospital
      ? byHospital.slice(0, 16)
      : byHospital;
  }, [doctors, specialtyInfo.group, activeFilter, activeHospital]);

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
    ]
  );

  const { sectionRef } = useViewportAutoplay<HTMLDivElement>({ emblaApi });

  const onSelect = useCallback((api: UseEmblaCarouselType[1]) => {
    if (!api) return;
    const canScroll = api.scrollSnapList().length > 1;
    setPrevBtnDisabled(!canScroll || !api.canScrollPrev());
    setNextBtnDisabled(!canScroll || !api.canScrollNext());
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
  }, [emblaApi, onSelect, filteredDoctors]);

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

  if (filteredDoctors.length === 0 && !activeHospital) {
    return null;
  }

  const headingHighlight =
    specialtyInfo.group === 'all' ? 'clinical team' : `${specialtyInfo.label}`;
  const activeHospitalLabel = activeHospital ? activeHospital.short || activeHospital.name : null;

  return (
    <div ref={sectionRef} className="w-full">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 sm:mb-10">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#eef6f5] text-[#0b383e] border border-[#d6e9e4]">
              <Stethoscope className="w-3.5 h-3.5 text-[#008329]" />
              <span>Care Team &amp; Specialists</span>
            </div>
            {activeHospitalLabel && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#dcf1f8] text-[#0b383e] border border-[#b8e0ea]">
                <Building2 className="w-3.5 h-3.5 text-[#095458]" />
                <span>{activeHospitalLabel}</span>
              </div>
            )}
          </div>
          <h3 className="text-[26px] sm:text-[34px] font-bold tracking-tight text-[#0b383e] leading-tight">
            Meet our{' '}
            <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold">
              {headingHighlight}
            </span>{' '}
            specialists
            {activeHospitalLabel ? ` at ${activeHospitalLabel}` : ''}
          </h3>
          <p className="mt-2 text-sm sm:text-base text-gray-600 max-w-2xl font-normal leading-relaxed">
            {activeHospital
              ? `Showing specialists practicing at ${activeHospital.name}. Consult on video directly before you travel.`
              : 'Consult on video directly with experienced specialists who evaluate your case and plan treatment before you travel.'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0 self-start sm:self-end">
          <Link
            href="/doctors"
            className="h-[38px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-all border border-gray-300 hover:border-gray-900 text-gray-800 hover:text-gray-950 bg-white shadow-2xs hover:shadow-xs"
          >
            View all doctors &rarr;
          </Link>

          {/* Carousel Arrows */}
          {filteredDoctors.length > 0 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={scrollPrev}
                disabled={prevBtnDisabled}
                className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                  !prevBtnDisabled
                    ? 'border-gray-300 bg-white text-gray-900 shadow-xs hover:border-gray-900 hover:bg-gray-50'
                    : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-40'
                }`}
                aria-label="Previous specialist"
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
                aria-label="Next specialist"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Empty state when filtered hospital has no specialists for this specialty */}
      {filteredDoctors.length === 0 && activeHospital ? (
        <div className="rounded-[24px] bg-[#fafcfb] border border-[#e6ecea] p-8 sm:p-10 text-center">
          <p className="text-base font-semibold text-[#0b383e]">
            No {specialtyInfo.label.toLowerCase()} specialists are currently listed at {activeHospital.name}.
          </p>
        </div>
      ) : (
      /* Embla Slider Viewport */
      <div className="overflow-hidden overscroll-x-contain w-full -mx-4 px-4 sm:mx-0 sm:px-0 py-2" ref={emblaRef}>
        <div className="flex -ml-5 sm:-ml-6 touch-pan-y items-stretch">
          {filteredDoctors.map((doc: Doctor) => (
            <div
              key={doc.slug}
              className="pl-5 sm:pl-6 min-w-0 flex-[0_0_84%] sm:flex-[0_0_46%] md:flex-[0_0_31%] lg:flex-[0_0_24%] flex flex-col"
            >
              <Link
                href={`/doctors/${doc.slug}`}
                className="group bg-white border border-[#e6ecea] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full"
              >
                <div>
                  {/* Photo */}
                  <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-gray-100">
                    {doc.img ? (
                      <Image
                        src={doc.img}
                        alt={doc.name}
                        fill
                        sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 25vw"
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#eaf4f6] via-[#d6edf2] to-[#b8e0ea] group-hover:scale-105 transition-transform duration-500 select-none">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/75 border-2 border-[#8bd2ea]/50 flex items-center justify-center shadow-sm">
                          <User className="w-12 h-12 sm:w-14 sm:h-14 text-[#0b383e]/60 stroke-[1.5]" />
                        </div>
                        {doc.initials && (
                          <span className="mt-2 text-xs font-bold tracking-widest text-[#0b383e]/55 uppercase">
                            {doc.initials}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                    {/* Hospital badge */}
                    <div className="absolute top-3.5 left-3.5">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                        {(doc.hospital && hospitalNames[doc.hospital]) ||
                          doc.hospitalName ||
                          'Specialist'}
                      </span>
                    </div>

                    {/* Experience badge */}
                    {doc.years && (
                      <div className="absolute top-3.5 right-3.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0b383e]/85 backdrop-blur-xs text-white shadow-xs">
                          {doc.years} exp
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-5">
                    <h4 className="text-[18px] sm:text-[19px] font-bold tracking-tight mb-1 text-[#0b383e] group-hover:text-[#095458] transition-colors leading-snug">
                      {doc.name}
                    </h4>
                    <p className="text-[13px] sm:text-[14px] text-gray-600 font-medium leading-relaxed mb-2 line-clamp-2">
                      {doc.role}
                    </p>
                    <div className="pt-1">
                      <span className="text-[12px] sm:text-[13px] font-bold text-[#008329]">
                        {doc.department || doc.specialty}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-5 pb-5 pt-2 border-t border-[#f1f4f4] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#095458] group-hover:text-[#0b383e] transition-colors">
                    <span>View profile</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
};
