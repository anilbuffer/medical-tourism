import Image from 'next/image';
import { UserCheck } from 'lucide-react';
import { FOUNDING_CLINICAL_PARTNER } from '@/data/ourTeamData';

interface FoundingClinicalPartnerSectionProps {
  /** Controls whether the portrait renders on the left or right on large screens. */
  imagePosition?: 'left' | 'right';
  /** Optional margin/wrapper class override (defaults to `mb-20 sm:mb-28`). */
  className?: string;
}

/**
 * Shared section presenting Dr. Jaswant Singh as Founding Clinical Partner with a medical background.
 * All copy, honors, and image details come from `FOUNDING_CLINICAL_PARTNER` in `@/data/ourTeamData`.
 */
export function FoundingClinicalPartnerSection({
  imagePosition = 'left',
  className = 'mb-20 sm:mb-28',
}: FoundingClinicalPartnerSectionProps) {
  const imageOrderClass =
    imagePosition === 'left' ? 'order-2 lg:order-1' : 'order-2';
  const contentOrderClass =
    imagePosition === 'left' ? 'order-1 lg:order-2' : 'order-1';

  return (
    <section className={className}>
      <div className="bg-white border border-[#e6ecea] rounded-[24px] sm:rounded-[32px] p-6 sm:p-10 lg:p-12 shadow-[0_2px_16px_rgba(11,56,62,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Image Column */}
        <div className={`lg:col-span-5 flex justify-center ${imageOrderClass}`}>
          <div className="relative w-full max-w-[380px] rounded-2xl overflow-hidden shadow-lg border border-gray-100 aspect-[4/5] bg-gray-100">
            <Image
              src={FOUNDING_CLINICAL_PARTNER.imageSrc}
              alt={FOUNDING_CLINICAL_PARTNER.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 380px"
              className="object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex flex-col justify-end p-5 text-white">
              <div className="font-bold text-lg leading-tight">
                {FOUNDING_CLINICAL_PARTNER.name}
              </div>
              <div className="text-xs text-white/80 font-medium mt-1">
                {FOUNDING_CLINICAL_PARTNER.subtitle} ·{' '}
                {FOUNDING_CLINICAL_PARTNER.honors}
              </div>
            </div>
          </div>
        </div>

        {/* Bio & Details Column */}
        <div
          className={`lg:col-span-7 flex flex-col items-start ${contentOrderClass}`}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#eef6f5] text-[#0b383e] mb-4">
            <UserCheck className="w-3.5 h-3.5 text-[#095458]" />
            {FOUNDING_CLINICAL_PARTNER.badge}
          </span>

          <h2
            className="text-[28px] sm:text-[38px] font-bold tracking-tight text-balance leading-[1.15] mb-4"
            style={{ color: 'var(--color-primary)' }}
          >
            {FOUNDING_CLINICAL_PARTNER.name},{' '}
            <span
              className="px-2.5 py-0.5 rounded-xl inline-block font-semibold"
              style={{
                backgroundColor:
                  'var(--color-heading-highlight, rgba(139, 210, 234, 0.25))',
                color: 'var(--color-primary)',
              }}
            >
              {FOUNDING_CLINICAL_PARTNER.title}
            </span>
          </h2>

          <p className="text-base sm:text-lg leading-relaxed text-medium font-normal mb-6">
            {FOUNDING_CLINICAL_PARTNER.bio}
          </p>

          {/* Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full">
            {FOUNDING_CLINICAL_PARTNER.highlights.map((item, idx) => (
              <div
                key={item.label}
                className={`p-3.5 rounded-xl bg-[#f8fafa] border border-[#e1e6e5] ${
                  idx === FOUNDING_CLINICAL_PARTNER.highlights.length - 1
                    ? 'col-span-2 sm:col-span-1'
                    : ''
                }`}
              >
                <div className="text-lg font-black text-high">{item.value}</div>
                <div className="text-xs text-low mt-0.5 font-medium">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
