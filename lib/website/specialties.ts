import type { SpecialtyItem, TreatmentItem } from '@/types';

export type SpecialtyIconKey = 'bone' | 'sparkles' | 'smile' | 'eye' | 'baby' | 'heart';

export interface SpecialtyVisualConfig {
  key: string;
  categoryLabel: string;
  tagline: string;
  image: string;
  icon: SpecialtyIconKey;
  seoTitle?: string;
}

export const SPECIALTY_VISUALS: Record<string, SpecialtyVisualConfig> = {
  orthopaedics: {
    key: 'ortho',
    categoryLabel: 'SURGICAL',
    tagline:
      'Total and partial knee replacement, hip replacement, and spine surgery planned with senior orthopaedic surgeons.',
    image: '/images/home/specialities/orthopaedics.jpg',
    icon: 'bone',
    seoTitle: 'Best Orthopaedics Treatment in India | Knee, Hip & Spine | Your Medicare Trip',
  },
  cosmetic: {
    key: 'plastic',
    categoryLabel: 'AESTHETIC',
    tagline:
      'Experienced plastic surgeons providing rhinoplasty, body contouring, and hair restoration with structured post-op care.',
    image: '/images/home/specialities/cosmetic-surgery.jpg',
    icon: 'sparkles',
    seoTitle: 'Best Cosmetic Surgery in India | Plastic & Aesthetic Care | Your Medicare Trip',
  },
  dental: {
    key: 'dental',
    categoryLabel: 'DENTISTRY',
    tagline:
      'Dental implants, full-mouth rehabilitation, and cosmetic dentistry at specialist dental centres.',
    image: '/images/home/specialities/dental.jpg',
    icon: 'smile',
    seoTitle: 'Best Dental Implants & Smile Care in India | Your Medicare Trip',
  },
  eye: {
    key: 'eye',
    categoryLabel: 'VISION',
    tagline:
      'Cataract microsurgery, LASIK refractive procedures, cornea transplant, and vitrectomy by specialist eye surgeons.',
    image: '/images/home/specialities/eye-care.jpg',
    icon: 'eye',
    seoTitle: 'Best Eye Care & Ophthalmology in India | Cataract & LASIK | Your Medicare Trip',
  },
  fertility: {
    key: 'fertility',
    categoryLabel: 'FERTILITY',
    tagline:
      'IVF and ICSI cycles at registered fertility centres, with doctors planning the treatment around your travel dates.',
    image: '/images/home/specialities/fertility.jpg',
    icon: 'baby',
    seoTitle: 'Best Fertility & IVF Treatment in India | Your Medicare Trip',
  },
  cardiac: {
    key: 'cardiac',
    categoryLabel: 'CARDIAC',
    tagline:
      'Catheter-based angioplasty, coronary bypass (CABG), valve procedures, and pacemaker implantation with senior cardiac specialists.',
    image: '/images/home/specialities/cardiology.jpg',
    icon: 'heart',
    seoTitle: 'Best Cardiac Care & Heart Surgery in India | Your Medicare Trip',
  },
};

export function resolveSpecialtyIcon(slug: string, apiIcon = ''): SpecialtyIconKey {
  const token = `${slug} ${apiIcon}`.toLowerCase();
  if (token.includes('bone') || token.includes('ortho')) return 'bone';
  if (token.includes('tooth') || token.includes('dental')) return 'smile';
  if (token.includes('eye') || token.includes('ophthalm')) return 'eye';
  if (token.includes('baby') || token.includes('fertility')) return 'baby';
  if (token.includes('heart') || token.includes('cardiac')) return 'heart';
  return 'sparkles';
}

export function getSpecialtyDisplay(
  specialty: SpecialtyItem,
  specialtyTreatments: readonly TreatmentItem[] = [],
) {
  const visual = SPECIALTY_VISUALS[specialty.id];
  const prices = specialtyTreatments
    .map((t) => t.priceFrom)
    .filter((p): p is number => p !== null && p > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;

  const tagline =
    visual?.tagline ??
    `${specialty.name} procedures arranged with vetted specialists and partner centres in India.`;
  const image =
    visual?.image ?? specialtyTreatments[0]?.img ?? '/images/treatments/cat-medical.jpg';
  const seoTitle =
    visual?.seoTitle ??
    `Best ${specialty.name} Treatment in India | Your Medicare Trip`;
  const priceText =
    minPrice !== null ? ` Starting from $${minPrice.toLocaleString('en-US')} USD.` : '';
  const proceduresSummary =
    specialty.treatments.length > 0
      ? ` Covers ${specialty.treatments.slice(0, 4).join(', ')}.`
      : '';
  const seoDescription = `${tagline}${proceduresSummary}${priceText} Planned with senior specialists before you travel.`;

  return {
    key: visual?.key ?? specialty.id,
    categoryLabel: visual?.categoryLabel ?? 'SPECIALTY',
    tagline,
    image,
    icon: visual?.icon ?? resolveSpecialtyIcon(specialty.id, specialty.icon),
    minPrice,
    seoTitle,
    seoDescription,
  };
}
