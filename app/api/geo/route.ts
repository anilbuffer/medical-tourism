import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const GEO_HEADERS = ['x-vercel-ip-country', 'cf-ipcountry', 'cloudfront-viewer-country', 'x-country-code'];

function normalizeCode(raw: string | null | undefined): string | null {
  const code = raw?.trim().toUpperCase();
  if (code === 'UK') return 'GB';
  return code && /^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1' ? code : null;
}

const jsonNoStore = (countryCode: string | null) =>
  NextResponse.json({ countryCode }, { headers: { 'Cache-Control': 'private, no-store' } });

export async function GET(request: Request) {
  for (const name of GEO_HEADERS) {
    const code = normalizeCode(request.headers.get(name));
    if (code) return jsonNoStore(code);
  }

  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim().replace(/^::ffff:/i, '');
    const isLocal = !ip || /^(localhost|::1|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fe80:|fc|fd)/i.test(ip);
    const url = isLocal ? 'https://api.country.is/' : `https://api.country.is/${encodeURIComponent(ip)}`;
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(2500) });
    const code = res.ok ? normalizeCode(((await res.json()) as { country?: string }).country) : null;
    if (code) return jsonNoStore(code);
  } catch {}

  return jsonNoStore(null);
}
