import { cache } from 'react';
import type { LocationPrice } from '@/types';
import { getHospitalCards, getSpecialties, getTreatmentCosts } from './data';

/**
 * The home page's "starting prices" and "partner hospitals" sections, from
 * the API. Only their headings and copy stay in data/; which treatments and
 * hospitals appear, their prices and pictures come from the admin portal.
 */

export interface HomeTreatmentCard {
  id: string;
  title: string;
  /** The specialty's slug, for the filter chips. */
  category: string;
  href: string;
  /** "$1,500 – $7,000" for a range; null for a "from" price. */
  priceRange: string | null;
  savingsPercent: number;
  /** India first, then the same treatment abroad. */
  locationPrices: LocationPrice[];
}

export interface HomeCategory {
  label: string;
  value: string;
}

export interface HomeHospitalCard {
  id: string;
  name: string;
  /** Derived city/location filter key from the hospital's location. */
  country: string;
  /** Human-readable city/location tab label. */
  cityLabel: string;
  location: string;
  description: string;
  badge: string | null;
  href: string;
  image: { src: string };
}

/** Extract a concise city label from location strings like "Sector 69, Mohali, Punjab". */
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

export const getHomeTreatmentPrices = cache(
  async (): Promise<{ categories: HomeCategory[]; cards: HomeTreatmentCard[] }> => {
    const [{ treatments, costs }, specialties] = await Promise.all([
      getTreatmentCosts(),
      getSpecialties(),
    ]);

    const cards = treatments.flatMap((treatment): HomeTreatmentCard[] => {
      const cost = costs[treatment.slug];
      const india = cost?.locationPrices.find((price) => price.isPrimary);
      // "Price after review" has nothing to compare: not a price card.
      if (!cost || !india) return [];
      const isRange = india.maxAmount !== undefined;
      return [
        {
          id: `card-${treatment.slug}`,
          title: treatment.name,
          category: treatment.spec,
          href: `/treatments/${treatment.slug}`,
          priceRange: isRange ? cost.priceRange : null,
          savingsPercent: cost.savingsPercent,
          // A "from" price shows as "Starting from $X", not as a range.
          locationPrices: cost.locationPrices.map((price) =>
            price.isPrimary && !isRange ? { ...price, range: undefined } : price,
          ),
        },
      ];
    });

    const used = new Set(cards.map((card) => card.category));
    const categories: HomeCategory[] = [
      { label: 'All', value: 'all' },
      ...specialties
        .filter((specialty) => used.has(specialty.id))
        .map((specialty) => ({ label: specialty.name, value: specialty.id })),
    ];
    return { categories, cards };
  },
);

export const getHomeHospitals = cache(async (): Promise<HomeHospitalCard[]> => {
  const hospitals = await getHospitalCards();
  return hospitals.map((hospital) => {
    const cityLabel = extractCityLabel(hospital.city);
    const country = cityLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other';
    return {
      id: hospital.slug,
      name: hospital.name,
      country,
      cityLabel,
      location: hospital.city,
      description: hospital.focus,
      badge: hospital.badge ?? null,
      href: `/hospitals/${hospital.slug}`,
      image: { src: hospital.img },
    };
  });
});
