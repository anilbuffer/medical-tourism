import React from 'react';

interface PageHeroSkeletonProps {
  compact?: boolean;
  hasActions?: boolean;
  hasEyebrow?: boolean;
}

/** Matches `PageHero` dimensions and `#0b383e` backdrop for smooth streaming transitions. */
export function PageHeroSkeleton({
  compact = false,
  hasActions = false,
  hasEyebrow = false,
}: PageHeroSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-[#0b383e] flex flex-col justify-center ${
        compact
          ? 'pt-[130px] sm:pt-[140px] pb-12 sm:pb-14'
          : 'pt-[140px] sm:pt-[168px] pb-16 sm:pb-24 min-h-[480px] sm:min-h-[540px] lg:min-h-[580px]'
      }`}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(900px 420px at 85% 0%, rgba(139, 210, 234, 0.22), transparent 60%), linear-gradient(180deg, rgba(7, 43, 46, 0.70) 0%, rgba(11, 56, 62, 0.86) 70%, rgba(11, 56, 62, 0.96) 100%)',
        }}
      />
      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 w-full animate-pulse">
        {/* Breadcrumb placeholder */}
        <div className="flex items-center gap-2 mb-6">
          <div className="h-3.5 w-12 rounded-full bg-white/15" />
          <div className="h-3.5 w-2 rounded-full bg-white/10" />
          <div className="h-3.5 w-28 rounded-full bg-white/20" />
        </div>

        {hasEyebrow && <div className="h-6 w-36 rounded-full bg-[#8bd2ea]/25 mb-4" />}

        {/* Title lines */}
        <div className="space-y-3 max-w-2xl">
          <div className="h-10 sm:h-14 w-4/5 rounded-2xl bg-white/20" />
          <div className="h-10 sm:h-14 w-3/5 rounded-2xl bg-[#8bd2ea]/25" />
        </div>

        {/* Lede */}
        <div className="mt-5 space-y-2.5 max-w-xl">
          <div className="h-4 w-full rounded-full bg-white/15" />
          <div className="h-4 w-5/6 rounded-full bg-white/15" />
        </div>

        {hasActions && (
          <div className="flex flex-wrap gap-3 mt-8">
            <div className="h-12 w-52 rounded-full bg-[#8bd2ea]/35" />
            <div className="h-12 w-40 rounded-full bg-white/15" />
          </div>
        )}
      </div>
    </div>
  );
}

export interface CardGridSkeletonProps {
  count?: number;
  columns?: 2 | 3;
  showFilterBar?: boolean;
  showSearch?: boolean;
  showCardImage?: boolean;
}

/** Reusable skeleton grid for treatments, treatment costs, hospitals, and doctors listings. */
export function CardGridSkeleton({
  count = 6,
  columns = 3,
  showFilterBar = true,
  showSearch = false,
  showCardImage = true,
}: CardGridSkeletonProps) {
  const gridCols =
    columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="animate-pulse">
      {showFilterBar && (
        <div className="mb-10 pb-6 border-b border-[#e6ecea] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-lg w-full">
              <div className="h-8 sm:h-10 w-64 rounded-xl bg-[#dce7e5]" />
              <div className="h-4 w-full max-w-md rounded-full bg-[#e8efed]" />
            </div>
            {showSearch && <div className="h-11 w-full sm:w-72 rounded-full bg-[#e8efed]" />}
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-9 rounded-full ${
                  idx === 0 ? 'w-24 bg-[#0b383e]/20' : 'w-28 bg-[#eef4f3]'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className={`grid ${gridCols} gap-7 sm:gap-8`}>
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white border border-[#e6ecea] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] flex flex-col justify-between"
          >
            <div>
              {showCardImage ? (
                <div className="aspect-[16/10] w-full bg-[#e6efed]" />
              ) : (
                <div className="px-6 pt-6 flex items-center justify-between">
                  <div className="h-6 w-28 rounded-full bg-[#dcf1f8]" />
                  <div className="h-6 w-20 rounded-full bg-[#eef6f5]" />
                </div>
              )}
              <div className="p-6 space-y-3">
                <div className="h-6 w-3/4 rounded-lg bg-[#dce7e5]" />
                <div className="space-y-2">
                  <div className="h-4 w-full rounded-full bg-[#edf3f2]" />
                  <div className="h-4 w-5/6 rounded-full bg-[#edf3f2]" />
                </div>
                <div className="h-4 w-1/3 rounded-full bg-[#e1eeeb] pt-1" />
              </div>
            </div>
            <div className="px-6 pb-6 pt-3 border-t border-[#f1f4f4] flex items-center justify-between">
              <div className="h-4 w-28 rounded-full bg-[#dce7e5]" />
              <div className="h-8 w-8 rounded-full bg-[#eef6f5]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface ListingPageSkeletonProps extends CardGridSkeletonProps {
  label: string;
  hasHeroActions?: boolean;
  bgSurface?: string;
}

/** Full-route loading skeleton for API-driven directory and cost pages. */
export function ListingPageSkeleton({
  label,
  hasHeroActions = false,
  bgSurface = 'bg-[#fafcfb]',
  ...gridProps
}: ListingPageSkeletonProps) {
  return (
    <main className={`min-h-screen ${bgSurface} pb-24`} aria-busy="true" aria-label={label}>
      <PageHeroSkeleton hasActions={hasHeroActions} />
      <section className="py-16 sm:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <CardGridSkeleton {...gridProps} />
        </div>
      </section>
    </main>
  );
}

/** Detail-page loading skeleton tailored to treatment, hospital, or doctor profiles. */
export function DetailPageSkeleton({
  variant,
}: {
  variant: 'treatment' | 'hospital' | 'doctor';
}) {
  if (variant === 'doctor') {
    return (
      <main
        className="min-h-screen bg-[#fafcfb] pb-24"
        aria-busy="true"
        aria-label="Loading doctor profile"
      >
        <section className="bg-[#0b383e] pt-[140px] sm:pt-[160px] pb-16 sm:pb-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-3.5 w-12 rounded-full bg-white/15" />
              <div className="h-3.5 w-16 rounded-full bg-white/15" />
              <div className="h-3.5 w-36 rounded-full bg-white/25" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="h-6 w-44 rounded-full bg-[#8bd2ea]/25" />
                <div className="h-12 w-3/4 rounded-2xl bg-white/20" />
                <div className="h-5 w-1/2 rounded-full bg-white/15" />
                <div className="space-y-2 pt-2 max-w-xl">
                  <div className="h-4 w-full rounded-full bg-white/15" />
                  <div className="h-4 w-4/5 rounded-full bg-white/15" />
                </div>
                <div className="flex flex-wrap gap-3 pt-4">
                  <div className="h-12 w-52 rounded-full bg-[#8bd2ea]/35" />
                  <div className="h-12 w-44 rounded-full bg-white/15" />
                </div>
              </div>
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="w-full max-w-[380px] aspect-[4/4.4] rounded-[28px] bg-white/10 border border-white/15" />
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-44 rounded-[24px] bg-white border border-[#e6ecea]" />
              <div className="h-56 rounded-[24px] bg-white border border-[#e6ecea]" />
            </div>
            <div className="lg:col-span-4">
              <div className="h-80 rounded-[28px] bg-white border border-[#e6ecea]" />
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen bg-[#fafcfb] pb-24"
      aria-busy="true"
      aria-label={`Loading ${variant} details`}
    >
      <PageHeroSkeleton hasEyebrow hasActions={variant === 'treatment'} />
      <section className="py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-9 w-2/3 rounded-xl bg-[#dce7e5]" />
              <div className="space-y-3">
                <div className="h-4 w-full rounded-full bg-[#edf3f2]" />
                <div className="h-4 w-11/12 rounded-full bg-[#edf3f2]" />
                <div className="h-4 w-4/5 rounded-full bg-[#edf3f2]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
                <div className="h-48 rounded-[24px] bg-white border border-[#e6ecea]" />
                <div className="h-48 rounded-[24px] bg-white border border-[#e6ecea]" />
              </div>
            </div>
            <div className="lg:col-span-4">
              <div className="h-96 rounded-[28px] bg-white border border-[#e6ecea]" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/** Home page skeleton matching `SpecialtiesSection`. */
export function HomeSpecialtiesSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading medical specialties"
      className="py-20 sm:py-24 lg:py-28 bg-[#fafcfb]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 animate-pulse">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="h-7 w-48 rounded-full bg-[#e9f1ef] mx-auto" />
          <div className="h-14 w-3/4 rounded-2xl bg-[#dce7e5] mx-auto" />
          <div className="h-5 w-2/3 rounded-full bg-[#edf3f2] mx-auto" />
        </div>
        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-6 gap-3 h-[420px] md:h-[490px]">
          <div className="md:col-span-2 rounded-[22px] bg-[#dce7e5]" />
          <div className="hidden md:block rounded-[22px] bg-[#e9f1ef]" />
          <div className="hidden md:block rounded-[22px] bg-[#e9f1ef]" />
          <div className="hidden md:block rounded-[22px] bg-[#e9f1ef]" />
          <div className="hidden md:block rounded-[22px] bg-[#e9f1ef]" />
          <div className="hidden md:block rounded-[22px] bg-[#e9f1ef]" />
        </div>
      </div>
    </section>
  );
}

/** Home page skeleton matching `TreatmentCostsSection`. */
export function HomeTreatmentCostsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading treatment costs"
      className="py-20 sm:py-28 bg-[#fafcfb]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
          <div className="h-7 w-44 rounded-full bg-[#dcf1f8] mx-auto" />
          <div className="h-12 w-3/4 rounded-2xl bg-[#dce7e5] mx-auto" />
          <div className="h-4 w-2/3 rounded-full bg-[#edf3f2] mx-auto" />
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 mb-12">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-10 w-28 rounded-full bg-[#e9f1ef]" />
          ))}
        </div>
        <CardGridSkeleton count={3} showFilterBar={false} showCardImage={false} />
      </div>
    </section>
  );
}

/** Home page skeleton matching `HospitalsSection`. */
export function HomeHospitalsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading partner hospitals"
      className="py-20 sm:py-28 bg-[#f4f7f6] border-y border-[#e6ecea]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <div className="h-7 w-44 rounded-full bg-[#dcf1f8] mx-auto" />
          <div className="h-12 w-3/4 rounded-2xl bg-[#dce7e5] mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="hidden md:block h-[360px] rounded-[28px] bg-white/75 border border-[#e6ecea]" />
          <div className="h-[420px] rounded-[32px] bg-white border border-[#dce7e5] shadow-sm" />
          <div className="hidden md:block h-[360px] rounded-[28px] bg-white/75 border border-[#e6ecea]" />
        </div>
      </div>
    </section>
  );
}

/** Home page skeleton matching `DoctorsSection`. */
export function HomeDoctorsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading specialist doctors"
      className="py-20 sm:py-28 bg-white"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-xl">
            <div className="h-7 w-40 rounded-full bg-[#dcf1f8]" />
            <div className="h-12 w-80 rounded-2xl bg-[#dce7e5]" />
          </div>
          <div className="flex gap-2">
            <div className="h-11 w-11 rounded-full bg-[#eef6f5]" />
            <div className="h-11 w-11 rounded-full bg-[#eef6f5]" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-[26px] border border-[#e6ecea] bg-[#fafcfb] overflow-hidden"
            >
              <div className="aspect-[4/4.2] bg-[#e6efed]" />
              <div className="p-6 space-y-3">
                <div className="h-6 w-2/3 rounded-lg bg-[#dce7e5]" />
                <div className="h-4 w-1/2 rounded-full bg-[#edf3f2]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
