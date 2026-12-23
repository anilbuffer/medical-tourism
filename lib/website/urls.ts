export const SITE_URL = 'https://www.yourmedicaretrip.com';
const DEFAULT_SHARE_IMAGE = `${SITE_URL}/images/hero/airport.jpg`;

/**
 * Canonical SEO route segments for each specialty page under `/treatment/[slug]`.
 * Unknown/newly added backend specialties automatically fall back to
 * `best-${slug}-in-india`.
 */
export const SPECIALTY_ROUTE_SLUGS: Record<string, string> = {
  orthopaedics: 'best-orthopaedics-in-india',
  cardiac: 'best-cardiac-care-in-india',
  fertility: 'best-fertility-treatment-in-india',
  cosmetic: 'best-cosmetic-surgery-in-india',
  dental: 'best-dental-implants-in-india',
  eye: 'best-eye-care-in-india',
};

const ROUTE_TO_SPECIALTY_ID: Record<string, string> = Object.fromEntries(
  Object.entries(SPECIALTY_ROUTE_SLUGS).map(([id, routeSlug]) => [routeSlug, id]),
);

const SPECIALTY_ALIASES: Record<string, string> = {
  ortho: 'orthopaedics',
  plastic: 'cosmetic',
  'best-orthopedics-in-india': 'orthopaedics',
  'best-orhopatics-in-india': 'orthopaedics',
};

export function specialtyRouteSlug(specialtyId: string): string {
  const cleaned = specialtyId.trim().toLowerCase();
  if (SPECIALTY_ROUTE_SLUGS[cleaned]) {
    return SPECIALTY_ROUTE_SLUGS[cleaned];
  }
  const resolved = SPECIALTY_ALIASES[cleaned] ?? cleaned;
  if (SPECIALTY_ROUTE_SLUGS[resolved]) {
    return SPECIALTY_ROUTE_SLUGS[resolved];
  }
  if (/^best-.*-in-india$/.test(resolved)) {
    return resolved;
  }
  return `best-${resolved}-in-india`;
}

/** Public URL path for a dedicated specialty landing page. */
export function specialtyPath(specialtyId: string): string {
  return `/treatment/${specialtyRouteSlug(specialtyId)}`;
}

/** Public URL path for an individual procedure detail page. */
export function procedurePath(procedureSlug: string): string {
  return `/procedures/${procedureSlug}`;
}

/** Reverse-maps `/treatment/<routeSlug>` back to the specialty ID when known. */
export function specialtyIdFromRouteSlug(routeSlug: string): string | null {
  const cleaned = routeSlug.trim().toLowerCase();
  if (ROUTE_TO_SPECIALTY_ID[cleaned]) {
    return ROUTE_TO_SPECIALTY_ID[cleaned];
  }
  if (SPECIALTY_ALIASES[cleaned]) {
    return SPECIALTY_ALIASES[cleaned];
  }
  const match = cleaned.match(/^best-(.+)-in-india$/);
  return match ? match[1] : null;
}

/** Extracts a specialty ID from a `/treatment/...` href if present. */
export function specialtyIdFromPath(href: string): string | null {
  const match = href.match(/^\/treatment\/([^/?#]+)/i);
  return match ? specialtyIdFromRouteSlug(match[1]) : null;
}

/**
 * Resolves a `/treatment/[slug]` route param against live backend specialties.
 * Returns `redirectTo` when the request hit a raw specialty ID, alias, or typo
 * so search engines consolidate onto the canonical SEO URL.
 */
export function resolveSpecialtyRoute<T extends { id: string }>(
  routeSlug: string,
  specialties: readonly T[],
): { specialty: T; redirectTo: string | null } | null {
  const cleaned = routeSlug.trim().toLowerCase();
  if (!cleaned) return null;

  const canonicalMatch = specialties.find(
    (spec) => specialtyRouteSlug(spec.id) === cleaned,
  );
  if (canonicalMatch) {
    return { specialty: canonicalMatch, redirectTo: null };
  }

  const candidateId =
    ROUTE_TO_SPECIALTY_ID[cleaned] ?? SPECIALTY_ALIASES[cleaned] ?? cleaned;
  const aliasMatch = specialties.find(
    (spec) => spec.id.toLowerCase() === candidateId,
  );
  if (aliasMatch) {
    return {
      specialty: aliasMatch,
      redirectTo: specialtyPath(aliasMatch.id),
    };
  }

  return null;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/**
 * A picture as an absolute URL, for Open Graph and JSON-LD. Admin uploads
 * are already absolute (https://…); the site's own pictures are paths.
 */
export function absoluteImageUrl(image: string | null | undefined): string {
  if (!image) return DEFAULT_SHARE_IMAGE;
  return /^https?:\/\//.test(image) ? image : `${SITE_URL}${image}`;
}
