import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Bone,
  Eye,
  HeartPulse,
  MessageSquare,
  Smile,
  Sparkles,
  Users,
} from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { OpenConsultationButton } from '@/components/OpenConsultationButton';
import { PlannedProperlySection } from '@/components/PlannedProperlySection';
import { TreatmentsDoctorsCarousel } from '@/components/TreatmentsDoctorsCarousel';
import {
  getDoctorCards,
  getHospitalCards,
  getSpecialties,
  getTreatmentCards,
} from '@/lib/website/data';
import { getSpecialtyDisplay, type SpecialtyIconKey } from '@/lib/website/specialties';
import { SITE_URL, absoluteUrl, specialtyPath } from '@/lib/website/urls';

export const metadata = {
  title: 'Medical Treatments in India | Your Medicare Trip',
  description:
    'Orthopaedics, cardiac sciences, fertility, eye care, dental and cosmetic surgery at partner hospitals and specialist clinics in Mohali and Chandigarh, planned with your specialist before travel.',
  alternates: { canonical: `${SITE_URL}/treatments` },
  openGraph: {
    title: 'Medical Treatments in India | Your Medicare Trip',
    description:
      'Orthopaedics, cardiac sciences, fertility, eye care, dental and cosmetic surgery at partner hospitals and specialist clinics in Mohali and Chandigarh, planned with your specialist before travel.',
    url: `${SITE_URL}/treatments`,
    type: 'website',
    images: [{ url: '/images/treatments/cat-medical.jpg', width: 1200, height: 630, alt: 'Medical Treatments in India' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Medical Treatments in India | Your Medicare Trip',
    description:
      'Orthopaedics, cardiac sciences, fertility, eye care, dental and cosmetic surgery at partner hospitals and specialist clinics in Mohali and Chandigarh, planned with your specialist before travel.',
    images: ['/images/treatments/cat-medical.jpg'],
  },
};

const SPECIALTY_ICONS: Record<SpecialtyIconKey, React.ReactNode> = {
  bone: <Bone className="w-4 h-4 text-[#0b383e]" />,
  baby: <Users className="w-4 h-4 text-[#0b383e]" />,
  eye: <Eye className="w-4 h-4 text-[#0b383e]" />,
  smile: <Smile className="w-4 h-4 text-[#0b383e]" />,
  sparkles: <Sparkles className="w-4 h-4 text-[#0b383e]" />,
  heart: <HeartPulse className="w-4 h-4 text-[#0b383e]" />,
};

export default async function TreatmentsPage() {
  const [treatments, specialties, doctors, hospitals] = await Promise.all([
    getTreatmentCards(),
    getSpecialties(),
    getDoctorCards(),
    getHospitalCards(),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Medical Treatments in India',
    description: metadata.description,
    url: `${SITE_URL}/treatments`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: specialties.map((spec, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: spec.name,
        url: absoluteUrl(specialtyPath(spec.id)),
      })),
    },
  };

  return (
    <main className="min-h-screen bg-[#fafcfb]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Page Hero */}
      <PageHero
        bgImage="/images/treatments/cat-medical.jpg"
        breadcrumbs={[
          { label: 'Treatments' },
        ]}
        title={
          <>
            Medical{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              treatments
            </span>
          </>
        }
        lede="Planned surgery with experienced specialists at partner hospitals in Mohali. Your surgeon reviews your reports and talks to you on video before anything is booked."
        actions={
          <div className="flex flex-wrap items-center gap-3 mt-6 sm:mt-8">
            <OpenConsultationButton
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm bg-[#8bd2ea] text-[#0b383e] hover:bg-[#a2ddf0] transition-colors shadow-sm cursor-pointer"
            >
              <span>Book a free consultation</span>
              <ArrowRight className="w-4 h-4" />
            </OpenConsultationButton>
            <Link
              href="/treatment-costs"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm bg-white/10 text-white hover:bg-white/20 transition-colors border border-white/20"
            >
              <span>See starting prices</span>
            </Link>
          </div>
        }
      />

      {/* 2. Choose a Specialty (each card links to its dedicated specialty page) */}
      <section className="py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 mb-10 pb-6 border-b border-[#e6ecea]">
            <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight text-[#0b383e] leading-tight">
              Choose a{' '}
              <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold">
                specialty
              </span>
            </h2>
            <p className="text-[16px] text-gray-700 max-w-2xl font-normal leading-relaxed">
              We focus on planned, elective treatment, where travelling makes sense and there&apos;s time to prepare properly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {specialties.map((spec) => {
              const specTreatments = treatments.filter((t) => t.spec === spec.id);
              const display = getSpecialtyDisplay(spec, specTreatments);
              const count = specTreatments.length || spec.treatments.length;

              return (
                <Link
                  key={spec.id}
                  href={specialtyPath(spec.id)}
                  className="group flex flex-col justify-between rounded-[24px] bg-white border border-[#e6ecea] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 hover:border-[#8bd2ea] transition-all"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                      <Image
                        src={display.image}
                        alt={spec.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                          {count} {count === 1 ? 'treatment' : 'treatments'}
                        </span>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <span className="w-8 h-8 rounded-xl bg-[#eef6f5] flex items-center justify-center shrink-0">
                          {SPECIALTY_ICONS[display.icon]}
                        </span>
                        <h3 className="text-[20px] font-bold text-[#0b383e] tracking-tight group-hover:text-[#0e484f] transition-colors">
                          {spec.name}
                        </h3>
                      </div>

                      <p className="text-[14px] text-gray-600 font-normal leading-[1.6] line-clamp-2 mb-3">
                        {display.tagline}
                      </p>

                      {spec.treatments.length > 0 && (
                        <p className="text-[13px] text-gray-500 font-medium leading-[1.5] line-clamp-2">
                          {spec.treatments.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#0b383e] group-hover:text-[#008329] transition-colors">
                      {display.minPrice !== null
                        ? `Starting $${display.minPrice.toLocaleString('en-US')}`
                        : 'Quoted after review'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0b383e] group-hover:text-[#008329] transition-colors">
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Not Listed Card */}
          <div className="mt-8 p-7 rounded-[24px] bg-[#eef6f5] border border-[#d3e9e4] shadow-[0_1px_3px_rgba(11,56,62,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0 text-[#0b383e] shadow-xs">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[20px] font-bold text-[#0b383e] tracking-tight mb-1">
                  Not listed?
                </h3>
                <p className="text-[15px] sm:text-[16px] text-gray-700 font-normal leading-[1.6] max-w-2xl">
                  Tell us what you need. If it&apos;s something our partners do well, we&apos;ll put a plan together; if not, we&apos;ll say so.
                </p>
              </div>
            </div>
            <OpenConsultationButton className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-bold bg-[#0b383e] text-white hover:bg-[#0e484f] transition-colors shrink-0 self-start sm:self-center cursor-pointer">
              <span>Send an enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </OpenConsultationButton>
          </div>

          {/* Specialists Carousel */}
          <div className="mt-16 sm:mt-20 pt-12 sm:pt-16 border-t border-[#e6ecea]">
            <TreatmentsDoctorsCarousel
              activeFilter="all"
              doctors={doctors}
              hospitals={hospitals}
              specialties={specialties}
            />
          </div>
        </div>
      </section>

      {/* 3. Planned Properly, Not Rushed Split Section */}
      <PlannedProperlySection />

      {/* 4. Bottom CTA Band */}
      <CtaBand />
    </main>
  );
}
