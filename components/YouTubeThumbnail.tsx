'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { getYouTubeThumbnailUrl } from '@/lib/website/video';

interface YouTubeThumbnailProps {
  youtubeUrl: string;
  alt: string;
  sizes: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

/**
 * Renders a YouTube video's high-resolution poster thumbnail (`maxresdefault`)
 * and falls back automatically to `hqdefault` when HD artwork is unavailable.
 */
export const YouTubeThumbnail: React.FC<YouTubeThumbnailProps> = ({
  youtubeUrl,
  alt,
  sizes,
  className = 'object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none',
  loading,
}) => {
  const maxResUrl = getYouTubeThumbnailUrl(youtubeUrl, 'maxresdefault');
  const hqUrl = getYouTubeThumbnailUrl(youtubeUrl, 'hqdefault');
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  const activeSrc = fallbackUrl ?? maxResUrl ?? hqUrl;
  if (!activeSrc) return null;

  return (
    <Image
      src={activeSrc}
      alt={alt}
      fill
      unoptimized
      loading={loading}
      draggable={false}
      onError={() => {
        if (hqUrl && activeSrc !== hqUrl) {
          setFallbackUrl(hqUrl);
        }
      }}
      onLoad={(event) => {
        // YouTube returns a 120x90 grey placeholder when maxresdefault is unavailable.
        if (
          hqUrl &&
          activeSrc !== hqUrl &&
          event.currentTarget.naturalWidth > 0 &&
          event.currentTarget.naturalWidth <= 120
        ) {
          setFallbackUrl(hqUrl);
        }
      }}
      className={className}
      sizes={sizes}
    />
  );
};
