import { z } from 'zod';
import { COUNTRIES } from '@/data/countriesData';
import type {
  AccommodationTier,
  BudgetPreference,
  EnquirySpecialty,
  FoodPreference,
  HospitalityNeed,
  TourismInterest,
  TourismPreference,
  TransportationTier,
  TravelTimeline,
} from '@/services/leads';
import {
  VALIDATION_LIMITS,
  customCountryCodeSchema,
  getCountryCallingCodeHint,
  getPhoneExample,
  optionalLongTextSchema,
  requiredConsentSchema,
  requiredDobSchema,
  requiredEmailSchema,
  requiredNameSchema,
  requiredSelectSchema,
  resolveCountryCode,
  validateConditionalOtherField,
  validatePhoneNumber,
} from '@/lib/validation';

export const PHONE_CODE_OPTIONS = COUNTRIES.filter((c) => c.code !== 'OT').map(
  (c) => ({
    code: c.code,
    name: c.name,
    label: getCountryCallingCodeHint(c.code) ?? '',
  })
);

export function mapCountryToPhoneCode(countryValue?: string): string {
  if (!countryValue || countryValue === 'Select') return 'Select';
  if (countryValue === 'Other') return 'Other';
  return resolveCountryCode(countryValue) ?? 'Select';
}

export function sanitizeCustomCountryCode(
  raw: string,
  previousValue = ''
): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned || (cleaned === '+' && previousValue.length > 1)) return '';
  const digits = cleaned.replace(/\D/g, '').slice(0, 3);
  return digits ? `+${digits}` : '+';
}

/* ------------------------------------------------------------------ */
/* Form Schema & Types (Zod)                                          */
/* ------------------------------------------------------------------ */

const BUDGET_VALUES = ['fixed', 'flexible', 'comfort'] as const;
const TIMELINE_VALUES = [
  'dates_ready',
  'within_30_45_days',
  'after_3_4_months',
  'other',
] as const;
const ACCOMMODATION_VALUES = ['three_star', 'four_star', 'five_star'] as const;
const TRANSPORTATION_VALUES = ['standard', 'premium', 'luxury'] as const;
const FOOD_VALUES = ['regular', 'halal', 'gluten_free', 'other'] as const;
const HOSPITALITY_VALUES = [
  'airport_pickup',
  'attendant_or_caretaker',
  'medical_visa_help',
  'something_else',
] as const;
const TOURISM_INTEREST_VALUES = ['yes', 'maybe_later', 'no'] as const;
const TOURISM_PREFERENCE_VALUES = [
  'local_sightseeing',
  'trips_outside_city',
  'recovery_stay_hills',
] as const;

function optionalBoundedTextSchema(maxLength: number, fieldLabel: string) {
  return z
    .string()
    .trim()
    .max(maxLength, `${fieldLabel} must be ${maxLength} characters or less`)
    .optional();
}

