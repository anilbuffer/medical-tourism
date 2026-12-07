'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ConsultationModal } from '@/components/ConsultationModal';

export interface ConsultationContextType {
  isOpen: boolean;
  /**
   * `packageId` is the package the page is about (from the API); the
   * enquiry names it while the patient keeps that treatment selected.
   */
  setOpen: (open: boolean, treatmentTitle?: string, packageId?: string | null) => void;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openConsultation: (treatmentTitle?: string) => void;
  closeConsultation: () => void;
  preselectedTreatment?: string;
  setPreselectedTreatment: (treatment?: string) => void;
  preselectedPackageId?: string;
}

const ConsultationContext = createContext<ConsultationContextType | null>(null);

export function useConsultation() {
  const context = useContext(ConsultationContext);
  if (!context) {
    throw new Error('useConsultation must be used within AppProviders or ConsultationProvider');
  }
  return context;
}

export function useConsultationModal() {
  return useConsultation();
}

export function ConsultationModalGlobal() {
  const { isOpen, closeConsultation, preselectedTreatment, preselectedPackageId } =
    useConsultation();
  return (
    <ConsultationModal
      isOpen={isOpen}
      onClose={closeConsultation}
      preselectedTreatment={preselectedTreatment}
      preselectedPackageId={preselectedPackageId}
    />
  );
}

export function ConsultationProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedTreatment, setPreselectedTreatment] = useState<string | undefined>(undefined);
  const [preselectedPackageId, setPreselectedPackageId] = useState<string | undefined>(undefined);

  const setOpen = (open: boolean, treatmentTitle?: string, packageId?: string | null) => {
    if (treatmentTitle !== undefined) {
      setPreselectedTreatment(treatmentTitle);
    }
    // Opened from a page about another package, or about none: forget it.
    if (open) {
      setPreselectedPackageId(packageId ?? undefined);
    }
    setIsOpen(open);
  };

  const openConsultation = (treatmentTitle?: string) => {
    setOpen(true, treatmentTitle);
  };

  const closeConsultation = () => {
    setOpen(false);
  };

  return (
    <ConsultationContext.Provider
      value={{
        isOpen,
        setOpen,
        setIsOpen,
        openConsultation,
        closeConsultation,
        preselectedTreatment,
        setPreselectedTreatment,
        preselectedPackageId,
      }}
    >
      {children}
    </ConsultationContext.Provider>
  );
}
