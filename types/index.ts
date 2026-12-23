export type TreatmentCategory =
  | 'all'
  | 'fertility'
  | 'oncologysurgery'
  | 'orthopaedics'
  | 'cardiacsurgery'
  | 'neurosurgery'
  | 'organ-transplant'
  | 'dental'
  | 'wellness';

export interface LocationPrice {
  amount: number;
  range?: string;
  isPrimary: boolean;
  market: string;
  flagCode: string;
  currencyCode: string;
}

export interface TreatmentCard {
  id: string;
  title: string;
  category: TreatmentCategory;
  savingsPercent: number;
  locationPrices: LocationPrice[];
  typicalStayDays: number;
  successRate: string;
  overview: string;
}

export interface HospitalCard {
  id: string;
  name: string;
  city: string;
  country: string;
  description: string;
  badge: string;
  image: string;
  specialties: string[];
  accreditations: string[];
  stats: {
    beds: string;
    doctors: string;
    successRate: string;
  };
}

export interface PatientStory {
  id: string;
  category: string;
  name: string;
  treatment: string;
  quote: string;
  originCountry: string;
  originFlagCode: string;
  destinationCountry: string;
  destinationFlagCode: string;
  poster: string;
  youtubeId?: string;
  savings: string;
}

export interface ServicePillar {
  id: string;
  label: string;
  description: string;
  image: string;
  iconName: string;
  features: string[];
}

/* ------------------------------------------------------------------ */
/* Country & Market Types                                             */
/* ------------------------------------------------------------------ */

export interface CountryOption {
  code: string;
  name: string;
  label: string;
  market: string;
  flag: string;
  flagEmoji: string;
  city: string;
  flagSrc?: string;
}

export type Market = CountryOption;

/* ------------------------------------------------------------------ */
/* Navigation Types                                                   */
/* ------------------------------------------------------------------ */

export type NavLink = {
  label: string;
  href: string;
  description?: string;
  target?: string;
  rel?: string;
  isConsultation?: boolean;
};

export type NavItem = NavLink & {
  children?: NavLink[];
  sectionId?: string;
};

export type NavGroup = {
  title: string;
  links: NavLink[];
};

/* ------------------------------------------------------------------ */
/* Doctor Types                                                       */
/* ------------------------------------------------------------------ */

export interface DoctorTreatment {
  slug: string;
  name: string;
  tag: string;
  summary: string;
  img: string;
  priceNote?: string;
}

export interface EntityVideo {
  id: string;
  title: string;
  videoUrl: string;
  posterUrl: string | null;
  tag: string | null;
  duration: string | null;
}

export interface Doctor {
  slug: string;
  name: string;
  role: string;
  specialty: string;
  department?: string;
  experience?: string[];
  years: string | null;
  img: string | null;
  quals: string[];
  highlights: string[];
  treatments: string[];
  bio: string[];
  shortName: string;
  initials?: string;
  group?: string;
  groupLabel?: string;
  /** The specialty's slug, from the website API (for the enquiry form). */
  specialtySlug?: string;
  hospital?: string | null;
  /** The hospital's name as the API sends it, beside its slug. */
  hospitalName?: string | null;
  type?: 'doctor';
  awards?: string[];
  memberships?: string[];
  specialityInterests?: string[];
  publications?: string[];
  procedures?: string[];
  registration?: string | null;
  gender?: string | null;
  videos?: EntityVideo[];
}

export interface DoctorMember {
  slug: string | null;
  name: string;
  role: string;
  specialty: string;
  department?: string;
  experience?: string[];
  group: string;
  groupLabel: string;
  years: string | null;
  img: string | null;
  initials: string;
  hospital: string | null;
  type: 'doctor' | 'care';
}

/* ------------------------------------------------------------------ */
/* Hospital Types                                                     */
/* ------------------------------------------------------------------ */

export interface HospitalSpecialist {
  slug: string;
  name: string;
  role: string;
  specialty: string;
  years: string;
  img: string;
}

export interface HospitalTreatment {
  slug: string;
  name: string;
  tag: string;
  summary: string;
  img: string;
}

export interface Hospital {
  slug: string;
  name: string;
  short: string;
  city: string;
  focus: string;
  img: string;
  badge?: string;
  accreditations?: string[];
  specialties: string[];
  treatments: string[];
  about: string;
  videos?: EntityVideo[];
}

/* ------------------------------------------------------------------ */
/* Treatment Costs & Specialty Types                                  */
/* ------------------------------------------------------------------ */

export interface TreatmentCostData {
  slug: string;
  title: string;
  priceFrom: number;
  savingsPercent: number;
  locationPrices: LocationPrice[];
}

export interface TreatmentOption {
  title: string;
  description: string;
}

export interface TreatmentFact {
  label: string;
  value: string;
}

export interface TreatmentTimelineStep {
  period: string;
  description: string;
}

