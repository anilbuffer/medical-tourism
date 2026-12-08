'use client';

import React from 'react';
import HeroSlideshow, { HeroSlideshowProps } from './HeroSlideshow';
import { useCountry } from '@/components/providers/AppProviders';
import { HERO_LANDING } from '@/data/landingData';

export type HeroSectionProps = Partial<HeroSlideshowProps>;

export const HeroSection: React.FC<HeroSectionProps> = ({
  showHeader = false,
  slides,
  markets,
  slideDuration = 3500,
  rotatingLines,
  primaryCta,
  secondaryCta,
  nextSectionId = 'find-your-treatment',
  ...restProps
}) => {
  const { selectedCountry } = useCountry();

  return (
    <HeroSlideshow
      showHeader={showHeader}
      slides={slides}
      markets={markets}
      slideDuration={slideDuration}
      rotatingLines={rotatingLines}
      defaultMarketCode={selectedCountry?.code || 'SA'}
      primaryCta={{
        label: primaryCta?.label || HERO_LANDING.primaryCta.label,
        onClick: primaryCta?.onClick,
      }}
      secondaryCta={{
        label: secondaryCta?.label || HERO_LANDING.secondaryCta.label,
        href: secondaryCta?.href || HERO_LANDING.secondaryCta.href,
        onClick: secondaryCta?.onClick,
        target: secondaryCta?.target,
        rel: secondaryCta?.rel,
      }}
      nextSectionId={nextSectionId}
      {...restProps}
    />
  );
};

export default HeroSection;
