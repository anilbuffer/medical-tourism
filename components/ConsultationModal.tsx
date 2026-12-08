'use client';

import React, { useEffect, useState, useId, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Loader2, AlertCircle } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryKeys } from '@/constants';
import { COUNTRIES } from '@/data/countriesData';
import { useSpecialty } from '@/components/providers/AppProviders';
import {
  useEnquiryCatalog,
} from '@/components/providers/EnquiryCatalogProvider';
import type { EnquirySpecialty } from '@/services/leads';
import {
  createLead,
  getReferralSources,
  type CreateLeadPayload,
  type ReferralSourceType,
  type ApiErrorResponse,
} from '@/services/leads';
import {
  parsePhoneNumberFromString,
  getCountryCallingCode,
  getCountries,
} from 'libphonenumber-js';
import {
  VALIDATION_LIMITS,
  getCountryCallingCodeHint,
  getPhoneExample,
  resolveCountryCode,
  sanitizePhoneInput,
  validatePhoneNumber,
  normalizePhoneToE164,
  formatDobForDb,
  requiredNameSchema,
  requiredEmailSchema,
  requiredDobSchema,
  requiredSelectSchema,
  optionalShortTextSchema,
  optionalLongTextSchema,
  requiredConsentSchema,
  validateConditionalOtherField,
} from '@/lib/validation';
import { DobPicker } from '@/components/ui/DobPicker';

const VALID_CALLING_CODES = new Set(
  getCountries().map((code) => getCountryCallingCode(code))
);

const PHONE_CODE_OPTIONS = COUNTRIES.filter((c) => c.code !== 'OT').map((c) => ({
  code: c.code,
  name: c.name,
  label: getCountryCallingCodeHint(c.code) ?? '',
}));

function mapCountryToPhoneCode(countryValue?: string): string {
  if (!countryValue || countryValue === 'Select') return 'Select';
  if (countryValue === 'Other') return 'Other';
  return resolveCountryCode(countryValue) ?? 'Select';
}

function sanitizeCustomCountryCode(raw: string, previousValue = ''): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned || (cleaned === '+' && previousValue.length > 1)) return '';
  const digits = cleaned.replace(/\D/g, '').slice(0, 3);
  return digits ? `+${digits}` : '+';
}

function getFullPhoneInput(phone: string, country: string, customCode?: string): string {
  const trimmed = phone.trim();
  if (!trimmed || trimmed.startsWith('+')) return trimmed;
  const prefix =
    country === 'Other'
      ? customCode?.trim() ?? ''
      : getCountryCallingCodeHint(country) ?? '';
  return prefix ? `${prefix}${trimmed}` : trimmed;
}

/* ------------------------------------------------------------------ */
/* Form Schema & Types (Zod)                                          */
/* ------------------------------------------------------------------ */

