'use client';

import { useEffect } from 'react';
import { useSpecialty } from '@/components/providers/AppProviders';

interface TreatmentSelectionSyncProps {
  specialtySlug: string;
  specialtyName: string;
  packageId: string | null;
}

/**
 * Persists the viewed treatment's specialty and single-package id into global
 * context so any consultation trigger (Navbar, Footer, CtaBand, or page CTAs)
 * preselects them without opening the modal automatically.
 */
export function TreatmentSelectionSync({
  specialtySlug,
  specialtyName,
  packageId,
}: TreatmentSelectionSyncProps) {
  const { setTreatmentSelection } = useSpecialty();

  useEffect(() => {
    setTreatmentSelection({
      specialty: specialtyName,
      specialtySlug,
      packageId,
    });
  }, [specialtySlug, specialtyName, packageId, setTreatmentSelection]);

  return null;
}
