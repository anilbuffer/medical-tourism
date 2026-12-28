import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  Check,
  GraduationCap,
  Stethoscope,
  User,
} from 'lucide-react';
import {
  OUR_TEAM_MEMBERS,
  getOurTeamMemberBySlug,
} from '@/data/ourTeamData';
import { SITE_URL, absoluteImageUrl, absoluteUrl } from '@/lib/website/urls';

interface OurTeamMemberPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return OUR_TEAM_MEMBERS.map((member) => ({
    slug: member.slug,
  }));
}

export async function generateMetadata({
  params,
}: OurTeamMemberPageProps): Promise<Metadata> {
  const { slug } = await params;
  const member = getOurTeamMemberBySlug(slug);
  if (!member) return {};

  const title = `${member.hero.name} | Your Medicare Trip`;
  const description =
    member.about[0] ||
    `${member.hero.name}, ${member.hero.title} — ${member.hero.department}`;
  const canonicalUrl = absoluteUrl(`/our-team/${member.slug}`);
  const imageUrl = member.imageSrc
    ? absoluteImageUrl(member.imageSrc)
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Your Medicare Trip',
      type: 'profile',
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            width: 800,
            height: 800,
            alt: member.imageAlt || member.hero.name,
          },
        ],
      }),
    },
    twitter: {
      card: imageUrl ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}

