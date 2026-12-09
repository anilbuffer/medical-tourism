'use client';

import { useSearchParams } from 'next/navigation';
import { TreatmentsDoctorsCarousel } from '@/components/TreatmentsDoctorsCarousel';
import type { Doctor, Hospital, SpecialtyItem } from '@/types';

interface TreatmentDoctorsSectionProps {
  activeFilter: string;
  doctors: Doctor[];
  hospitals: Hospital[];
  specialties: SpecialtyItem[];
}

/**
 * Reads `?hospital=` from the URL inside a Suspense boundary so the treatment
 * page can stay statically prerendered while narrowing specialists to one hospital.
 */
export function TreatmentDoctorsSection({
  activeFilter,
  doctors,
  hospitals,
  specialties,
}: TreatmentDoctorsSectionProps) {
  const searchParams = useSearchParams();
  const hospitalFilter = searchParams.get('hospital');

  return (
    <TreatmentsDoctorsCarousel
      activeFilter={activeFilter}
      doctors={doctors}
      hospitals={hospitals}
      specialties={specialties}
      hospitalFilter={hospitalFilter}
    />
  );
}
