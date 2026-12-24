'use client';

import React from 'react';
import { Check } from 'lucide-react';
import type { ConsultationFormValues } from './consultationSchema';

interface LeadSuccessStepProps {
  titleId: string;
  referenceId: string;
  submittedData: ConsultationFormValues | null;
  onClose: () => void;
}

export const LeadSuccessStep: React.FC<LeadSuccessStepProps> = ({
  titleId,
  referenceId,
  submittedData,
  onClose,
}) => {
  return (
    <div className="text-center py-2 sm:py-4">
      <div className="w-16 h-16 rounded-full bg-[#e8f4f2] text-[#0b383e] flex items-center justify-center mx-auto mb-4 shadow-sm">
        <Check className="w-8 h-8 stroke-[2.8]" />
      </div>

      <h2
        id={titleId}
        className="text-2xl sm:text-3xl font-black text-[#0b383e] tracking-tight mb-2"
      >
        Request received
      </h2>
      <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto mb-6 leading-relaxed">
        A care coordinator will review your details and contact you within 24 hours.
      </p>

      <div className="rounded-2xl border border-gray-200/90 bg-[#f8fafa] p-5 text-left mb-6 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-gray-200/80 mb-3.5">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            ASSESSMENT REF
          </span>
          <span className="px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#e8f4f2] text-[#0b383e] border border-[#b9dcd5]/60">
            {referenceId}
          </span>
        </div>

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

      <button
        type="button"
        onClick={onClose}
        className="w-full py-3.5 px-6 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
      >
        CLOSE
      </button>
    </div>
  );
};
