'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Building2,
  Home,
  MessageSquare,
  RefreshCw,
  Stethoscope,
  Users,
} from 'lucide-react';
import { WHATSAPP_URL } from '@/constants/whatsapp';

export type SecondaryRouteIcon = 'treatments' | 'hospitals' | 'doctors';

export interface RouteErrorViewProps {
  /** The thrown error object from Next.js error boundary. */
  error: unknown;
  /** Re-fetches and re-renders the route segment (Next.js 16+ error boundary prop). */
  retry: () => void;
  badge?: string;
  title?: string;
  highlight?: string;
  description?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  secondaryIcon?: SecondaryRouteIcon;
}

const SECONDARY_ICONS: Record<SecondaryRouteIcon, typeof Stethoscope> = {
  treatments: Stethoscope,
  hospitals: Building2,
  doctors: Users,
};

/**
 * Branded full-page fallback UI for route-level `error.tsx` boundaries.
 * Includes a dark teal top band so the fixed white Navbar stays legible.
 */
export function RouteErrorView({
  error,
  retry,
  badge = 'Temporary Service Disruption',
  title = "We couldn't load",
  highlight = 'this page',
  description = 'Our medical directory is taking longer than expected to respond or is temporarily unavailable. Please try again in a moment.',
  secondaryHref = '/treatments',
  secondaryLabel = 'Browse Treatments',
  secondaryIcon = 'treatments',
}: RouteErrorViewProps) {
  const [isRetrying, startTransition] = useTransition();

  const SecondaryIcon = SECONDARY_ICONS[secondaryIcon];
  const digest =
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    typeof (error as { digest?: unknown }).digest === 'string'
      ? (error as { digest: string }).digest
      : null;

  return (
    <main className="min-h-screen bg-[#fafcfb] flex flex-col justify-between selection:bg-[#8bd2ea]/30 selection:text-[#0b383e]">
      {/* Top navbar backdrop band so fixed white Navbar has contrast */}
      <div
        aria-hidden="true"
        className="w-full h-[115px] sm:h-[125px] bg-[#0b383e] shrink-0 border-b border-[#082a2f]"
        style={{
          background:
            'radial-gradient(900px 200px at 85% 0%, rgba(139, 210, 234, 0.20), transparent 70%), linear-gradient(180deg, #072b2e 0%, #0b383e 100%)',
        }}
      />

      <div className="flex-1 flex flex-col items-center justify-center py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden isolate">
        {/* Calming ambient background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background:
              'radial-gradient(700px 350px at 50% 30%, rgba(139, 210, 234, 0.20), transparent 75%), radial-gradient(500px 300px at 80% 80%, rgba(185, 220, 213, 0.15), transparent 75%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, #0b383e 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div
          role="alert"
          aria-live="polite"
          className="relative z-10 w-full max-w-xl mx-auto bg-white border border-[#e1e6e5] rounded-[32px] sm:rounded-[40px] p-8 sm:p-12 lg:p-14 shadow-[0_8px_32px_rgba(11,56,62,0.06)] text-center flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#dcf1f8] text-[#0b383e] border border-[#8bd2ea]/40 mb-5 shadow-xs">
            <AlertTriangle className="w-3.5 h-3.5 text-[#0b383e]" />
            <span>{badge}</span>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-[#eef6f5] border border-[#d3e9e4] flex items-center justify-center mb-5 text-[#0b383e]">
            <RefreshCw className={`w-7 h-7 ${isRetrying ? 'animate-spin' : ''}`} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0b383e] mb-3 leading-snug">
            {title}{' '}
            <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold text-[#0b383e]">
              {highlight}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-[#404948] max-w-md font-normal leading-relaxed">
            {description}
          </p>

          <p className="font-kalam text-[#0b383e] text-lg sm:text-xl font-medium mt-3">
            Our care team is still right here to help you
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-8 w-full">
            <button
              type="button"
              disabled={isRetrying}
              onClick={() => startTransition(() => retry())}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0b383e] hover:bg-[#095458] disabled:opacity-70 text-white font-bold text-sm sm:text-base shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 text-[#8bd2ea] ${isRetrying ? 'animate-spin' : ''}`} />
              <span>{isRetrying ? 'Retrying…' : 'Try again'}</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-[#f8fafa] text-[#0b383e] font-semibold text-sm sm:text-base border border-[#d6e5e2] shadow-xs transition-all duration-200 hover:-translate-y-0.5"
            >
              <Home className="w-4 h-4 text-[#0b383e]" />
              <span>Homepage</span>
            </Link>

            {secondaryHref && secondaryLabel && (
              <Link
                href={secondaryHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#eef6f5] hover:bg-[#e1efec] text-[#0b383e] font-semibold text-sm border border-[#d3e9e4] transition-colors"
              >
                <SecondaryIcon className="w-4 h-4 text-[#0b383e]" />
                <span>{secondaryLabel}</span>
              </Link>
            )}
          </div>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#707978] hover:text-[#0b383e] transition-colors mt-8 group"
          >
            <MessageSquare className="w-4 h-4 text-[#008329] group-hover:scale-110 transition-transform" />
            <span>Need immediate medical assistance? Chat on WhatsApp &rarr;</span>
          </a>

          {digest && (
            <p className="mt-4 text-[11px] text-[#9ba4a3] font-mono">
              Reference ID: {digest}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
