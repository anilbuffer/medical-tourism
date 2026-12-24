'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { ConsultationModal } from '@/components/ConsultationModal';

function readReferralCodeFromLocation(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of params.entries()) {
    const lower = key.toLowerCase();
    if (lower === 'referral_code' || lower === 'refferal_code') {
      const cleaned = value.trim().toUpperCase();
      if (cleaned) return cleaned;
    }
  }
  return undefined;
}

function stripReferralCodeFromLocation(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  let changed = false;
  for (const key of Array.from(url.searchParams.keys())) {
    const lower = key.toLowerCase();
    if (lower === 'referral_code' || lower === 'refferal_code') {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  if (!changed) return;
  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(window.history.state, '', nextUrl);
}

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
  preselectedReferralCode?: string;
  clearReferralCode: () => void;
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
    preselectedReferralCode,
    clearReferralCode,
  } = useConsultation();
  return (
    <ConsultationModal
      isOpen={isOpen}
      onClose={closeConsultation}
      preselectedTreatment={preselectedTreatment}
      preselectedPackageId={preselectedPackageId}
      preselectedSpecialty={preselectedSpecialty}
      preselectedReferralCode={preselectedReferralCode}
      onSubmitSuccess={clearReferralCode}
    />
  );
}

export function ConsultationProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedTreatment, setPreselectedTreatment] = useState<string | undefined>(undefined);
  const [preselectedPackageId, setPreselectedPackageId] = useState<string | undefined>(undefined);
  const [preselectedSpecialty, setPreselectedSpecialty] = useState<string | undefined>(undefined);
  const [preselectedReferralCode, setPreselectedReferralCode] = useState<string | undefined>(
    undefined
  );
  const handledReferralUrlRef = useRef(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active || handledReferralUrlRef.current) return;
      handledReferralUrlRef.current = true;
      const cleaned = readReferralCodeFromLocation();
      if (!cleaned) return;
      setPreselectedReferralCode(cleaned);
      setIsOpen(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const clearReferralCode = useCallback(() => {
    setPreselectedReferralCode(undefined);
    stripReferralCodeFromLocation();
  }, []);

  const setOpen = (open: boolean, treatmentTitle?: string, topic?: ConsultationTopic) => {
    // Always overwrite or clear previous preselection on open so a prior
    // treatment/package never leaks into a generic consultation button.
    if (open) {
      setPreselectedTreatment(treatmentTitle);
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
        preselectedReferralCode,
        clearReferralCode,
      }}
    >
      {children}
    </ConsultationContext.Provider>
  );
}
