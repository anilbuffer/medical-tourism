'use client';

import React from 'react';
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormClearErrors,
  type UseFormRegister,
  type UseFormSetValue,
  type UseFormWatch,
} from 'react-hook-form';
import axios from 'axios';
import { AlertCircle, Loader2 } from 'lucide-react';
import { COUNTRIES } from '@/data/countriesData';
import type { EnquiryCatalog, ReferralSourceOption } from '@/services/leads';
import {
  VALIDATION_LIMITS,
  getCountryCallingCodeHint,
  getPhoneDigitsLimit,
  getPhoneExample,
  sanitizePhoneInput,
} from '@/lib/validation';
import {
  PHONE_CODE_OPTIONS,
  mapCountryToPhoneCode,
  sanitizeCustomCountryCode,
  type ConsultationFormValues,
} from './consultationSchema';

interface LeadStepOneProps {
  titleId: string;
  register: UseFormRegister<ConsultationFormValues>;
  control: Control<ConsultationFormValues>;
  errors: FieldErrors<ConsultationFormValues>;
  watch: UseFormWatch<ConsultationFormValues>;
  setValue: UseFormSetValue<ConsultationFormValues>;
  clearErrors: UseFormClearErrors<ConsultationFormValues>;
  apiError: string | null;
  catalog: EnquiryCatalog & {
    isLoading: boolean;
    isError: boolean;
    refetch?: () => void;
  };
  referralSources: ReferralSourceOption[];
  isLoadingReferralSources: boolean;
  isReferralSourcesError: boolean;
  referralSourcesQueryError: unknown;
  refetchReferralSources: () => void;
  onTreatmentPicked: () => void;
  onContinue: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export const LeadStepOne: React.FC<LeadStepOneProps> = ({
  titleId,
  register,
  control,
  errors,
  watch,
  setValue,
  clearErrors,
  apiError,
  catalog,
  referralSources,
  isLoadingReferralSources,
  isReferralSourcesError,
  referralSourcesQueryError,
  refetchReferralSources,
  onTreatmentPicked,
  onContinue,
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const hasCatalog = catalog.specialties.length > 0;
  const selectedReferralKey = watch('referralSourceKey');
  const chosenSpecialty = watch('treatmentCategory');
  const specialtyPackages = catalog.packages.filter(
    (p) => p.specialtyId === chosenSpecialty
  );
  const selectedCountryValue = watch('country');
  const derivedPhoneCode = mapCountryToPhoneCode(selectedCountryValue);
  const phoneDigitLimit = getPhoneDigitsLimit(selectedCountryValue);
  const tellUsMoreValue = watch('tellUsMore') ?? '';
  const isNoCountrySelected =
    !selectedCountryValue || selectedCountryValue === 'Select';
  const isOtherCountrySelected = selectedCountryValue === 'Other';
  const phonePlaceholder =
    !isNoCountrySelected && !isOtherCountrySelected
      ? `e.g. ${getPhoneExample(selectedCountryValue).replace(/^\+\d+\s*/, '')}`
      : 'Enter phone number';
  const showReferralExtra =
    selectedReferralKey === 'other' || selectedReferralKey === 'partner';

  return (
    <div>
      <h2
        id={titleId}
        className="text-xl sm:text-[22px] font-black text-[#0b383e] tracking-tight leading-snug mb-0.5"
      >
        Get a Free Treatment Opinion
      </h2>
      <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed mb-3">
        Tell us about your treatment needs, and our care team will reach out within 24 hours.
      </p>

      {apiError && (
        <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-none text-red-600" />
          <span>{apiError}</span>
        </div>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          onContinue();
        }}
        className="space-y-2"
      >
        {/* Full Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`${titleId}-fullName`}
              className="block text-xs font-bold text-gray-800 mb-1"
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
              className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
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

          <div>
            <label
              htmlFor={`${titleId}-email`}
              className="block text-xs font-bold text-gray-800 mb-1"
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
              className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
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
        </div>

        {/* Country & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={`${titleId}-country`}
              className="block text-xs font-bold text-gray-800 mb-1"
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
              className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white ${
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

          <div>
            <label
              htmlFor={`${titleId}-phone`}
              className="block text-xs font-bold text-gray-800 mb-1"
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
                          sanitizeCustomCountryCode(
                            e.target.value,
                            field.value ?? ''
                          )
                        )
                      }
                      className={`w-24 shrink-0 px-3 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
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
                  className={`w-[84px] shrink-0 appearance-none px-3 py-2 rounded-xl border border-gray-200 text-sm text-center transition-all outline-none bg-gray-50 cursor-not-allowed ${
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
                      const plusPrefixDigits = raw.trimStart().startsWith('+')
                        ? (getCountryCallingCodeHint(selectedCountryValue)
                            ?.replace(/\D/g, '').length ?? 0)
                        : 0;
                      const maxDigits = phoneDigitLimit + plusPrefixDigits;
                      const sanitized = sanitizePhoneInput(raw, maxDigits);
                      field.onChange(sanitized);
                      if (sanitized !== raw) {
                        const cursorPrefix = raw.slice(0, cursorPos);
                        const cursorMaxDigits =
                          phoneDigitLimit +
                          (cursorPrefix.trimStart().startsWith('+')
                            ? plusPrefixDigits
                            : 0);
                        const nextCursor = sanitizePhoneInput(
                          cursorPrefix,
                          cursorMaxDigits
                        ).length;
                        requestAnimationFrame(() => {
                          if (document.activeElement === input) {
                            input.setSelectionRange(nextCursor, nextCursor);
                          }
                        });
                      }
                    }}
                    className={`flex-1 min-w-0 px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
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
              className="block text-xs font-bold text-gray-800 mb-1"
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
                errors.countryOther ? `${titleId}-countryOther-error` : undefined
              }
              {...register('countryOther')}
              className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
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

        {/* Specialty & Package */}
        <div
          className={`grid grid-cols-1 ${hasCatalog ? 'sm:grid-cols-2' : ''} gap-3`}
        >
          <div>
            <div className="flex items-center justify-between mb-1">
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
                errors.treatmentCategory ? `${titleId}-treatment-error` : undefined
              }
              {...register('treatmentCategory', {
                onChange: () => {
                  onTreatmentPicked();
                  setValue('packageKey', '');
                  clearErrors('packageKey');
                },
              })}
              className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white ${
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

          {hasCatalog && (
            <div>
              <label
                htmlFor={`${titleId}-package`}
                className="block text-xs font-bold text-gray-800 mb-1"
              >
                Package <span className="font-normal text-gray-500">(optional)</span>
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
                    onTreatmentPicked();
                  },
                })}
                className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white disabled:bg-gray-50 disabled:text-gray-400 ${
                  errors.packageKey
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                }`}
              >
                <option value="">
                  {chosenSpecialty === 'Select'
                    ? 'Select a specialty first'
                    : specialtyPackages.length === 0
                      ? 'No packages for this specialty'
                      : 'Optional'}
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
        </div>

        {/* Where did you hear about us? + Conditional Referral Code or Other */}
        <div
          className={`grid grid-cols-1 ${
            showReferralExtra ? 'sm:grid-cols-2' : ''
          } gap-3`}
        >
          <div>
            <div className="flex items-center justify-between mb-1">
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
            <Controller
              name="referralSourceKey"
              control={control}
              render={({ field }) => (
                <select
                  id={`${titleId}-referral`}
                  name={field.name}
                  value={field.value}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.referralSourceKey}
                  aria-describedby={
                    errors.referralSourceKey
                      ? `${titleId}-referral-error`
                      : undefined
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    field.onChange(val);
                    if (val !== 'other') {
                      setValue('referralSourceOther', '');
                      clearErrors('referralSourceOther');
                    }
                    if (val !== 'partner') {
                      setValue('referralCode', '');
                      clearErrors('referralCode');
                    }
                  }}
                  disabled={isLoadingReferralSources}
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white ${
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
                  {field.value === 'partner' &&
                    !referralSources.some((s) => s.value === 'partner') && (
                      <option value="partner">Referral Partner</option>
                    )}
                  {referralSources.map((source, index) => (
                    <option key={`${source.value}-${index}`} value={source.value}>
                      {source.label}
                    </option>
                  ))}
                </select>
              )}
            />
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
                  onClick={refetchReferralSources}
                  className="font-bold underline ml-2 hover:text-red-900 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          {selectedReferralKey === 'partner' && (
            <div>
              <label
                htmlFor={`${titleId}-referralCode`}
                className="block text-xs font-bold text-gray-800 mb-1"
              >
                Referral code <span className="text-red-500">*</span>
              </label>
              <Controller
                name="referralCode"
                control={control}
                render={({ field }) => (
                  <input
                    id={`${titleId}-referralCode`}
                    type="text"
                    maxLength={32}
                    placeholder="Enter referral code (e.g. YMT7K3M9Q)"
                    aria-invalid={!!errors.referralCode}
                    aria-describedby={
                      errors.referralCode
                        ? `${titleId}-referralCode-error`
                        : undefined
                    }
                    value={field.value ?? ''}
                    onBlur={field.onBlur}
                    onChange={(e) =>
                      field.onChange(e.target.value.toUpperCase())
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm font-mono uppercase transition-all outline-none bg-white placeholder:font-sans placeholder:normal-case placeholder:text-gray-400 ${
                      errors.referralCode
                        ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                        : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                    }`}
                  />
                )}
              />
              {errors.referralCode && (
                <p
                  id={`${titleId}-referralCode-error`}
                  role="alert"
                  className="mt-1 text-xs text-red-600 font-medium"
                >
                  {errors.referralCode.message}
                </p>
              )}
            </div>
          )}

          {selectedReferralKey === 'other' && (
            <div>
              <label
                htmlFor={`${titleId}-referralOther`}
                className="block text-xs font-bold text-gray-800 mb-1"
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
                className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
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
        </div>

        {/* Tell us more */}
        <div>
          <div className="flex items-center justify-between mb-1">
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
            rows={2}
            maxLength={VALIDATION_LIMITS.LONG_TEXT_MAX}
            placeholder="Enter any details about your condition or requirements"
            aria-invalid={!!errors.tellUsMore}
            aria-describedby={
              errors.tellUsMore ? `${titleId}-tellUsMore-error` : undefined
            }
            {...register('tellUsMore')}
            className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 resize-none ${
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

        {/* Privacy consent */}
        <div>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              aria-invalid={!!errors.privacyConsentGiven}
              aria-describedby={
                errors.privacyConsentGiven ? `${titleId}-consent-error` : undefined
              }
              {...register('privacyConsentGiven')}
              className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#0b383e] focus:ring-[#0b383e] accent-[#0b383e] cursor-pointer"
            />
            <span className="text-xs text-gray-600 leading-tight">
              I agree to the{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onOpenPrivacy();
                }}
                className="inline p-0 m-0 bg-transparent border-0 text-xs font-normal leading-tight text-inherit underline hover:text-[#0b383e] transition-colors cursor-pointer"
              >
                privacy policy
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onOpenTerms();
                }}
                className="inline p-0 m-0 bg-transparent border-0 text-xs font-normal leading-tight text-inherit underline hover:text-[#0b383e] transition-colors cursor-pointer"
              >
                terms of use
              </button>{' '}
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

        <div className="pt-1">
          <button
            type="submit"
            className="w-full py-3 px-6 rounded-xl bg-[#0b383e] hover:bg-[#095458] text-white font-extrabold tracking-wider text-xs uppercase shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            CONTINUE
          </button>
        </div>
      </form>
    </div>
  );
};
