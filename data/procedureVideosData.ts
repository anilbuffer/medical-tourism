import { getYouTubeVideoId } from '@/lib/website/video';

export interface ProcedureVideo {
  id: string;
  youtubeUrl: string;
  youtubeId: string;
  procedureSlug: string;
  procedureName: string;
}

function createProcedureVideos(
  procedureSlug: string,
  procedureName: string,
  urls: readonly string[],
): ProcedureVideo[] {
  const seen = new Set<string>();
  const videos: ProcedureVideo[] = [];

  for (const youtubeUrl of urls) {
    const youtubeId = getYouTubeVideoId(youtubeUrl);
    if (!youtubeId || seen.has(youtubeId)) continue;
    seen.add(youtubeId);
    videos.push({
      id: `${procedureSlug}-explainer-${youtubeId}`,
      youtubeUrl,
      youtubeId,
      procedureSlug,
      procedureName,
    });
  }

  return videos;
}

/**
 * YouTube procedure explainer videos grouped by `/procedures/[slug]`.
 */
export const PROCEDURE_VIDEOS_BY_SLUG: Record<string, ProcedureVideo[]> = {
  'acdf-surgery': createProcedureVideos('acdf-surgery', 'ACDF surgery', [
    'https://www.youtube.com/watch?v=A8BfiTFuZhE',
  ]),

  'minimal-invasive-spine-surgery': createProcedureVideos(
    'minimal-invasive-spine-surgery',
    'Minimally invasive spine surgery',
    [
      'https://www.youtube.com/watch?v=K_18N4TbY4w',
      'https://www.youtube.com/watch?v=ybEWuL4FMGY',
      'https://www.youtube.com/watch?v=auX8mTGq8GM',
      'https://www.youtube.com/watch?v=AvEcmEvtT9w',
    ],
  ),

  'acl-reconstruction': createProcedureVideos(
    'acl-reconstruction',
    'ACL reconstruction',
    [
      'https://www.youtube.com/watch?v=saWPB7CfvAs',
      'https://www.youtube.com/watch?v=7BueCd-fqYE',
    ],
  ),

  'knee-replacement': createProcedureVideos(
    'knee-replacement',
    'Knee replacement',
    [
      'https://www.youtube.com/watch?v=To00cDLsfjg',
      'https://www.youtube.com/watch?v=kPPwRMBZy3g',
      'https://www.youtube.com/watch?v=a8kUvrE2j3A',
    ],
  ),

  'hip-replacement': createProcedureVideos(
    'hip-replacement',
    'Hip replacement',
    [
      'https://www.youtube.com/watch?v=kPPwRMBZy3g',
      'https://www.youtube.com/watch?v=Wki0Vt5oXWA',
      'https://www.youtube.com/watch?v=hjRbOgFAY_Y',
      'https://www.youtube.com/watch?v=LG3p1OO7xZg',
    ],
  ),

  'coronary-angioplasty': createProcedureVideos(
    'coronary-angioplasty',
    'Coronary angioplasty',
    [
      'https://www.youtube.com/watch?v=BcVgdv1JcBs',
      'https://www.youtube.com/watch?v=c5QEC5e0u98',
      'https://www.youtube.com/watch?v=xN6T8osSQWA',
    ],
  ),

  'coronary-artery-bypass-cabg': createProcedureVideos(
    'coronary-artery-bypass-cabg',
    'Bypass surgery (CABG)',
    [
      'https://www.youtube.com/watch?v=7bQHuJInbvM',
      'https://www.youtube.com/watch?v=kk6E2zp_Awc',
      'https://www.youtube.com/watch?v=C6P-aR56ERM',
    ],
  ),

  'heart-valve-replacement': createProcedureVideos(
    'heart-valve-replacement',
    'Heart valve replacement',
    [
      'https://www.youtube.com/watch?v=-tZzyjZ7N2E',
      'https://www.youtube.com/watch?v=DMiWlooDvtg',
      'https://www.youtube.com/watch?v=Ve2p1dyUkzw',
    ],
  ),

  'pacemaker-aicd-implantation': createProcedureVideos(
    'pacemaker-aicd-implantation',
    'Pacemaker / AICD implantation',
    [
      'https://www.youtube.com/watch?v=coiOMJDeZPg',
      'https://www.youtube.com/watch?v=0mdvgGsMOo0',
      'https://www.youtube.com/watch?v=EW9JzsxT-TE',
    ],
  ),

  ivf: createProcedureVideos('ivf', 'IVF', [
    'https://www.youtube.com/watch?v=fHgrH5vRsOQ',
    'https://www.youtube.com/watch?v=flOkrMM_I_w',
    'https://www.youtube.com/watch?v=TVt66WWezKg',
    'https://www.youtube.com/watch?v=SENzoftVp-Q',
    'https://www.youtube.com/watch?v=My_TqfDsD0g',
    'https://www.youtube.com/watch?v=bULBc92xQNk',
  ]),

  icsi: createProcedureVideos('icsi', 'ICSI', [
    'https://www.youtube.com/watch?v=wjk-1MhvxgM',
    'https://www.youtube.com/watch?v=_wutx5Geg9w',
    'https://www.youtube.com/watch?v=MdusaoGRyzA',
  ]),

  'breast-implants': createProcedureVideos(
    'breast-implants',
    'Breast implants',
    [
      'https://www.youtube.com/watch?v=9gP9TaSEmiU',
      'https://www.youtube.com/watch?v=c0ypco6Skog',
    ],
  ),

  liposuction: createProcedureVideos('liposuction', 'Liposuction', [
    'https://www.youtube.com/watch?v=X6_SUMcoDjQ',
    'https://www.youtube.com/watch?v=lx-t8-1Fu1Y',
    'https://www.youtube.com/watch?v=DU-L7zmi-_I',
  ]),

  'tummy-tuck': createProcedureVideos('tummy-tuck', 'Tummy tuck', [
    'https://www.youtube.com/watch?v=hbXN0aci7js',
    'https://www.youtube.com/watch?v=lien_g1qz4s',
    'https://www.youtube.com/watch?v=JZSKI_BQ82s',
  ]),

  rhinoplasty: createProcedureVideos('rhinoplasty', 'Rhinoplasty', [
    'https://www.youtube.com/watch?v=quCzv8QTl14',
    'https://www.youtube.com/watch?v=uNgniCr6RXA',
  ]),

  'hair-transplant': createProcedureVideos(
    'hair-transplant',
    'Hair transplant',
    [
      'https://www.youtube.com/watch?v=TsGNmMzSnIA',
      'https://www.youtube.com/watch?v=d5jz827Ft5c',
      'https://www.youtube.com/watch?v=GM8xY2Eh-wU',
    ],
  ),

  'dental-implants': createProcedureVideos(
    'dental-implants',
    'Dental implants',
    ['https://www.youtube.com/watch?v=M7IIDW23SD8'],
  ),

  'cataract-surgery': createProcedureVideos(
    'cataract-surgery',
    'Cataract surgery',
    ['https://www.youtube.com/watch?v=4wjTt9ugC9E'],
  ),

  lasik: createProcedureVideos('lasik', 'LASIK', [
    'https://www.youtube.com/watch?v=QhtH_wl5pYk',
  ]),

  vitrectomy: createProcedureVideos('vitrectomy', 'Vitrectomy', [
    'https://www.youtube.com/watch?v=uYtTYxZLL-A',
    'https://www.youtube.com/watch?v=uk7_J8-SgaM',
  ]),
};

export function getProcedureVideos(slug: string): ProcedureVideo[] {
  const normalized = slug.trim().toLowerCase();
  return PROCEDURE_VIDEOS_BY_SLUG[normalized] ?? [];
}