export interface TreatmentItem {
  slug: string;
  name: string;
  spec: string;
  specName: string;
  priceFrom: number | null;
  priceMode?: 'starting' | 'review';
  saving?: string | null;
  countryPrices?: Array<{
    market: string;
    countryCode: string;
    amount: number;
    label?: string | null;
  }>;
  addon?: boolean;
  img: string;
  summary: string;
  intro: string;
  options: TreatmentOption[];
  suited: string[];
  facts: TreatmentFact[];
  timeline: TreatmentTimelineStep[];
  included: string[];
  excluded: string[];
  doctors: string[];
  guide?: string | null;
  note?: string | null;
  hospitals: string[];
  /** The package an enquiry from this treatment's page names (from the API). */
  packageId?: string | null;
  /** Search-result title and description the admin set, if any. */
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface CheckupPackage {
  name: string;
  description: string;
  tests: string[];
  duration: string;
  price: string;
}

export interface WellnessProgram {
  name: string;
  icon: string;
  description: string;
  features: string[];
}

export interface SpecialtyItem {
  id: string;
  name: string;
  icon: string;
  treatments: string[];
}

/* ------------------------------------------------------------------ */
/* AI Assistant Types                                                 */
/* ------------------------------------------------------------------ */

export type {
  ChatMessage,
  ChatResponseType,
  SendChatMessagePayload,
  ChatApiResponse,
} from '@/services/chat';

export interface ChatRequest {
  kind: 'ask' | 'book';
  question?: string;
  nonce: number;
}

export interface ChatContextType {
  isOpen: boolean;
  openChat: (question?: string) => void;
  openBooking: () => void;
  closeChat: () => void;
  heroBarVisible: boolean;
  setHeroBarVisible: (visible: boolean) => void;
  request: ChatRequest | null;
  // Chatting data stored inside context
  messages: import('@/services/chat').ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sessionId: string;
  sendMessage: (text: string) => Promise<void>;
  resetChat: () => void;
}

/* ------------------------------------------------------------------ */
/* Blog Types                                                         */
/* ------------------------------------------------------------------ */

export interface BlogSeo {
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl?: string;
  ogImage?: string;
}

export interface BlogInlineLink {
  label: string;
  href: string;
  external?: boolean;
}

export type BlogContentBlock =
  | {
      type: 'paragraph';
      text: string;
      links?: BlogInlineLink[];
    }
  | {
      type: 'subheading';
      text: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: string[];
    }
  | {
      type: 'callout';
      title?: string;
      text: string;
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption?: string;
    };

export interface BlogSection {
  id: string;
  heading: string;
  blocks: BlogContentBlock[];
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogAuthorNote {
  heading: string;
  paragraphs: Array<{
    text: string;
    links?: BlogInlineLink[];
  }>;
}

export interface BlogReference {
  label: string;
  url?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category?: string;
  lastReviewed?: string;
  reviewedBy?: string;
  publishedAt?: string;
  readMins?: number;
  coverImage: string;
  coverImageAlt?: string;
  seo: BlogSeo;
  intro: BlogContentBlock[];
  sections: BlogSection[];
  aboutAuthor?: BlogAuthorNote;
  faqs?: BlogFaqItem[];
  references?: Array<string | BlogReference>;
}

/* ------------------------------------------------------------------ */
/* Patient Journey & Package Included Types                           */
/* ------------------------------------------------------------------ */

export interface JourneyStop {
  id: string;
  label: string;
  at: number;
  photo: string;
  alt: string;
  pos: string;
  crop: string;
  you: string;
  we: string[];
}

export interface PatientJourneyData {
  headingBefore: string;
  headingAccent: string;
  subline: string;
  whatYouDoLabel: string;
  whatWeDoLabel: string;
  coordinator: {
    photo: string;
    alt: string;
    pos: string;
    awayLabel: string;
    withYouLabel: string;
    summaryText: string;
  };
  controls: {
    previousAriaLabel: string;
    nextPrefix: string;
    seeWholeTripLabel: string;
    againLabel: string;
    ctaLabel: string;
    ctaHref: string;
  };
  hints: {
    finished: string;
    stopPrefix: string;
    ofConnector: string;
    incompleteSuffix: string;
  };
  stops: JourneyStop[];
}

export type IncludedItemIcon = 'document' | 'plane' | 'car' | 'bed' | 'user' | 'video';

export interface PackageIncludedItem {
  id: string;
  label: string;
  icon: IncludedItemIcon;
}

export interface PackageIncludedData {
  headingBefore: string;
  headingAccent: string;
  cta: {
    label: string;
    href: string;
  };
  hospitalCovers: {
    heading: string;
    title: string;
  };
  packageAdds: {
    heading: string;
    items: PackageIncludedItem[];
  };
  footnote: {
    packageNote: string;
    notIncludedLabel: string;
    notIncludedItems: string;
    writtenGuarantee: string;
  };
}
