import { apiClient } from '@/services/apiClient';
import type {
  CreateLeadPayload,
  CreateLeadResponse,
  ReferralSourcesResponse,
  EnquiryCatalog,
} from './types';

interface Envelope<T> {
  data: T;
}

/**
 * The specialties and packages the admins keep in the portal, for the
 * enquiry form. Only the fields the form needs are kept: both lists also
 * carry whole page contents.
 */
export async function getEnquiryCatalog(): Promise<EnquiryCatalog> {
  const [specialties, packages] = await Promise.all([
    apiClient.get<Envelope<{ id: string; name: string; slug: string }[]>>('/public/treatments'),
    apiClient.get<Envelope<{ id: string; name: string; specialtyId: string }[]>>(
      '/public/packages'
    ),
  ]);
  return {
    specialties: specialties.data.data.map(({ id, name, slug }) => ({ id, name, slug })),
    packages: packages.data.data.map(({ id, name, specialtyId }) => ({ id, name, specialtyId })),
  };
}

/**
 * Retrieves the available referral sources for "Where did you hear about Your Medicare Trip?".
 */
export async function getReferralSources(): Promise<ReferralSourcesResponse> {
  const response = await apiClient.get<ReferralSourcesResponse>(
    '/public/referral-sources'
  );
  return response.data;
}

/**
 * Submits a public lead / consultation enquiry to the API.
 *
 * @param payload - Structured lead details including contact, preferences and notes
 * @returns Response object with success status and assessment/lead ID
 */
export async function createLead(
  payload: CreateLeadPayload
): Promise<CreateLeadResponse> {
  const response = await apiClient.post<CreateLeadResponse>(
    '/public/leads',
    payload
  );
  return response.data;
}
