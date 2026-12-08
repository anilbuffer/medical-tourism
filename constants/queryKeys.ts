export const queryKeys = {
  referralSources: ['public', 'referral-sources'] as const,
  enquiryCatalog: ['public', 'enquiry-catalog'] as const,
} as const;

export type QueryKeys = typeof queryKeys;
