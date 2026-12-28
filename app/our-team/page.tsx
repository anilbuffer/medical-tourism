import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { ArrowRight, User } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { OUR_TEAM_MEMBERS } from '@/data/ourTeamData';
import { SITE_URL, absoluteImageUrl, absoluteUrl } from '@/lib/website/urls';

const PAGE_PATH = '/our-team';
const PAGE_URL = absoluteUrl(PAGE_PATH);
const PAGE_TITLE = 'Our Team | Your Medicare Trip';
const PAGE_DESCRIPTION =
  'Meet the clinical leadership and team members supporting international patients with Your Medicare Trip.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: 'Your Medicare Trip',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function OurTeamPage() {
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
          name: 'Our Team',
          item: PAGE_URL,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: OUR_TEAM_MEMBERS.map((member, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: member.hero.name,
          url: absoluteUrl(`/our-team/${member.slug}`),
          ...(member.imageSrc && {
            image: absoluteImageUrl(member.imageSrc),
          }),
        })),
      },
    },
  ];

  return (
    <main id="main" className="min-h-screen bg-[#fafcfb] pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Signature Hero without background image */}
      <PageHero
        compact
        breadcrumbs={[{ label: 'Our Team' }]}
        title={
          <>
            Meet{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              our team
            </span>
          </>
        }
        lede="Experienced leadership and clinical partners overseeing patient planning and care coordination across our partner hospital network."
      />

      {/* Team Members Grid */}
      <section className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {OUR_TEAM_MEMBERS.map((member) => (
            <Link
              key={member.slug}
              href={`/our-team/${member.slug}`}
              className="group bg-white border border-[#e6ecea] rounded-[24px] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Photo */}
                <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-gray-100">
                  {member.imageSrc ? (
                    <Image
                      src={member.imageSrc}
                      alt={member.imageAlt || member.hero.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#eaf4f6] via-[#d6edf2] to-[#b8e0ea] group-hover:scale-105 transition-transform duration-500 select-none">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/75 border-2 border-[#8bd2ea]/50 flex items-center justify-center shadow-sm">
                        <User className="w-14 h-14 sm:w-16 sm:h-16 text-[#0b383e]/60 stroke-[1.5]" />
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                  {/* Top Left: Hospital badge */}
                  <div className="absolute top-3.5 left-3.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                      {member.hero.hospital}
                    </span>
                  </div>

                  {/* Top Right: Experience badge */}
                  <div className="absolute top-3.5 right-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0b383e]/85 backdrop-blur-xs text-white shadow-xs">
                      {member.hero.experience}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">
                  <h2
                    className="text-[19px] sm:text-[20px] font-bold tracking-tight mb-1 group-hover:text-[#095458] transition-colors leading-snug"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {member.hero.name}
                  </h2>
                  <p className="text-[14px] text-gray-600 font-medium leading-relaxed mb-2">
                    {member.hero.title}
                  </p>
                  <div className="pt-1">
                    <span className="text-[13px] font-bold text-[#008329]">
                      {member.hero.department}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 pb-5 pt-2 border-t border-[#f1f4f4] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#095458] group-hover:text-[#0b383e] transition-colors">
                  <span>View profile</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
