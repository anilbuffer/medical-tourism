import { TreatmentCostsSection } from '@/components/TreatmentCostsSection';
import { HospitalsSection } from '@/components/HospitalsSection';
import { DoctorsSection } from '@/components/DoctorsSection';
import { getDoctorCards } from '@/lib/website/data';
import { getHomeHospitals, getHomeTreatmentPrices } from '@/lib/website/home';

/** Async Server Component for the homepage treatment prices section. */
export async function HomeTreatmentCostsSection() {
  const prices = await getHomeTreatmentPrices();
  if (prices.cards.length === 0) return null;
  return <TreatmentCostsSection categories={prices.categories} cards={prices.cards} />;
}

/** Async Server Component for the homepage partner hospitals carousel. */
export async function HomeHospitalsSection() {
  const hospitals = await getHomeHospitals();
  if (hospitals.length === 0) return null;
  return <HospitalsSection cards={hospitals} />;
}

/** Async Server Component for the homepage clinical specialists carousel. */
export async function HomeDoctorsSection() {
  const doctors = await getDoctorCards();
  if (doctors.length === 0) return null;
  return <DoctorsSection doctors={doctors} />;
}
