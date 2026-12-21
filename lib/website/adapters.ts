import type {
  Doctor,
  EntityVideo,
  Hospital,
  LocationPrice,
  SpecialtyItem,
  TreatmentCostData,
  TreatmentItem,
} from '@/types';
import type {
  PublicDoctor,
  PublicDoctorCard,
  PublicHospital,
  PublicHospitalCard,
  PublicPrice,
  PublicSpecialty,
  PublicSpecialtyRef,
  PublicTreatment,
  PublicTreatmentCard,
  PublicVideo,
} from './types';

/**
 * The API's records in the shapes the pages were written for, so the
 * pages keep their layout and only their data source changes.
 */

const FALLBACK_TREATMENT_IMAGE = '/images/treatments/cat-medical.jpg';
const FALLBACK_HOSPITAL_IMAGE = '/images/hero/airport.jpg';

/**
 * The website's doctor filters predate the specialty slugs: orthopaedic
 * doctors are grouped as "ortho". Everything else uses the slug itself.
 */
const DOCTOR_GROUP_BY_SPECIALTY: Record<string, string> = {
  orthopaedics: 'ortho',
};

/**
 * The website's own short names for the specialties. The portal's names
 * ("Orthopaedics & Joint Replacement") stay as they are because the intake
 * forms show them; the website keeps the labels it always had. A specialty
 * not listed here shows its portal name.
 */
const WEBSITE_SPECIALTY_NAMES: Record<string, string> = {
  orthopaedics: 'Orthopaedics',
  cosmetic: 'Cosmetic Surgery',
  eye: 'Ophthalmology',
  dental: 'Dental Implants',
  fertility: 'Fertility',
  cardiac: 'Cardiac Sciences',
};

export const specialtyNameOf = (specialty: { slug: string; name: string }): string =>
  WEBSITE_SPECIALTY_NAMES[specialty.slug] ?? specialty.name;

export const doctorGroupOf = (specialty: PublicSpecialtyRef | null): string | undefined =>
  specialty ? (DOCTOR_GROUP_BY_SPECIALTY[specialty.slug] ?? specialty.slug) : undefined;

