import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowRight, Calendar, Clock, ExternalLink, ShieldCheck } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { BLOGS } from '@/data/blogsData';
import { OpenConsultationButton } from '@/components/OpenConsultationButton';
import type { BlogContentBlock, BlogInlineLink } from '@/types';

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return BLOGS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOGS.find((b) => b.slug === slug);

  if (!post) {
    return {
      title: 'Blog Not Found | Your Medicare Trip',
    };
  }

  const canonicalUrl =
    post.seo.canonicalUrl || `https://www.yourmedicaretrip.com/blog/${post.slug}`;
  const ogImagePath = post.seo.ogImage || post.coverImage;
  const ogImageUrl = ogImagePath.startsWith('http')
    ? ogImagePath
    : `https://www.yourmedicaretrip.com${ogImagePath}`;

  return {
    title: post.seo.metaTitle,
    description: post.seo.metaDescription,
    keywords: [post.seo.focusKeyword, ...post.seo.secondaryKeywords],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.seo.metaTitle,
      description: post.seo.metaDescription,
      url: canonicalUrl,
      type: 'article',
      publishedTime: post.publishedAt,
      images: [
        {
          url: ogImageUrl,
          alt: post.coverImageAlt || post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seo.metaTitle,
      description: post.seo.metaDescription,
      images: [ogImageUrl],
    },
  };
}

