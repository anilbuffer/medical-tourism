import { PageHero } from '@/components/PageHero';
import { DoctorsGrid } from './DoctorsGrid';
import { getDoctorCards, getHospitalCards, getSpecialties } from '@/lib/website/data';
import { FoundingClinicalPartnerSection } from '@/components/FoundingClinicalPartnerSection';
import { VideoConsultationCard } from '@/components/VideoConsultationCard';
import { WhatsAppCard } from '@/components/WhatsAppCard';
import { 
  Lock, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';

export const metadata = {
  title: 'Our Doctors & Care Team | Your Medicare Trip',
  description:
    'Meet the surgeons, patient care managers and recovery specialists who look after international patients with Your Medicare Trip.',
  alternates: {
    canonical: 'https://www.yourmedicaretrip.com/doctors',
  },
  openGraph: {
    title: 'Our Doctors & Care Team | Your Medicare Trip',
    description:
      'Meet the surgeons, patient care managers and recovery specialists who look after international patients with Your Medicare Trip.',
    url: 'https://www.yourmedicaretrip.com/doctors',
    images: [{ url: '/images/hero/doctors-hero.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Doctors & Care Team | Your Medicare Trip',
    description:
      'Meet the surgeons, patient care managers and recovery specialists who look after international patients with Your Medicare Trip.',
    images: ['/images/hero/doctors-hero.jpg'],
  },
};

export default async function DoctorListingPage() {
  const [doctors, hospitals, specialties] = await Promise.all([
    getDoctorCards(),
    getHospitalCards(),
    getSpecialties(),
  ]);

  return (
    <main className="min-h-screen bg-[#fafcfb] pb-24">
      {/* Signature Hero */}
      <PageHero
        bgImage="/images/hero/doctors-hero.jpg"
        breadcrumbs={[{ label: 'Doctors' }]}
        title={
          <>
            Meet the people{' '}
            <span className="px-2.5 py-0.5 rounded-lg inline-block bg-[rgba(139,210,234,0.28)]">
              behind your care
            </span>
          </>
        }
        lede="Experienced surgeons, a dedicated patient care manager and recovery specialists, guiding every step from the first call to your follow-up at home."
      />

      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-20 sm:space-y-28">
        
        {/* ======================================================== */}
        {/* SECTION 1: CLINICAL EXCELLENCE & CARE TEAM GRID          */}
        {/* ======================================================== */}
        <section>
          <DoctorsGrid doctors={doctors} hospitals={hospitals} specialties={specialties} />
        </section>

        {/* ======================================================== */}
        {/* SECTION 2: FOUNDING CLINICAL PARTNER                     */}
        {/* ======================================================== */}
        <FoundingClinicalPartnerSection imagePosition="right" className="" />

        {/* ======================================================== */}
        {/* SECTION 3: CTA BAND                                      */}
        {/* ======================================================== */}
        <section
          className="rounded-[28px] sm:rounded-[36px] overflow-hidden p-8 sm:p-12 lg:p-14 text-white relative shadow-2xl"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          {/* Ambient decoration */}
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 blur-3xl pointer-events-none"
          />

          <div className="relative z-10 max-w-2xl">
            <h2 className="text-[28px] sm:text-[40px] font-bold tracking-tight leading-[1.15] text-balance">
              Ready to plan{' '}
              <span
                className="px-3 py-0.5 rounded-xl inline-block text-[#0b383e]"
                style={{ backgroundColor: '#8bd2ea' }}
              >
                your treatment?
              </span>
            </h2>

            <p className="mt-4 text-[16px] sm:text-lg text-white/80 leading-relaxed font-normal">
              Book a free 30-minute video consultation. A coordinator and a doctor go through your case and tell you honestly whether travelling for treatment makes sense.
            </p>

            {/* Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              <VideoConsultationCard />
              <WhatsAppCard />
            </div>

            {/* Trust Strip */}
            <div className="flex flex-wrap items-center gap-6 mt-8 pt-8 border-t border-white/15 text-xs text-white/80 font-medium">
              <span className="inline-flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#8bd2ea]" />
                Confidential consultation
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#8bd2ea]" />
                No waiting lists
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8bd2ea]" />
                No referral needed
              </span>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

