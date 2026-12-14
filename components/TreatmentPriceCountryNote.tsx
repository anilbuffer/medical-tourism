'use client';

import { useCountry } from '@/components/providers/AppProviders';
import {
  calculateSavingsPercent,
  findMatchingCountryPrice,
  resolveTargetMarket,
} from '@/lib/website/pricing';

export function TreatmentSavingsBadge({
  priceFrom,
  fallbackSaving,
  countryPrices = [],
}: {
  priceFrom: number;
  fallbackSaving?: string | null;
  countryPrices?: Array<{
    market: string;
    countryCode: string;
    amount: number;
  }>;
}) {
  const { selectedCountry, otherComparisonCountry } = useCountry();
  const { targetMarket, targetCode } = resolveTargetMarket(
    selectedCountry,
    otherComparisonCountry,
  );

  const match = findMatchingCountryPrice(countryPrices, targetMarket, targetCode);

  let label: string | null = null;
  if (match) {
    const pct = calculateSavingsPercent(priceFrom, match.amount);
    if (pct !== null) {
      label = `~${pct}%`;
    }
  } else if (fallbackSaving) {
    label = fallbackSaving;
  }

  if (!label) return null;

  return (
    <span className="px-2 py-0.5 rounded-md bg-[#eef6f5] text-[#008329] font-bold">
      Save {label}
    </span>
  );
}

export function TreatmentPriceCountryNote() {
  const { selectedCountry, otherComparisonCountry } = useCountry();
  const { isOtherSelected } = resolveTargetMarket(selectedCountry, otherComparisonCountry);

  const countryName = isOtherSelected
    ? otherComparisonCountry || selectedCountry?.name || 'your country'
    : selectedCountry?.name || 'your country';

  return (
    <p className="text-xs text-gray-500 mt-4 leading-relaxed font-normal">
      Starting price for patients from{' '}
      <strong className="text-[#0b383e] font-semibold">{countryName}</strong>.
      Your final quote is fixed in writing after review.
    </p>
  );
}