function renderTextWithLinks(
  text: string,
  links?: BlogInlineLink[]
): React.ReactNode {
  if (!links || links.length === 0) {
    return text;
  }

  let nodes: React.ReactNode[] = [text];

  links.forEach((link, linkIdx) => {
    const nextNodes: React.ReactNode[] = [];

    nodes.forEach((node, nodeIdx) => {
      if (typeof node !== 'string') {
        nextNodes.push(node);
        return;
      }

      const matchIndex = node.indexOf(link.label);
      if (matchIndex === -1) {
        nextNodes.push(node);
        return;
      }

      const before = node.slice(0, matchIndex);
      const after = node.slice(matchIndex + link.label.length);

      if (before) {
        nextNodes.push(before);
      }

      const linkClass =
        'font-semibold text-[#0b383e] underline decoration-[#0b383e]/35 decoration-[1.5px] underline-offset-4 hover:text-[#008329] hover:decoration-[#008329] transition-colors';

      if (link.external) {
        nextNodes.push(
          <a
            key={`${linkIdx}-${nodeIdx}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {link.label}
          </a>
        );
      } else {
        nextNodes.push(
          <Link key={`${linkIdx}-${nodeIdx}`} href={link.href} className={linkClass}>
            {link.label}
          </Link>
        );
      }

      if (after) {
        nextNodes.push(after);
      }
    });

    nodes = nextNodes;
  });

  return nodes;
}

function renderBlock(block: BlogContentBlock, index: number): React.ReactNode {
  switch (block.type) {
    case 'paragraph':
      return (
        <p
          key={index}
          className="text-[16px] sm:text-[17px] text-[#2b3435] leading-[1.78] font-normal"
        >
          {renderTextWithLinks(block.text, block.links)}
        </p>
      );

    case 'subheading':
      return (
        <h3
          key={index}
          className="text-[18px] sm:text-[20px] font-bold text-[#0b383e] tracking-[-0.01em] leading-[1.35] pt-2"
        >
          {block.text}
        </h3>
      );

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          key={index}
          className={`space-y-2.5 pl-5 text-[16px] sm:text-[17px] text-[#2b3435] leading-[1.75] ${
            block.ordered ? 'list-decimal' : 'list-disc'
          } marker:text-[#095458]`}
        >
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx}>{item}</li>
          ))}
        </ListTag>
      );
    }

    case 'callout':
      return (
        <div
          key={index}
          className="rounded-[16px] bg-[#eef6f5] border border-[#d6e9e4] p-5 sm:p-6"
        >
          {block.title && (
            <p className="text-sm font-bold text-[#0b383e] mb-1.5">{block.title}</p>
          )}
          <p className="text-[15px] sm:text-[16px] text-[#2b3435] leading-[1.7] font-normal">
            {block.text}
          </p>
        </div>
      );

    case 'table':
      return (
        <div
          key={index}
          className="overflow-x-auto rounded-[16px] border border-[#e6ecea]"
        >
          <table className="w-full text-left border-collapse text-sm sm:text-[15px]">
            <thead className="bg-[#eef6f5] text-[#0b383e]">
              <tr>
                {block.headers.map((header, hIdx) => (
                  <th key={hIdx} className="px-4 py-3 font-bold border-b border-[#d6e9e4]">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f1] text-[#2b3435]">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="bg-white">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 leading-relaxed">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'image':
      return (
        <figure key={index} className="my-2">
          <div className="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-[#eef6f5] border border-[#e6ecea]">
            <Image
              src={block.src}
              alt={block.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 760px"
              className="object-cover"
            />
          </div>
          {block.caption && (
            <figcaption className="mt-2.5 text-xs sm:text-sm text-[#707978] text-center">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = BLOGS.find((b) => b.slug === slug);

  if (!post) {
    notFound();
  }

  const canonicalUrl =
    post.seo.canonicalUrl || `https://www.yourmedicaretrip.com/blog/${post.slug}`;
  const imageUrl = post.coverImage.startsWith('http')
    ? post.coverImage
    : `https://www.yourmedicaretrip.com${post.coverImage}`;

  const jsonLdGraph: Record<string, unknown>[] = [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.seo.metaDescription,
      keywords: [post.seo.focusKeyword, ...post.seo.secondaryKeywords].join(', '),
      image: imageUrl,
      ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
      ...(post.publishedAt ? { dateModified: post.publishedAt } : {}),
      author: {
        '@type': 'Organization',
        name: post.reviewedBy || 'Your Medicare Trip',
        url: 'https://www.yourmedicaretrip.com',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Your Medicare Trip',
        url: 'https://www.yourmedicaretrip.com',
        logo: {
          '@type': 'ImageObject',
          url: 'https://www.yourmedicaretrip.com/favicon.svg',
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    },
  ];

  if (post.faqs && post.faqs.length > 0) {
    jsonLdGraph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': jsonLdGraph,
  };

  return (
    <main className="min-h-screen bg-[#fafcfb] flex flex-col">
      {/* 1. Page Hero matching /blog */}
      <PageHero
        compact={true}
        bgImage="/images/hero/blog-hero.svg"
        bgPosition="right center"
        breadcrumbs={[
          { label: 'Blogs', href: '/blog' },
          ...(post.category ? [{ label: post.category }] : []),
        ]}
        title={
          <span className="block max-w-[760px] text-[28px] sm:text-[36px] lg:text-[42px] leading-[1.16]">
            {post.title}
          </span>
        }
      >
        {(post.reviewedBy || post.lastReviewed || post.readMins) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-white/80 font-medium">
            {post.reviewedBy && (
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#8bd2ea]" />
                <span>{post.reviewedBy}</span>
              </span>
            )}
            {post.lastReviewed && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#8bd2ea]" />
                <span>Last reviewed: {post.lastReviewed}</span>
              </span>
            )}
            {post.readMins && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#8bd2ea]" />
                <span>{post.readMins} min read</span>
              </span>
            )}
          </div>
        )}
      </PageHero>

      {/* 2. Two-Column Article + Sticky Sidebar */}
      <section className="flex-1 py-10 sm:py-14 lg:py-16">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-10 items-start">
            {/* Left Column: Main Article Card */}
            <article className="min-w-0 bg-white rounded-[24px] sm:rounded-[28px] border border-[#e6ecea] shadow-[0_2px_16px_rgba(11,56,62,0.04)] p-5 sm:p-8 lg:p-10">
              {/* Featured Image */}
              <div className="relative aspect-[16/9] w-full rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#eef6f5] mb-7 sm:mb-9">
                <Image
                  src={post.coverImage}
                  alt={post.coverImageAlt || post.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover"
                />
              </div>

              {/* Intro */}
              {post.intro.length > 0 && (
                <div className="space-y-5">
                  {post.intro.map((block, idx) => renderBlock(block, idx))}
                </div>
              )}

              {/* Content Sections */}
              {post.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="mt-9 sm:mt-11 scroll-mt-28"
                >
                  <h2 className="text-[22px] sm:text-[26px] font-bold text-[#0b383e] tracking-[-0.015em] leading-[1.3] mb-4">
                    {section.heading}
                  </h2>
                  <div className="space-y-4">
                    {section.blocks.map((block, bIdx) => renderBlock(block, bIdx))}
                  </div>
                </section>
              ))}

              {/* About the Author */}
              {post.aboutAuthor && (
                <section className="mt-10 sm:mt-12 pt-8 border-t border-[#e6ecea]">
                  <h2 className="text-[20px] sm:text-[23px] font-bold text-[#0b383e] tracking-[-0.015em] leading-[1.3] mb-3.5">
                    {post.aboutAuthor.heading}
                  </h2>
                  <div className="space-y-4">
                    {post.aboutAuthor.paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[15px] sm:text-[16px] text-[#404948] leading-[1.75] font-normal"
                      >
                        {renderTextWithLinks(para.text, para.links)}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {/* Frequently Asked Questions */}
              {post.faqs && post.faqs.length > 0 && (
                <section className="mt-10 sm:mt-12 pt-8 border-t border-[#e6ecea]">
                  <h2 className="text-[22px] sm:text-[25px] font-bold text-[#0b383e] tracking-[-0.015em] leading-[1.3] mb-6">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-6">
                    {post.faqs.map((faq, fIdx) => (
                      <div key={fIdx}>
                        <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0b383e] leading-[1.4] mb-2">
                          {faq.question}
                        </h3>
                        <p className="text-[15px] sm:text-[16px] text-[#404948] leading-[1.72] font-normal">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* References Dark Card */}
              {post.references && post.references.length > 0 && (
                <section className="mt-10 sm:mt-12 rounded-[18px] sm:rounded-[20px] bg-[#0b383e] text-white p-6 sm:p-8">
                  <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.01em] leading-[1.3] text-white mb-4">
                    References
                  </h2>
                  <ul className="space-y-3 text-sm sm:text-[15px] text-white/85 leading-relaxed">
                    {post.references.map((refItem, rIdx) => {
                      const label =
                        typeof refItem === 'string' ? refItem : refItem.label;
                      const url =
                        typeof refItem === 'string' ? undefined : refItem.url;

                      const isInternalUrl =
                        typeof url === 'string' &&
                        (url.startsWith('/') ||
                          url.startsWith('https://www.yourmedicaretrip.com') ||
                          url.startsWith('https://yourmedicaretrip.com'));

                      const internalHref =
                        isInternalUrl && url
                          ? url.replace(/^https?:\/\/(www\.)?yourmedicaretrip\.com/, '') || '/'
                          : undefined;

                      return (
                        <li key={rIdx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#8bd2ea] shrink-0 mt-2"
                          />
                          {url && isInternalUrl && internalHref ? (
                            <Link
                              href={internalHref}
                              className="text-white/90 hover:text-[#8bd2ea] underline decoration-white/30 hover:decoration-[#8bd2ea] underline-offset-4 transition-colors"
                            >
                              {label}
                            </Link>
                          ) : url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-white/90 hover:text-[#8bd2ea] underline decoration-white/30 hover:decoration-[#8bd2ea] underline-offset-4 transition-colors"
                            >
                              <span>{label}</span>
                              <ExternalLink className="w-3.5 h-3.5 opacity-75 shrink-0" />
                            </a>
                          ) : (
                            <span>{label}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </article>

            {/* Right Column: Sticky Sidebar CTA Card */}
            <aside className="lg:sticky lg:top-28">
              <div
                className="relative overflow-hidden rounded-[22px] bg-[#0b383e] text-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(11,56,62,0.16)] border border-[#144f57]"
                style={{
                  background:
                    'radial-gradient(360px 220px at 95% 0%, rgba(139, 210, 234, 0.24), transparent 70%), linear-gradient(160deg, #0d454c 0%, #0b383e 65%, #072b2e 100%)',
                }}
              >
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 text-[#8bd2ea] border border-white/15 mb-4">
                  Free Care Guidance
                </span>

                <h2 className="text-[21px] sm:text-[22px] font-bold tracking-[-0.015em] leading-[1.3] text-white">
                  Planning Medical Treatment in India?
                </h2>

                <p className="mt-3 text-[14px] sm:text-[15px] text-white/85 leading-[1.65] font-normal">
                  Book a free 30-minute video consultation. Our coordinator helps review your reports, request your hospital visa letter, and plan your travel and stay.
                </p>

                <OpenConsultationButton className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white text-[#0b383e] hover:bg-[#dcf1f8] font-bold text-sm transition-colors shadow-xs cursor-pointer">
                  <span>Talk to Our Care Team</span>
                  <ArrowRight className="w-4 h-4" />
                </OpenConsultationButton>

                <p className="mt-3.5 text-center text-xs text-white/70 font-medium">
                  Confidential consultation · No GP referral needed
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
