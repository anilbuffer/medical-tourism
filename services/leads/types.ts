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

export type BudgetPreference = 'fixed' | 'flexible' | 'comfort';

export type TravelTimeline =
  | 'dates_ready'
  | 'within_30_45_days'
  | 'after_3_4_months'
  | 'other';

export type AccommodationTier = 'three_star' | 'four_star' | 'five_star';

export type TransportationTier = 'standard' | 'premium' | 'luxury';

export type FoodPreference = 'regular' | 'halal' | 'gluten_free' | 'other';

export type HospitalityNeed =
  | 'airport_pickup'
  | 'attendant_or_caretaker'
  | 'medical_visa_help'
  | 'something_else';

export type TourismInterest = 'yes' | 'maybe_later' | 'no';

export type TourismPreference =
  | 'local_sightseeing'
  | 'trips_outside_city'
  | 'recovery_stay_hills';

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
  referralCode?: string;
  referralSourceOther?: string;
  patientDateOfBirth?: string;
  budgetPreference?: BudgetPreference;
  travelTimeline?: TravelTimeline;
  travelTimelineOther?: string;
  accommodationTier?: AccommodationTier;
  transportationTier?: TransportationTier;
  foodPreferences?: FoodPreference[];
  dietaryRequirements?: string;
  hospitalityNeeds?: HospitalityNeed[];
  hospitalityOther?: string;
  tourismInterest?: TourismInterest;
  tourismPreferences?: TourismPreference[];
  tourismPlaces?: string;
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
