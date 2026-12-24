import React from 'react';

interface CountryFlagProps {
  code?: string;
  market?: string;
  className?: string;
}

// Precomputed integer coordinates for India's Ashoka Chakra (24 spokes) to guarantee 100% deterministic SSR/CSR hydration
const ASHOKA_CHAKRA_SPOKES = [
  { deg: 0, x2: 525, y2: 300 },
  { deg: 15, x2: 522, y2: 319 },
  { deg: 30, x2: 515, y2: 338 },
  { deg: 45, x2: 503, y2: 353 },
  { deg: 60, x2: 488, y2: 365 },
  { deg: 75, x2: 469, y2: 372 },
  { deg: 90, x2: 450, y2: 375 },
  { deg: 105, x2: 431, y2: 372 },
  { deg: 120, x2: 413, y2: 365 },
  { deg: 135, x2: 397, y2: 353 },
  { deg: 150, x2: 385, y2: 338 },
  { deg: 165, x2: 378, y2: 319 },
  { deg: 180, x2: 375, y2: 300 },
  { deg: 195, x2: 378, y2: 281 },
  { deg: 210, x2: 385, y2: 263 },
  { deg: 225, x2: 397, y2: 247 },
  { deg: 240, x2: 412, y2: 235 },
  { deg: 255, x2: 431, y2: 228 },
  { deg: 270, x2: 450, y2: 225 },
  { deg: 285, x2: 469, y2: 228 },
  { deg: 300, x2: 488, y2: 235 },
  { deg: 315, x2: 503, y2: 247 },
  { deg: 330, x2: 515, y2: 262 },
  { deg: 345, x2: 522, y2: 281 },
];

const FRAME_CLASS =
  'relative inline-flex items-center justify-center w-[22px] h-[15px] sm:w-[24px] sm:h-[16px] rounded-[3px] overflow-hidden border border-black/15 shadow-[0_1px_2px_rgba(0,0,0,0.12)] flex-shrink-0 align-middle';

function FlagFrame({
  title,
  className = '',
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`${FRAME_CLASS} ${className}`} title={title}>
      {children}
    </span>
  );
}

