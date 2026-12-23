import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import { OpenConsultationButton } from '@/components/OpenConsultationButton';
import { PlannedProperlySection } from '@/components/PlannedProperlySection';
import { TreatmentSelectionSync } from '@/components/TreatmentSelectionSync';
import { TreatmentsDoctorsCarousel } from '@/components/TreatmentsDoctorsCarousel';
import {
  getDoctorCards,
  getHospitalCards,
  getSpecialties,
  getTreatmentCards,
} from '@/lib/website/data';
import { getSpecialtyDisplay } from '@/lib/website/specialties';
import {
  SITE_URL,
  absoluteImageUrl,
  absoluteUrl,
  procedurePath,
  resolveSpecialtyRoute,
  specialtyPath,
  specialtyRouteSlug,
} from '@/lib/website/urls';

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const specialties = await getSpecialties();
  return specialties.map((specialty) => ({
    slug: specialtyRouteSlug(specialty.id),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  let specialties;
  let treatments;
  try {
    [specialties, treatments] = await Promise.all([
      getSpecialties(),
      getTreatmentCards(),
    ]);
  } catch {
    return {
      title: 'Medical Specialty | Your Medicare Trip',
    };
  }

  const resolved = resolveSpecialtyRoute(slug, specialties);
  if (!resolved) {
    return {
      title: 'Specialty Not Found | Your Medicare Trip',
    };
  }

  const { specialty } = resolved;
  const specialtyTreatments = treatments.filter((t) => t.spec === specialty.id);
  const display = getSpecialtyDisplay(specialty, specialtyTreatments);
  const canonicalUrl = absoluteUrl(specialtyPath(specialty.id));
  const imageUrl = absoluteImageUrl(display.image);

  return {
    title: display.seoTitle,
    description: display.seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: display.seoTitle,
      description: display.seoDescription,
      url: canonicalUrl,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${specialty.name} in India`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: display.seoTitle,
      description: display.seoDescription,
      images: [imageUrl],
    },
  };
}

export default async function SpecialtyDetailPage({ params }: Props) {
  const { slug } = await params;
  const [specialties, treatments, doctors, hospitals] = await Promise.all([
    getSpecialties(),
    getTreatmentCards(),
    getDoctorCards(),
    getHospitalCards(),
  ]);

  const resolved = resolveSpecialtyRoute(slug, specialties);
  if (!resolved) {
    notFound();
  }
  if (resolved.redirectTo) {
    permanentRedirect(resolved.redirectTo);
  }

  const { specialty } = resolved;
  const specialtyTreatments = treatments.filter((t) => t.spec === specialty.id);
  const display = getSpecialtyDisplay(specialty, specialtyTreatments);
  const otherSpecialties = specialties.filter((s) => s.id !== specialty.id);
  const canonicalUrl = absoluteUrl(specialtyPath(specialty.id));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Treatments',
          item: `${SITE_URL}/treatments`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: specialty.name,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${specialty.name} in India`,
      description: display.seoDescription,
      url: canonicalUrl,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: specialtyTreatments.map((t, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: t.name,
          url: absoluteUrl(procedurePath(t.slug)),
        })),
      },
    },
  ];

  return (
    <main className="min-h-screen bg-[#fafcfb]">
      <TreatmentSelectionSync
        specialtySlug={specialty.id}
        specialtyName={specialty.name}
        packageId={null}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Page Hero (kept per-page so each specialty can customize independently) */}
      <PageHero
        bgImage={display.image}
        breadcrumbs={[
          { label: 'Treatments', href: '/treatments' },
          { label: specialty.name },
        ]}
        eyebrow={display.categoryLabel}
        title={
          <>
            {specialty.name}{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              in India
            </span>
          </>
        }
        lede={display.tagline}
        actions={
          <div className="flex flex-wrap items-center gap-3 mt-6 sm:mt-8">
            <OpenConsultationButton
              specialty={specialty.id}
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

      {/* 2. Specialty Procedures Grid & Specialists */}
      <section className="py-16 sm:py-24">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 pb-6 border-b border-[#e6ecea]">
            <div>
              <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight text-[#0b383e] leading-tight">
                {specialty.name}{' '}
                <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold">
                  procedures
                </span>
              </h2>
              <p className="mt-3 text-[16px] text-gray-700 max-w-2xl font-normal leading-relaxed">
                We focus on planned, elective treatment, where travelling makes sense and there&apos;s time to prepare properly.
              </p>
            </div>

            <Link
              href="/treatments"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-white text-[#0b383e] border border-[#d6e3df] hover:bg-[#eef6f5] transition-colors shrink-0 self-start sm:self-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All specialties</span>
            </Link>
          </div>

          {specialtyTreatments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {specialtyTreatments.map((t) => (
                <Link
                  key={t.slug}
                  href={procedurePath(t.slug)}
                  className="group flex flex-col justify-between rounded-[24px] bg-white border border-[#e6ecea] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 hover:border-[#8bd2ea] transition-all"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                      <Image
                        src={t.img}
                        alt={t.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                          {t.specName}
                        </span>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-[20px] font-bold text-[#0b383e] tracking-tight mb-2 group-hover:text-[#0e484f] transition-colors">
                        {t.name}
                      </h3>
                      <p className="text-[14px] text-gray-600 font-normal leading-[1.6] line-clamp-3">
                        {t.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0b383e] group-hover:text-[#008329] transition-colors">
                      <span>
                        {t.priceFrom !== null
                          ? `Starting $${t.priceFrom.toLocaleString('en-US')}`
                          : 'Quoted after review'}
                      </span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-[24px] bg-[#eef6f5] border border-[#d3e9e4] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="text-[20px] font-bold text-[#0b383e] mb-2">
                  Customised {specialty.name} treatment plans
                </h3>
                <p className="text-[15px] text-gray-700 max-w-2xl">
                  Share your reports with our medical team to receive an itemised specialist review and treatment plan within 48 hours.
                </p>
              </div>
              <OpenConsultationButton
                specialty={specialty.id}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-[#0b383e] text-white hover:bg-[#0e484f] transition-colors shrink-0 cursor-pointer"
              >
                <span>Send an enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </OpenConsultationButton>
            </div>
          )}

          {/* Cross-links to other specialties for navigation & internal SEO */}
          {otherSpecialties.length > 0 && (
            <div className="mt-12 pt-8 border-t border-[#e6ecea] flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 mr-2">
                Other specialties:
              </span>
              {otherSpecialties.map((other) => (
                <Link
                  key={other.id}
                  href={specialtyPath(other.id)}
                  className="px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-white text-gray-700 hover:bg-[#eef6f5] hover:text-[#0b383e] border border-[#d6e3df] transition-colors"
                >
                  {other.name}
                </Link>
              ))}
            </div>
          )}

          {/* Specialists Carousel filtered to this specialty */}
          <div className="mt-16 sm:mt-20 pt-12 sm:pt-16 border-t border-[#e6ecea]">
            <TreatmentsDoctorsCarousel
              activeFilter={specialty.id}
              doctors={doctors}
              hospitals={hospitals}
              specialties={specialties}
            />
          </div>
        </div>
      </section>

      {/* 3. Planned Properly, Not Rushed */}
      <PlannedProperlySection />

      {/* 4. Bottom CTA Band */}
      <CtaBand />
    </main>
  );
}
