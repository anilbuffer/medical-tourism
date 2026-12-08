'use client';

import { useCountry } from '@/components/providers/AppProviders';

export function TreatmentPriceCountryNote() {
  const { selectedCountry, otherComparisonCountry } = useCountry();
  const isOtherSelected =
    selectedCountry?.code === 'OT' ||
    selectedCountry?.code === 'OTHER' ||
    selectedCountry?.market?.toLowerCase() === 'other' ||
    selectedCountry?.name?.toLowerCase() === 'other';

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
