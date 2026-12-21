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

export function getYouTubeEmbedUrl(url: string): string {
  if (!url) return '';
  if (url.includes('watch?v=')) {
    const id = url.split('watch?v=')[1]?.split('&')[0];
    return `https://www.youtube.com/embed/${id}?autoplay=1`;
  }
  if (url.includes('youtu.be/')) {
    const id = url.split('youtu.be/')[1]?.split('?')[0];
    return `https://www.youtube.com/embed/${id}?autoplay=1`;
  }
  return url;
}
