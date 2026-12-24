'use client';

import React from 'react';
import { X } from 'lucide-react';

export type ModalStep = 1 | 2 | 3 | 'success';

interface ConsultationModalHeaderProps {
  step: ModalStep;
  onClose: () => void;
}

const TOTAL_STEPS = 3;

export const ConsultationModalHeader: React.FC<ConsultationModalHeaderProps> = ({
  step,
  onClose,
}) => {
  const isSuccess = step === 'success';
  const activeStep = isSuccess ? TOTAL_STEPS : step;

  return (
    <div className="pt-4 px-5 sm:px-6 pb-2 flex-none">
      <div className="flex items-center justify-between gap-4">
        {isSuccess ? (
          <div className="flex-1" />
        ) : (
          <div className="flex-1 flex items-center gap-3">
            <div className="flex-1 flex items-center gap-2">
              {[1, 2, 3].map((segment) => (
                <div
                  key={segment}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    activeStep >= segment ? 'bg-[#0b383e]' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-gray-500 whitespace-nowrap">
              Step {activeStep} of {TOTAL_STEPS}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 flex items-center justify-center transition-colors cursor-pointer flex-none"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