export const CountryFlag: React.FC<CountryFlagProps> = ({ code = '', market = '', className = '' }) => {
  const c = code.toUpperCase().trim();
  const m = market.toLowerCase().trim();

  if (c === 'GB' || m === 'uk') {
    return (
      <FlagFrame title="UK" className={className}>
        <svg viewBox="0 0 60 30" className="w-full h-full block">
          <defs>
            <clipPath id="uk-flag-saltire">
              <path d="M30 15h30v15z m0 0v15h-30z m0 0h-30v-15z m0 0v-15h30z" />
            </clipPath>
          </defs>
          <rect width="60" height="30" fill="#012169" />
          <path d="M0 0l60 30m0-30L0 30" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M0 0l60 30m0-30L0 30" clipPath="url(#uk-flag-saltire)" stroke="#C8102E" strokeWidth="4" />
          <path d="M30 0v30M0 15h60" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'SA' || m === 'saudi arabia') {
    return (
      <FlagFrame title="Saudi Arabia" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="900" height="600" fill="#006C35" />
          <g fill="#FFFFFF">
            <path d="M260 270c10-18 28-26 48-22 18 4 28 18 36 34 14-22 34-36 60-32 24 4 36 22 42 42 16-24 40-34 68-28 26 6 36 26 42 48 18-20 42-28 68-22 22 6 32 24 38 42h-30c-4-12-10-22-22-25-14-3-26 2-34 14-4 6-6 13-8 21h-28c-2-12-6-24-16-31-12-8-26-6-36 4-6 6-8 15-10 27h-28c-2-14-8-26-20-33-14-8-28-5-38 6-6 7-8 16-10 27h-28c-2-12-6-22-16-29-12-8-24-5-32 4-6 7-8 15-10 25h-32c0-16 4-32 18-45z" opacity="0.95" />
            <path d="M250 362h360v12H250z" />
            <polygon points="610,358 660,368 610,378" />
            <rect x="235" y="354" width="15" height="28" rx="3" />
            <circle cx="225" cy="368" r="7" />
          </g>
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'EG' || m === 'egypt') {
    return (
      <FlagFrame title="Egypt" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="900" height="200" fill="#C8102E" />
          <rect y="200" width="900" height="200" fill="#FFFFFF" />
          <rect y="400" width="900" height="200" fill="#000000" />
          <path d="M430 260 h40 v40 h-40 z M420 310 h60 v15 h-60 z" fill="#C09A3E" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'BD' || m === 'bangladesh') {
    return (
      <FlagFrame title="Bangladesh" className={className}>
        <svg viewBox="0 0 1000 600" className="w-full h-full block">
          <rect width="1000" height="600" fill="#006a4e" />
          <circle cx="450" cy="300" r="200" fill="#f42a41" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'IQ' || m === 'iraq') {
    return (
      <FlagFrame title="Iraq" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="900" height="200" fill="#ce1126" />
          <rect y="200" width="900" height="200" fill="#ffffff" />
          <rect y="400" width="900" height="200" fill="#000000" />
          <path d="M380 270 h140 v60 h-140 z" fill="#007a3d" opacity="0.9" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'US' || m === 'usa') {
    return (
      <FlagFrame title="USA" className={className}>
        <svg viewBox="0 0 741 390" className="w-full h-full block">
          <rect width="741" height="390" fill="#B22234" />
          <path d="M0 30h741M0 90h741M0 150h741M0 210h741M0 270h741M0 330h741" stroke="#FFFFFF" strokeWidth="30" />
          <rect width="296.4" height="210" fill="#3C3B6E" />
          <g fill="#FFFFFF">
            <circle cx="49" cy="35" r="9" />
            <circle cx="98" cy="35" r="9" />
            <circle cx="148" cy="35" r="9" />
            <circle cx="197" cy="35" r="9" />
            <circle cx="247" cy="35" r="9" />
            <circle cx="74" cy="70" r="9" />
            <circle cx="123" cy="70" r="9" />
            <circle cx="173" cy="70" r="9" />
            <circle cx="222" cy="70" r="9" />
            <circle cx="49" cy="105" r="9" />
            <circle cx="98" cy="105" r="9" />
            <circle cx="148" cy="105" r="9" />
            <circle cx="197" cy="105" r="9" />
            <circle cx="247" cy="105" r="9" />
            <circle cx="74" cy="140" r="9" />
            <circle cx="123" cy="140" r="9" />
            <circle cx="173" cy="140" r="9" />
            <circle cx="222" cy="140" r="9" />
            <circle cx="49" cy="175" r="9" />
            <circle cx="98" cy="175" r="9" />
            <circle cx="148" cy="175" r="9" />
            <circle cx="197" cy="175" r="9" />
            <circle cx="247" cy="175" r="9" />
          </g>
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'CA' || m === 'canada') {
    return (
      <FlagFrame title="Canada" className={className}>
        <svg viewBox="0 0 1000 500" className="w-full h-full block">
          <rect width="250" height="500" fill="#D80621" />
          <rect x="250" width="500" height="500" fill="#FFFFFF" />
          <rect x="750" width="250" height="500" fill="#D80621" />
          <path d="M500 95 l18 45 42 -12 -12 40 45 10 -30 35 30 18 -55 10 2 20 -35 -15 -5 54 h-10 l-5 -54 -35 15 2 -20 -55 -10 30 -18 -30 -35 45 -10 -12 -40 42 12 z" fill="#D80621" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'AU' || m === 'australia') {
    return (
      <FlagFrame title="Australia" className={className}>
        <svg viewBox="0 0 1200 600" className="w-full h-full block">
          <rect width="1200" height="600" fill="#00008B" />
          <g transform="scale(0.5)">
            <rect width="600" height="300" fill="#012169" />
            <path d="M0 0l600 300m0-300L0 300" stroke="#FFFFFF" strokeWidth="60" />
            <path d="M0 0l600 300m0-300L0 300" stroke="#C8102E" strokeWidth="40" />
            <path d="M300 0v300M0 150h600" stroke="#FFFFFF" strokeWidth="100" />
            <path d="M300 0v300M0 150h600" stroke="#C8102E" strokeWidth="60" />
          </g>
          <g fill="#FFFFFF">
            <circle cx="300" cy="450" r="55" />
            <circle cx="900" cy="150" r="22" />
            <circle cx="1020" cy="240" r="22" />
            <circle cx="900" cy="400" r="22" />
            <circle cx="780" cy="280" r="22" />
            <circle cx="960" cy="310" r="14" />
          </g>
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'IN' || m === 'india') {
    return (
      <FlagFrame title="India" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="900" height="200" fill="#FF9933" />
          <rect y="200" width="900" height="200" fill="#FFFFFF" />
          <rect y="400" width="900" height="200" fill="#138808" />
          <circle cx="450" cy="300" r="75" fill="none" stroke="#000080" strokeWidth="12" />
          <circle cx="450" cy="300" r="15" fill="#000080" />
          {ASHOKA_CHAKRA_SPOKES.map((spoke) => (
            <line
              key={spoke.deg}
              x1="450"
              y1="300"
              x2={spoke.x2}
              y2={spoke.y2}
              stroke="#000080"
              strokeWidth="4"
            />
          ))}
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'GN' || m === 'guinea') {
    return (
      <FlagFrame title="Guinea" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="300" height="600" fill="#CE1126" />
          <rect x="300" width="300" height="600" fill="#FCD116" />
          <rect x="600" width="300" height="600" fill="#009460" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'AE' || m === 'united arab emirates' || m === 'uae') {
    return (
      <FlagFrame title="United Arab Emirates" className={className}>
        <svg viewBox="0 0 1200 600" className="w-full h-full block">
          <rect width="1200" height="200" fill="#00732F" />
          <rect y="200" width="1200" height="200" fill="#FFFFFF" />
          <rect y="400" width="1200" height="200" fill="#000000" />
          <rect width="300" height="600" fill="#FF0000" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'CZ' || m === 'czech republic') {
    return (
      <FlagFrame title="Czech Republic" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="900" height="300" fill="#FFFFFF" />
          <rect y="300" width="900" height="300" fill="#D7141A" />
          <polygon points="0,0 450,300 0,600" fill="#11457E" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'ET' || m === 'ethiopia') {
    return (
      <FlagFrame title="Ethiopia" className={className}>
        <svg viewBox="0 0 1200 600" className="w-full h-full block">
          <rect width="1200" height="200" fill="#078930" />
          <rect y="200" width="1200" height="200" fill="#FCDD09" />
          <rect y="400" width="1200" height="200" fill="#DA121A" />
          <circle cx="600" cy="300" r="140" fill="#0F47AF" />
          <polygon
            points="600,195 628,275 712,275 644,325 670,405 600,356 530,405 556,325 488,275 572,275"
            fill="none"
            stroke="#FCDD09"
            strokeWidth="16"
          />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'LR' || m === 'liberia') {
    return (
      <FlagFrame title="Liberia" className={className}>
        <svg viewBox="0 0 1045 550" className="w-full h-full block">
          <rect width="1045" height="550" fill="#FFFFFF" />
          <path d="M0 25h1045M0 125h1045M0 225h1045M0 325h1045M0 425h1045M0 525h1045" stroke="#BF0A30" strokeWidth="50" />
          <rect width="250" height="250" fill="#002868" />
          <polygon points="125,55 142,107 197,107 152,140 169,192 125,160 81,192 98,140 53,107 108,107" fill="#FFFFFF" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'SS' || m === 'south sudan') {
    return (
      <FlagFrame title="South Sudan" className={className}>
        <svg viewBox="0 0 1200 600" className="w-full h-full block">
          <rect width="1200" height="180" fill="#000000" />
          <rect y="180" width="1200" height="30" fill="#FFFFFF" />
          <rect y="210" width="1200" height="180" fill="#DA121A" />
          <rect y="390" width="1200" height="30" fill="#FFFFFF" />
          <rect y="420" width="1200" height="180" fill="#078930" />
          <polygon points="0,0 520,300 0,600" fill="#0F47AF" />
          <polygon points="195,215 218,280 285,280 232,320 252,385 195,345 138,385 158,320 105,280 172,280" fill="#FCDD09" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'ZW' || m === 'zimbabwe') {
    return (
      <FlagFrame title="Zimbabwe" className={className}>
        <svg viewBox="0 0 1400 700" className="w-full h-full block">
          <rect width="1400" height="100" fill="#006400" />
          <rect y="100" width="1400" height="100" fill="#FFD200" />
          <rect y="200" width="1400" height="100" fill="#D40000" />
          <rect y="300" width="1400" height="100" fill="#000000" />
          <rect y="400" width="1400" height="100" fill="#D40000" />
          <rect y="500" width="1400" height="100" fill="#FFD200" />
          <rect y="600" width="1400" height="100" fill="#006400" />
          <polygon points="0,0 470,350 0,700" fill="#FFFFFF" stroke="#000000" strokeWidth="26" />
          <polygon points="175,245 202,322 282,322 218,370 242,445 175,400 108,445 132,370 68,322 148,322" fill="#D40000" />
        </svg>
      </FlagFrame>
    );
  }

  if (c === 'AF' || m === 'afghanistan') {
    return (
      <FlagFrame title="Afghanistan" className={className}>
        <svg viewBox="0 0 900 600" className="w-full h-full block">
          <rect width="300" height="600" fill="#000000" />
          <rect x="300" width="300" height="600" fill="#D32011" />
          <rect x="600" width="300" height="600" fill="#007A36" />
          <circle cx="450" cy="300" r="65" fill="none" stroke="#FFFFFF" strokeWidth="14" opacity="0.9" />
        </svg>
      </FlagFrame>
    );
  }

  return (
    <FlagFrame title="Global" className={`bg-sky-700 text-white ${className}`}>
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    </FlagFrame>
  );
};
