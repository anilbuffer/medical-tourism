export interface OurTeamHighlightItem {
  readonly text: string;
  readonly isHighlight: boolean;
}

export interface OurTeamHero {
  readonly name: string;
  readonly title: string;
  readonly department: string;
  readonly experience: string;
  readonly hospital: string;
}

export interface ClinicalPartnerHighlightItem {
  readonly value: string;
  readonly label: string;
}

export interface OurTeamCardProfile {
  readonly badge: string;
  readonly honors: string;
  readonly bio: string;
  readonly highlights: readonly ClinicalPartnerHighlightItem[];
}

export interface OurTeamMember {
  readonly slug: string;
  readonly imageSrc?: string;
  readonly imageAlt?: string;
  readonly hero: OurTeamHero;
  readonly about: readonly string[];
  readonly keyExpertiseAndHighlights: readonly OurTeamHighlightItem[];
  readonly educationAndMedicalTraining: readonly string[];
  readonly cardProfile?: OurTeamCardProfile;
}

const DR_JASWANT_SINGH = {
  slug: 'dr-jaswant-singh',
  imageSrc: '/images/doctors/dr-jaswant-singh.jpg',
  imageAlt: 'Dr. Jaswant Singh, Founding Clinical Partner',
  hero: {
    name: 'Dr. Jaswant Singh',
    title: 'Founding Clinical Partner',
    department: 'General & Laparoscopic Surgery',
    experience: '25+ experience',
    hospital: 'Partner Hospital, Mohali',
  },
  about: [
    "Dr. Jaswant Singh is a consultant general and laparoscopic surgeon with more than 25 years of practice in Punjab. He is the founding clinical partner of Your Medicare Trip and the doctor who reviews how every patient's case is planned.",
  ],
  keyExpertiseAndHighlights: [
    {
      text: 'Served as physician to the Chief Minister of Punjab for over 15+ years',
      isHighlight: true,
    },
    {
      text: 'More than 25 years in surgical practice',
      isHighlight: false,
    },
    {
      text: '5,000+ patients operated on',
      isHighlight: false,
    },
    {
      text: 'Gold medallist',
      isHighlight: false,
    },
    {
      text: 'State Awardee, Government of Punjab',
      isHighlight: false,
    },
  ],
  educationAndMedicalTraining: [
    'MBBS',
    'MS (General Surgery)',
    'Consultant General & Laparoscopic Surgeon',
  ],
  cardProfile: {
    badge: 'Founding Clinical Partner · Medical Background',
    honors: 'Gold Medallist & State Awardee',
    bio: 'Dr. Jaswant Singh serves as the Founding Clinical Partner at Your Medicare Trip, bringing a medical background (MBBS, MS) and more than 25 years of healthcare experience in Punjab. In this role, he focuses on service governance, partner hospital standards, and transparent patient coordination, while all medical advice, referrals, and treatments are provided independently by specialists at partner hospitals.',
    highlights: [
      { value: 'MBBS, MS', label: 'Medical Background' },
      { value: '25+ Years', label: 'Healthcare Experience' },
      { value: 'Awardee', label: 'Govt. of Punjab' },
    ],
  },
} satisfies OurTeamMember;

export const OUR_TEAM_MEMBERS: readonly OurTeamMember[] = [DR_JASWANT_SINGH];

/** Centralized summary details derived from Dr. Jaswant Singh's record for marketing pages. */
export const FOUNDING_CLINICAL_PARTNER = {
  name: DR_JASWANT_SINGH.hero.name,
  title: DR_JASWANT_SINGH.hero.title,
  subtitle: DR_JASWANT_SINGH.hero.title,
  imageSrc: DR_JASWANT_SINGH.imageSrc,
  imageAlt: DR_JASWANT_SINGH.imageAlt,
  badge: DR_JASWANT_SINGH.cardProfile.badge,
  honors: DR_JASWANT_SINGH.cardProfile.honors,
  bio: DR_JASWANT_SINGH.cardProfile.bio,
  highlights: DR_JASWANT_SINGH.cardProfile.highlights,
} as const;

export function getOurTeamMemberBySlug(slug: string): OurTeamMember | undefined {
  return OUR_TEAM_MEMBERS.find((member) => member.slug === slug);
}
