import { getYouTubeVideoId } from '@/lib/website/video';

export interface StoryCard {
  id: string;
  treatment: string;
  modalTitle?: string;
  originCountry: string | null;
  originFlagCode: string | null;
  poster: { src: string } | null;
  videoUrl: string;
  videoDuration: string | null;
}

export interface StoryCountryFilterOption {
  key: string;
  label: string;
  flagCode: string | null;
  count: number;
}

const COUNTRY_FLAG_CODE: Record<string, string> = {
  'United Kingdom': 'gb',
  UK: 'gb',
  'United States': 'us',
  USA: 'us',
  Australia: 'au',
  Canada: 'ca',
  India: 'in',
  Guinea: 'gn',
  Zimbabwe: 'zw',
  'South Sudan': 'ss',
  Afghanistan: 'af',
  Liberia: 'lr',
  Ethiopia: 'et',
  'United Arab Emirates': 'ae',
  'Czech Republic': 'cz',
};

const COUNTRY_DISPLAY_ALIASES: Record<string, string> = {
  UK: 'United Kingdom',
  USA: 'United States',
};

export function normalizeStoryCountry(country: string | null | undefined): string | null {
  if (!country) return null;
  const trimmed = country.trim();
  if (!trimmed) return null;
  return COUNTRY_DISPLAY_ALIASES[trimmed] ?? trimmed;
}

export function toStoryCountryKey(country: string): string {
  return country
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getStoryCountryFilters(cards: StoryCard[]): StoryCountryFilterOption[] {
  const buckets = new Map<string, StoryCountryFilterOption>();
  let unspecifiedCount = 0;

  for (const card of cards) {
    const normalized = normalizeStoryCountry(card.originCountry);
    if (!normalized) {
      unspecifiedCount += 1;
      continue;
    }

    const key = toStoryCountryKey(normalized);
    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
      if (!existing.flagCode && card.originFlagCode) {
        existing.flagCode = card.originFlagCode;
      }
    } else {
      buckets.set(key, {
        key,
        label: normalized,
        flagCode: card.originFlagCode ?? COUNTRY_FLAG_CODE[normalized] ?? null,
        count: 1,
      });
    }
  }

  const sortedCountries = Array.from(buckets.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.label.localeCompare(b.label);
  });

  if (unspecifiedCount > 0) {
    sortedCountries.push({
      key: 'other',
      label: 'Global Stories',
      flagCode: 'OT',
      count: unspecifiedCount,
    });
  }

  return sortedCountries;
}

export function resolveStoryCountryParam(
  rawParam: string | string[] | undefined | null,
  options: StoryCountryFilterOption[],
): string {
  const value = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  if (!value) return 'all';

  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === 'all') return 'all';

  const lower = trimmed.toLowerCase();
  const direct = options.find((opt) => opt.key === lower);
  if (direct) return direct.key;

  const aliasMatch = Object.entries(COUNTRY_DISPLAY_ALIASES).find(
    ([alias]) => alias.toLowerCase() === lower,
  );
  const canonicalName = aliasMatch ? aliasMatch[1] : trimmed;
  const candidateKey = toStoryCountryKey(canonicalName);
  const matched = options.find((opt) => opt.key === candidateKey);
  return matched ? matched.key : 'all';
}

function youtubeStory(input: {
  description: string;
  patient_country: string | null;
  length: string;
  youtube_link: string;
}): StoryCard {
  const youtubeId = getYouTubeVideoId(input.youtube_link) ?? input.youtube_link;
  const country = input.patient_country;

  return {
    id: `yt-${youtubeId}`,
    treatment: input.description,
    modalTitle: input.description,
    originCountry: country,
    originFlagCode: country ? (COUNTRY_FLAG_CODE[country] ?? null) : null,
    poster: null,
    videoUrl: input.youtube_link,
    videoDuration: input.length,
  };
}

