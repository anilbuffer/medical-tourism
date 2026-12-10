'use client';

import { useCountry } from '@/components/providers/AppProviders';

function resolveTargetMarket(
  selectedCountry: { code?: string; market?: string; name?: string } | undefined,
  otherComparisonCountry: string | undefined,
) {
  const isOtherSelected =
    selectedCountry?.code === 'OT' ||
    selectedCountry?.code === 'OTHER' ||
    selectedCountry?.market?.toLowerCase() === 'other' ||
    selectedCountry?.name?.toLowerCase() === 'other';

  const targetMarket = isOtherSelected
    ? otherComparisonCountry || 'Saudi Arabia'
    : selectedCountry?.market || selectedCountry?.name || 'Saudi Arabia';

  return { isOtherSelected, targetMarket };
}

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
  const { isOtherSelected, targetMarket } = resolveTargetMarket(
    selectedCountry,
    otherComparisonCountry,
  );

  const match = countryPrices.find(
    (p) =>
      p.market.toLowerCase() === targetMarket.toLowerCase() ||
      (!isOtherSelected &&
        selectedCountry?.code &&
        p.countryCode.toLowerCase() === selectedCountry.code.toLowerCase()) ||
      (p.market.toLowerCase() === 'uae' &&
        (targetMarket.toLowerCase().includes('uae') ||
          targetMarket.toLowerCase().includes('emirates'))),
  );

  let label: string | null = null;
  if (match) {
    if (match.amount > priceFrom) {
      label = `~${Math.round(((match.amount - priceFrom) / match.amount) * 100)}%`;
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
