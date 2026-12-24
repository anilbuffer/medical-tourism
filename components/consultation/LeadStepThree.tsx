'use client';

import React from 'react';
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormClearErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from 'react-hook-form';
import { AlertCircle, Loader2, Star } from 'lucide-react';
import {
  ACCOMMODATION_OPTIONS,
  FOOD_OPTIONS,
  HOSPITALITY_OPTIONS,
  TOURISM_INTEREST_OPTIONS,
  TOURISM_PREFERENCE_OPTIONS,
  TRANSPORTATION_OPTIONS,
  type ConsultationFormValues,
} from './consultationSchema';

interface LeadStepThreeProps {
  titleId: string;
  control: Control<ConsultationFormValues>;
  register: UseFormRegister<ConsultationFormValues>;
  errors: FieldErrors<ConsultationFormValues>;
  setValue: UseFormSetValue<ConsultationFormValues>;
  clearErrors: UseFormClearErrors<ConsultationFormValues>;
  apiError: string | null;
  isSubmitting: boolean;
  onBack: () => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
}

function toggleListValue<T extends string>(current: T[] | undefined, value: T): T[] {
  const list = current ?? [];
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export const LeadStepThree: React.FC<LeadStepThreeProps> = ({
  titleId,
  control,
  register,
  errors,
  setValue,
  clearErrors,
  apiError,
  isSubmitting,
  onBack,
  onSubmit,
}) => {
  return (
    <div>
      <h2
        id={titleId}
        className="text-xl sm:text-[22px] font-black text-[#0b383e] tracking-tight leading-snug mb-0.5"
      >
        Your stay, transport and food
      </h2>
      <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed mb-4">
        Optional. Tap what matters to you, or skip and your care coordinator will ask you later.
      </p>

      {apiError && (
        <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-none text-red-600" />
          <span>{apiError}</span>
        </div>
      )}

      <form noValidate onSubmit={onSubmit} className="space-y-3.5">
        {/* Accommodation */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-2 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">
              Accommodation
            </p>
            <p className="text-[11px] text-gray-500 leading-snug">
              For your nights outside the hospital.
            </p>
          </div>

          <Controller
            name="accommodationTier"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-3 gap-2">
                {ACCOMMODATION_OPTIONS.map((opt) => {
                  const selected = field.value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isSubmitting}
                      aria-pressed={selected}
                      onClick={() =>
                        field.onChange(selected ? undefined : opt.value)
                      }
                      className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer disabled:opacity-60 ${
                        selected
                          ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e]'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60'
                      }`}
                    >
                      <span className="block text-xs sm:text-[13px] font-bold text-gray-900">
                        {opt.label}
                      </span>
                      <span className="mt-1 flex items-center gap-0.5">
                        {Array.from({ length: opt.stars }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3 h-3 fill-[#0f766e] text-[#0f766e]"
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>

        {/* Transportation */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-2 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">
              Transportation
            </p>
            <p className="text-[11px] text-gray-500 leading-snug">
              Airport, hospital and hotel transfers.
            </p>
          </div>

          <Controller
            name="transportationTier"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-3 gap-2">
                {TRANSPORTATION_OPTIONS.map((opt) => {
                  const selected = field.value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isSubmitting}
                      aria-pressed={selected}
                      onClick={() =>
                        field.onChange(selected ? undefined : opt.value)
                      }
                      className={`text-left px-3 py-2.5 rounded-xl border text-xs sm:text-[13px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                        selected
                          ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e] text-[#0b383e]'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60 text-gray-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>

        {/* Food (multi-select) */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-2 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">Food</p>
            <p className="text-[11px] text-gray-500 leading-snug">
              Choose all that apply.
            </p>
          </div>

          <Controller
            name="foodPreferences"
            control={control}
            render={({ field }) => {
              const selectedList = field.value ?? [];
              const hasOther = selectedList.includes('other');
              return (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {FOOD_OPTIONS.map((opt) => {
                      const selected = selectedList.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isSubmitting}
                          aria-pressed={selected}
                          onClick={() => {
                            const next = toggleListValue(selectedList, opt.value);
                            field.onChange(next);
                            if (!next.includes('other')) {
                              setValue('dietaryRequirements', '');
                              clearErrors('dietaryRequirements');
                            }
                          }}
                          className={`px-3 py-2 rounded-xl border text-xs sm:text-[13px] font-semibold transition-all cursor-pointer disabled:opacity-60 text-left ${
                            selected
                              ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e] text-[#0b383e]'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60 text-gray-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {hasOther && (
                    <div>
                      <label
                        htmlFor={`${titleId}-dietaryRequirements`}
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Special dietary requirements
                      </label>
                      <input
                        id={`${titleId}-dietaryRequirements`}
                        type="text"
                        disabled={isSubmitting}
                        maxLength={300}
                        placeholder="e.g. No nuts"
                        aria-invalid={!!errors.dietaryRequirements}
                        {...register('dietaryRequirements')}
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                          errors.dietaryRequirements
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      />
                      {errors.dietaryRequirements && (
                        <p
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.dietaryRequirements.message}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            }}
          />
        </div>

        {/* Additional hospitality (multi-select) */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-2 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">
              Additional hospitality
            </p>
            <p className="text-[11px] text-gray-500 leading-snug">
              Choose all that apply.
            </p>
          </div>

          <Controller
            name="hospitalityNeeds"
            control={control}
            render={({ field }) => {
              const selectedList = field.value ?? [];
              const hasOther = selectedList.includes('something_else');
              return (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {HOSPITALITY_OPTIONS.map((opt) => {
                      const selected = selectedList.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isSubmitting}
                          aria-pressed={selected}
                          onClick={() => {
                            const next = toggleListValue(selectedList, opt.value);
                            field.onChange(next);
                            if (!next.includes('something_else')) {
                              setValue('hospitalityOther', '');
                              clearErrors('hospitalityOther');
                            }
                          }}
                          className={`px-3 py-2 rounded-xl border text-xs sm:text-[13px] font-semibold transition-all cursor-pointer disabled:opacity-60 text-left leading-snug ${
                            selected
                              ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e] text-[#0b383e]'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60 text-gray-800'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {hasOther && (
                    <div>
                      <label
                        htmlFor={`${titleId}-hospitalityOther`}
                        className="block text-xs font-semibold text-gray-700 mb-1"
                      >
                        Other hospitality requirements
                      </label>
                      <input
                        id={`${titleId}-hospitalityOther`}
                        type="text"
                        disabled={isSubmitting}
                        maxLength={300}
                        placeholder="Tell us what else you need (optional)"
                        aria-invalid={!!errors.hospitalityOther}
                        {...register('hospitalityOther')}
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                          errors.hospitalityOther
                            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                        }`}
                      />
                      {errors.hospitalityOther && (
                        <p
                          role="alert"
                          className="mt-1 text-xs text-red-600 font-medium"
                        >
                          {errors.hospitalityOther.message}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            }}
          />
        </div>

        {/* Travel and tourism */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-2 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">
              Travel and tourism
            </p>
            <p className="text-[11px] text-gray-500 leading-snug">
              Add sightseeing around your treatment, if your doctor agrees.
            </p>
          </div>

          <Controller
            name="tourismInterest"
            control={control}
            render={({ field }) => {
              const showExtras =
                field.value === 'yes' || field.value === 'maybe_later';
              return (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    {TOURISM_INTEREST_OPTIONS.map((opt) => {
                      const selected = field.value === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={isSubmitting}
                          aria-pressed={selected}
                          onClick={() => {
                            const next = selected ? undefined : opt.value;
                            field.onChange(next);
                            if (next !== 'yes' && next !== 'maybe_later') {
                              setValue('tourismPreferences', []);
                              setValue('tourismPlaces', '');
                              clearErrors('tourismPlaces');
                            }
                          }}
                          className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-[13px] font-bold transition-all cursor-pointer disabled:opacity-60 ${
                            selected
                              ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e] text-[#0b383e]'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60 text-gray-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {showExtras && (
                    <>
                      <Controller
                        name="tourismPreferences"
                        control={control}
                        render={({ field: prefField }) => {
                          const selectedPrefs = prefField.value ?? [];
                          return (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {TOURISM_PREFERENCE_OPTIONS.map((opt) => {
                                const selected = selectedPrefs.includes(opt.value);
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    disabled={isSubmitting}
                                    aria-pressed={selected}
                                    onClick={() =>
                                      prefField.onChange(
                                        toggleListValue(selectedPrefs, opt.value)
                                      )
                                    }
                                    className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-[13px] font-semibold transition-all cursor-pointer disabled:opacity-60 leading-snug ${
                                      selected
                                        ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e] text-[#0b383e]'
                                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60 text-gray-800'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          );
                        }}
                      />

                      <div>
                        <label
                          htmlFor={`${titleId}-tourismPlaces`}
                          className="block text-xs font-semibold text-gray-700 mb-1"
                        >
                          Places you would like to visit
                        </label>
                        <input
                          id={`${titleId}-tourismPlaces`}
                          type="text"
                          disabled={isSubmitting}
                          maxLength={300}
                          placeholder="e.g. Shimla"
                          aria-invalid={!!errors.tourismPlaces}
                          {...register('tourismPlaces')}
                          className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                            errors.tourismPlaces
                              ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                          }`}
                        />
                        {errors.tourismPlaces && (
                          <p
                            role="alert"
                            className="mt-1 text-xs text-red-600 font-medium"
                          >
                            {errors.tourismPlaces.message}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            }}
          />
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-800 font-semibold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-[#0b383e] hover:bg-[#095458] text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <span>Send enquiry</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
