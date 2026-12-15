import { COMPARISON_COUNTRIES } from '@/data/countriesData';
import type { LocationPrice } from '@/types';

const RANGE_PATTERN = /\d\s*[-–—]\s*\$?\d/;

export interface CountrySelection {
  code?: string;
  market?: string;
  name?: string;
}

/**
 * Resolves the comparison market from the user's selected country (or the
 * "Compare prices with" tab when "Other" is active).
 */
export function resolveTargetMarket(
  selectedCountry: CountrySelection | undefined,
  otherComparisonCountry: string | undefined,
): { isOtherSelected: boolean; targetMarket: string; targetCode?: string } {
  const isOtherSelected =
    selectedCountry?.code === 'OT' ||
    selectedCountry?.code === 'OTHER' ||
    selectedCountry?.market?.toLowerCase() === 'other' ||
    selectedCountry?.name?.toLowerCase() === 'other';

  const targetMarket = isOtherSelected
    ? otherComparisonCountry || 'Saudi Arabia'
    : selectedCountry?.market || selectedCountry?.name || 'Saudi Arabia';

  const targetObj = COMPARISON_COUNTRIES.find(
    (c) => c.market.toLowerCase() === targetMarket.toLowerCase(),
  );

  return {
    isOtherSelected,
    targetMarket,
    targetCode: targetObj?.code ?? (!isOtherSelected ? selectedCountry?.code : undefined),
  };
}

/**
 * Finds the entry matching `targetMarket` / `targetCode` in either
 * `LocationPrice[]` (`flagCode`) or `PublicCountryPrice[]` (`countryCode`).
 */
export function findMatchingCountryPrice<
  T extends { market: string; flagCode?: string; countryCode?: string },
>(entries: readonly T[], targetMarket: string, targetCode?: string): T | undefined {
  const marketLower = targetMarket.toLowerCase();
  const codeLower = targetCode?.toLowerCase();

  return entries.find((entry) => {
    const entryMarket = entry.market.toLowerCase();
    const entryCode = (entry.flagCode ?? entry.countryCode ?? '').toLowerCase();
    return (
      entryMarket === marketLower ||
      (Boolean(codeLower) && entryCode === codeLower) ||
      (entryMarket === 'uae' &&
        (marketLower.includes('uae') || marketLower.includes('emirates')))
    );
  });
}

/**
 * Computes percentage saved using India's single starting price (`priceFrom`)
 * and the comparison country's single price.
 */
export function calculateSavingsPercent(
  indiaMinPrice: number | null | undefined,
  otherCountryPrice: number | null | undefined,
): number | null {
  if (
    indiaMinPrice == null ||
    otherCountryPrice == null ||
    !Number.isFinite(indiaMinPrice) ||
    !Number.isFinite(otherCountryPrice) ||
    indiaMinPrice <= 0 ||
    otherCountryPrice <= indiaMinPrice
  ) {
    return null;
  }
  const pct = Math.round(((otherCountryPrice - indiaMinPrice) / otherCountryPrice) * 100);
  return pct > 0 ? pct : null;
}

/** Formats a comparison country's single price (never displays a range). */
export function formatSingleCountryPrice(
  entry: { amount: number; range?: string | null; label?: string | null } | undefined,
): string {
  if (!entry || !Number.isFinite(entry.amount) || entry.amount <= 0) {
    return 'Quoted on review';
  }
  const rawLabel = (entry.range ?? entry.label ?? '').replace(/\s*USD$/i, '').trim();
  if (rawLabel && !RANGE_PATTERN.test(rawLabel)) {
    return rawLabel;
  }
  return `$${entry.amount.toLocaleString('en-US')}`;
}

export interface CostComparisonView {
  indiaPrice: LocationPrice | undefined;
  indiaPriceLabel: string;
  indiaPriceText: string;
  compMarketName: string;
  compFlagCode: string | undefined;
  comparisonPriceText: string;
  savingsPercent: number | null;
}

/**
 * Resolves India's single starting price, matched comparison country single
 * price, and calculated savings percentage for cost cards.
 */
export function resolveCostComparison({
  locationPrices = [],
  selectedCountry,
  otherComparisonCountry,
  fallbackSavingsPercent,
}: {
  locationPrices?: LocationPrice[];
  selectedCountry: CountrySelection | undefined;
  otherComparisonCountry: string | undefined;
  fallbackSavingsPercent?: number | null;
}): CostComparisonView {
  const { isOtherSelected, targetMarket, targetCode } = resolveTargetMarket(
    selectedCountry,
    otherComparisonCountry,
  );

  const indiaPrice = locationPrices.find((p) => p.isPrimary || p.market === 'India');
  const abroadPrices = locationPrices.filter((p) => !p.isPrimary && p.market !== 'India');
  const comparisonPrice =
    findMatchingCountryPrice(abroadPrices, targetMarket, targetCode) ?? abroadPrices[0];

  const compMarketName = comparisonPrice?.market || targetMarket;
  const compCountryObj = COMPARISON_COUNTRIES.find(
    (c) => c.market.toLowerCase() === compMarketName.toLowerCase(),
  );
  const compFlagCode =
    compCountryObj?.code ||
    comparisonPrice?.flagCode ||
    (!isOtherSelected ? selectedCountry?.code : undefined);

  const savingsPercent = !indiaPrice
    ? null
    : comparisonPrice
      ? calculateSavingsPercent(indiaPrice.amount, comparisonPrice.amount)
      : fallbackSavingsPercent && fallbackSavingsPercent > 0
        ? fallbackSavingsPercent
        : null;

  return {
    indiaPrice,
    indiaPriceLabel: indiaPrice ? 'Starting from' : 'Price',
    indiaPriceText:
      indiaPrice && Number.isFinite(indiaPrice.amount) && indiaPrice.amount > 0
        ? `$${indiaPrice.amount.toLocaleString('en-US')}`
        : 'After review',
    compMarketName,
    compFlagCode,
    comparisonPriceText: formatSingleCountryPrice(comparisonPrice),
    savingsPercent,
  };
}