export default async function OurTeamMemberPage({
  params,
}: OurTeamMemberPageProps) {
  const { slug } = await params;
  const member = getOurTeamMemberBySlug(slug);

  if (!member) {
    notFound();
  }

  const canonicalUrl = absoluteUrl(`/our-team/${member.slug}`);
  const heroFacts = [
    member.hero.department,
    member.hero.experience,
    member.hero.hospital,
  ].filter(Boolean);

  const highlightedItems = member.keyExpertiseAndHighlights.filter(
    (item) => item.isHighlight,
  );
  const standardHighlights = member.keyExpertiseAndHighlights.filter(
    (item) => !item.isHighlight,
  );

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
          item: absoluteUrl('/our-team'),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: member.hero.name,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: member.hero.name,
      jobTitle: member.hero.title,
      ...(member.about[0] && { description: member.about[0] }),
      ...(member.imageSrc && { image: absoluteImageUrl(member.imageSrc) }),
      url: canonicalUrl,
      ...(member.educationAndMedicalTraining.length > 0 && {
        hasCredential: member.educationAndMedicalTraining.map((item) => ({
          '@type': 'EducationalOccupationalCredential',
          name: item,
        })),
      }),
      affiliation: {
        '@type': 'Hospital',
        name: member.hero.hospital,
      },
      worksFor: {
        '@type': 'MedicalOrganization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Your Medicare Trip',
      },
    },
  ];

  return (
    <main id="main" className="min-h-screen bg-[#fafcfb]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ======================================================== */}
      {/* 1. COMPACT SPLIT HERO                                    */}
      {/* ======================================================== */}
      <section className="relative overflow-hidden text-white bg-[#0b383e] pt-[140px] sm:pt-[150px] pb-14 sm:pb-16 isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background:
              'radial-gradient(900px 420px at 85% 0%, rgba(139, 210, 234, 0.22), transparent 60%), linear-gradient(180deg, rgba(7, 43, 46, 0.70) 0%, rgba(11, 56, 62, 0.86) 70%, rgba(11, 56, 62, 0.96) 100%)',
          }}
        />

        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-14 items-center">
            {/* Left Content */}
            <div>
              {/* Breadcrumb Navigation */}
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-white/65 mb-5 sm:mb-6"
              >
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <span className="opacity-50">/</span>
                <Link
                  href="/our-team"
                  className="hover:text-white transition-colors"
                >
                  Our Team
                </Link>
                <span className="opacity-50">/</span>
                <span className="text-white font-medium" aria-current="page">
                  {member.hero.name}
                </span>
              </nav>

              {/* Eyebrow */}
              <div className="mb-3">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/12 text-[#d5f1fa] border border-white/22">
                  <Stethoscope className="w-3.5 h-3.5 text-[#8bd2ea]" />
                  <span>{member.hero.department}</span>
                </span>
              </div>

              {/* Display Title */}
              <h1 className="text-[34px] sm:text-[46px] lg:text-[54px] font-extrabold tracking-[-0.03em] leading-[1.08] text-white text-balance">
                {member.hero.name}
              </h1>

              {/* Role / Title */}
              <p className="mt-3 text-base sm:text-lg text-white/85 font-normal">
                {member.hero.title}
              </p>

              {/* Hero Facts */}
              <ul className="flex flex-wrap gap-2.5 mt-6">
                {heroFacts.map((fact) => (
                  <li
                    key={fact}
                    className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/18 text-xs sm:text-[13px] font-bold text-white shadow-xs"
                  >
                    {fact}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Split Photo */}
            <div className="flex justify-start lg:justify-end items-center">
              <div className="relative w-full max-w-[380px] aspect-[4/4.4] rounded-[24px] overflow-hidden shadow-2xl border border-white/20 bg-white/10">
                {member.imageSrc ? (
                  <Image
                    src={member.imageSrc}
                    alt={member.imageAlt || member.hero.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#0e484f] to-[#072b2e] text-white select-none">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center shadow-lg">
                      <User className="w-16 h-16 sm:w-20 sm:h-20 text-white/70 stroke-[1.5]" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. DETAIL SECTION: SIMPLE READABLE PROSE + ASIDE         */}
      {/* ======================================================== */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#eef2f1]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-12 lg:gap-14 items-start">
            {/* Left Column: Clean Readable Sections */}
            <div className="space-y-11">
              {/* 1. About */}
              {member.about.length > 0 && (
                <div className="border-b border-[#eef2f1] pb-10">
                  <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#0b383e] flex items-center gap-2.5 mb-5">
                    <User className="w-6 h-6 text-[#095458]" />
                    <span>About {member.hero.name}</span>
                  </h2>
                  <div className="space-y-4 text-[16px] text-gray-700 leading-[1.8] font-normal max-w-[68ch]">
                    {member.about.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className={
                          idx === 0
                            ? 'text-[17px] text-[#0b383e] font-medium leading-[1.8]'
                            : ''
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Key Expertise & Highlights */}
              {member.keyExpertiseAndHighlights.length > 0 && (
                <div className="border-b border-[#eef2f1] pb-10">
                  <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#0b383e] flex items-center gap-2.5 mb-5">
                    <Award className="w-6 h-6 text-[#095458]" />
                    <span>Key Expertise &amp; Highlights</span>
                  </h2>

                  <div className="space-y-4">
                    {highlightedItems.map((item, idx) => (
                      <div
                        key={`highlight-${idx}`}
                        className="flex items-start gap-3.5 p-4 sm:p-5 rounded-[18px] bg-gradient-to-r from-[#d8f1fa] via-[#ebf8fc] to-white border-y border-r border-l-4 border-y-[#72c2dc] border-r-[#72c2dc] border-l-[#0b383e] shadow-[0_6px_20px_rgba(11,56,62,0.08)]"
                      >
                        <span className="w-7 h-7 rounded-full bg-[#0b383e] text-[#8bd2ea] flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                          <Award className="w-3.5 h-3.5" />
                        </span>
                        <strong className="text-[16px] sm:text-[17px] leading-snug font-extrabold text-[#0b383e]">
                          {item.text}
                        </strong>
                      </div>
                    ))}

                    {standardHighlights.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {standardHighlights.map((item, idx) => (
                          <div
                            key={`std-${idx}`}
                            className="flex items-start gap-3 p-4 rounded-[16px] bg-[#f8faf9] border border-[#e8eeec]"
                          >
                            <span className="w-6 h-6 rounded-full bg-[#dcf1f8] text-[#0b383e] flex items-center justify-center shrink-0 mt-0.5">
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                            <span className="text-[15px] leading-snug font-medium text-gray-800">
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3. Education & Medical Training */}
              {member.educationAndMedicalTraining.length > 0 && (
                <div>
                  <h2 className="text-[24px] sm:text-[28px] font-bold tracking-tight text-[#0b383e] flex items-center gap-2.5 mb-5">
                    <GraduationCap className="w-6 h-6 text-[#095458]" />
                    <span>Education &amp; Medical Training</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {member.educationAndMedicalTraining.map((qual, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-4 rounded-[16px] bg-[#f8faf9] border border-[#e8eeec]"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[#e3f2fd] text-[#095458] flex items-center justify-center shrink-0 mt-0.5">
                          <GraduationCap className="w-4 h-4" />
                        </span>
                        <span className="text-[15px] text-gray-800 font-semibold leading-snug">
                          {qual}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Aside */}
            <aside className="space-y-4 lg:sticky lg:top-28">
              <div className="bg-[#fafcfb] border border-[#e6ecea] rounded-[22px] p-6">
                <h3 className="text-[17px] font-extrabold text-[#0b383e] mb-3 flex items-center justify-between">
                  <span>At a glance</span>
                  <span className="w-2 h-2 rounded-full bg-[#008329]" />
                </h3>
                <dl className="divide-y divide-dashed divide-[#e1e8e5] text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-gray-500 font-normal">Role</dt>
                    <dd className="font-bold text-[#0b383e] text-right">
                      {member.hero.title}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-gray-500 font-normal">Department</dt>
                    <dd className="font-bold text-[#0b383e] text-right">
                      {member.hero.department}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-gray-500 font-normal">Experience</dt>
                    <dd className="font-bold text-[#0b383e] text-right">
                      {member.hero.experience}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-gray-500 font-normal">Hospital</dt>
                    <dd className="font-bold text-[#0b383e] text-right">
                      {member.hero.hospital}
                    </dd>
                  </div>
                </dl>
              </div>

              <Link
                href="/our-team"
                className="flex items-center justify-between px-5 py-3.5 rounded-[18px] bg-[#eef6f5] hover:bg-[#e1efed] text-[#0b383e] text-sm font-bold transition-colors group"
              >
                <span>View all team members</span>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
