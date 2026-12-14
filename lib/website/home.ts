import { cache } from 'react';
import type { LocationPrice } from '@/types';
import {
  getHospitalCards,
  getSpecialties,
  getTreatmentCards,
  getTreatmentCosts,
} from './data';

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
  accreditations?: string[];
  specialties: string[];
  href: string;
  image: { src: string };
}

export type HomeSpecialtyIcon = 'bone' | 'sparkles' | 'smile' | 'eye' | 'baby' | 'heart';

export interface HomeSpecialtyPillar {
  key: string;
  slug: string;
  categoryNumber: string;
  categoryLabel: string;
  title: string;
  shortTitle: string;
  tagline: string;
  tags: string[];
  startingPrice: string;
  savingsBadge: string;
  image: string;
  icon: HomeSpecialtyIcon;
  focus: {
    collapsed: string;
    open: string;
  };
}

interface SpecialtyVisualConfig {
  key: string;
  categoryLabel: string;
  title: string;
  tagline: string;
  image: string;
  icon: HomeSpecialtyIcon;
}

const SPECIALTY_VISUALS: Record<string, SpecialtyVisualConfig> = {
  orthopaedics: {
    key: 'ortho',
    categoryLabel: 'SURGICAL',
    title: 'Orthopaedics & Joint Care',
    tagline:
      'Total and partial knee replacement, hip replacement, and spine surgery planned with senior orthopaedic surgeons.',
    image: '/images/home/specialities/orthopaedics.jpg',
    icon: 'bone',
  },
  cosmetic: {
    key: 'plastic',
    categoryLabel: 'AESTHETIC',
    title: 'Cosmetic Surgery',
    tagline:
      'Experienced plastic surgeons providing rhinoplasty, body contouring, and hair restoration with structured post-op care.',
    image: '/images/home/specialities/cosmetic-surgery.jpg',
    icon: 'sparkles',
  },
  dental: {
    key: 'dental',
    categoryLabel: 'DENTISTRY',
    title: 'Dental Implants & Smile Design',
    tagline:
      'Dental implants, full-mouth rehabilitation, and cosmetic dentistry at specialist dental centres.',
    image: '/images/home/specialities/dental.jpg',
    icon: 'smile',
  },
  eye: {
    key: 'eye',
    categoryLabel: 'VISION',
    title: 'Eye Care & Refractive Surgery',
    tagline:
      'Cataract microsurgery, LASIK refractive procedures, cornea transplant, and vitrectomy by specialist eye surgeons.',
    image: '/images/home/specialities/eye-care.jpg',
    icon: 'eye',
  },
  fertility: {
    key: 'fertility',
    categoryLabel: 'FERTILITY',
    title: 'Fertility & IVF',
    tagline:
      'IVF and ICSI cycles at registered fertility centres, with doctors planning the treatment around your travel dates.',
    image: '/images/home/specialities/fertility.jpg',
    icon: 'baby',
  },
  cardiac: {
    key: 'cardiac',
    categoryLabel: 'CARDIAC',
    title: 'Cardiology & Cardiac Surgery',
    tagline:
      'Catheter-based angioplasty, coronary bypass (CABG), valve procedures, and pacemaker implantation with senior cardiac specialists.',
    image: '/images/home/specialities/cardiology.jpg',
    icon: 'heart',
  },
};

function resolveSpecialtyIcon(slug: string, apiIcon: string): HomeSpecialtyIcon {
  const token = `${slug} ${apiIcon}`.toLowerCase();
  if (token.includes('bone') || token.includes('ortho')) return 'bone';
  if (token.includes('tooth') || token.includes('dental')) return 'smile';
  if (token.includes('eye') || token.includes('ophthalm')) return 'eye';
  if (token.includes('baby') || token.includes('fertility')) return 'baby';
  if (token.includes('heart') || token.includes('cardiac')) return 'heart';
  return 'sparkles';
}

export const getHomeSpecialtyPillars = cache(async (): Promise<HomeSpecialtyPillar[]> => {
  const [specialties, treatments] = await Promise.all([
    getSpecialties(),
    getTreatmentCards(),
  ]);

  return specialties.map((spec, index) => {
    const visual = SPECIALTY_VISUALS[spec.id];
    const specTreatments = treatments.filter((t) => t.spec === spec.id);
    const prices = specTreatments
      .map((t) => t.priceFrom)
      .filter((p): p is number => p !== null && p > 0);
    const savings = specTreatments
      .map((t) => (t.saving ? parseInt(t.saving.replace(/\D/g, ''), 10) : 0))
      .filter((s) => Number.isFinite(s) && s > 0);

    const minPrice = prices.length > 0 ? Math.min(...prices) : null;
    const maxSavings = savings.length > 0 ? Math.max(...savings) : null;

    return {
      key: visual?.key ?? spec.id,
      slug: spec.id,
      categoryNumber: String(index + 1).padStart(2, '0'),
      categoryLabel: visual?.categoryLabel ?? 'SPECIALTY',
      title: visual?.title ?? spec.name,
      shortTitle: spec.name,
      tagline:
        visual?.tagline ??
        `${spec.name} procedures arranged with vetted specialists and partner centres in India.`,
      tags: spec.treatments.slice(0, 4),
      startingPrice: minPrice !== null ? `$${minPrice.toLocaleString('en-US')} USD` : 'N/A',
      savingsBadge: maxSavings !== null ? `Save up to ${maxSavings}%` : 'Quoted on review',
      image: visual?.image ?? specTreatments[0]?.img ?? '/images/treatments/cat-medical.jpg',
      icon: visual?.icon ?? resolveSpecialtyIcon(spec.id, spec.icon),
      focus: { collapsed: '50% 50%', open: '50% 50%' },
    };
  });
});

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
      ...(hospital.accreditations !== undefined && {
        accreditations: hospital.accreditations,
      }),
      specialties: hospital.specialties,
      href: `/hospitals/${hospital.slug}`,
      image: { src: hospital.img },
    };
  });
});
