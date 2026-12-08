'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import type { Doctor, Hospital, SpecialtyItem, TreatmentItem } from '@/types';
import { TreatmentsDoctorsCarousel } from '@/components/TreatmentsDoctorsCarousel';
import { useSpecialty } from '@/components/providers/AppProviders';

const SPECIALTY_TITLE_BY_ID: Record<string, string> = {
  orthopaedics: 'Orthopaedics & Joint Care',
  cosmetic: 'Cosmetic Surgery',
  eye: 'Eye Care & Refractive Surgery',
  dental: 'Dental Implants & Smile Design',
  fertility: 'Fertility & IVF',
  cardiac: 'Cardiology & Cardiac Surgery',
};

const SPECIALTY_PARAM_ALIASES: Record<string, string> = {
  ortho: 'orthopaedics',
  plastic: 'cosmetic',
};

function normalizeSpecialtyParam(param: string | null, specialties: SpecialtyItem[]): string {
  if (!param) return 'all';
  const cleaned = param.trim().toLowerCase();
  const resolved = SPECIALTY_PARAM_ALIASES[cleaned] ?? cleaned;
  const isKnown =
    resolved in SPECIALTY_TITLE_BY_ID || specialties.some((spec) => spec.id === resolved);
  return isKnown ? resolved : 'all';
}

interface MedicalTreatmentsFilterProps {
  /** The website's treatments, specialties, doctors, and hospitals, read from the API by the page. */
  treatments: TreatmentItem[];
  specialties: SpecialtyItem[];
  doctors: Doctor[];
  hospitals?: Hospital[];
}

export const MedicalTreatmentsFilter: React.FC<MedicalTreatmentsFilterProps> = ({
  treatments,
  specialties,
  doctors,
  hospitals = [],
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawSpecialtyParam = searchParams.get('specialty');
  const activeFilter = normalizeSpecialtyParam(rawSpecialtyParam, specialties);

  const {
    selectedSpecialtySlug,
    setTreatmentSelection,
    clearTreatmentSelection,
  } = useSpecialty();
  const prevEffectParamRef = useRef<string | null>(null);

  const titleForSpecialty = (slug: string) =>
    SPECIALTY_TITLE_BY_ID[slug] ?? specialties.find((s) => s.id === slug)?.name ?? '';

  useEffect(() => {
    const prev = prevEffectParamRef.current;
    prevEffectParamRef.current = activeFilter;

    if (activeFilter !== 'all') {
      // Preserve an active package when returning to a matching ?specialty= filter.
      if (selectedSpecialtySlug !== activeFilter) {
        setTreatmentSelection({
          specialty: titleForSpecialty(activeFilter),
          specialtySlug: activeFilter,
          packageId: null,
        });
      }
    } else if (prev !== null && prev !== 'all') {
      clearTreatmentSelection();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, clearTreatmentSelection, setTreatmentSelection]);

  const handleSelectFilter = (filterId: string) => {
    const isKnown =
      filterId in SPECIALTY_TITLE_BY_ID || specialties.some((spec) => spec.id === filterId);
    const nextFilter = isKnown ? filterId : 'all';

    if (nextFilter === 'all') {
      clearTreatmentSelection();
    } else {
      setTreatmentSelection({
        specialty: titleForSpecialty(nextFilter),
        specialtySlug: nextFilter,
        packageId: null,
      });
    }

    const isAlreadySynced =
      activeFilter === nextFilter &&
      (nextFilter === 'all' ? rawSpecialtyParam === null : rawSpecialtyParam === nextFilter);

    if (isAlreadySynced) return;

    const params = new URLSearchParams(searchParams.toString());
    if (nextFilter === 'all') {
      params.delete('specialty');
    } else {
      params.set('specialty', nextFilter);
    }

    const query = params.toString();
    const nextUrl = query ? `${pathname}?${query}` : pathname;
    window.history.replaceState(null, '', nextUrl);
  };

  const filteredTreatments =
    activeFilter === 'all'
      ? treatments
      : treatments.filter((t) => t.spec === activeFilter);

  return (
    <div>
      {/* Head with Chips */}
      <div className="flex flex-col  justify-between gap-6 mb-10 pb-6 border-b border-[#e6ecea]">
        <div>
          <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight text-[#0b383e] leading-tight">
            Choose a{' '}
            <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold">
              specialty
            </span>
          </h2>
          <p className="mt-3 text-[16px] text-gray-700 max-w-2xl font-normal leading-relaxed">
            We focus on planned, elective treatment, where travelling makes sense and there&apos;s time to prepare properly.
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={activeFilter === 'all'}
            onClick={() => handleSelectFilter('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[#0b383e] text-white shadow-sm'
                : 'bg-white text-gray-700 hover:bg-[#eef6f5] border border-[#d6e3df]'
            }`}
          >
            All
          </button>
          {specialties.map((spec) => (
            <button
              key={spec.id}
              type="button"
              aria-pressed={activeFilter === spec.id}
              onClick={() => handleSelectFilter(spec.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeFilter === spec.id
                  ? 'bg-[#0b383e] text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-[#eef6f5] border border-[#d6e3df]'
              }`}
            >
              {spec.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of 9 Media Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTreatments.map((t) => (
          <Link
            key={t.slug}
            href={`/treatments/${t.slug}`}
            onClick={() =>
              setTreatmentSelection({
                specialty: titleForSpecialty(t.spec) || t.specName,
                specialtySlug: t.spec,
                packageId: null,
              })
            }
            className="group flex flex-col justify-between rounded-[24px] bg-white border border-[#e6ecea] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 hover:border-[#8bd2ea] transition-all"
          >
            <div>
              {/* Media Image with Tag Dot */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                <Image
                  src={t.img}
                  alt={t.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                    {t.specName}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6">
                <h3 className="text-[20px] font-bold text-[#0b383e] tracking-tight mb-2 group-hover:text-[#0e484f] transition-colors">
                  {t.name}
                </h3>
                <p className="text-[14px] text-gray-600 font-normal leading-[1.6] line-clamp-3">
                  {t.summary}
                </p>
              </div>
            </div>

            {/* Bottom Arrow / Price Link */}
            <div className="px-6 pb-6 pt-2">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0b383e] group-hover:text-[#008329] transition-colors">
                <span>
                  {t.priceMode === 'range' && t.priceFrom !== null && t.priceTo
                    ? `Range $${t.priceFrom.toLocaleString()} – $${t.priceTo.toLocaleString()}`
                    : t.priceFrom !== null
                    ? `Starting $${t.priceFrom.toLocaleString()}`
                    : 'Quoted after review'}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Specialists Carousel based on active specialty filter */}
      <div className="mt-16 sm:mt-20 pt-12 sm:pt-16 border-t border-[#e6ecea]">
        <TreatmentsDoctorsCarousel
          activeFilter={activeFilter}
          doctors={doctors}
          hospitals={hospitals}
          specialties={specialties}
        />
      </div>
    </div>
  );
};
