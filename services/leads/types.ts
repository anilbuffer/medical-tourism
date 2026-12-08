export type ReferralSourceType =
  | 'internet_search'
  | 'youtube'
  | 'social_media'
  | 'partner'
  | 'other';

export interface ReferralSourceOption {
  value: ReferralSourceType;
  label: string;
  partnerId: string | null;
}

export interface ReferralSourcesResponse {
  success: boolean;
  message: string;
  data: ReferralSourceOption[];
}

/** A specialty the enquiry form offers (from `GET /public/treatments`). */
export interface EnquirySpecialty {
  id: string;
  name: string;
  /** The website's id for it, e.g. "orthopaedics". */
  slug: string;
}

/** A package the enquiry form offers (from `GET /public/packages`). */
export interface EnquiryPackage {
  id: string;
  name: string;
  specialtyId: string;
}

export interface EnquiryCatalog {
  specialties: EnquirySpecialty[];
  packages: EnquiryPackage[];
}

export interface CreateLeadPayload {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  /** The label of what was chosen; the ids below are what the API reads. */
  treatmentCategory: string;
  /** The specialty chosen in the form. */
  specialtyId?: string;
  /** The package the enquiry is about, from the website API. */
  packageId?: string;
  notes?: string;
  privacyConsentGiven: boolean;
  referralSource: ReferralSourceType;
  referralPartnerId?: string;
  referralSourceOther?: string;
  preferredContactTime?: string;
  preferredCity?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface LeadData {
  id: string;
}

export interface CreateLeadResponse {
  success: boolean;
  message: string;
  data: LeadData;
}

export interface ApiValidationErrorItem {
  field: string;
  messages: string[];
}

export interface ApiErrorResponse {
  success: boolean;
  statusCode?: number;
  message: string;
  errors?: ApiValidationErrorItem[];
  path?: string;
  timestamp?: string;
  requestId?: string;
}