export const consultationSchema = z
  .object({
    // Step 1 fields
    fullName: requiredNameSchema('full name'),
    country: requiredSelectSchema('Please select your country'),
    countryOther: z.string().trim().optional(),
    phoneCustomCountryCode: z.string().trim().optional(),
    phone: z.string().trim(),
    email: requiredEmailSchema(),
    treatmentCategory: requiredSelectSchema('Please select a specialty'),
    packageKey: z.string().optional(),
    referralSourceKey: requiredSelectSchema(
      'Please tell us where you heard about Your Medicare Trip'
    ),
    referralCode: z
      .string()
      .trim()
      .max(32, 'Referral code must be 32 characters or less')
      .optional(),
    referralSourceOther: z.string().trim().optional(),
    tellUsMore: optionalLongTextSchema(
      VALIDATION_LIMITS.LONG_TEXT_MAX,
      'Additional details'
    ),
    privacyConsentGiven: requiredConsentSchema(
      'You must agree to the privacy policy to continue'
    ),

    // Step 2 fields (only patientDob is required)
    patientDob: requiredDobSchema(),
    budgetPreference: z.enum(BUDGET_VALUES).optional(),
    travelTimeline: z.enum(TIMELINE_VALUES).optional(),
    travelTimelineOther: optionalBoundedTextSchema(
      160,
      'Travel timeline details'
    ),

    // Step 3 fields (all optional)
    accommodationTier: z.enum(ACCOMMODATION_VALUES).optional(),
    transportationTier: z.enum(TRANSPORTATION_VALUES).optional(),
    foodPreferences: z.array(z.enum(FOOD_VALUES)).optional(),
    dietaryRequirements: optionalBoundedTextSchema(300, 'Dietary requirements'),
    hospitalityNeeds: z.array(z.enum(HOSPITALITY_VALUES)).optional(),
    hospitalityOther: optionalBoundedTextSchema(300, 'Hospitality details'),
    tourismInterest: z.enum(TOURISM_INTEREST_VALUES).optional(),
    tourismPreferences: z.array(z.enum(TOURISM_PREFERENCE_VALUES)).optional(),
    tourismPlaces: optionalBoundedTextSchema(300, 'Places to visit'),
  })
  .superRefine((data, ctx) => {
    const isOtherCountry = data.country === 'Other';
    const isNoCountry = !data.country || data.country === 'Select';
    const customCode = data.phoneCustomCountryCode?.trim() ?? '';
    const customCodeResult = isOtherCountry
      ? customCountryCodeSchema.safeParse(customCode)
      : null;
    const isCustomCodeValid = customCodeResult ? customCodeResult.success : false;

    if (isOtherCountry && customCodeResult && !customCodeResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          customCodeResult.error.issues[0]?.message ||
          'Please enter a valid country code (e.g. +91, +971)',
        path: ['phoneCustomCountryCode'],
      });
    }

    if (isNoCountry) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: !data.phone.trim()
          ? 'Please enter your phone number'
          : 'Please select your country first',
        path: ['phone'],
      });
    } else if (isOtherCountry && !isCustomCodeValid) {
      if (!data.phone.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please enter your phone number',
          path: ['phone'],
        });
      }
    } else {
      const targetCountry = isOtherCountry ? undefined : data.country;
      const trimmedPhone = data.phone.trim();

      if (!trimmedPhone) {
        const nationalEx = !isOtherCountry
          ? getPhoneExample(data.country).replace(/^\+\d+\s*/, '')
          : '';
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: targetCountry
            ? `Please enter your ${targetCountry} phone number${nationalEx ? ` (e.g. ${nationalEx})` : ''}`
            : 'Please enter your phone number',
          path: ['phone'],
        });
      } else {
        const phoneResult = validatePhoneNumber(
          trimmedPhone,
          targetCountry,
          isOtherCountry ? customCode : undefined
        );

        if (!phoneResult.valid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: phoneResult.error || 'Please enter a valid phone number',
            path: ['phone'],
          });
        }
      }
    }

    validateConditionalOtherField(ctx, {
      isRequired: data.country === 'Other',
      value: data.countryOther,
      path: 'countryOther',
      emptyMessage: 'Please enter your country name',
      requireLetters: true,
    });

    validateConditionalOtherField(ctx, {
      isRequired: data.referralSourceKey === 'other',
      value: data.referralSourceOther,
      path: 'referralSourceOther',
      emptyMessage: 'Please specify where you heard about us',
    });

    if (data.referralSourceKey === 'partner' && !data.referralCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please enter your referral partner code',
        path: ['referralCode'],
      });
    }
  });

export type ConsultationFormValues = z.infer<typeof consultationSchema>;

/* ------------------------------------------------------------------ */
/* Step Options & Specialty Matching                                  */
/* ------------------------------------------------------------------ */

export const BUDGET_OPTIONS: ReadonlyArray<{
  value: BudgetPreference;
  title: string;
  description: string;
}> = [
  {
    value: 'fixed',
    title: 'I have a fixed budget',
    description: 'Please keep the total cost as low as you can.',
  },
  {
    value: 'flexible',
    title: 'I have some flexibility',
    description: 'I want a good balance of cost and comfort.',
  },
  {
    value: 'comfort',
    title: 'Comfort matters more than cost',
    description: 'Please plan the most comfortable trip for me.',
  },
];

export const TRAVEL_TIMELINE_OPTIONS: ReadonlyArray<{
  value: TravelTimeline;
  label: string;
}> = [
  { value: 'dates_ready', label: 'My dates are ready' },
  {
    value: 'within_30_45_days',
    label: 'Within 30 to 45 days of finding the right doctor and price',
  },
  {
    value: 'after_3_4_months',
    label: 'Not sure yet, maybe after 3 to 4 months',
  },
  { value: 'other', label: 'Other' },
];

export const ACCOMMODATION_OPTIONS: ReadonlyArray<{
  value: AccommodationTier;
  label: string;
  stars: number;
}> = [
  { value: 'three_star', label: '3-star', stars: 3 },
  { value: 'four_star', label: '4-star', stars: 4 },
  { value: 'five_star', label: '5-star', stars: 5 },
];