/** "Dr. Puneet Verma" → "PV". */
function initialsOf(name: string): string {
  return name
    .replace(/^(dr|prof)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

/* ------------------------------------------------------------------ */
/* Prices                                                             */
/* ------------------------------------------------------------------ */

/** The page fields for a price; on review has no amounts. */
function priceFields(price: PublicPrice | null) {
  if (!price || price.mode === 'on_review' || price.from === null) {
    return {
      priceFrom: null,
      priceMode: price ? ('review' as const) : undefined,
      saving: price?.savingsPercent ? `~${price.savingsPercent}%` : null,
    };
  }
  return {
    priceFrom: price.from,
    priceMode: 'starting' as const,
    saving: price.savingsPercent ? `~${price.savingsPercent}%` : null,
  };
}

/* ------------------------------------------------------------------ */
/* Specialties & treatments                                           */
/* ------------------------------------------------------------------ */

export function toSpecialtyItem(specialty: PublicSpecialty): SpecialtyItem {
  return {
    id: specialty.slug,
    name: specialtyNameOf(specialty),
    icon: specialty.icon ?? '',
    treatments: specialty.treatments.map((treatment) => treatment.name),
  };
}

/** A card, for lists: the page-only fields are left empty. */
export function toTreatmentCardItem(card: PublicTreatmentCard): TreatmentItem {
  return {
    slug: card.slug,
    name: card.name,
    spec: card.specialty.slug,
    specName: specialtyNameOf(card.specialty),
    ...priceFields(card.price),
    addon: false,
    img: card.imageUrl ?? FALLBACK_TREATMENT_IMAGE,
    summary: card.summary ?? '',
    intro: '',
    options: [],
    suited: [],
    facts: [],
    timeline: [],
    included: [],
    excluded: [],
    doctors: [],
    guide: null,
    note: null,
    hospitals: [],
  };
}

/**
 * A treatment's page. Its "what the price includes" comes from its first
 * package; a single package is auto-selected in the enquiry form, while
 * multiple packages (or none) leave the choice to the patient.
 */
export function toTreatmentItem(treatment: PublicTreatment): TreatmentItem {
  const main = treatment.packages[0];
  const singlePackage = treatment.packages.length === 1 ? main : undefined;
  return {
    ...toTreatmentCardItem(treatment),
    intro: treatment.intro ?? '',
    options: treatment.options,
    suited: treatment.suitedFor,
    facts: treatment.facts,
    timeline: treatment.timeline,
    included: main?.inclusions ?? [],
    excluded: main?.exclusions ?? [],
    countryPrices: main?.countryPrices ?? [],
    doctors: treatment.doctors.map((doctor) => doctor.slug),
    guide: treatment.guideSlug,
    note: treatment.note,
    hospitals: treatment.hospitals.map((hospital) => hospital.slug),
    packageId: singlePackage?.id ?? null,
    seoTitle: treatment.seoTitle,
    seoDescription: treatment.seoDescription,
  };
}

/**
 * The cost page's figures: India (the package price) first, then the
 * same treatment abroad as the admin entered it.
 */
export function toTreatmentCost(treatment: PublicTreatment): TreatmentCostData | null {
  const main = treatment.packages[0];
  if (!main) return null;
  const { price } = main;
  const from = price.mode === 'on_review' ? null : price.from;

  const india: LocationPrice | null =
    from === null
      ? null
      : {
          amount: from,
          isPrimary: true,
          market: 'India',
          flagCode: 'in',
          currencyCode: 'USD',
        };
  const abroad: LocationPrice[] = main.countryPrices.map((country) => {
    const cleanLabel = country.label?.replace(/\s*USD$/i, '').trim();
    const singleLabel =
      cleanLabel && !/\d\s*[-–—]\s*\$?\d/.test(cleanLabel) ? cleanLabel : undefined;
    return {
      amount: country.amount,
      ...(singleLabel && { range: singleLabel }),
      isPrimary: false,
      market: country.market,
      flagCode: country.countryCode,
      currencyCode: country.currency,
    };
  });

  return {
    slug: treatment.slug,
    title: treatment.name,
    priceFrom: from ?? 0,
    savingsPercent: price.savingsPercent ?? 0,
    locationPrices: india ? [india, ...abroad] : abroad,
  };
}

/* ------------------------------------------------------------------ */
/* Hospitals                                                          */
/* ------------------------------------------------------------------ */

export function toHospitalCardItem(card: PublicHospitalCard): Hospital {
  return {
    slug: card.slug,
    name: card.name,
    short: card.shortName ?? card.name,
    city: card.location,
    focus: card.focus ?? '',
    img: card.imageUrl ?? FALLBACK_HOSPITAL_IMAGE,
    ...(card.badge && { badge: card.badge }),
    ...(card.accreditations !== undefined && {
      accreditations: card.accreditations,
    }),
    specialties: card.specialties.map((specialty) => specialty.slug),
    treatments: [],
    about: '',
  };
}

export function toHospitalItem(hospital: PublicHospital): Hospital {
  return {
    ...toHospitalCardItem(hospital),
    accreditations: hospital.accreditations,
    treatments: hospital.treatments.map((treatment) => treatment.slug),
    about: hospital.about ?? '',
    videos: toEntityVideos(hospital.videos),
  };
}

/* ------------------------------------------------------------------ */
/* Doctors                                                            */
/* ------------------------------------------------------------------ */

/** A card, for lists and carousels: the profile-only fields are empty. */
export function toDoctorCardItem(card: PublicDoctorCard): Doctor {
  return {
    slug: card.slug,
    name: card.name,
    role: card.role ?? '',
    specialty: card.specialty,
    years: card.yearsExperience,
    img: card.imageUrl,
    quals: [],
    highlights: [],
    treatments: [],
    bio: [],
    shortName: card.shortName ?? card.name,
    initials: initialsOf(card.name),
    group: doctorGroupOf(card.group),
    groupLabel: card.group?.name,
    specialtySlug: card.group?.slug,
    hospital: card.hospital?.slug ?? null,
    hospitalName: card.hospital?.name ?? null,
    type: 'doctor',
  };
}

export function toDoctorItem(doctor: PublicDoctor): Doctor {
  return {
    ...toDoctorCardItem(doctor),
    ...(doctor.department && { department: doctor.department }),
    experience: doctor.experience,
    quals: doctor.qualifications,
    highlights: doctor.highlights,
    treatments: doctor.treatments.map((treatment) => treatment.slug),
    bio: doctor.bio,
    awards: doctor.awards,
    memberships: doctor.memberships,
    specialityInterests: doctor.specialityInterests,
    publications: doctor.publications,
    procedures: doctor.procedures,
    registration: doctor.registration,
    gender: doctor.gender,
    videos: toEntityVideos(doctor.videos),
  };
}

function derivePoster(videoUrl: string): string | null {
  const match = videoUrl
    .trim()
    .match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)\.[^./?]+$/i);
  return match ? `${match[1]}so_1,f_jpg/${match[2]}.jpg` : null;
}

function toEntityVideos(videos?: PublicVideo[]): EntityVideo[] {
  return (videos ?? []).map((video) => ({
    id: video.id,
    title: video.title,
    videoUrl: video.videoUrl,
    posterUrl: video.posterUrl ?? derivePoster(video.videoUrl),
    tag: video.tag,
    duration: video.duration,
  }));
}
