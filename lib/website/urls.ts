const SITE_URL = 'https://www.yourmedicaretrip.com';
const DEFAULT_SHARE_IMAGE = `${SITE_URL}/images/hero/airport.jpg`;

/**
 * A picture as an absolute URL, for Open Graph and JSON-LD. Admin uploads
 * are already absolute (https://…); the site's own pictures are paths.
 */
export function absoluteImageUrl(image: string | null | undefined): string {
  if (!image) return DEFAULT_SHARE_IMAGE;
  return /^https?:\/\//.test(image) ? image : `${SITE_URL}${image}`;
}
