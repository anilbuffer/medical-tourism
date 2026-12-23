import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';

const PLANNING_STEPS = [
  'Your specialist reviews scans and reports before quoting',
  'A video consultation so you can ask questions face to face',
  'A written, itemised quote with what is and isn’t included',
  'Agreed length of stay and when you’re likely to be fit to fly',
  'A follow-up plan for when you’re home',
];

export function PlannedProperlySection() {
  return (
    <section className="py-16 sm:py-24 bg-white border-t border-[#e2ece9]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4 bg-[#eef6f5] text-[#0b383e] border border-[#d6e9e4]">
              <ShieldCheck className="w-4 h-4 text-[#008329]" />
              <span>Before you travel</span>
            </div>

            <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight text-[#0b383e] leading-tight mb-6">
              Planned properly,{' '}
              <span className="px-2.5 py-0.5 rounded-xl inline-block bg-[rgba(139,210,234,0.3)] font-semibold">
                not rushed
              </span>
            </h2>

            <ul className="space-y-3 mb-8">
              {PLANNING_STEPS.map((item, idx) => (
                <li
                  key={idx}
                  className="grid grid-cols-[22px_1fr] gap-3 text-[16px] text-gray-700 leading-[1.7]"
                >
                  <span className="w-5 h-5 rounded-full bg-[#dcf1f8] text-[#0b383e] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full font-bold text-sm bg-[#0b383e] text-white hover:bg-[#0e484f] transition-all shadow-md group"
            >
              <span>How it works</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[460px] aspect-[4/3.8] rounded-[28px] overflow-hidden shadow-xl border border-gray-100 bg-gray-50">
              <Image
                src="/images/split/split-planning.jpg"
                alt="Doctor reviewing scan reports"
                fill
                sizes="(max-width: 1024px) 100vw, 460px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
