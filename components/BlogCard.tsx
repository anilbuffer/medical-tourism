import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import type { BlogPost } from '@/types';

interface BlogCardProps {
  post: BlogPost;
  headingTag?: 'h2' | 'h3';
  className?: string;
}

export const BlogCard: React.FC<BlogCardProps> = ({
  post,
  headingTag = 'h2',
  className = '',
}) => {
  const HeadingTag = headingTag;

  return (
    <Link
      href={`/blog/${post.slug}`}
      draggable={false}
      className={`group flex flex-col justify-between h-full rounded-[24px] bg-white border border-[#e6ecea] overflow-hidden shadow-[0_1px_3px_rgba(11,56,62,0.04)] hover:shadow-xl hover:-translate-y-1 hover:border-[#8bd2ea] transition-all duration-300 ${className}`.trim()}
    >
      <div className="flex-1 flex flex-col">
        {/* Cover Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#eef6f5]">
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt || post.title}
            fill
            draggable={false}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
            className="object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
          />
          {post.category && (
            <div className="absolute top-4 left-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/95 backdrop-blur-xs text-[#0b383e] shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#008329]" />
                {post.category}
              </span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-6 flex-1 flex flex-col">
          <HeadingTag className="text-[19px] sm:text-[20px] font-bold tracking-[-0.015em] leading-[1.35] text-[#0b383e] group-hover:text-[#095458] transition-colors line-clamp-2">
            {post.title}
          </HeadingTag>

          <p className="mt-2.5 text-[14px] text-[#404948] font-normal leading-[1.6] line-clamp-3">
            {post.excerpt}
          </p>

          {(post.lastReviewed || post.readMins) && (
            <div className="mt-auto pt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-medium text-[#707978]">
              {post.lastReviewed && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#095458]" />
                  <span>{post.lastReviewed}</span>
                </span>
              )}
              {post.readMins && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#095458]" />
                  <span>{post.readMins} min read</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-6 py-4 bg-[#fafcfb]/60 border-t border-[#eef2f1] flex items-center justify-between">
        <span className="text-sm font-bold text-[#0b383e] group-hover:text-[#008329] transition-colors">
          Read more
        </span>
        <span className="w-8 h-8 rounded-full bg-[#eef6f5] text-[#0b383e] group-hover:bg-[#0b383e] group-hover:text-white flex items-center justify-center transition-colors">
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </Link>
  );
};
