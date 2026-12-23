import { Suspense } from 'react';
import type { Metadata } from 'next';
import { HeroSection } from '@/components/HeroSection';
import { PatientJourneySection } from '@/components/PatientJourneySection';
import { PackageIncludedSection } from '@/components/PackageIncludedSection';
import { CareServicesSection } from '@/components/CareServicesSection';
import { WhyTmtcSection } from '@/components/WhyTmtcSection';
import {
  HomeDoctorsSection,
  HomeHospitalsSection,
  HomeSpecialtiesSection,
  HomeTreatmentCostsSection,
} from '@/components/home/HomeApiSections';
import {
  HomeDoctorsSkeleton,
  HomeHospitalsSkeleton,
  HomeSpecialtiesSkeleton,
  HomeTreatmentCostsSkeleton,
} from '@/components/feedback/PageSkeletons';
import { SectionErrorBoundary } from '@/components/feedback/SectionErrorBoundary';
import { StoriesSection } from '@/components/StoriesSection';
import { BlogsSection } from '@/components/BlogsSection';
import { FaqSection } from '@/components/FaqSection';
import { ContactSection } from '@/components/ContactSection';

export const metadata: Metadata = {
  title: 'Your Medicare Trip | World-Class Medical Care & Surgery in India',
  description:
    'Top specialist doctors and partner hospitals and clinics in India. Save up to 70% on orthopaedics, fertility, cardiac, eye, dental & cosmetic procedures, with dedicated care coordination and optional hill recovery.',
  alternates: {
    canonical: 'https://www.yourmedicaretrip.com',
  },
  openGraph: {
    title: 'Your Medicare Trip | World-Class Medical Care & Surgery in India',
    description:
      'Top specialist doctors and partner hospitals and clinics in India. Save up to 70% on orthopaedics, fertility, cardiac, eye, dental & cosmetic procedures, with dedicated care coordination and optional hill recovery.',
    url: 'https://www.yourmedicaretrip.com',
    siteName: 'Your Medicare Trip',
    images: [
      {
        url: '/images/hero/airport.jpg',
        width: 1200,
        height: 630,
        alt: 'Your Medicare Trip',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Your Medicare Trip | World-Class Medical Care & Surgery in India',
    description:
      'Top specialist doctors and partner hospitals and clinics in India. Save up to 70% on orthopaedics, fertility, cardiac, eye, dental & cosmetic procedures.',
    images: ['/images/hero/airport.jpg'],
  },
  keywords: [
    'medical tourism India',
    'medical care abroad',
    'surgery abroad savings',
    'affordable hip replacement abroad',
    'knee replacement surgery in India',
    'IVF fertility treatment abroad',
    'top doctors in India medical travel',
    'partner hospitals India',
    'healthcare concierge service',
    'medical travel aftercare India',
  ],
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-surface-base text-high flex flex-col font-sans transition-colors duration-300">
      {/* Hero Section */}
      <HeroSection nextSectionId="patient-journey" />

      {/* Patient Journey Scrolly Section */}
      <PatientJourneySection />

      {/* What's Included Package Comparison */}
      <PackageIncludedSection />

      {/* Clinical Specialties Accordion (Streamed + isolated error boundary) */}
      <SectionErrorBoundary
        sectionId="specialties"
        title="Specialties are temporarily unavailable"
        description="We couldn't load our clinical specialties right now. Try refreshing this section or browse all treatments."
        fallbackHref="/treatments"
        fallbackLabel="View Treatments"
      >
        <Suspense fallback={<HomeSpecialtiesSkeleton />}>
          <HomeSpecialtiesSection />
        </Suspense>
      </SectionErrorBoundary>

      {/* Concierge & Care Details (SSR) */}
      <CareServicesSection />

      {/* Treatments & Price Comparisons (Streamed + isolated error boundary) */}
      <SectionErrorBoundary
        sectionId="treatments"
        title="Treatment starting prices are temporarily unavailable"
        description="We couldn't fetch the latest cost comparisons right now. Try refreshing this section or browse the full treatment costs page."
        fallbackHref="/treatment-costs"
        fallbackLabel="View Treatment Costs"
      >
        <Suspense fallback={<HomeTreatmentCostsSkeleton />}>
          <HomeTreatmentCostsSection />
        </Suspense>
      </SectionErrorBoundary>

      {/* Leading Hospital Partners (Streamed + isolated error boundary) */}
      <SectionErrorBoundary
        sectionId="hospitals"
        title="Partner hospitals are temporarily unavailable"
        description="We couldn't load our hospital partners right now. Try refreshing this section or view our partner hospital directory."
        fallbackHref="/hospitals"
        fallbackLabel="View Hospitals"
      >
        <Suspense fallback={<HomeHospitalsSkeleton />}>
          <HomeHospitalsSection />
        </Suspense>
      </SectionErrorBoundary>

      {/* Doctors & Clinical Specialists Carousel (Streamed + isolated error boundary) */}
      <SectionErrorBoundary
        sectionId="doctors"
        title="Our specialist doctors list is temporarily unavailable"
        description="We couldn't load the specialist carousel right now. Try refreshing this section or meet our care team on the doctors page."
        fallbackHref="/doctors"
        fallbackLabel="View Doctors"
      >
        <Suspense fallback={<HomeDoctorsSkeleton />}>
          <HomeDoctorsSection />
        </Suspense>
      </SectionErrorBoundary>

      {/* Why Destination India & International Standards (SSR) */}
      <WhyTmtcSection />

      {/* Patient Video Journeys & Testimonials */}
      <StoriesSection />

      {/* Latest Blog Posts Carousel */}
      <BlogsSection />

      {/* Expert Medical Questions & Answers (SSR) */}
      <FaqSection />

      {/* Consultation Booking & Contact CTA (SSR) */}
      <ContactSection />
    </main>
  );
}
