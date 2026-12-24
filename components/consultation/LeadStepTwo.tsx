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
import { AlertCircle } from 'lucide-react';
import { DobPicker } from '@/components/ui/DobPicker';
import {
  BUDGET_OPTIONS,
  TRAVEL_TIMELINE_OPTIONS,
  type ConsultationFormValues,
} from './consultationSchema';

interface LeadStepTwoProps {
  titleId: string;
  control: Control<ConsultationFormValues>;
  register: UseFormRegister<ConsultationFormValues>;
  errors: FieldErrors<ConsultationFormValues>;
  setValue: UseFormSetValue<ConsultationFormValues>;
  clearErrors: UseFormClearErrors<ConsultationFormValues>;
  apiError: string | null;
  onBack: () => void;
  onContinue: () => void;
}

export const LeadStepTwo: React.FC<LeadStepTwoProps> = ({
  titleId,
  control,
  register,
  errors,
  setValue,
  clearErrors,
  apiError,
  onBack,
  onContinue,
}) => {
  return (
    <div>
      <h2
        id={titleId}
        className="text-xl sm:text-[22px] font-black text-[#0b383e] tracking-tight leading-snug mb-0.5"
      >
        Your budget and dates
      </h2>
      <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed mb-4">
        Two quick questions so we can plan around you.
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
        className="space-y-4"
      >
        {/* Patient's Date of Birth (required) */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-2.5 sm:gap-5 items-start">
          <div>
            <label
              htmlFor={`${titleId}-patientDob`}
              className="block text-xs sm:text-[13px] font-bold text-gray-900"
            >
              Patient&apos;s date of birth <span className="text-red-500">*</span>
            </label>
            <span className="text-[11px] text-gray-400">MM-DD-YYYY</span>
          </div>

          <div className="max-w-xs">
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
        </div>

        {/* Budget for the trip (optional) */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-2.5 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">
              Your budget for the trip
            </p>
            <p className="mt-1 text-[11px] text-gray-500 leading-relaxed">
              This helps us plan your room, stay and travel. We suggest doctors based on your
              condition, not your budget.
            </p>
          </div>

          <Controller
            name="budgetPreference"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                {BUDGET_OPTIONS.map((opt) => {
                  const selected = field.value === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        field.onChange(selected ? undefined : opt.value)
                      }
                      className={`w-full text-left px-4 py-2.5 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0b383e] bg-[#e8f4f2]/70 ring-1 ring-[#0b383e]'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60'
                      }`}
                    >
                      <span className="block text-xs sm:text-[13px] font-bold text-gray-900">
                        {opt.title}
                      </span>
                      <span className="block text-[11px] text-gray-600 mt-0.5">
                        {opt.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>

        {/* When you plan to travel (optional) */}
        <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-2.5 sm:gap-5 items-start">
          <div>
            <p className="text-xs sm:text-[13px] font-bold text-gray-900">
              When you plan to travel
            </p>
          </div>

          <Controller
            name="travelTimeline"
            control={control}
            render={({ field }) => (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TRAVEL_TIMELINE_OPTIONS.map((opt) => {
                    const selected = field.value === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          const next = selected ? undefined : opt.value;
                          field.onChange(next);
                          if (next !== 'other') {
                            setValue('travelTimelineOther', '');
                            clearErrors('travelTimelineOther');
                          }
                        }}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-[13px] font-semibold leading-snug transition-all cursor-pointer flex items-center ${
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

                {field.value === 'other' && (
                  <div>
                    <input
                      id={`${titleId}-travelTimelineOther`}
                      type="text"
                      maxLength={160}
                      placeholder="Please tell us your preferred dates or timeframe (optional)"
                      aria-invalid={!!errors.travelTimelineOther}
                      {...register('travelTimelineOther')}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all outline-none bg-white placeholder:text-gray-400 ${
                        errors.travelTimelineOther
                          ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                          : 'border-gray-200 focus:border-[#0b383e] focus:ring-2 focus:ring-[#0b383e]/10'
                      }`}
                    />
                    {errors.travelTimelineOther && (
                      <p
                        role="alert"
                        className="mt-1 text-xs text-red-600 font-medium"
                      >
                        {errors.travelTimelineOther.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          />
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-800 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Back
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#0b383e] hover:bg-[#095458] text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
};
