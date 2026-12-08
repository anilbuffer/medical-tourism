'use client';

import React, { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants';
import {
  getEnquiryCatalog,
  type EnquiryPackage,
  type EnquirySpecialty,
} from '@/services/leads';

/**
 * The specialties and packages the enquiry form offers, as the admins keep
 * them in the portal. Loaded once when the website opens, not when the
 * form does, so the form has them ready; refreshed after five minutes.
 */
export interface EnquiryCatalogContextType {
  specialties: EnquirySpecialty[];
  packages: EnquiryPackage[];
  isLoading: boolean;
  isError: boolean;
  refetch?: () => void;
}

const EMPTY: EnquiryCatalogContextType = {
  specialties: [],
  packages: [],
  isLoading: false,
  isError: false,
};

const EnquiryCatalogContext = createContext<EnquiryCatalogContextType>(EMPTY);

export function useEnquiryCatalog(): EnquiryCatalogContextType {
  return useContext(EnquiryCatalogContext);
}

export function EnquiryCatalogProvider({ children }: { children: ReactNode }) {
  const catalog = useQuery({
    queryKey: queryKeys.enquiryCatalog,
    queryFn: getEnquiryCatalog,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <EnquiryCatalogContext.Provider
      value={{
        specialties: catalog.data?.specialties ?? [],
        packages: catalog.data?.packages ?? [],
        isLoading: catalog.isLoading,
        isError: catalog.isError,
        refetch: () => {
          void catalog.refetch();
        },
      }}
    >
      {children}
    </EnquiryCatalogContext.Provider>
  );
}
