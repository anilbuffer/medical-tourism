'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  COMPARISON_COUNTRIES,
  CountryOption,
  COUNTRIES,
  DEFAULT_COMPARISON_MARKET,
} from '@/data/countriesData';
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
  comparisonCountry: string;
  setComparisonCountry: (country: string) => void;
  isCountryLoading: boolean;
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
    comparisonCountry,
    setComparisonCountry,
    isCountryLoading,
  } = useApp();
  return {
    selectedCountry,
    setSelectedCountry,
    comparisonCountry,
    setComparisonCountry,
    isCountryLoading,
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
  const [comparisonCountry, setComparisonCountry] = useState<string>(DEFAULT_COMPARISON_MARKET);
  const [isCountryLoading, setIsCountryLoading] = useState(true);
  const countrySyncedRef = useRef(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await Promise.resolve();
        if (!active) return;

        let code = COUNTRIES.find((c) => c.code === localStorage.getItem('selectedCountryCode'))?.code;
        let comp = COMPARISON_COUNTRIES.find((c) => c.market === localStorage.getItem('comparisonCountry'))?.market;

        if (!code || !comp) {
          const res = await fetch('/api/geo').catch(() => null);
          const iso = res?.ok ? ((await res.json()) as { countryCode?: string | null }).countryCode?.toUpperCase() : undefined;
          if (active && iso) {
            code ??=
              COUNTRIES.find((c) => c.code === localStorage.getItem('selectedCountryCode'))?.code ??
              (COUNTRIES.find((c) => c.code !== 'OT' && c.code === iso) ?? COUNTRIES.find((c) => c.code === 'OT'))!.code;
            comp ??=
              COMPARISON_COUNTRIES.find((c) => c.market === localStorage.getItem('comparisonCountry'))?.market ??
              (COMPARISON_COUNTRIES.find((c) => c.code === iso)?.market ?? DEFAULT_COMPARISON_MARKET);
          }
        }

        if (!active) return;
        const country = COUNTRIES.find((c) => c.code === code);
        const market = COMPARISON_COUNTRIES.find((c) => c.market === comp)?.market;
        countrySyncedRef.current = true;
        if (country) {
          setSelectedCountry(country);
          localStorage.setItem('selectedCountryCode', country.code);
        }
        if (market) {
          setComparisonCountry(market);
          localStorage.setItem('comparisonCountry', market);
        }
      } catch {
        countrySyncedRef.current = true;
      } finally {
        if (active) setIsCountryLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!countrySyncedRef.current && selectedCountry.code === 'US' && comparisonCountry === DEFAULT_COMPARISON_MARKET) {
      return;
    }
    countrySyncedRef.current = true;
    try {
      localStorage.setItem('selectedCountryCode', selectedCountry.code);
      localStorage.setItem('comparisonCountry', comparisonCountry);
    } catch {}
  }, [selectedCountry, comparisonCountry]);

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
              comparisonCountry,
              setComparisonCountry,
              isCountryLoading,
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
