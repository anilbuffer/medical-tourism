export const DOCTORS_SECTION = {
  headingLine1: 'Meet the people',
  headingLine2: 'behind your care',
  subtitle:
    'Experienced surgeons and clinical specialists guiding every step of your medical journey across our partner hospitals and clinics.',
};

/** Exact Key Expertise & Highlights lines rendered in bold on doctor detail pages. */
export const BOLD_DOCTOR_HIGHLIGHTS: readonly string[] = [
  'Served as physician to the Chief Minister of Punjab for over 15+ years',
];

/** Centralized profile details for the Founding Clinical Partner referenced across marketing pages. */
export const FOUNDING_CLINICAL_PARTNER = {
  slug: 'dr-jaswant-singh',
  name: 'Dr. Jaswant Singh',
  title: 'Founding Clinical Partner',
  credentials: 'MBBS, MS',
  honors: 'Gold Medallist & State Awardee',
  imageSrc: '/images/doctors/dr-jaswant-singh.jpg',
  imageAlt: 'Dr. Jaswant Singh - Founding Clinical Partner',
  profileHref: '/doctors/dr-jaswant-singh',
  yearsExperience: '25+ Years',
  surgeriesCompleted: '5,000+',
} as const;
