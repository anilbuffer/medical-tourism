export function isDirectVideoUrl(url: string): boolean {
  const clean = url.split('?')[0]?.toLowerCase() ?? '';
  return (
    clean.endsWith('.mp4') ||
    clean.endsWith('.webm') ||
    clean.endsWith('.mov') ||
    url.includes('/video/upload/') ||
    url.includes('/testimonials/videos/')
  );
}

/**
 * Extracts the 11-character YouTube video ID from watch, short, share, or embed URLs.
 */
export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id || null;
    }

    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const vParam = parsed.searchParams.get('v');
      if (vParam) return vParam;

      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') {
        return segments[1] || null;
      }
    }
  } catch {
    // Fallback for malformed or partial URLs
    const match = trimmed.match(/(?:watch\?v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
    if (match?.[1]) return match[1];
  }

  return null;
}

export function getYouTubeEmbedUrl(
  url: string,
  options?: { autoplay?: boolean },
): string {
  if (!url) return '';
  const id = getYouTubeVideoId(url);
  if (!id) return url;

  const autoplay = options?.autoplay ?? true;
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
    ...(autoplay ? { autoplay: '1' } : {}),
  });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(
  url: string,
  quality: 'maxresdefault' | 'hqdefault' | 'mqdefault' = 'hqdefault',
): string | null {
  const id = getYouTubeVideoId(url);
  return id ? `https://i.ytimg.com/vi/${id}/${quality}.jpg` : null;
}

/**
 * Converts a `MM:SS` or `HH:MM:SS` display string into ISO 8601 duration (`PT1M33S`)
 * for Schema.org `VideoObject` metadata.
 */
export function formatIsoVideoDuration(duration: string | null | undefined): string | undefined {
  if (!duration) return undefined;
  const parts = duration.trim().split(':').map((n) => Number.parseInt(n, 10));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return undefined;

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return `PT${minutes > 0 ? `${minutes}M` : ''}${seconds}S`;
  }
  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return `PT${hours > 0 ? `${hours}H` : ''}${minutes > 0 ? `${minutes}M` : ''}${seconds}S`;
  }
  return undefined;
}
