import type { Metadata } from 'next';
import { HeroSection } from '@/components/HeroSection';
import { SpecialtiesSection } from '@/components/SpecialtiesSection';
import { CareServicesSection } from '@/components/CareServicesSection';
import { TreatmentCostsSection } from '@/components/TreatmentCostsSection';
import { WhyTmtcSection } from '@/components/WhyTmtcSection';
import { HospitalsSection } from '@/components/HospitalsSection';
import { DoctorsSection } from '@/components/DoctorsSection';
import { getDoctorCards } from '@/lib/website/data';
import { getHomeHospitals, getHomeTreatmentPrices } from '@/lib/website/home';
import { StoriesSection } from '@/components/StoriesSection';
import { PatientGuidesSection } from '@/components/PatientGuidesSection';
import { BlogsSection } from '@/components/BlogsSection';
import { FaqSection } from '@/components/FaqSection';
import { ContactSection } from '@/components/ContactSection';

export const metadata: Metadata = {
  title: 'Your Medicare Trip | World-Class Medical Care & Surgery in India',
  description:
    'Top specialist doctors and JCI-accredited hospital partners in India. Save up to 70% on orthopaedics, fertility, cardiac & cosmetic procedures, with dedicated care coordination and optional hill recovery.',
  alternates: {
    canonical: 'https://www.yourmedicaretrip.com',
  },
  openGraph: {
    title: 'Your Medicare Trip | World-Class Medical Care & Surgery in India',
    description:
      'Top specialist doctors and JCI-accredited hospital partners in India. Save up to 70% on orthopaedics, fertility, cardiac & cosmetic procedures, with dedicated care coordination and optional hill recovery.',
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
      'Top specialist doctors and JCI-accredited hospital partners in India. Save up to 70% on orthopaedics, fertility, cardiac & cosmetic procedures.',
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
    'JCI accredited hospitals India',
    'healthcare concierge service',
    'medical travel aftercare India',
  ],
};

export default async function HomePage() {
  // The home page must not go down with the API: without it, the sections
  // that read it are left out until the next refresh (about a minute).
  const [doctors, prices, hospitals] = await Promise.all([
    getDoctorCards().catch(() => []),
    getHomeTreatmentPrices().catch(() => ({ categories: [], cards: [] })),
    getHomeHospitals().catch(() => []),
  ]);

  return (
    <main className="min-h-screen bg-surface-base text-high flex flex-col font-sans transition-colors duration-300">
      {/* Hero Section */}
      <HeroSection />

      {/* Clinical Specialties Accordion (Ortho, Plastic Surgery, Dental, Eye Care, Fertility & IVF) */}
      <SpecialtiesSection />

      {/* Concierge & Care Details (SSR) */}
      <CareServicesSection />

      {/* Treatments & Price Comparisons */}
      {prices.cards.length > 0 && (
        <TreatmentCostsSection categories={prices.categories} cards={prices.cards} />
      )}

      {/* Leading Hospital Partners */}
      {hospitals.length > 0 && <HospitalsSection cards={hospitals} />}

      {/* Doctors & Clinical Specialists Carousel */}
      {doctors.length > 0 && <DoctorsSection doctors={doctors} />}

      {/* Why Destination India & International Standards (SSR) */}
      <WhyTmtcSection />

      {/* Patient Video Journeys & Testimonials */}
      <StoriesSection />

      {/* Patient Guides & Travel Advice */}
      <PatientGuidesSection />

      {/* Latest Blog Posts Carousel */}
      <BlogsSection />

      {/* Expert Medical Questions & Answers (SSR) */}
      <FaqSection />

      {/* Consultation Booking & Contact CTA (SSR) */}
      <ContactSection />
    </main>
  );
}
