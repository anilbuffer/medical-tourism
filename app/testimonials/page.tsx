import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { CtaBand } from '@/components/CtaBand';
import {
  STORIES_SECTION,
  getStoryCountryFilters,
  normalizeStoryCountry,
  resolveStoryCountryParam,
} from '@/data/storiesData';
import {
  SITE_URL,
  absoluteUrl,
} from '@/lib/website/urls';
import {
  formatIsoVideoDuration,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  isDirectVideoUrl,
} from '@/lib/website/video';
import { TestimonialsFilterGrid } from './TestimonialsFilterGrid';

const PAGE_URL = `${SITE_URL}/testimonials`;
const PAGE_TITLE = 'Patient Stories & Video Testimonials | Your Medicare Trip';
const PAGE_DESCRIPTION =
  'Watch verified video testimonials from international patients across the UK, USA, Canada, Australia, India, Africa and the Middle East who travelled to India for care.';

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
    images: [
      {
        url: '/images/hero/why-hero.jpg',
        width: 1200,
        height: 630,
        alt: 'Patient Stories & Video Testimonials | Your Medicare Trip',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ['/images/hero/why-hero.jpg'],
  },
  keywords: [
    'medical tourism India testimonials',
    'patient video testimonials India',
    'international patient reviews India',
    'Your Medicare Trip reviews',
    'surgery in India patient stories',
  ],
};

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const cards = STORIES_SECTION.cards;
  const countryOptions = getStoryCountryFilters(cards);
  const namedCountriesCount = countryOptions.filter(
    (opt) => opt.key !== 'other',
  ).length;
  const resolvedSearchParams = await searchParams;
  const initialCountry = resolveStoryCountryParam(
    resolvedSearchParams.country,
    countryOptions,
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        isPartOf: {
          '@id': `${SITE_URL}/#organization`,
        },
        mainEntity: {
          '@id': `${PAGE_URL}#video-list`,
        },
      },
      {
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
            name: 'Testimonials',
            item: PAGE_URL,
          },
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${PAGE_URL}#video-list`,
        numberOfItems: cards.length,
        itemListElement: cards.map((story, index) => {
          const country = normalizeStoryCountry(story.originCountry);
          const thumbnailUrl = story.poster?.src
            ? absoluteUrl(story.poster.src)
            : getYouTubeThumbnailUrl(story.videoUrl, 'hqdefault');
          const duration = formatIsoVideoDuration(story.videoDuration);
          const isDirect = isDirectVideoUrl(story.videoUrl);

          return {
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'VideoObject',
              name: story.modalTitle ?? story.treatment,
              description: country
                ? `${story.treatment} — verified patient story from ${country}.`
                : `${story.treatment} — verified patient story.`,
              ...(thumbnailUrl ? { thumbnailUrl } : {}),
              ...(duration ? { duration } : {}),
              ...(isDirect
                ? { contentUrl: absoluteUrl(story.videoUrl) }
                : { embedUrl: getYouTubeEmbedUrl(story.videoUrl, { autoplay: false }) }),
            },
          };
        }),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#fafcfb]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Signature Hero (No Background Image) */}
      <PageHero
        compact
        breadcrumbs={[{ label: 'Testimonials' }]}
        title={
          <>
            Patient stories{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              told by our patients
            </span>
          </>
        }
        lede="Watch genuine video testimonials from international and domestic patients who chose India for orthopaedic, cardiac, spine, fertility, dental, eye and cosmetic care."
        facts={[
          `${cards.length} Video Testimonials`,
          `${namedCountriesCount} Countries Represented`,
          'Verified Patient Voices',
        ]}
      />

      {/* Filterable Patient Testimonials Grid (no overflow-hidden ancestor so sticky works cleanly) */}
      <section className="py-16 sm:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <TestimonialsFilterGrid cards={cards} initialCountry={initialCountry} />
        </div>
      </section>

      {/* Bottom CTA Band */}
      <CtaBand />
    </main>
  );
}
