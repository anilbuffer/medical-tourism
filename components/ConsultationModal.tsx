'use client';

import React, { useEffect, useState, useId, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryKeys } from '@/constants';
import { useSpecialty } from '@/components/providers/AppProviders';
import { useEnquiryCatalog } from '@/components/providers/EnquiryCatalogProvider';
import {
  createLead,
  getReferralSources,
  type CreateLeadPayload,
  type ReferralSourceType,
  type ApiErrorResponse,
} from '@/services/leads';
import { formatDobForDb, normalizePhoneToE164 } from '@/lib/validation';
import { PrivacyPolicyModal } from '@/components/PrivacyPolicyModal';
import { TermsOfUseModal } from '@/components/TermsOfUseModal';
import {
  ConsultationModalHeader,
  type ModalStep,
} from './consultation/ConsultationModalHeader';
import { LeadStepOne } from './consultation/LeadStepOne';
import { LeadStepTwo } from './consultation/LeadStepTwo';
import { LeadStepThree } from './consultation/LeadStepThree';
import { LeadSuccessStep } from './consultation/LeadSuccessStep';
import {
  consultationSchema,
  findCatalogSpecialty,
  type ConsultationFormValues,
} from './consultation/consultationSchema';

export {
  consultationSchema,
  type ConsultationFormValues,
} from './consultation/consultationSchema';

interface ConsultationModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTreatment?: string;
  /** The package the page was about; sent while its specialty stays chosen. */
  preselectedPackageId?: string;
  /** The specialty's slug from the page, via the consultation context. */
  preselectedSpecialty?: string;
  /** Referral partner code from URL query parameter (e.g. `?referral_code=YMT...`). */
  preselectedReferralCode?: string;
  /** Called after lead submission succeeds so URL/context referral state can be cleared. */
  onSubmitSuccess?: () => void;
}

const STEP_1_FIELDS: (keyof ConsultationFormValues)[] = [
  'fullName',
  'country',
  'countryOther',
  'phoneCustomCountryCode',
  'phone',
  'email',
  'treatmentCategory',
  'packageKey',
  'referralSourceKey',
  'referralCode',
  'referralSourceOther',
  'tellUsMore',
  'privacyConsentGiven',
];

const STEP_2_FIELDS: (keyof ConsultationFormValues)[] = [
  'patientDob',
  'budgetPreference',
  'travelTimeline',
  'travelTimelineOther',
];

const STEP_1_API_FIELD_MAP: Record<string, keyof ConsultationFormValues> = {
  fullName: 'fullName',
  email: 'email',
  phone: 'phone',
  country: 'country',
  treatmentCategory: 'treatmentCategory',
  treatmentId: 'treatmentCategory',
  specialtyId: 'treatmentCategory',
  packageId: 'packageKey',
  referralSource: 'referralSourceKey',
  referralCode: 'referralCode',
  referralSourceOther: 'referralSourceOther',
  privacyConsentGiven: 'privacyConsentGiven',
};

const STEP_2_API_FIELD_MAP: Record<string, keyof ConsultationFormValues> = {
  patientDateOfBirth: 'patientDob',
  budgetPreference: 'budgetPreference',
  travelTimeline: 'travelTimeline',
  travelTimelineOther: 'travelTimelineOther',
};

