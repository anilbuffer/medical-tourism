import { cache } from 'react';
import type { Doctor, Hospital, SpecialtyItem, TreatmentCostData, TreatmentItem } from '@/types';
import { findWebsite, getWebsite } from './api';
import {
  toDoctorCardItem,
  toDoctorItem,
  toHospitalCardItem,
  toHospitalItem,
  toSpecialtyItem,
  toTreatmentCardItem,
  toTreatmentCost,
  toTreatmentCostItem,
  toTreatmentItem,
} from './adapters';
import type {
  PublicDoctor,
  PublicDoctorCard,
  PublicHospital,
  PublicHospitalCard,
  PublicSitemap,
  PublicSpecialty,
  PublicTreatment,
  PublicTreatmentCard,
  PublicTreatmentCost,
} from './types';

/**
 * What the pages read: the admin-managed treatments, packages, hospitals
 * and doctors, from the API, in the website's own shapes. `cache` shares
 * one call between a page and its metadata in the same render.
 */

/** Slugs come from the URL: anything else cannot be a page. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const getSpecialties = cache(async (): Promise<SpecialtyItem[]> =>
  (await getWebsite<PublicSpecialty[]>('/specialties')).map(toSpecialtyItem),
);

export const getTreatmentCards = cache(async (): Promise<TreatmentItem[]> =>
  (await getWebsite<PublicTreatmentCard[]>('/treatments')).map(toTreatmentCardItem),
);

const getPublicTreatment = cache(async (slug: string) =>
  SLUG.test(slug) ? findWebsite<PublicTreatment>(`/treatments/${slug}`) : null,
);

export interface TreatmentPage {
  treatment: TreatmentItem;
  /** Where it is done, for the links. */
  hospitals: Hospital[];
  doctors: Doctor[];
}

export const getTreatmentPage = cache(async (slug: string): Promise<TreatmentPage | null> => {
  const found = await getPublicTreatment(slug);
  if (!found) return null;
  return {
    treatment: toTreatmentItem(found),
    hospitals: found.hospitals.map(toHospitalCardItem),
    doctors: found.doctors.map(toDoctorCardItem),
  };
});

/**
 * Every treatment with its cost figures, for the cost page and home price cards.
 * Uses the single `/treatment-costs` endpoint when available, falling back to
 * per-treatment detail calls only if an older API host returns 404.
 */
export const getTreatmentCosts = cache(
  async (): Promise<{ treatments: TreatmentItem[]; costs: Record<string, TreatmentCostData> }> => {
    const costCards = await findWebsite<PublicTreatmentCost[]>('/treatment-costs');
    if (costCards) {
      const costs: Record<string, TreatmentCostData> = {};
      for (const entry of costCards) {
        const cost = toTreatmentCostItem(entry);
        if (cost) costs[entry.slug] = cost;
      }
      return { treatments: costCards.map(toTreatmentCardItem), costs };
    }

    const cards = await getWebsite<PublicTreatmentCard[]>('/treatments');
    const pages = await Promise.all(cards.map((card) => getPublicTreatment(card.slug)));
    const costs: Record<string, TreatmentCostData> = {};
    for (const page of pages) {
      const cost = page ? toTreatmentCost(page) : null;
      if (page && cost) costs[page.slug] = cost;
    }
    return { treatments: cards.map(toTreatmentCardItem), costs };
  },
);

export const getHospitalCards = cache(async (): Promise<Hospital[]> =>
  (await getWebsite<PublicHospitalCard[]>('/hospitals')).map(toHospitalCardItem),
);

export interface HospitalPage {
  hospital: Hospital;
  /** Accreditations as a list, e.g. ["JCI", "NABH"]. */
  accreditations: string[];
  treatments: TreatmentItem[];
  doctors: Doctor[];
}

export const getHospitalPage = cache(async (slug: string): Promise<HospitalPage | null> => {
  const found = SLUG.test(slug) ? await findWebsite<PublicHospital>(`/hospitals/${slug}`) : null;
  if (!found) return null;
  return {
    hospital: toHospitalItem(found),
    accreditations: found.accreditations,
    treatments: found.treatments.map(toTreatmentCardItem),
    doctors: found.doctors.map(toDoctorCardItem),
  };
});

export const getDoctorCards = cache(async (): Promise<Doctor[]> =>
  (await getWebsite<PublicDoctorCard[]>('/doctors')).map(toDoctorCardItem),
);

export interface DoctorPage {
  doctor: Doctor;
  /** The treatments the doctor performs, as links. */
  treatments: { slug: string; name: string }[];
}

export const getDoctorPage = cache(async (slug: string): Promise<DoctorPage | null> => {
  const found = SLUG.test(slug) ? await findWebsite<PublicDoctor>(`/doctors/${slug}`) : null;
  if (!found) return null;
  return { doctor: toDoctorItem(found), treatments: found.treatments };
});

export const getSitemap = cache(async (): Promise<PublicSitemap> =>
  getWebsite<PublicSitemap>('/sitemap'),
);
