'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MapPin } from 'lucide-react';
import { getHospitalDisplayMeta } from '@/lib/website/hospitalDisplay';
import type { Hospital } from '@/types';

function extractCityLabel(location: string): string {
  const parts = location
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return 'Other';
  if (parts.length >= 3) return parts[parts.length - 2];
  if (parts.length === 2) {
    return /^sector\b/i.test(parts[0]) ? parts[1] : parts[0];
  }
  return parts[0];
}

function toCityKey(cityLabel: string): string {
  return (
    cityLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'other'
  );
}

interface HospitalsFilterGridProps {
  /** Hospitals read from the API by the page. */
  hospitals: Hospital[];
}

export function HospitalsFilterGrid({ hospitals }: HospitalsFilterGridProps) {
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  const locationTabs = useMemo(() => {
    const tabs: { id: string; label: string }[] = [{ id: 'all', label: 'All' }];
    const seen = new Set<string>();
    for (const hospital of hospitals) {
      const label = extractCityLabel(hospital.city);
      const key = toCityKey(label);
      if (!seen.has(key)) {
        seen.add(key);
        tabs.push({ id: key, label });
      }
    }
    return tabs;
  }, [hospitals]);

  const filteredHospitals = useMemo(() => {
    if (selectedLocation === 'all') return hospitals;
    return hospitals.filter(
      (hospital) => toCityKey(extractCityLabel(hospital.city)) === selectedLocation,
    );
  }, [hospitals, selectedLocation]);

  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12 pb-4 border-b border-[#e6ecea]">
        <div>
          <h2
            className="text-[30px] sm:text-[40px] font-bold tracking-tight leading-tight"
            style={{ color: 'var(--color-primary)' }}
          >
            Where you&apos;ll be{' '}
            <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.25)] font-semibold">
              treated
            </span>
          </h2>
        </div>

        {/* Dynamic Location Filter Pills */}
        {locationTabs.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {locationTabs.map((tab) => {
              const isSelected = selectedLocation === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedLocation(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0b383e] text-white shadow-xs'
                      : 'bg-[#eef6f5] text-medium border border-[#d6e3df] hover:bg-[#e1efec]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
        {filteredHospitals.map((hospital) => {
          const { hasAccreditationBadge, primaryBadge, secondaryBadge } =
            getHospitalDisplayMeta(hospital);

          return (
            <Link
              key={hospital.slug}
              href={`/hospitals/${hospital.slug}`}
              className="group block rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#095458]"
            >
              <article className="bg-white border border-[#e6ecea] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] group-hover:shadow-xl group-hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
                <div>
                  {/* Hospital Image Container */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                    <Image
                      src={hospital.img}
                      alt={hospital.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    {primaryBadge && (
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                          {hasAccreditationBadge && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                          )}
                          {primaryBadge}
                        </span>
                        {secondaryBadge && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                            {secondaryBadge}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-6">
                    <h3
                      className="text-[20px] sm:text-[22px] font-bold tracking-tight mb-1.5 group-hover:text-[#095458] transition-colors"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {hospital.name}
                    </h3>
                    <p className="text-[16px] text-medium leading-relaxed font-normal mb-3">
                      {hospital.focus}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#008329]">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{hospital.city}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="px-6 pb-6 pt-2 border-t border-[#f1f4f4] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#095458] transition-colors">
                    <span>View details</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </article>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
