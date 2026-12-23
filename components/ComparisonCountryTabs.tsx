'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { COMPARISON_COUNTRIES } from '@/data/countriesData';
import { CountryFlag } from '@/components/CountryFlag';

interface ComparisonCountryTabsProps {
  activeMarket: string;
  onSelectMarket: (market: string) => void;
  className?: string;
  activeButtonClassName?: string;
}

/**
 * Shared country-pill bar for switching which international market's prices
 * are compared against India on Home and `/treatment-costs`.
 */
export const ComparisonCountryTabs: React.FC<ComparisonCountryTabsProps> = ({
  activeMarket,
  onSelectMarket,
  className = '',
  activeButtonClassName = 'bg-[#136d78] text-white shadow-sm ring-1 ring-[#136d78]',
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center gap-3 bg-[#e8f3f4]/75 p-3.5 sm:p-4 rounded-2xl border border-[#cbe4e8] ${className}`.trim()}
    >
      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0e3b3d] shrink-0">
        <Globe className="w-4 h-4 text-[#136d78]" />
        <span>Compare prices with:</span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
        {COMPARISON_COUNTRIES.map((c) => {
          const isTabActive = activeMarket.toLowerCase() === c.market.toLowerCase();
          return (
            <button
              key={c.code}
              type="button"
              aria-pressed={isTabActive}
              onClick={() => onSelectMarket(c.market)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isTabActive
                  ? activeButtonClassName
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <CountryFlag code={c.code} market={c.market} className="w-4 h-3 rounded-[2px]" />
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
