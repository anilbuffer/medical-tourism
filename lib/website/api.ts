/**
 * Server-side reads of the backend's public website API.
 *
 * Treatments, packages, hospitals and doctors are managed by the admin in
 * the portal; the pages read them here. Each response is cached by Next
 * and refreshed in the background every REVALIDATE_SECONDS, so an admin's
 * edit shows on the site within about a minute without a redeploy.
 *
 * Only for Server Components, generateStaticParams, generateMetadata and
 * the sitemap: client components get the data as props.
 */

const API_BASE_URL = (
  process.env.WEBSITE_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://medical-tourism-7tbv.onrender.com/api/v1'
).replace(/\/+$/, '');

/** Matches the API's own Cache-Control max-age. */
export const REVALIDATE_SECONDS = 60;

/** Lets a sleeping API host wake up (Render's free tier takes ~50 s). */
const TIMEOUT_MS = 60_000;
const ATTEMPTS = 2;

export class WebsiteApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'WebsiteApiError';
  }
}

interface Envelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

async function request(path: string): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${API_BASE_URL}/public/website${path}`, {
        headers: { Accept: 'application/json' },
        next: { revalidate: REVALIDATE_SECONDS, tags: ['website'] },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      // A 5xx is worth one more try; anything else is the answer.
      if (response.status < 500 || attempt === ATTEMPTS) return response;
      lastError = new WebsiteApiError(`HTTP ${response.status}`, response.status);
    } catch (error) {
      lastError = error;
    }
  }
  throw new WebsiteApiError(
    `Website API ${path} unreachable: ${lastError instanceof Error ? lastError.message : String(lastError)}`,
  );
}

async function unwrap<T>(path: string, response: Response): Promise<T> {
  if (!response.ok) {
    throw new WebsiteApiError(`Website API ${path} answered ${response.status}`, response.status);
  }
  const body = (await response.json()) as Envelope<T>;
  if (!body || body.success !== true) {
    throw new WebsiteApiError(`Website API ${path} sent no data`);
  }
  return body.data;
}

/** A list or other resource that must exist. Throws when the API fails. */
export async function getWebsite<T>(path: string): Promise<T> {
  return unwrap<T>(path, await request(path));
}

/** One page's record by slug: null when there is no such (visible) page. */
export async function findWebsite<T>(path: string): Promise<T | null> {
  const response = await request(path);
  if (response.status === 404) return null;
  return unwrap<T>(path, response);
}
