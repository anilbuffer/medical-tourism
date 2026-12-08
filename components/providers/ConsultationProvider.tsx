'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ConsultationModal } from '@/components/ConsultationModal';

/**
 * What the page the form was opened from is about, from the website API.
 * The form preselects the specialty from it instead of guessing one from
 * the treatment's name, and the enquiry names the package.
 */
export interface ConsultationTopic {
  /** The specialty's slug, e.g. "orthopaedics". */
  specialty?: string | null;
  /** The package the page is about. */
  packageId?: string | null;
}

export interface ConsultationContextType {
  isOpen: boolean;
  /**
   * `topic` is what the page is about: the enquiry names its package while
   * the patient keeps its specialty selected.
   */
  setOpen: (open: boolean, treatmentTitle?: string, topic?: ConsultationTopic) => void;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openConsultation: (treatmentTitle?: string) => void;
  closeConsultation: () => void;
  preselectedTreatment?: string;
  setPreselectedTreatment: (treatment?: string) => void;
  preselectedPackageId?: string;
  preselectedSpecialty?: string;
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
  const {
    isOpen,
    closeConsultation,
    preselectedTreatment,
    preselectedPackageId,
    preselectedSpecialty,
  } = useConsultation();
  return (
    <ConsultationModal
      isOpen={isOpen}
      onClose={closeConsultation}
      preselectedTreatment={preselectedTreatment}
      preselectedPackageId={preselectedPackageId}
      preselectedSpecialty={preselectedSpecialty}
    />
  );
}

export function ConsultationProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedTreatment, setPreselectedTreatment] = useState<string | undefined>(undefined);
  const [preselectedPackageId, setPreselectedPackageId] = useState<string | undefined>(undefined);
  const [preselectedSpecialty, setPreselectedSpecialty] = useState<string | undefined>(undefined);

  const setOpen = (open: boolean, treatmentTitle?: string, topic?: ConsultationTopic) => {
    if (treatmentTitle !== undefined) {
      setPreselectedTreatment(treatmentTitle);
    }
    // Opened from a page about another package or specialty, or about
    // none: forget the last one.
    if (open) {
      setPreselectedPackageId(topic?.packageId ?? undefined);
      setPreselectedSpecialty(topic?.specialty ?? undefined);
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
        preselectedSpecialty,
      }}
    >
      {children}
    </ConsultationContext.Provider>
  );
}
