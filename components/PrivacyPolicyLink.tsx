'use client';

import React, { useState } from 'react';
import { PrivacyPolicyModal } from '@/components/PrivacyPolicyModal';

interface PrivacyPolicyLinkProps {
  children?: React.ReactNode;
  className?: string;
}

export function PrivacyPolicyLink({
  children = 'Privacy Policy',
  className = 'inline p-0 m-0 bg-transparent border-0 text-[16px] text-[#095458] underline font-semibold hover:text-[#0b383e] transition-colors cursor-pointer',
}: PrivacyPolicyLinkProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={className}
      >
        {children}
      </button>
      <PrivacyPolicyModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