export const ConsultationModal: React.FC<ConsultationModalProps> = ({
  isOpen,
  onClose,
  preselectedTreatment,
  preselectedPackageId,
  preselectedSpecialty,
  preselectedReferralCode,
  onSubmitSuccess,
}) => {
  const titleId = useId();
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const isLegalModalOpenRef = useRef(false);

  useEffect(() => {
    isLegalModalOpenRef.current = isPrivacyOpen || isTermsOpen;
  }, [isPrivacyOpen, isTermsOpen]);

  const [step, setStep] = useState<ModalStep>(1);
  const [apiError, setApiError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string>('PT-2026-000178');
  const [submittedData, setSubmittedData] =
    useState<ConsultationFormValues | null>(null);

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
  const catalog = useEnquiryCatalog();

  const leadMutation = useMutation({
    mutationFn: (payload: CreateLeadPayload) => createLead(payload),
  });
  const isSubmitting = leadMutation.isPending;

  const { selectedSpecialty, selectedSpecialtySlug, selectedPackageId } =
    useSpecialty();

  const pageMatchedSpecialty =
    findCatalogSpecialty(catalog.specialties, preselectedSpecialty) ??
    findCatalogSpecialty(catalog.specialties, preselectedTreatment);
  const hasExplicitPageContext = Boolean(
    preselectedSpecialty || pageMatchedSpecialty || preselectedPackageId
  );
  const effectivePackageId =
    preselectedPackageId ??
    (hasExplicitPageContext ? undefined : (selectedPackageId ?? undefined));
  const matchedPackage = effectivePackageId
    ? catalog.packages.find((p) => p.id === effectivePackageId)
    : undefined;
  const browsedMatchedSpecialty =
    findCatalogSpecialty(catalog.specialties, selectedSpecialtySlug) ??
    findCatalogSpecialty(catalog.specialties, selectedSpecialty);

  const defaultSpecialty =
    matchedPackage?.specialtyId ??
    pageMatchedSpecialty?.id ??
    browsedMatchedSpecialty?.id ??
    'Select';
  const defaultPackage =
    matchedPackage && matchedPackage.specialtyId === defaultSpecialty
      ? matchedPackage.id
      : '';
  const pickedTreatmentRef = useRef(false);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    setValue,
    setError,
    clearErrors,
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
      referralSourceKey: preselectedReferralCode ? 'partner' : 'Select',
      referralCode: preselectedReferralCode ?? '',
      referralSourceOther: '',
      tellUsMore: '',
      privacyConsentGiven: false,
      patientDob: '',
      budgetPreference: undefined,
      travelTimeline: undefined,
      travelTimelineOther: '',
      accommodationTier: undefined,
      transportationTier: undefined,
      foodPreferences: [],
      dietaryRequirements: '',
      hospitalityNeeds: [],
      hospitalityOther: '',
      tourismInterest: undefined,
      tourismPreferences: [],
      tourismPlaces: '',
    },
  });

  const selectedCountryValue = watch('country');
  const phoneCustomCountryCodeValue = watch('phoneCustomCountryCode') ?? '';
  const phoneValue = watch('phone') ?? '';

  const prevPhoneCodeKeyRef = useRef(
    `${selectedCountryValue}|${phoneCustomCountryCodeValue}`
  );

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
        referralSourceKey: preselectedReferralCode ? 'partner' : 'Select',
        referralCode: preselectedReferralCode ?? '',
        referralSourceOther: '',
        tellUsMore: '',
        privacyConsentGiven: false,
        patientDob: '',
        budgetPreference: undefined,
        travelTimeline: undefined,
        travelTimelineOther: '',
        accommodationTier: undefined,
        transportationTier: undefined,
        foodPreferences: [],
        dietaryRequirements: '',
        hospitalityNeeds: [],
        hospitalityOther: '',
        tourismInterest: undefined,
        tourismPreferences: [],
        tourismPlaces: '',
      });
      return;
    }

    if (!pickedTreatmentRef.current && defaultSpecialty !== 'Select') {
      setValue('treatmentCategory', defaultSpecialty);
      setValue('packageKey', defaultPackage);
    }
  }, [
    isOpen,
    defaultSpecialty,
    defaultPackage,
    preselectedReferralCode,
    reset,
    setValue,
  ]);

  const handleClose = useCallback(() => {
    setIsPrivacyOpen(false);
    setIsTermsOpen(false);
    onClose();
  }, [onClose]);

  const handleTreatmentPicked = useCallback(() => {
    pickedTreatmentRef.current = true;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLegalModalOpenRef.current) {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, handleClose]);

  const handleStepOneContinue = async () => {
    setApiError(null);
    const valid = await trigger(STEP_1_FIELDS, { shouldFocus: true });
    if (valid) setStep(2);
  };

  const handleStepTwoContinue = async () => {
    setApiError(null);
    const valid = await trigger(STEP_2_FIELDS, { shouldFocus: true });
    if (valid) setStep(3);
  };

  const onSubmit = async (data: ConsultationFormValues) => {
    setApiError(null);

    try {
      const formattedPhone = normalizePhoneToE164(
        data.phone,
        data.country === 'Other' || data.country === 'Select'
          ? undefined
          : data.country,
        data.country === 'Other' ? data.phoneCustomCountryCode : undefined
      );
      const dobForDb = formatDobForDb(data.patientDob);

      let referralSource: ReferralSourceType;
      let referralCode: string | undefined;
      let referralSourceOther: string | undefined;

      if (data.referralSourceKey === 'partner') {
        referralSource = 'partner';
        referralCode = data.referralCode?.trim().toUpperCase();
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

      const specialty = catalog.specialties.find(
        (s) => s.id === data.treatmentCategory
      );
      const chosenPackage = specialty
        ? catalog.packages.find(
            (p) => p.id === data.packageKey && p.specialtyId === specialty.id
          )
        : undefined;
      const treatmentLabel =
        chosenPackage?.name ?? specialty?.name ?? data.treatmentCategory;

      const foodPreferences = data.foodPreferences ?? [];
      const hospitalityNeeds = data.hospitalityNeeds ?? [];
      const showTourismExtras =
        data.tourismInterest === 'yes' ||
        data.tourismInterest === 'maybe_later';

      const payload: CreateLeadPayload = {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: formattedPhone,
        country: resolvedCountry,
        treatmentCategory: treatmentLabel,
        ...(specialty ? { specialtyId: specialty.id } : {}),
        ...(chosenPackage ? { packageId: chosenPackage.id } : {}),
        ...(data.tellUsMore?.trim() ? { notes: data.tellUsMore.trim() } : {}),
        privacyConsentGiven: true,
        referralSource,
        ...(referralCode ? { referralCode } : {}),
        ...(referralSourceOther ? { referralSourceOther } : {}),
        patientDateOfBirth: dobForDb,
        ...(data.budgetPreference
          ? { budgetPreference: data.budgetPreference }
          : {}),
        ...(data.travelTimeline ? { travelTimeline: data.travelTimeline } : {}),
        ...(data.travelTimeline === 'other' && data.travelTimelineOther?.trim()
          ? { travelTimelineOther: data.travelTimelineOther.trim() }
          : {}),
        ...(data.accommodationTier
          ? { accommodationTier: data.accommodationTier }
          : {}),
        ...(data.transportationTier
          ? { transportationTier: data.transportationTier }
          : {}),
        ...(foodPreferences.length > 0 ? { foodPreferences } : {}),
        ...(foodPreferences.includes('other') &&
        data.dietaryRequirements?.trim()
          ? { dietaryRequirements: data.dietaryRequirements.trim() }
          : {}),
        ...(hospitalityNeeds.length > 0 ? { hospitalityNeeds } : {}),
        ...(hospitalityNeeds.includes('something_else') &&
        data.hospitalityOther?.trim()
          ? { hospitalityOther: data.hospitalityOther.trim() }
          : {}),
        ...(data.tourismInterest
          ? { tourismInterest: data.tourismInterest }
          : {}),
        ...(showTourismExtras && (data.tourismPreferences?.length ?? 0) > 0
          ? { tourismPreferences: data.tourismPreferences }
          : {}),
        ...(showTourismExtras && data.tourismPlaces?.trim()
          ? { tourismPlaces: data.tourismPlaces.trim() }
          : {}),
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
        setValue('referralSourceKey', 'Select');
        setValue('referralCode', '');
        clearErrors(['referralSourceKey', 'referralCode']);
        onSubmitSuccess?.();
        setStep('success');
      } else {
        setApiError(
          result.message || 'Failed to submit enquiry. Please try again.'
        );
      }
    } catch (err: unknown) {
      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        const errorData = err.response?.data;
        let returnToStep: 1 | 2 | null = null;

        if (Array.isArray(errorData?.errors)) {
          for (const item of errorData.errors) {
            const firstMessage = item.messages?.[0];
            if (!firstMessage) continue;

            const step1Key = STEP_1_API_FIELD_MAP[item.field];
            if (step1Key) {
              setError(step1Key, { type: 'server', message: firstMessage });
              returnToStep = 1;
              continue;
            }
            const step2Key = STEP_2_API_FIELD_MAP[item.field];
            if (step2Key) {
              setError(step2Key, { type: 'server', message: firstMessage });
              if (returnToStep !== 1) returnToStep = 2;
            }
          }
        }

        if (returnToStep !== null) {
          setStep(returnToStep);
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
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className={`relative w-full ${
                step === 'success' ? 'max-w-2xl' : 'max-w-4xl'
              } rounded-3xl bg-white shadow-2xl border border-[#e1e6e5] overflow-hidden my-auto max-h-[94vh] flex flex-col`}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <ConsultationModalHeader step={step} onClose={handleClose} />

              <div className="px-5 sm:px-6 pt-1.5 pb-4 overflow-y-auto flex-1">
                {step === 1 && (
                  <LeadStepOne
                    titleId={titleId}
                    register={register}
                    control={control}
                    errors={errors}
                    watch={watch}
                    setValue={setValue}
                    clearErrors={clearErrors}
                    apiError={apiError}
                    catalog={catalog}
                    referralSources={referralSources}
                    isLoadingReferralSources={isLoadingReferralSources}
                    isReferralSourcesError={isReferralSourcesError}
                    referralSourcesQueryError={referralSourcesQueryError}
                    refetchReferralSources={refetchReferralSources}
                    onTreatmentPicked={handleTreatmentPicked}
                    onContinue={handleStepOneContinue}
                    onOpenPrivacy={() => setIsPrivacyOpen(true)}
                    onOpenTerms={() => setIsTermsOpen(true)}
                  />
                )}

                {step === 2 && (
                  <LeadStepTwo
                    titleId={titleId}
                    control={control}
                    register={register}
                    errors={errors}
                    setValue={setValue}
                    clearErrors={clearErrors}
                    apiError={apiError}
                    onBack={() => {
                      setApiError(null);
                      setStep(1);
                    }}
                    onContinue={handleStepTwoContinue}
                  />
                )}

                {step === 3 && (
                  <LeadStepThree
                    titleId={titleId}
                    control={control}
                    register={register}
                    errors={errors}
                    setValue={setValue}
                    clearErrors={clearErrors}
                    apiError={apiError}
                    isSubmitting={isSubmitting}
                    onBack={() => {
                      setApiError(null);
                      setStep(2);
                    }}
                    onSubmit={handleSubmit(onSubmit)}
                  />
                )}

                {step === 'success' && (
                  <LeadSuccessStep
                    titleId={titleId}
                    referenceId={referenceId}
                    submittedData={submittedData}
                    onClose={handleClose}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
      <TermsOfUseModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />
    </>
  );
};
