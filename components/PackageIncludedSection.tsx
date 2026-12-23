'use client';

import React from 'react';
import { Info, Plane, Plus, ShieldCheck } from 'lucide-react';
import { PACKAGE_INCLUDED_DATA } from '@/data/journeyData';
import type { IncludedItemIcon } from '@/types';
import { useConsultation } from '@/components/providers/ConsultationProvider';

function IncludedFeatureIcon({ icon }: { icon: IncludedItemIcon }) {
  const pathMap: Record<IncludedItemIcon, string> = {
    document: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6',
    plane:
      'M21 15.5v-2l-7.5-4.7V4a1.5 1.5 0 0 0-3 0v4.8L3 13.5v2l7.5-2.3v4.3L8.5 19v1.5l3.5-.9 3.5.9V19l-2-1.5v-4.3z',
    car: 'M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11M3 17v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4zM5 17v2M19 17v2M7 14h1M16 14h1',
    bed: 'M3 18V7M3 15h18v3M21 15v-2a4 4 0 0 0-4-4h-6v6M7 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    user: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    video: 'M3 7h12v10H3zM15 11l6-3v8l-6-3',
  };

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#136d78"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={pathMap[icon]} />
    </svg>
  );
}

export const PackageIncludedSection: React.FC = () => {
  const { headingBefore, headingAccent, cta, hospitalCovers, packageAdds, footnote } =
    PACKAGE_INCLUDED_DATA;

  const { setOpen: setConsultationOpen } = useConsultation();

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setConsultationOpen(true);
  };

  return (
    <section
      id="included"
      aria-labelledby="included-heading"
      className="bg-white text-[#475a5e] font-sans text-[17px] leading-[1.45] py-[44px] px-[20px] sm:px-[32px] lg:px-[48px]"
    >
      <div className="max-w-[1240px] mx-auto flex flex-col gap-6">
        {/* Top Row: Heading + Quote CTA */}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <h2
            id="included-heading"
            className="m-0 flex-[1_1_300px] text-[clamp(27px,2.3vw,33px)] leading-[1.15] tracking-[-0.03em] font-semibold text-[#0b383e] text-balance"
          >
            {headingBefore}{' '}
            <span
              className="rounded-[10px] px-2"
              style={{
                backgroundColor: 'rgba(139, 210, 234, 0.3)',
                boxDecorationBreak: 'clone',
                WebkitBoxDecorationBreak: 'clone',
              }}
            >
              {headingAccent}
            </span>
          </h2>

          <a
            href={cta.href}
            onClick={handleCtaClick}
            className="inline-flex items-center justify-center min-h-[50px] px-7 rounded-full bg-[#8bd2ea] hover:bg-[#72c2dc] text-[#0b383e] text-[17px] font-extrabold no-underline transition-colors cursor-pointer whitespace-nowrap"
          >
            {cta.label}
          </a>
        </div>

        {/* Comparison Card */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,27fr)_minmax(0,73fr)] rounded-tl-[4px] rounded-tr-[48px] rounded-br-[4px] rounded-bl-[48px] border border-[#cfe3e8] overflow-hidden">
          {/* Left: Hospital Covers */}
          <div className="px-[22px] pt-[22px] pb-[34px] sm:px-[36px] sm:py-[28px] lg:pr-[40px] flex flex-col justify-center gap-1.5 bg-white">
            <h3 className="m-0 text-[16px] leading-[1.3] font-bold text-[#475a5e]">
              {hospitalCovers.heading}
            </h3>
            <div className="text-[21px] leading-[1.3] font-semibold text-[#0b383e]">
              {hospitalCovers.title}
            </div>
          </div>

          {/* Right: Package Adds */}
          <div className="relative bg-[#e6f4f9] px-[22px] pt-[34px] pb-[24px] sm:px-[40px] sm:py-[28px] lg:pl-[52px] lg:pb-[30px] flex flex-col gap-[18px]">
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-0 lg:left-0 lg:top-1/2 -translate-x-1/2 -translate-y-1/2 w-[44px] h-[44px] rounded-full bg-[#0b383e] text-white flex items-center justify-center"
            >
              <Plus className="w-5 h-5" strokeWidth={2.5} />
            </div>

            <h3 className="m-0 text-[16px] leading-[1.3] font-bold text-[#0f5c66]">
              {packageAdds.heading}
            </h3>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-4 sm:gap-x-6 sm:gap-y-[18px]">
              {packageAdds.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-[9px] sm:gap-3 text-[16px] sm:text-[18px] leading-[1.25] font-bold text-[#0b383e]"
                >
                  <IncludedFeatureIcon icon={item.icon} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footnote Bar */}
        <div className="rounded-2xl bg-[#f4f9fa] border border-[#dcebed] px-4 py-3.5 sm:px-6 sm:py-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#cfe3e8] text-[13px] sm:text-[14px] font-semibold text-[#0b383e] shadow-2xs">
            <Info className="w-3.5 h-3.5 text-[#136d78] shrink-0" aria-hidden="true" />
            <span>{footnote.packageNote}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#cfe3e8] text-[13px] sm:text-[14px] font-semibold text-[#0b383e] shadow-2xs">
            <Plane className="w-3.5 h-3.5 text-[#136d78] shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-bold">{footnote.notIncludedLabel}</strong>{' '}
              {footnote.notIncludedItems}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#cfe3e8] text-[13px] sm:text-[14px] font-semibold text-[#0b383e] shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#136d78] shrink-0" aria-hidden="true" />
            <span>{footnote.writtenGuarantee}</span>
          </span>
        </div>
      </div>
    </section>
  );
};
