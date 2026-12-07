'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { catchError, type ErrorInfo } from 'next/error';
import { AlertCircle, ArrowRight, MessageSquare, RefreshCw } from 'lucide-react';
import { WHATSAPP_URL } from '@/constants/whatsapp';

export interface SectionErrorProps {
  sectionId?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  fallbackHref?: string;
  fallbackLabel?: string;
}

function SectionErrorCard({
  sectionId,
  eyebrow = 'Section temporarily unavailable',
  title,
  description = 'We had trouble loading the latest details right now. Please try refreshing this section or reach out to our care team directly.',
  fallbackHref,
  fallbackLabel,
  retry,
}: SectionErrorProps & Pick<ErrorInfo, 'retry'>) {
  const [isRetrying, startTransition] = useTransition();

  return (
    <section
      id={sectionId}
      aria-live="polite"
      className="py-14 sm:py-20 bg-[#fafcfb] border-y border-[#e6ecea]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="rounded-[28px] bg-white border border-[#e1e6e5] p-8 sm:p-10 shadow-[0_4px_20px_rgba(11,56,62,0.05)] flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#dcf1f8] text-[#0b383e] border border-[#8bd2ea]/40 mb-3">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{eyebrow}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0b383e]">
              {title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#404948] leading-relaxed">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={isRetrying}
              onClick={() => startTransition(() => retry())}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0b383e] hover:bg-[#095458] disabled:opacity-70 text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 text-[#8bd2ea] ${isRetrying ? 'animate-spin' : ''}`} />
              <span>{isRetrying ? 'Retrying…' : 'Try again'}</span>
            </button>

            {fallbackHref && fallbackLabel ? (
              <Link
                href={fallbackHref}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#eef6f5] hover:bg-[#e1efec] text-[#0b383e] text-sm font-semibold border border-[#d3e9e4] transition-colors"
              >
                <span>{fallbackLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#eef6f5] hover:bg-[#e1efec] text-[#0b383e] text-sm font-semibold border border-[#d3e9e4] transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#008329]" />
                <span>Ask on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function renderSectionErrorFallback(props: SectionErrorProps, { retry }: ErrorInfo) {
  return <SectionErrorCard {...props} retry={retry} />;
}

/**
 * Component-level Next.js error boundary built with `catchError` so an individual
 * API-backed section can fail and retry without bringing down the whole page.
 */
export const SectionErrorBoundary = catchError(renderSectionErrorFallback);
