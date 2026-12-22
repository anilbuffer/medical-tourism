'use client';

import React, { createContext, useCallback, useContext, useState, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CountryOption, COUNTRIES } from '@/data/countriesData';
import {
  ConsultationProvider,
  ConsultationModalGlobal,
  useConsultation,
  useConsultationModal,
  type ConsultationContextType,
} from '@/components/providers/ConsultationProvider';
import { ChatProvider, useChat, type ChatContextType, type ChatRequest } from '@/components/providers/ChatProvider';
import { EnquiryCatalogProvider } from '@/components/providers/EnquiryCatalogProvider';
import { AiChatDrawer } from '@/components/AiChatDrawer';
import { FloatingAiWidget } from '@/components/FloatingAiWidget';

export { useConsultation, useConsultationModal, type ConsultationContextType };
export { useChat, type ChatContextType, type ChatRequest };

export interface TreatmentSelection {
  specialty?: string;
  specialtySlug?: string;
  packageId?: string | null;
}

interface AppContextType {
  selectedCountry: CountryOption;
  setSelectedCountry: (country: CountryOption) => void;
  otherComparisonCountry: string;
  setOtherComparisonCountry: (country: string) => void;
  selectedSpecialty: string;
  setSelectedSpecialty: (specialty: string) => void;
  selectedSpecialtySlug: string;
  selectedPackageId: string | null;
  setTreatmentSelection: (selection: TreatmentSelection) => void;
  clearTreatmentSelection: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProviders');
  }
  return context;
}

export function useSpecialty() {
  const {
    selectedSpecialty,
    setSelectedSpecialty,
    selectedSpecialtySlug,
    selectedPackageId,
    setTreatmentSelection,
    clearTreatmentSelection,
  } = useApp();
  return {
    selectedSpecialty,
    setSelectedSpecialty,
    selectedSpecialtySlug,
    selectedPackageId,
    setTreatmentSelection,
    clearTreatmentSelection,
  };
}

export function useCountry() {
  const {
    selectedCountry,
    setSelectedCountry,
    otherComparisonCountry,
    setOtherComparisonCountry,
  } = useApp();
  return {
    selectedCountry,
    setSelectedCountry,
    otherComparisonCountry,
    setOtherComparisonCountry,
  };
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(
    () => COUNTRIES.find((c) => c.code === 'US') ?? COUNTRIES[0]
  );
  const [otherComparisonCountry, setOtherComparisonCountry] = useState<string>('USA');
  const [selectedSpecialty, setSelectedSpecialtyState] = useState<string>('');
  const [selectedSpecialtySlug, setSelectedSpecialtySlug] = useState<string>('');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);

  const setSelectedSpecialty = useCallback((specialty: string) => {
    setSelectedSpecialtyState(specialty);
    setSelectedSpecialtySlug('');
    // Switching specialty outside a specific treatment clears any stale package.
    setSelectedPackageId(null);
  }, []);

  const setTreatmentSelection = useCallback((selection: TreatmentSelection) => {
    setSelectedSpecialtyState(selection.specialty ?? '');
    setSelectedSpecialtySlug(selection.specialtySlug ?? '');
    setSelectedPackageId(selection.packageId ?? null);
  }, []);

  const clearTreatmentSelection = useCallback(() => {
    setSelectedSpecialtyState('');
    setSelectedSpecialtySlug('');
    setSelectedPackageId(null);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <EnquiryCatalogProvider>
        <ConsultationProvider>
          <AppContext.Provider
            value={{
              selectedCountry,
              setSelectedCountry,
              otherComparisonCountry,
              setOtherComparisonCountry,
              selectedSpecialty,
              setSelectedSpecialty,
              selectedSpecialtySlug,
              selectedPackageId,
              setTreatmentSelection,
              clearTreatmentSelection,
            }}
          >
            <ChatProvider>
              {children}
              <ConsultationModalGlobal />
              <AiChatDrawer />
              <FloatingAiWidget />
            </ChatProvider>
          </AppContext.Provider>
        </ConsultationProvider>
      </EnquiryCatalogProvider>
    </QueryClientProvider>
  );
}