export const consultationSchema = z
  .object({
    // Part 1 fields
    fullName: requiredNameSchema('full name'),
    country: requiredSelectSchema('Please select your country'),
    countryOther: z.string().trim().optional(),
    phoneCustomCountryCode: z.string().trim().optional(),
    phone: z.string().trim(),
    email: requiredEmailSchema(),
    // The specialty: its id from the catalog, or a fixed option's name
    // when the catalog is not there.
    treatmentCategory: requiredSelectSchema('Please select a specialty'),
    // A package of that specialty. Required when the specialty has any
    // (checked on Continue, where the catalog is known).
    packageKey: z.string().optional(),
    referralSourceKey: requiredSelectSchema(
      'Please tell us where you heard about Your Medicare Trip'
    ),
    referralSourceOther: z.string().trim().optional(),
    tellUsMore: optionalLongTextSchema(
      VALIDATION_LIMITS.LONG_TEXT_MAX,
      'Additional details'
    ),
    privacyConsentGiven: requiredConsentSchema(
      'You must agree to the privacy policy to continue'
    ),

    // Part 2 fields
    patientDob: requiredDobSchema(),
    doctorBudgetPreference: z
      .string()
      .min(1, 'Please select a doctor recommendation preference'),
    treatmentTimeline: z
      .string()
      .min(1, 'Please select your planned timeline'),
    preferredHospitalOrCity: optionalShortTextSchema(
      VALIDATION_LIMITS.SHORT_TEXT_MAX,
      'Preferred hospital or city'
    ),
  })
  .superRefine((data, ctx) => {
    const isOtherCountry = data.country === 'Other';
    const isNoCountry = !data.country || data.country === 'Select';
    const customCode = data.phoneCustomCountryCode?.trim() ?? '';
    const customDigits = customCode.replace(/\D/g, '');
    const isCustomCodeValid =
      /^\+\d{1,3}$/.test(customCode) && VALID_CALLING_CODES.has(customDigits);

    if (isOtherCountry && !isCustomCodeValid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          !customCode || customCode === '+'
            ? 'Please enter a country code (e.g. +91)'
            : 'Please enter a valid country code (e.g. +91, +971)',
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
        const fullPhone = getFullPhoneInput(
          trimmedPhone,
          data.country,
          data.phoneCustomCountryCode
        );
        const phoneResult = validatePhoneNumber(fullPhone, targetCountry);

        if (!phoneResult.valid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: phoneResult.error || 'Please enter a valid phone number',
            path: ['phone'],
          });
        } else if (
          isOtherCountry &&
          trimmedPhone.startsWith('+') &&
          parsePhoneNumberFromString(trimmedPhone)?.countryCallingCode !== customDigits
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Phone number must match country code +${customDigits}`,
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
  });

export type ConsultationFormValues = z.infer<typeof consultationSchema>;

/* ------------------------------------------------------------------ */
/* Constants & Options                                                */
/* ------------------------------------------------------------------ */

const KEYWORD_MATCHERS: { keywords: string[]; targets: string[] }[] = [
  {
    keywords: ['cardio', 'heart', 'cardiac', 'coronary', 'cabg', 'bypass', 'valve', 'pacemaker', 'aicd', 'angioplasty'],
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

function findCatalogSpecialty(
  specialties: EnquirySpecialty[],
  hint?: string | null,
): EnquirySpecialty | undefined {
  if (!hint || specialties.length === 0) return undefined;
  const raw = hint.trim();
  if (!raw || raw.toLowerCase() === 'select') return undefined;

  const clean = raw.toLowerCase().replace(/-/g, ' ');

  const exact = specialties.find(
    (s) =>
      s.id === raw ||
      s.slug.toLowerCase() === raw.toLowerCase() ||
      s.name.toLowerCase() === clean,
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

const DOCTOR_BUDGET_OPTIONS = [
  'I am looking for the cheapest option, I have a very strict budget.',
  'I am somewhat flexible with my budget. I am looking for value for money — good doctor and decent price.',
  'I want the best doctor available. I want 5-star services for myself.',
  'Other',
];

const TIMELINE_OPTIONS = [
  'I am not sure yet. Maybe after 3–4 months.',
  'I already have my dates ready. I am just looking for the right doctor/price from your side.',
  'Once you help me find the right doctor/price, I can travel in the next 30–45 days.',
  'Other',
];

/* ------------------------------------------------------------------ */
/* Modal Component                                                    */
/* ------------------------------------------------------------------ */

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTreatment?: string;
  /** The package the page was about; sent while its specialty stays chosen. */
  preselectedPackageId?: string;
  /** The specialty's slug from the page, via the consultation context. */
  preselectedSpecialty?: string;
}

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  preselectedTreatment,
  preselectedPackageId,
  preselectedSpecialty,
}) => {
  const titleId = useId();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [apiError, setApiError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string>('PT-2026-000178');
  const [submittedData, setSubmittedData] = useState<ConsultationFormValues | null>(null);

  // TanStack Query: Fetch referral sources dynamically from API (NO HARDCODING)
  const {
    data: referralSourcesResponse,
    isLoading: isLoadingReferralSources,
    isError: isReferralSourcesError,
    error: referralSourcesQueryError,
    refetch: refetchReferralSources,
  } = useQuery({
    queryKey: queryKeys.referralSources,
    queryFn: getReferralSources,
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });

  const referralSources = referralSourcesResponse?.data ?? [];

  // The specialties and packages, loaded dynamically from the API catalog.
  const catalog = useEnquiryCatalog();
  const hasCatalog = catalog.specialties.length > 0;

  // TanStack Query: Mutation for submitting the public lead
  const leadMutation = useMutation({
    mutationFn: (payload: CreateLeadPayload) => createLead(payload),
  });

  const isSubmitting = leadMutation.isPending;

  const { selectedSpecialty, selectedSpecialtySlug, selectedPackageId } = useSpecialty();

  // Resolve specialty from explicit page context, else from preselectedTreatment,
  // else from browsing context (/treatments).
  const pageMatchedSpecialty =
    findCatalogSpecialty(catalog.specialties, preselectedSpecialty) ??
    findCatalogSpecialty(catalog.specialties, preselectedTreatment);
  // Explicit page/button context (e.g. a doctor's specialty or AI-detected
  // treatment) must not inherit a package from an earlier treatment page.
  const hasExplicitPageContext = Boolean(
    preselectedSpecialty || pageMatchedSpecialty || preselectedPackageId,
  );
  const effectivePackageId =
    preselectedPackageId ?? (hasExplicitPageContext ? undefined : selectedPackageId ?? undefined);
  const matchedPackage = effectivePackageId
    ? catalog.packages.find((p) => p.id === effectivePackageId)
    : undefined;
  const browsedMatchedSpecialty =
    findCatalogSpecialty(catalog.specialties, selectedSpecialtySlug) ??
    findCatalogSpecialty(catalog.specialties, selectedSpecialty);
  // If a package matches in the catalog, derive Specialty from it so
  // Specialty and Package stay consistent even without a specialty prop.
  const defaultSpecialty =
    matchedPackage?.specialtyId ??
    pageMatchedSpecialty?.id ??
    browsedMatchedSpecialty?.id ??
    'Select';
  // The page's package, while it belongs to the resolved specialty.
  const defaultPackage =
    matchedPackage && matchedPackage.specialtyId === defaultSpecialty
      ? matchedPackage.id
      : '';
  // Once the patient picks, the defaults above stop applying.
  const pickedTreatmentRef = useRef(false);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    setValue,
    setError,
    clearErrors,
    setFocus,
    getValues,
    reset,
    watch,
    formState: { errors, touchedFields },
  } = useForm<ConsultationFormValues>({
    resolver: zodResolver(consultationSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      country: 'Select',
      countryOther: '',
      phoneCustomCountryCode: '',
      phone: '',
      email: '',
      treatmentCategory: defaultSpecialty,
      packageKey: defaultPackage,
      referralSourceKey: 'Select',
      referralSourceOther: '',
      tellUsMore: '',
      privacyConsentGiven: false,
      patientDob: '',
      doctorBudgetPreference: '',
      treatmentTimeline: '',
      preferredHospitalOrCity: '',
    },
  });

  const selectedReferralKey = watch('referralSourceKey');
  const chosenSpecialty = watch('treatmentCategory');
  const specialtyPackages = catalog.packages.filter((p) => p.specialtyId === chosenSpecialty);
  const selectedCountryValue = watch('country');
  const derivedPhoneCode = mapCountryToPhoneCode(selectedCountryValue);
  const phoneCustomCountryCodeValue = watch('phoneCustomCountryCode') ?? '';
  const phoneValue = watch('phone') ?? '';
  const tellUsMoreValue = watch('tellUsMore') ?? '';
  const isNoCountrySelected = !selectedCountryValue || selectedCountryValue === 'Select';
  const isOtherCountrySelected = selectedCountryValue === 'Other';
  const phonePlaceholder =
    !isNoCountrySelected && !isOtherCountrySelected
      ? `e.g. ${getPhoneExample(selectedCountryValue).replace(/^\+\d+\s*/, '')}`
      : 'Enter phone number';

  const prevPhoneCodeKeyRef = useRef(
    `${selectedCountryValue}|${phoneCustomCountryCodeValue}`
  );

  // Re-validate phone whenever country or custom code changes and user has typed/touched phone or has a phone error
  useEffect(() => {
    const nextKey = `${selectedCountryValue}|${phoneCustomCountryCodeValue}`;
    if (prevPhoneCodeKeyRef.current === nextKey) return;
    prevPhoneCodeKeyRef.current = nextKey;

    if (phoneValue.trim().length > 0 || errors.phone || touchedFields.phone) {
      void trigger('phone');
    }
  }, [
    selectedCountryValue,
    phoneCustomCountryCodeValue,
    phoneValue,
    errors.phone,
    touchedFields.phone,
    trigger,
  ]);

  const wasOpenRef = useRef(false);

  // Reset form cleanly every time the modal opens (even if closed externally),
  // and keep specialty/package synced with the catalog until the user picks.
  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!isOpen) {
      pickedTreatmentRef.current = false;
      return;
    }

    if (justOpened) {
      setStep(1);
      setApiError(null);
      setSubmittedData(null);
      pickedTreatmentRef.current = false;
      reset({
        fullName: '',
        country: 'Select',
        countryOther: '',
        phoneCustomCountryCode: '',
        phone: '',
        email: '',
        treatmentCategory: defaultSpecialty,
        packageKey: defaultPackage,
        referralSourceKey: 'Select',
        referralSourceOther: '',
        tellUsMore: '',
        privacyConsentGiven: false,
        patientDob: '',
        doctorBudgetPreference: '',
        treatmentTimeline: '',
        preferredHospitalOrCity: '',
      });
      return;
    }

    if (!pickedTreatmentRef.current && defaultSpecialty !== 'Select') {
      setValue('treatmentCategory', defaultSpecialty);
      setValue('packageKey', defaultPackage);
    }
  }, [isOpen, defaultSpecialty, defaultPackage, reset, setValue]);

  // Handle Close
  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  // Handle ESC key press and body overflow lock when modal is open
  useEffect(() => {
    if (isOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', onKeyDown);
      };
    }
  }, [isOpen, handleClose]);

  // Step 1 -> Step 2 validation
  const handleContinue = async () => {
    setApiError(null);
    const valid = await trigger(
      [
        'fullName',
        'country',
        'countryOther',
        'phoneCustomCountryCode',
        'phone',
        'email',
        'treatmentCategory',
        'packageKey',
        'referralSourceKey',
        'referralSourceOther',
        'tellUsMore',
        'privacyConsentGiven',
      ],
      { shouldFocus: true }
    );

    // The package is required whenever the chosen specialty has packages
    // to choose from (the schema cannot see the catalog, so it is here).
    const packageMissing = specialtyPackages.length > 0 && !getValues('packageKey');
    if (packageMissing) {
      setError('packageKey', { type: 'required', message: 'Please select a package' });
      if (valid) setFocus('packageKey');
      return;
    }

    if (valid) {
      setStep(2);
    }
  };

  // Step 2 Submission to API
  const onSubmit = async (data: ConsultationFormValues) => {
    setApiError(null);

    try {
      const formattedPhone = normalizePhoneToE164(
        getFullPhoneInput(data.phone, data.country, data.phoneCustomCountryCode),
        data.country === 'Other' || data.country === 'Select' ? undefined : data.country
      );
      const dobForDb = formatDobForDb(data.patientDob);

      // Build structured notes format (DOB is pure YYYY-MM-DD without timestamp)
      const noteParts: string[] = [];
      if (data.tellUsMore?.trim()) {
        noteParts.push(data.tellUsMore.trim());
      }
      noteParts.push(`DOB: ${dobForDb}`);
      if (data.doctorBudgetPreference) {
        noteParts.push(`Budget: ${data.doctorBudgetPreference}`);
      }
      if (data.treatmentTimeline) {
        noteParts.push(`Timeline: ${data.treatmentTimeline}`);
      }
      if (data.preferredHospitalOrCity?.trim()) {
        noteParts.push(`Preferred city: ${data.preferredHospitalOrCity.trim()}`);
      }

      const notes = noteParts.join('\n');

      // Resolve referral attribution accurately
      let referralSource: ReferralSourceType;
      let referralPartnerId: string | undefined = undefined;
      let referralSourceOther: string | undefined = undefined;

      if (data.referralSourceKey.startsWith('partner:')) {
        referralSource = 'partner';
        referralPartnerId = data.referralSourceKey.replace('partner:', '');
      } else if (data.referralSourceKey === 'other') {
        referralSource = 'other';
        referralSourceOther = data.referralSourceOther?.trim() || 'Other';
      } else {
        referralSource = data.referralSourceKey as ReferralSourceType;
      }

      const resolvedCountry =
        data.country === 'Other' && data.countryOther?.trim()
          ? data.countryOther.trim()
          : data.country;

      // The specialty and the package go as their ids; a fixed option (no
      // catalog) as text, as before.
      const specialty = catalog.specialties.find((s) => s.id === data.treatmentCategory);
      const chosenPackage = specialty
        ? catalog.packages.find(
            (p) => p.id === data.packageKey && p.specialtyId === specialty.id
          )
        : undefined;
      const treatmentLabel = chosenPackage?.name ?? specialty?.name ?? data.treatmentCategory;

      const payload: CreateLeadPayload = {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: formattedPhone,
        country: resolvedCountry,
        treatmentCategory: treatmentLabel,
        ...(specialty ? { specialtyId: specialty.id } : {}),
        ...(chosenPackage ? { packageId: chosenPackage.id } : {}),
        notes,
        privacyConsentGiven: true,
        referralSource,
        ...(referralPartnerId ? { referralPartnerId } : {}),
        ...(referralSourceOther ? { referralSourceOther } : {}),
      };

      const result = await leadMutation.mutateAsync(payload);

      if (result.success && result.data?.id) {
        setReferenceId(result.data.id);
        setSubmittedData({
          ...data,
          treatmentCategory: treatmentLabel,
          country: resolvedCountry,
          phone: formattedPhone,
        });
        setStep(3);
      } else {
        setApiError(result.message || 'Failed to submit enquiry. Please try again.');
      }
    } catch (err: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        const errorData = err.response?.data;
        const step1FieldMap: Record<string, keyof ConsultationFormValues> = {
          fullName: 'fullName',
          email: 'email',
          phone: 'phone',
          country: 'country',
          treatmentCategory: 'treatmentCategory',
          treatmentId: 'treatmentCategory',
          specialtyId: 'treatmentCategory',
          packageId: 'packageKey',
          referralSource: 'referralSourceKey',
          referralSourceOther: 'referralSourceOther',
          privacyConsentGiven: 'privacyConsentGiven',
        };
        const step2FieldMap: Record<string, keyof ConsultationFormValues> = {
          preferredCity: 'preferredHospitalOrCity',
        };

        let shouldReturnToStep1 = false;
        if (Array.isArray(errorData?.errors)) {
          for (const item of errorData.errors) {
            const firstMessage = item.messages?.[0];
            if (!firstMessage) continue;

            const step1Key = step1FieldMap[item.field];
            if (step1Key) {
              setError(step1Key, { type: 'server', message: firstMessage });
              shouldReturnToStep1 = true;
              continue;
            }

            const step2Key = step2FieldMap[item.field];
            if (step2Key) {
              setError(step2Key, { type: 'server', message: firstMessage });
            }
          }
        }

        if (shouldReturnToStep1) {
          setStep(1);
        }

        const errorMsg =
          errorData?.message ||
          (Array.isArray(errorData?.errors)
            ? errorData.errors
                .map((e) => e.messages?.join(', '))
                .filter(Boolean)
                .join('; ')
            : null) ||
          err.message ||
          'Failed to submit enquiry. Please check your details and try again.';
        setApiError(errorMsg);
      } else {
        setApiError('An unexpected error occurred. Please try again.');
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-[#e1e6e5] overflow-hidden my-auto max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            {/* Top Progress Bar & Close Button */}
            <div className="pt-5 px-6 pb-2 flex-none">
              <div className="flex items-center justify-between gap-4">
                {/* 2-Segment Progress Bar */}
                <div className="flex-1 flex items-center gap-2">
                  <div
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      step >= 1 ? 'bg-[#0b383e]' : 'bg-gray-200'
                    }`}
                  />
                  <div
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      step >= 2 ? 'bg-[#0b383e]' : 'bg-gray-200'
                    }`}
                  />
                </div>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 flex items-center justify-center transition-colors cursor-pointer flex-none"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 pt-3 overflow-y-auto flex-1">
              {/* ------------------------------------------------------------ */}
              {/* PART 1 (Image 1)                                             */}
              {/* ------------------------------------------------------------ */}
              {step === 1 && (
                <div>
                  <h2
                    id={titleId}
                    className="text-2xl sm:text-[26px] font-black text-[#0b383e] tracking-tight leading-snug mb-1"
                  >
                    Get a Free Treatment Opinion
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                    Tell us about your treatment needs — our care team will reach out within 24 hours.
                  </p>

                  {apiError && (
                    <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-none text-red-600" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  <form
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleContinue();
                    }}
                    className="space-y-4"
                  >
                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor={`${titleId}-fullName`}
                        className="block text-xs font-bold text-gray-800 mb-1.5"
                      >
                        Full name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id={`${titleId}-fullName`}
                        type="text"
                        autoComplete="name"
                        maxLength={VALIDATION_LIMITS.NAME_MAX}
                        placeholder="Enter full name"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={
                          errors.fullName ? `${titleId}-fullName-error` : undefined
                        }
                        {...register('fullName')}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                          errors.fullName
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      />
                      {errors.fullName && (
                        <p
                          id={`${titleId}-fullName-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    {/* Country & Phone (2 Columns) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Country */}
                      <div>
                        <label
                          htmlFor={`${titleId}-country`}
                          className="block text-xs font-bold text-gray-800 mb-1.5"
                        >
                          Country <span className="text-red-500">*</span>
                        </label>
                        <select
                          id={`${titleId}-country`}
                          autoComplete="country-name"
                          aria-invalid={!!errors.country}
                          aria-describedby={
                            errors.country ? `${titleId}-country-error` : undefined
                          }
                          {...register('country', {
                            onChange: (e) => {
                              if (e.target.value !== 'Other') {
                                setValue('phoneCustomCountryCode', '');
                                clearErrors('phoneCustomCountryCode');
                              }
                            },
                          })}
                          className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white ${
                            errors.country
                              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                          }`}
                        >
                          <option value="Select">Select country</option>
                          {COUNTRIES.map((c) => (
                            <option key={c.code} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        {errors.country && (
                          <p
                            id={`${titleId}-country-error`}
                            role="alert"
                            className="mt-1 text-xs text-red-600 font-medium"
                          >
                            {errors.country.message}
                          </p>
                        )}
                      </div>

                      {/* Phone / WhatsApp (Country Code Select + Number Input) */}
                      <div>
                        <label
                          htmlFor={`${titleId}-phone`}
                          className="block text-xs font-bold text-gray-800 mb-1.5"
                        >
                          Phone / WhatsApp <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-stretch gap-2">
                          {isOtherCountrySelected ? (
                            <Controller
                              name="phoneCustomCountryCode"
                              control={control}
                              render={({ field }) => (
                                <input
                                  id={`${titleId}-phoneCustomCountryCode`}
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel-country-code"
                                  aria-label="Country code"
                                  maxLength={4}
                                  placeholder="+91"
                                  aria-invalid={!!errors.phoneCustomCountryCode}
                                  aria-describedby={
                                    errors.phoneCustomCountryCode || errors.phone
                                      ? `${titleId}-phone-error`
                                      : undefined
                                  }
                                  value={field.value ?? ''}
                                  onBlur={field.onBlur}
                                  onChange={(e) =>
                                    field.onChange(
                                      sanitizeCustomCountryCode(e.target.value, field.value ?? '')
                                    )
                                  }
                                  className={`w-24 shrink-0 px-3 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                                    errors.phoneCustomCountryCode
                                      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                                      : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                                  }`}
                                />
                              )}
                            />
                          ) : (
                            <select
                              id={`${titleId}-phoneCountryCode`}
                              aria-label="Country code"
                              disabled
                              value={derivedPhoneCode}
                              className={`w-[84px] shrink-0 appearance-none px-3 py-3 rounded-xl border border-gray-200 text-sm text-center transition-all outline-none bg-gray-50 cursor-not-allowed ${
                                isNoCountrySelected ? 'text-gray-400' : 'text-gray-800'
                              }`}
                            >
                              <option value="Select">Code</option>
                              {PHONE_CODE_OPTIONS.map((opt) => (
                                <option key={opt.code} value={opt.code} title={opt.name}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          )}

                          <Controller
                            name="phone"
                            control={control}
                            render={({ field }) => (
                              <input
                                id={`${titleId}-phone`}
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel-national"
                                maxLength={VALIDATION_LIMITS.PHONE_INPUT_MAX}
                                placeholder={phonePlaceholder}
                                aria-invalid={!!errors.phone}
                                aria-describedby={
                                  errors.phoneCustomCountryCode || errors.phone
                                    ? `${titleId}-phone-error`
                                    : undefined
                                }
                                value={field.value}
                                onBlur={field.onBlur}
                                onChange={(e) => {
                                  const input = e.target;
                                  const raw = input.value;
                                  const cursorPos = input.selectionStart ?? raw.length;
                                  const sanitized = sanitizePhoneInput(raw);
                                  field.onChange(sanitized);
                                  if (sanitized !== raw) {
                                    const nextCursor = sanitizePhoneInput(raw.slice(0, cursorPos)).length;
                                    requestAnimationFrame(() => {
                                      if (document.activeElement === input) {
                                        input.setSelectionRange(nextCursor, nextCursor);
                                      }
                                    });
                                  }
                                }}
                                className={`flex-1 min-w-0 px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                                  errors.phone
                                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                                    : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                                }`}
                              />
                            )}
                          />
                        </div>
                        {(errors.phoneCustomCountryCode || errors.phone) && (
                          <p
                            id={`${titleId}-phone-error`}
                            role="alert"
                            className="mt-1 text-xs text-red-600 font-medium"
                          >
                            {errors.phoneCustomCountryCode?.message || errors.phone?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Conditional Other Country input */}
                    {selectedCountryValue === 'Other' && (
                      <div>
                        <label
                          htmlFor={`${titleId}-countryOther`}
                          className="block text-xs font-bold text-gray-800 mb-1.5"
                        >
                          Enter your country name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id={`${titleId}-countryOther`}
                          type="text"
                          autoComplete="country-name"
                          maxLength={VALIDATION_LIMITS.SHORT_TEXT_MAX}
                          placeholder="Enter your country name"
                          aria-invalid={!!errors.countryOther}
                          aria-describedby={
                            errors.countryOther
                              ? `${titleId}-countryOther-error`
                              : undefined
                          }
                          {...register('countryOther')}
                          className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                            errors.countryOther
                              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                          }`}
                        />
                        {errors.countryOther && (
                          <p
                            id={`${titleId}-countryOther-error`}
                            role="alert"
                            className="mt-1 text-xs text-red-600 font-medium"
                          >
                            {errors.countryOther.message}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Email */}
                    <div>
                      <label
                        htmlFor={`${titleId}-email`}
                        className="block text-xs font-bold text-gray-800 mb-1.5"
                      >
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        id={`${titleId}-email`}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        maxLength={VALIDATION_LIMITS.EMAIL_MAX}
                        placeholder="Enter email address"
                        aria-invalid={!!errors.email}
                        aria-describedby={
                          errors.email ? `${titleId}-email-error` : undefined
                        }
                        {...register('email')}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                          errors.email
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id={`${titleId}-email-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    {/* Specialty (from the catalog in context) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor={`${titleId}-treatment`}
                          className="block text-xs font-bold text-gray-800"
                        >
                          Specialty <span className="text-red-500">*</span>
                        </label>
                        {catalog.isLoading && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                            <Loader2 className="w-3 h-3 animate-spin text-[#0b383e]" />
                            Loading...
                          </span>
                        )}
                      </div>
                      <select
                        id={`${titleId}-treatment`}
                        disabled={catalog.isLoading}
                        aria-invalid={!!errors.treatmentCategory}
                        aria-describedby={
                          errors.treatmentCategory
                            ? `${titleId}-treatment-error`
                            : undefined
                        }
                        {...register('treatmentCategory', {
                          onChange: () => {
                            pickedTreatmentRef.current = true;
                            // Another specialty's packages do not apply.
                            setValue('packageKey', '');
                            clearErrors('packageKey');
                          },
                        })}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white ${
                          errors.treatmentCategory
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      >
                        <option value="Select">
                          {catalog.isLoading ? 'Loading specialties...' : 'Select'}
                        </option>
                        {catalog.specialties.map((specialty) => (
                          <option key={specialty.id} value={specialty.id}>
                            {specialty.name}
                          </option>
                        ))}
                      </select>
                      {errors.treatmentCategory && (
                        <p
                          id={`${titleId}-treatment-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.treatmentCategory.message}
                        </p>
                      )}
                      {catalog.isError && !hasCatalog && (
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-red-700 bg-red-50 p-2 rounded-lg border border-red-200">
                          <span>Unable to load specialties. Please retry.</span>
                          {catalog.refetch && (
                            <button
                              type="button"
                              onClick={() => catalog.refetch?.()}
                              className="font-bold underline ml-2 hover:text-red-900 cursor-pointer"
                            >
                              Retry
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Package: the chosen specialty's, from the catalog */}
                    {hasCatalog && (
                      <div>
                        <label
                          htmlFor={`${titleId}-package`}
                          className="block text-xs font-bold text-gray-800 mb-1.5"
                        >
                          Package{' '}
                          {specialtyPackages.length > 0 && <span className="text-red-500">*</span>}
                        </label>
                        <select
                          id={`${titleId}-package`}
                          disabled={specialtyPackages.length === 0}
                          aria-invalid={!!errors.packageKey}
                          aria-describedby={
                            errors.packageKey ? `${titleId}-package-error` : undefined
                          }
                          {...register('packageKey', {
                            onChange: () => {
                              pickedTreatmentRef.current = true;
                            },
                          })}
                          className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white disabled:bg-gray-50 disabled:text-gray-400 ${
                            errors.packageKey
                              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                          }`}
                        >
                          {/* A placeholder, not a choice: the package is required. */}
                          <option value="" disabled>
                            {chosenSpecialty === 'Select'
                              ? 'Select a specialty first'
                              : specialtyPackages.length === 0
                                ? 'No packages for this specialty'
                                : 'Select a package'}
                          </option>
                          {specialtyPackages.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.name}
                            </option>
                          ))}
                        </select>
                        {errors.packageKey && (
                          <p
                            id={`${titleId}-package-error`}
                            role="alert"
                            className="mt-1 text-xs text-red-600 font-medium"
                          >
                            {errors.packageKey.message}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Where did you hear about Your Medicare Trip? (Loaded dynamically from API) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor={`${titleId}-referral`}
                          className="block text-xs font-bold text-gray-800"
                        >
                          Where did you hear about Your Medicare Trip?{' '}
                          <span className="text-red-500">*</span>
                        </label>
                        {isLoadingReferralSources && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
                            <Loader2 className="w-3 h-3 animate-spin text-[#0b383e]" />
                            Loading...
                          </span>
                        )}
                      </div>
                      <select
                        id={`${titleId}-referral`}
                        aria-invalid={!!errors.referralSourceKey}
                        aria-describedby={
                          errors.referralSourceKey
                            ? `${titleId}-referral-error`
                            : undefined
                        }
                        {...register('referralSourceKey')}
                        disabled={isLoadingReferralSources}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white ${
                          errors.referralSourceKey
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      >
                        <option value="Select">
                          {isLoadingReferralSources
                            ? 'Loading options...'
                            : 'Select an option'}
                        </option>
                        {referralSources.map((source, index) => {
                          const optionValue = source.partnerId
                            ? `partner:${source.partnerId}`
                            : source.value;
                          return (
                            <option
                              key={`${optionValue}-${index}`}
                              value={optionValue}
                            >
                              {source.label}
                            </option>
                          );
                        })}
                      </select>
                      {errors.referralSourceKey && (
                        <p
                          id={`${titleId}-referral-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.referralSourceKey.message}
                        </p>
                      )}
                      {isReferralSourcesError && (
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-red-700 bg-red-50 p-2 rounded-lg border border-red-200">
                          <span>
                            {axios.isAxiosError(referralSourcesQueryError)
                              ? referralSourcesQueryError.response?.data?.message ||
                                referralSourcesQueryError.message
                              : 'Unable to load referral sources. Please retry.'}
                          </span>
                          <button
                            type="button"
                            onClick={() => refetchReferralSources()}
                            className="font-bold underline ml-2 hover:text-red-900 cursor-pointer"
                          >
                            Retry
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Conditional Other input */}
                    {selectedReferralKey === 'other' && (
                      <div>
                        <label
                          htmlFor={`${titleId}-referralOther`}
                          className="block text-xs font-bold text-gray-800 mb-1.5"
                        >
                          Please specify <span className="text-red-500">*</span>
                        </label>
                        <input
                          id={`${titleId}-referralOther`}
                          type="text"
                          maxLength={VALIDATION_LIMITS.SHORT_TEXT_MAX}
                          placeholder="Please tell us where you heard about us"
                          aria-invalid={!!errors.referralSourceOther}
                          aria-describedby={
                            errors.referralSourceOther
                              ? `${titleId}-referralOther-error`
                              : undefined
                          }
                          {...register('referralSourceOther')}
                          className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                            errors.referralSourceOther
                              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                          }`}
                        />
                        {errors.referralSourceOther && (
                          <p
                            id={`${titleId}-referralOther-error`}
                            role="alert"
                            className="mt-1 text-xs text-red-600 font-medium"
                          >
                            {errors.referralSourceOther.message}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Tell us more (optional) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor={`${titleId}-tellUsMore`}
                          className="block text-xs font-bold text-gray-800"
                        >
                          Tell us more (optional)
                        </label>
                        <span className="text-[11px] text-gray-400 tabular-nums">
                          {tellUsMoreValue.length}/{VALIDATION_LIMITS.LONG_TEXT_MAX}
                        </span>
                      </div>
                      <textarea
                        id={`${titleId}-tellUsMore`}
                        rows={3}
                        maxLength={VALIDATION_LIMITS.LONG_TEXT_MAX}
                        placeholder="Enter any details about your condition or requirements"
                        aria-invalid={!!errors.tellUsMore}
                        aria-describedby={
                          errors.tellUsMore ? `${titleId}-tellUsMore-error` : undefined
                        }
                        {...register('tellUsMore')}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 resize-none ${
                          errors.tellUsMore
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      />
                      {errors.tellUsMore && (
                        <p
                          id={`${titleId}-tellUsMore-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.tellUsMore.message}
                        </p>
                      )}
                    </div>

                    {/* Consent Checkbox */}
                    <div>
                      <label className="flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          aria-invalid={!!errors.privacyConsentGiven}
                          aria-describedby={
                            errors.privacyConsentGiven
                              ? `${titleId}-consent-error`
                              : undefined
                          }
                          {...register('privacyConsentGiven')}
                          className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#0b383e] focus:ring-[#0b383e] accent-[#0b383e] cursor-pointer"
                        />
                        <span className="text-xs text-gray-600 leading-tight">
                          I agree to the{' '}
                          <Link
                            href="/privacy-policy"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClose();
                            }}
                            className="underline hover:text-[#0b383e] transition-colors"
                          >
                            privacy policy
                          </Link>{' '}
                          and{' '}
                          <Link
                            href="/terms-of-use"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClose();
                            }}
                            className="underline hover:text-[#0b383e] transition-colors"
                          >
                            terms of use
                          </Link>{' '}
                          to contacted about my enquiry.
                        </span>
                      </label>
                      {errors.privacyConsentGiven && (
                        <p
                          id={`${titleId}-consent-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.privacyConsentGiven.message}
                        </p>
                      )}
                    </div>

                    {/* Continue Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-3.5 px-6 rounded-xl bg-[#0b383e] hover:bg-[#095458] text-white font-extrabold tracking-wider text-xs uppercase shadow-md hover:shadow-lg transition-all cursor-pointer"
                      >
                        CONTINUE
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* ------------------------------------------------------------ */}
              {/* PART 2 (Image 2)                                             */}
              {/* ------------------------------------------------------------ */}
              {step === 2 && (
                <div>
                  <h2
                    id={titleId}
                    className="text-2xl sm:text-[25px] font-black text-[#0b383e] tracking-tight leading-snug mb-5"
                  >
                    Thank you. A few more questions for the hospital:
                  </h2>

                  {apiError && (
                    <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-none text-red-600" />
                      <span>{apiError}</span>
                    </div>
                  )}

                  <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* Patient Date of Birth (MM-DD-YYYY in UI -> YYYY-MM-DD in DB) */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor={`${titleId}-patientDob`}
                          className="block text-xs font-bold text-gray-800"
                        >
                          Patient&apos;s date of birth <span className="text-red-500">*</span>
                        </label>
                        <span className="text-[11px] text-gray-400">
                          MM-DD-YYYY
                        </span>
                      </div>
                      <Controller
                        name="patientDob"
                        control={control}
                        render={({ field }) => (
                          <DobPicker
                            id={`${titleId}-patientDob`}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            hasError={!!errors.patientDob}
                            errorId={`${titleId}-patientDob-error`}
                            disabled={isSubmitting}
                          />
                        )}
                      />
                      {errors.patientDob && (
                        <p
                          id={`${titleId}-patientDob-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.patientDob.message}
                        </p>
                      )}
                    </div>

                    {/* Question 1: Doctor Budget Preference */}
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-2">
                        1. What kind of doctors shall we recommend you?{' '}
                        <span className="text-red-500">*</span>
                      </label>
                      <Controller
                        name="doctorBudgetPreference"
                        control={control}
                        render={({ field }) => (
                          <div className="space-y-2">
                            {DOCTOR_BUDGET_OPTIONS.map((opt) => {
                              const isChecked = field.value === opt;
                              return (
                                <label
                                  key={opt}
                                  onClick={() => field.onChange(opt)}
                                  className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                                    isChecked
                                      ? 'border-[#0b383e] bg-[#0b383e]/5 ring-1 ring-[#0b383e]'
                                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60'
                                  }`}
                                >
                                  <div
                                    className={`w-4 h-4 rounded-full border flex items-center justify-center flex-none mt-0.5 ${
                                      isChecked
                                        ? 'border-[#0b383e]'
                                        : 'border-gray-300'
                                    }`}
                                  >
                                    {isChecked && (
                                      <div className="w-2 h-2 rounded-full bg-[#0b383e]" />
                                    )}
                                  </div>
                                  <span className="text-gray-800 leading-snug">
                                    {opt}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      />
                      {errors.doctorBudgetPreference && (
                        <p className="mt-1 text-xs text-red-600 font-medium">
                          {errors.doctorBudgetPreference.message}
                        </p>
                      )}
                    </div>

                    {/* Question 2: Treatment Timeline */}
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-2">
                        2. How soon do you plan for this treatment?{' '}
                        <span className="text-red-500">*</span>
                      </label>
                      <Controller
                        name="treatmentTimeline"
                        control={control}
                        render={({ field }) => (
                          <div className="space-y-2">
                            {TIMELINE_OPTIONS.map((opt) => {
                              const isChecked = field.value === opt;
                              return (
                                <label
                                  key={opt}
                                  onClick={() => field.onChange(opt)}
                                  className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-all ${
                                    isChecked
                                      ? 'border-[#0b383e] bg-[#0b383e]/5 ring-1 ring-[#0b383e]'
                                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60'
                                  }`}
                                >
                                  <div
                                    className={`w-4 h-4 rounded-full border flex items-center justify-center flex-none mt-0.5 ${
                                      isChecked
                                        ? 'border-[#0b383e]'
                                        : 'border-gray-300'
                                    }`}
                                  >
                                    {isChecked && (
                                      <div className="w-2 h-2 rounded-full bg-[#0b383e]" />
                                    )}
                                  </div>
                                  <span className="text-gray-800 leading-snug">
                                    {opt}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      />
                      {errors.treatmentTimeline && (
                        <p className="mt-1 text-xs text-red-600 font-medium">
                          {errors.treatmentTimeline.message}
                        </p>
                      )}
                    </div>

                    {/* Preferred Hospital or City */}
                    <div>
                      <label
                        htmlFor={`${titleId}-preferredCity`}
                        className="block text-xs font-bold text-gray-800 mb-1.5"
                      >
                        Do you have any preferred hospital or city?
                      </label>
                      <input
                        id={`${titleId}-preferredCity`}
                        type="text"
                        maxLength={VALIDATION_LIMITS.SHORT_TEXT_MAX}
                        placeholder="Enter preferred hospital or city"
                        aria-invalid={!!errors.preferredHospitalOrCity}
                        aria-describedby={
                          errors.preferredHospitalOrCity
                            ? `${titleId}-preferredCity-error`
                            : undefined
                        }
                        {...register('preferredHospitalOrCity')}
                        className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                          errors.preferredHospitalOrCity
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      />
                      {errors.preferredHospitalOrCity && (
                        <p
                          id={`${titleId}-preferredCity-error`}
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.preferredHospitalOrCity.message}
                        </p>
                      )}
                    </div>

                    {/* Back & Submit Buttons */}
                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setApiError(null);
                          setStep(1);
                        }}
                        className="px-6 py-3.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-gray-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-3.5 px-6 rounded-xl bg-[#0b383e] hover:bg-[#095458] text-white font-extrabold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>SUBMITTING...</span>
                          </>
                        ) : (
                          <span>SUBMIT</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* ------------------------------------------------------------ */}
              {/* PART 3 (Image 3 - Success Screen)                            */}
              {/* ------------------------------------------------------------ */}
              {step === 3 && (
                <div className="text-center py-2 sm:py-4">
                  {/* Green Checkmark Circle */}
                  <div className="w-16 h-16 rounded-full bg-[#e8f4f2] text-[#0b383e] flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Check className="w-8 h-8 stroke-[2.8]" />
                  </div>

                  {/* Title & Subtitle */}
                  <h2
                    id={titleId}
                    className="text-2xl sm:text-3xl font-black text-[#0b383e] tracking-tight mb-2"
                  >
                    Request received
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto mb-6 leading-relaxed">
                    A care coordinator will review your details and contact you within 24 hours.
                  </p>

                  {/* Assessment Reference Card */}
                  <div className="rounded-2xl border border-gray-200/90 bg-[#f8fafa] p-5 text-left mb-6 shadow-xs">
                    {/* Header Row */}
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200/80 mb-3.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                        ASSESSMENT REF
                      </span>
                      <span className="px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#e8f4f2] text-[#0b383e] border border-[#b9dcd5]/60">
                        {referenceId}
                      </span>
                    </div>

                    {/* 2-Column Grid */}
                    <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div>
                        <span className="block text-[11px] text-gray-500 font-medium mb-0.5">
                          Patient
                        </span>
                        <span className="font-bold text-gray-900 break-words">
                          {submittedData?.fullName}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[11px] text-gray-500 font-medium mb-0.5">
                          Treatment
                        </span>
                        <span className="font-bold text-[#0b383e] break-words">
                          {submittedData?.treatmentCategory}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[11px] text-gray-500 font-medium mb-0.5">
                          Country
                        </span>
                        <span className="font-bold text-gray-900">
                          {submittedData?.country}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[11px] text-gray-500 font-medium mb-0.5">
                          Contact
                        </span>
                        <span className="font-bold text-gray-900">
                          {submittedData?.phone}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full py-3.5 px-6 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    CLOSE
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
