import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { BlogCard } from '@/components/BlogCard';
import { BLOGS } from '@/data/blogsData';

export const metadata: Metadata = {
  title: 'Blogs | Your Medicare Trip',
  description:
    'Medical travel articles, visa updates, clinical insights, and practical guidance from Your Medicare Trip.',
  alternates: { canonical: 'https://www.yourmedicaretrip.com/blog' },
  openGraph: {
    title: 'Blogs | Your Medicare Trip',
    description:
      'Medical travel articles, visa updates, clinical insights, and practical guidance from Your Medicare Trip.',
    url: 'https://www.yourmedicaretrip.com/blog',
    type: 'website',
    images: [
      {
        url: '/images/hero/airport.jpg',
        width: 1200,
        height: 630,
        alt: 'Blogs - Your Medicare Trip',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blogs | Your Medicare Trip',
    description:
      'Medical travel articles, visa updates, clinical insights, and practical guidance from Your Medicare Trip.',
    images: ['/images/hero/airport.jpg'],
  },
};

export default function BlogsPage() {
  return (
    <main className="min-h-screen bg-[#fafcfb] flex flex-col">
      <PageHero
        compact={true}
        breadcrumbs={[{ label: 'Blogs' }]}
        bgImage="/images/hero/blog-hero.svg"
        title={
          <>
            Our{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              Blogs
            </span>
          </>
        }
      />

      <section className="flex-1 py-14 sm:py-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {BLOGS.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