export const STORIES_SECTION: {
  headingLine1: string;
  headingLine2: string;
  cards: StoryCard[];
} = {
  headingLine1: "Client stories that inspire.",
  headingLine2: "Told by our patients.",
  cards: [
    {
      id: "livasa-video-in-11",
      treatment: "Neurosurgery: Spine Surgery (Sciatica)",
      originCountry: "India",
      originFlagCode: "in",
      poster: {
        src: "/testimonials/posters/v-11.jpg",
      },
      videoUrl: "/testimonials/videos/v-11.mp4",
      videoDuration: "1:33",
    },
    {
      id: "livasa-video-gn-10",
      treatment: "Cardiology: Angiography & Stent Angioplasty",
      originCountry: "Guinea",
      originFlagCode: "gn",
      poster: {
        src: "/testimonials/posters/v-10.jpg",
      },
      videoUrl: "/testimonials/videos/v-10.mp4",
      videoDuration: "0:57",
    },
    youtubeStory({
      description: "Cervical spine surgery after a year of leg weakness",
      patient_country: null,
      length: "3:12",
      youtube_link: "https://www.youtube.com/watch?v=uYSnfTBXG7w",
    }),
    youtubeStory({
      description: "Patient from Zimbabwe, ACDF for cervical myelopathy",
      patient_country: "Zimbabwe",
      length: "2:28",
      youtube_link: "https://www.youtube.com/watch?v=gVUbtUWv70I",
    }),
    youtubeStory({
      description: "Patient from South Sudan, spine surgery at Max Mohali",
      patient_country: "South Sudan",
      length: "2:12",
      youtube_link: "https://www.youtube.com/watch?v=4IkeXIzUrQI",
    }),
    youtubeStory({
      description: "Patient on his spine surgery experience",
      patient_country: null,
      length: "1:41",
      youtube_link: "https://www.youtube.com/watch?v=Z0aM_ZHUOAY",
    }),
    youtubeStory({
      description: "Patient from Afghanistan, ACL reconstruction",
      patient_country: "Afghanistan",
      length: "2:09",
      youtube_link: "https://www.youtube.com/watch?v=rddP--fjPR4",
    }),
    youtubeStory({
      description: "ACL and meniscus injury, patient story",
      patient_country: null,
      length: "1:01",
      youtube_link: "https://www.youtube.com/watch?v=wwwUEiMY8to",
    }),
    youtubeStory({
      description: "Patient from Australia, robotic knee replacement",
      patient_country: "Australia",
      length: "1:45",
      youtube_link: "https://www.youtube.com/watch?v=K1huWOn1Ii0",
    }),
    youtubeStory({
      description: "Patient from the UK, four weeks after knee surgery",
      patient_country: "United Kingdom",
      length: "1:38",
      youtube_link: "https://www.youtube.com/watch?v=QBAePReoDSY",
    }),
    youtubeStory({
      description: "Patient from Canada, knee resurfacing",
      patient_country: "Canada",
      length: "3:22",
      youtube_link: "https://www.youtube.com/watch?v=Gx19hzYq1WQ",
    }),
    youtubeStory({
      description: "Patient from Liberia, two-stage hip replacement at Max Mohali",
      patient_country: "Liberia",
      length: "2:22",
      youtube_link: "https://www.youtube.com/watch?v=5Qow2Myz2XQ",
    }),
    youtubeStory({
      description: "Total hip replacement patient story",
      patient_country: null,
      length: "1:19",
      youtube_link: "https://www.youtube.com/watch?v=ICCY-YZcamI",
    }),
    youtubeStory({
      description: "88-year-old patient, protected angioplasty",
      patient_country: null,
      length: "4:45",
      youtube_link: "https://www.youtube.com/watch?v=bA33sdMFips",
    }),
    youtubeStory({
      description: "Life after a dissolvable stent",
      patient_country: null,
      length: "3:27",
      youtube_link: "https://www.youtube.com/watch?v=b-zssBkgGa4",
    }),
    youtubeStory({
      description: "Heart blockage at 74, treated with stents",
      patient_country: null,
      length: "6:27",
      youtube_link: "https://www.youtube.com/watch?v=OjRgfs-2ilA",
    }),
    youtubeStory({
      description: "International patient, bypass surgery at Livasa",
      patient_country: null,
      length: "1:01",
      youtube_link: "https://www.youtube.com/watch?v=l06HyGtzKUk",
    }),
    youtubeStory({
      description: "NRI patient from the USA, bypass surgery",
      patient_country: "United States",
      length: "1:15",
      youtube_link: "https://www.youtube.com/watch?v=fUUwrM6iLQY",
    }),
    youtubeStory({
      description: "NRI patient from Canada, bypass surgery",
      patient_country: "Canada",
      length: "3:29",
      youtube_link: "https://www.youtube.com/watch?v=Vcckw6DfX3w",
    }),
    youtubeStory({
      description: "80-year-old patient, TAVR at Livasa Mohali",
      patient_country: null,
      length: "4:07",
      youtube_link: "https://www.youtube.com/watch?v=gfvgabcBuug",
    }),
    youtubeStory({
      description: "TAVR patient journey at ACE Heart",
      patient_country: null,
      length: "1:13",
      youtube_link: "https://www.youtube.com/watch?v=mlZvd96G3YA",
    }),
    youtubeStory({
      description: "Open-heart aortic valve replacement, patient feedback",
      patient_country: null,
      length: "1:41",
      youtube_link: "https://www.youtube.com/watch?v=w0ZdN73ilcg",
    }),
    youtubeStory({
      description: "TAVI patient review",
      patient_country: null,
      length: "3:48",
      youtube_link: "https://www.youtube.com/watch?v=SOLxCzdbQJw",
    }),
    youtubeStory({
      description: "Pacemaker implantation, patient review",
      patient_country: null,
      length: "2:56",
      youtube_link: "https://www.youtube.com/watch?v=vMI3UTl925U",
    }),
    youtubeStory({
      description: "CRT device pacemaker, diabetic kidney patient",
      patient_country: null,
      length: "4:45",
      youtube_link: "https://www.youtube.com/watch?v=TUNn4eT08ew",
    }),
    youtubeStory({
      description: "Twins after seven years, IVF pregnancy",
      patient_country: null,
      length: "2:32",
      youtube_link: "https://www.youtube.com/watch?v=cmadOqm_C_c",
    }),
    youtubeStory({
      description: "Couple after nine years of marriage",
      patient_country: null,
      length: "0:43",
      youtube_link: "https://www.youtube.com/watch?v=3B9m3CdKcFk",
    }),
    youtubeStory({
      description: "Breast implants after pregnancy, patient story",
      patient_country: null,
      length: "3:01",
      youtube_link: "https://www.youtube.com/watch?v=vYm9TiSUZ3c",
    }),
    youtubeStory({
      description: "Rhinoplasty and deviated septum, patient story",
      patient_country: null,
      length: "2:18",
      youtube_link: "https://www.youtube.com/watch?v=voH_IYxnSe0",
    }),
    youtubeStory({
      description: "Rhinoplasty patient testimonial",
      patient_country: null,
      length: "1:19",
      youtube_link: "https://www.youtube.com/watch?v=8j7YodPbKwU",
    }),
    youtubeStory({
      description: "Hair transplant before and after",
      patient_country: null,
      length: "0:39",
      youtube_link: "https://www.youtube.com/watch?v=PoCM41eGzx4",
    }),
    youtubeStory({
      description: "Hair transplant results after one year",
      patient_country: null,
      length: "1:53",
      youtube_link: "https://www.youtube.com/watch?v=ocVx5zLwUZs",
    }),
    youtubeStory({
      description: "Patient from England, FUE hair transplant",
      patient_country: "United Kingdom",
      length: "1:04",
      youtube_link: "https://www.youtube.com/watch?v=o6h7J2-sN1M",
    }),
    youtubeStory({
      description: "Patient from Canada, FUE hair transplant",
      patient_country: "Canada",
      length: "1:11",
      youtube_link: "https://www.youtube.com/watch?v=PQPjyKc6BfA",
    }),
    youtubeStory({
      description: "Patient from the UK, implants replacing lower dentures",
      patient_country: "United Kingdom",
      length: "1:30",
      youtube_link: "https://www.youtube.com/watch?v=R75j785RciE",
    }),
    youtubeStory({
      description: "Patient from the USA, implants with sinus lift",
      patient_country: "United States",
      length: "0:58",
      youtube_link: "https://www.youtube.com/watch?v=ScGknfklFeQ",
    }),
    youtubeStory({
      description: "Patient from the UK, overcoming dental fear",
      patient_country: "United Kingdom",
      length: "1:07",
      youtube_link: "https://www.youtube.com/watch?v=3kLneQEPM4I",
    }),
    youtubeStory({
      description: "Broken implants replaced",
      patient_country: null,
      length: "1:06",
      youtube_link: "https://www.youtube.com/watch?v=PHNfv65l0y0",
    }),
    youtubeStory({
      description: "Patient from Brisbane, full mouth rehabilitation",
      patient_country: "Australia",
      length: "1:30",
      youtube_link: "https://www.youtube.com/watch?v=7DKWHe3BQ_M",
    }),
    youtubeStory({
      description: "Patient from Maryland, USA, full mouth work in five days",
      patient_country: "United States",
      length: "0:21",
      youtube_link: "https://www.youtube.com/watch?v=tCSrhrwJvYg",
    }),
    youtubeStory({
      description: "Patient from the USA, full mouth rehab",
      patient_country: "United States",
      length: "2:33",
      youtube_link: "https://www.youtube.com/watch?v=hjhvm9_nJxY",
    }),
    youtubeStory({
      description: "Smile restoration, patient testimonial",
      patient_country: null,
      length: "0:53",
      youtube_link: "https://www.youtube.com/watch?v=1EUZby4569Y",
    }),
    youtubeStory({
      description: "Smile makeover with clear aligners",
      patient_country: null,
      length: "1:29",
      youtube_link: "https://www.youtube.com/watch?v=C4KwNyRB_6c",
    }),
    youtubeStory({
      description: "Patient from Australia at iCube Chandigarh",
      patient_country: "Australia",
      length: "0:55",
      youtube_link: "https://www.youtube.com/watch?v=CAkQWSS5Wos",
    }),
    youtubeStory({
      description: "Patient from Ethiopia, complex cataract after an old injury",
      patient_country: "Ethiopia",
      length: "2:05",
      youtube_link: "https://www.youtube.com/watch?v=5VYt6TOICEo",
    }),
    youtubeStory({
      description: "Robotic cataract surgery, patient story",
      patient_country: null,
      length: "1:58",
      youtube_link: "https://www.youtube.com/watch?v=MS8xPBstY0M",
    }),
    youtubeStory({
      description: "Patient from Dubai with diabetes, cataract surgery",
      patient_country: "United Arab Emirates",
      length: "1:08",
      youtube_link: "https://www.youtube.com/watch?v=6SDHcs2_ltM",
    }),
    youtubeStory({
      description: "Contoura Vision patient",
      patient_country: null,
      length: "0:48",
      youtube_link: "https://www.youtube.com/watch?v=imndbDjc7QM",
    }),
    youtubeStory({
      description: "Contoura Vision LASIK, patient testimonial",
      patient_country: null,
      length: "0:28",
      youtube_link: "https://www.youtube.com/watch?v=X24UiS66l-o",
    }),
    youtubeStory({
      description: "SMILE Pro after 13 years of glasses",
      patient_country: null,
      length: "0:55",
      youtube_link: "https://www.youtube.com/watch?v=2PkFszO9Z8o",
    }),
    youtubeStory({
      description: "Corneal transplant restores sight",
      patient_country: null,
      length: "1:34",
      youtube_link: "https://www.youtube.com/watch?v=fG5aeQ_ZdmQ",
    }),
    youtubeStory({
      description: "Patient from Rajasthan, corneal transplant (PKP)",
      patient_country: "India",
      length: "0:54",
      youtube_link: "https://www.youtube.com/watch?v=frvaSlku2Ig",
    }),
    youtubeStory({
      description: "Retinal detachment surgery, patient story",
      patient_country: null,
      length: "1:35",
      youtube_link: "https://www.youtube.com/watch?v=YOTGpcnHT3g",
    }),
    youtubeStory({
      description: "Vitreous haemorrhage in both eyes, patient story",
      patient_country: null,
      length: "0:48",
      youtube_link: "https://www.youtube.com/watch?v=2250sK96sTY",
    }),
    youtubeStory({
      description: "Partial knee replacement on both knees",
      patient_country: null,
      length: "2:09",
      youtube_link: "https://www.youtube.com/watch?v=KEmEgVjk8xw",
    }),
    youtubeStory({
      description: "ACL reconstruction patient",
      patient_country: null,
      length: "3:02",
      youtube_link: "https://www.youtube.com/watch?v=pjn4YSb9h2Q",
    }),
    youtubeStory({
      description: "Knee replacement patient",
      patient_country: null,
      length: "0:40",
      youtube_link: "https://www.youtube.com/watch?v=VIS8S4dgy1g",
    }),
    youtubeStory({
      description: "Spine surgery patient on his experience",
      patient_country: null,
      length: "4:04",
      youtube_link: "https://www.youtube.com/watch?v=kX8u85Fx6Cs",
    }),
    youtubeStory({
      description: "Patient from Canada, knee replacement",
      patient_country: "Canada",
      length: "2:15",
      youtube_link: "https://www.youtube.com/watch?v=-LygUA-rNTU",
    }),
    youtubeStory({
      description: "Kabaddi player after ACL surgery",
      patient_country: null,
      length: "1:04",
      youtube_link: "https://www.youtube.com/watch?v=idrr2wat2iI",
    }),
    youtubeStory({
      description: "Implant patient on his new smile",
      patient_country: null,
      length: "2:36",
      youtube_link: "https://www.youtube.com/watch?v=xUpx4n5BWRo",
    }),
    youtubeStory({
      description: "Bradycardia patient story, told by his wife",
      patient_country: null,
      length: "2:24",
      youtube_link: "https://www.youtube.com/watch?v=kPvPCUykkdo",
    }),
    youtubeStory({
      description: "Complex TAVR case",
      patient_country: null,
      length: "5:49",
      youtube_link: "https://www.youtube.com/watch?v=gQSw8HYMQgk",
    }),
    youtubeStory({
      description: "Angioplasty patient story at Livasa",
      patient_country: null,
      length: "1:23",
      youtube_link: "https://www.youtube.com/watch?v=E7ifS92KMB8",
    }),
    youtubeStory({
      description: "Knee replacement after ten years of pain",
      patient_country: null,
      length: "1:20",
      youtube_link: "https://www.youtube.com/watch?v=CbHfi5wc-Lc",
    }),
    youtubeStory({
      description: "Total knee replacement patient",
      patient_country: null,
      length: "1:50",
      youtube_link: "https://www.youtube.com/watch?v=3v8gu4S_B7E",
    }),
    youtubeStory({
      description: "Knee replacement patient on the experience",
      patient_country: null,
      length: "2:08",
      youtube_link: "https://www.youtube.com/watch?v=llg8PUmduZg",
    }),
    youtubeStory({
      description: "Total hip replacement patient",
      patient_country: null,
      length: "2:23",
      youtube_link: "https://www.youtube.com/watch?v=Smjp8XCCCQo",
    }),
    youtubeStory({
      description: "Patient from the Czech Republic, hair transplant",
      patient_country: "Czech Republic",
      length: "3:05",
      youtube_link: "https://www.youtube.com/watch?v=7hTEelO7uSM",
    }),
    youtubeStory({
      description: "Patient from Wales, UK, knee treatment at Sohana",
      patient_country: "United Kingdom",
      length: "1:00",
      youtube_link: "https://www.youtube.com/watch?v=baXjUtIBilI",
    }),
    youtubeStory({
      description: "ACE Heart patient testimonial (8)",
      patient_country: null,
      length: "3:02",
      youtube_link: "https://www.youtube.com/watch?v=6Ic4FhW8Vis",
    }),
    youtubeStory({
      description: "ACE Heart patient testimonial (3)",
      patient_country: null,
      length: "1:13",
      youtube_link: "https://www.youtube.com/watch?v=8fhdIAZLq5Y",
    }),
    youtubeStory({
      description: "Patient from Chhattisgarh, heart muscle disease (HCM)",
      patient_country: "India",
      length: "2:32",
      youtube_link: "https://www.youtube.com/watch?v=Y_HBzwDwTi8",
    }),
    youtubeStory({
      description: "Eye patient testimonial",
      patient_country: null,
      length: "1:30",
      youtube_link: "https://www.youtube.com/watch?v=XsnnOtVnfeQ",
    }),
    youtubeStory({
      description: "Patient from London, root canal and crown",
      patient_country: "United Kingdom",
      length: "0:34",
      youtube_link: "https://www.youtube.com/watch?v=7f-1pz8_baI",
    }),
    youtubeStory({
      description: "Patient from Toronto, dental care",
      patient_country: "Canada",
      length: "1:21",
      youtube_link: "https://www.youtube.com/watch?v=YzUR5UcCXi4",
    }),
    {
      id: "icube-video-uk-02",
      treatment: "Dental Tourism & Implants",
      originCountry: "UK",
      originFlagCode: "gb",
      poster: {
        src: "/testimonials/posters/uk-02.jpg",
      },
      videoUrl: "/testimonials/videos/uk-02.mp4",
      videoDuration: "0:58",
    },
    {
      id: "icube-video-uk-01",
      treatment: "Smile Makeover & Crowns",
      originCountry: "UK",
      originFlagCode: "gb",
      poster: {
        src: "/testimonials/posters/uk-01.jpg",
      },
      videoUrl: "/testimonials/videos/uk-01.mp4",
      videoDuration: "1:07",
    },
    {
      id: "icube-video-can-01",
      treatment: "Dental Implants & RCT",
      originCountry: "Canada",
      originFlagCode: "ca",
      poster: {
        src: "/testimonials/posters/can-01.jpg",
      },
      videoUrl: "/testimonials/videos/can-01.mp4",
      videoDuration: "1:21",
    },
    {
      id: "icube-video-au-04",
      treatment: "Full Mouth Rehabilitation",
      originCountry: "Australia",
      originFlagCode: "au",
      poster: {
        src: "/testimonials/posters/v-04.jpg",
      },
      videoUrl: "/testimonials/videos/v-04.mp4",
      videoDuration: "0:54",
    },
    {
      id: "icube-video-us-02",
      treatment: "Cosmetic Smile Design",
      originCountry: "USA",
      originFlagCode: "us",
      poster: {
        src: "/testimonials/posters/v-02.jpg",
      },
      videoUrl: "/testimonials/videos/v-02.mp4",
      videoDuration: "0:21",
    },
    {
      id: "icube-video-us-01",
      treatment: "Dental Implants",
      originCountry: "USA",
      originFlagCode: "us",
      poster: {
        src: "/testimonials/posters/v-01.jpg",
      },
      videoUrl: "/testimonials/videos/v-01.mp4",
      videoDuration: "0:57",
    },
    {
      id: "icube-video-uk-05",
      treatment: "Single-Sitting RCT",
      originCountry: "UK",
      originFlagCode: "gb",
      poster: {
        src: "/testimonials/posters/v-05.jpg",
      },
      videoUrl: "/testimonials/videos/v-05.mp4",
      videoDuration: "0:34",
    },
    {
      id: "icube-video-in-07",
      treatment: "Comprehensive Care & RCT",
      originCountry: "India",
      originFlagCode: "in",
      poster: {
        src: "/testimonials/posters/v-07.jpg",
      },
      videoUrl: "/testimonials/videos/v-07.mp4",
      videoDuration: "1:05",
    },
    {
      id: "icube-video-in-03",
      treatment: "3 Dental Implants & RCT",
      originCountry: "India",
      originFlagCode: "in",
      poster: {
        src: "/testimonials/posters/v-03.jpg",
      },
      videoUrl: "/testimonials/videos/v-03.mp4",
      videoDuration: "0:15",
    },
    {
      id: "icube-video-in-08",
      treatment: "Single-Sitting RCT & Aligners",
      originCountry: "India",
      originFlagCode: "in",
      poster: {
        src: "/testimonials/posters/v-08.jpg",
      },
      videoUrl: "/testimonials/videos/v-08.mp4",
      videoDuration: "0:52",
    },
    {
      id: "icube-video-in-09",
      treatment: "RCT & Wisdom Tooth Restoration",
      originCountry: "India",
      originFlagCode: "in",
      poster: {
        src: "/testimonials/posters/v-09.jpg",
      },
      videoUrl: "/testimonials/videos/v-09.mp4",
      videoDuration: "0:37",
    },
  ],
};
