'use client';

import React from 'react';
import { useConsultation } from '@/components/providers/ConsultationProvider';

interface OpenConsultationButtonProps {
  children: React.ReactNode;
  treatmentTitle?: string;
  /** The package the page is about; sent with the enquiry. */
  packageId?: string | null;
  /** The specialty's slug, preselected in the form. */
  specialty?: string | null;
  className?: string;
  style?: React.CSSProperties;
  onClick?: (e: React.MouseEvent) => void;
}

export const OpenConsultationButton: React.FC<OpenConsultationButtonProps> = ({
  children,
  treatmentTitle,
  packageId,
  specialty,
  className = '',
  style,
  onClick,
}) => {
  const { setOpen } = useConsultation();

  const handleClick = (e: React.MouseEvent) => {
    onClick?.(e);
    setOpen(true, treatmentTitle, { packageId, specialty });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={className}
      style={style}
    >
      {children}
    </button>
  );
};