export const TRANSPORTATION_OPTIONS: ReadonlyArray<{
  value: TransportationTier;
  label: string;
}> = [
  { value: 'standard', label: 'Standard' },
  { value: 'premium', label: 'Premium' },
  { value: 'luxury', label: 'Luxury' },
];

export const FOOD_OPTIONS: ReadonlyArray<{
  value: FoodPreference;
  label: string;
}> = [
  { value: 'regular', label: 'Regular' },
  { value: 'halal', label: 'Halal' },
  { value: 'gluten_free', label: 'Gluten-free' },
  { value: 'other', label: 'Other needs' },
];

export const HOSPITALITY_OPTIONS: ReadonlyArray<{
  value: HospitalityNeed;
  label: string;
}> = [
  { value: 'airport_pickup', label: 'Airport pickup' },
  { value: 'attendant_or_caretaker', label: 'Attendant or caretaker' },
  { value: 'medical_visa_help', label: 'Medical visa help' },
  { value: 'something_else', label: 'Something else' },
];

export const TOURISM_INTEREST_OPTIONS: ReadonlyArray<{
  value: TourismInterest;
  label: string;
}> = [
  { value: 'yes', label: 'Yes' },
  { value: 'maybe_later', label: 'Maybe later' },
  { value: 'no', label: 'No' },
];

export const TOURISM_PREFERENCE_OPTIONS: ReadonlyArray<{
  value: TourismPreference;
  label: string;
}> = [
  { value: 'local_sightseeing', label: 'Local sightseeing' },
  { value: 'trips_outside_city', label: 'Trips outside the city' },
  { value: 'recovery_stay_hills', label: 'Recovery stay in the hills' },
];

const KEYWORD_MATCHERS: { keywords: string[]; targets: string[] }[] = [
  {
    keywords: [
      'cardio',
      'heart',
      'cardiac',
      'coronary',
      'cabg',
      'bypass',
      'valve',
      'pacemaker',
      'aicd',
      'angioplasty',
    ],
    targets: ['cardiac', 'cardio', 'heart'],
  },
  {
    keywords: ['ortho', 'knee', 'joint', 'hip', 'bone', 'spine', 'acl', 'acdf', 'cervical', 'disc'],
    targets: ['ortho'],
  },
  {
    keywords: ['cosmetic', 'plastic', 'breast', 'rhinoplasty', 'hair', 'liposuction', 'tummy'],
    targets: ['cosmetic', 'plastic'],
  },
  {
    keywords: ['dental', 'smile', 'implant', 'teeth'],
    targets: ['dental'],
  },
  {
    keywords: ['eye', 'cataract', 'lasik', 'refractive', 'vision', 'cornea', 'vitrectomy', 'retina'],
    targets: ['eye', 'ophthalm'],
  },
  {
    keywords: ['fertility', 'ivf', 'icsi'],
    targets: ['fertility', 'ivf'],
  },
];

export function findCatalogSpecialty(
  specialties: EnquirySpecialty[],
  hint?: string | null
): EnquirySpecialty | undefined {
  if (!hint || specialties.length === 0) return undefined;
  const raw = hint.trim();
  if (!raw || raw.toLowerCase() === 'select') return undefined;

  const clean = raw.toLowerCase().replace(/-/g, ' ');

  const exact = specialties.find(
    (s) =>
      s.id === raw ||
      s.slug.toLowerCase() === raw.toLowerCase() ||
      s.name.toLowerCase() === clean
  );
  if (exact) return exact;

  const partial = specialties.find((s) => {
    const name = s.name.toLowerCase();
    const slug = s.slug.toLowerCase().replace(/-/g, ' ');
    return name.includes(clean) || clean.includes(name) || clean.includes(slug);
  });
  if (partial) return partial;

  for (const matcher of KEYWORD_MATCHERS) {
    if (matcher.keywords.some((word) => clean.includes(word))) {
      const matched = specialties.find((s) => {
        const haystack = `${s.slug} ${s.name}`.toLowerCase();
        return matcher.targets.some((target) => haystack.includes(target));
      });
      if (matched) return matched;
    }
  }

  const hintWords = clean.split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  if (hintWords.length > 0) {
    const wordMatch = specialties.find((s) => {
      const haystack = `${s.slug} ${s.name}`.toLowerCase();
      return hintWords.some((word) => haystack.includes(word));
    });
    if (wordMatch) return wordMatch;
  }

  return undefined;
}
