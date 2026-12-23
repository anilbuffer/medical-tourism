/**
 * What the backend's public website API returns (`/public/website/*`).
 * Mirrors the backend's Public* entities; only what a visitor may see.
 */

export type PublicPriceMode = 'starting' | 'on_review';

export interface PublicSpecialtyRef {
  slug: string;
  name: string;
  icon: string | null;
}

export interface PublicTreatmentRef {
  slug: string;
  name: string;
}

export interface PublicSpecialty extends PublicSpecialtyRef {
  treatments: PublicTreatmentRef[];
}

/** With `on_review` there are no amounts. */
export interface PublicPrice {
  mode: PublicPriceMode;
  from: number | null;
  currency: string;
  savingsPercent: number | null;
}

export interface PublicTreatmentCard extends PublicTreatmentRef {
  specialty: PublicSpecialtyRef;
  summary: string | null;
  imageUrl: string | null;
  /** The lowest package price; null when it has no packages. */
  price: PublicPrice | null;
  packageCount: number;
}

export interface PublicTreatmentCostPackage {
  price: PublicPrice;
  countryPrices: PublicCountryPrice[];
}

export interface PublicTreatmentCost extends PublicTreatmentCard {
  cost: PublicTreatmentCostPackage | null;
}

export interface PublicHospitalRef {
  slug: string;
  name: string;
}

export interface PublicHospitalCard extends PublicHospitalRef {
  shortName: string | null;
  location: string;
  focus: string | null;
  badge: string | null;
  accreditations?: string[];
  imageUrl: string | null;
  specialties: PublicSpecialtyRef[];
}

export interface PublicDoctorCard {
  slug: string;
  name: string;
  shortName: string | null;
  role: string | null;
  specialty: string;
  /** The website filter the doctor is under. */
  group: PublicSpecialtyRef | null;
  yearsExperience: string | null;
  imageUrl: string | null;
  /** Null when the hospital has no page on the website. */
  hospital: PublicHospitalRef | null;
}

export interface PublicCountryPrice {
  market: string;
  /** Two lowercase letters. */
  countryCode: string;
  currency: string;
  /** Single price in US dollars. */
  amount: number;
  /** As written in that country, e.g. "$17,920". */
  label: string | null;
}

export interface PublicPackage {
  /** Send as `packageId` with an enquiry. */
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  imageUrl: string | null;
  price: PublicPrice;
  countryPrices: PublicCountryPrice[];
  hospitalStayDays: number | null;
  totalStayDays: number | null;
  inclusions: string[];
  exclusions: string[];
  treatment: PublicTreatmentRef;
  specialty: PublicSpecialtyRef;
  hospitals: PublicHospitalCard[];
  doctors: PublicDoctorCard[];
}

export interface PublicTreatment extends PublicTreatmentCard {
  intro: string | null;
  options: { title: string; description: string }[];
  suitedFor: string[];
  facts: { label: string; value: string }[];
  timeline: { period: string; description: string }[];
  guideSlug: string | null;
  note: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  packages: PublicPackage[];
  hospitals: PublicHospitalCard[];
  doctors: PublicDoctorCard[];
}

export interface PublicVideo {
  id: string;
  title: string;
  videoUrl: string;
  posterUrl: string | null;
  tag: string | null;
  duration: string | null;
}

export interface PublicHospital extends PublicHospitalCard {
  about: string | null;
  accreditations: string[];
  treatments: PublicTreatmentCard[];
  doctors: PublicDoctorCard[];
  videos?: PublicVideo[];
}

export interface PublicDoctor extends PublicDoctorCard {
  department: string | null;
  registration: string | null;
  gender: string | null;
  qualifications: string[];
  highlights: string[];
  experience: string[];
  bio: string[];
  specialityInterests: string[];
  procedures: string[];
  awards: string[];
  memberships: string[];
  publications: string[];
  treatments: PublicTreatmentRef[];
  videos?: PublicVideo[];
}

export interface PublicSitemapEntry {
  slug: string;
  updatedAt: string;
}

export interface PublicSitemap {
  treatments: PublicSitemapEntry[];
  packages: PublicSitemapEntry[];
  hospitals: PublicSitemapEntry[];
  doctors: PublicSitemapEntry[];
}
