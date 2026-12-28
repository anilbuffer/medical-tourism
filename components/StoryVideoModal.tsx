'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { getYouTubeEmbedUrl, isDirectVideoUrl } from '@/lib/website/video';
import { CountryFlag } from './CountryFlag';

export interface ActiveStoryVideo {
  url: string;
  title: string;
  originCountry?: string | null;
  originFlagCode?: string | null;
}

interface StoryVideoModalProps {
  video: ActiveStoryVideo | null;
  onClose: () => void;
}

/**
 * Shared video modal player supporting both direct portrait MP4 testimonials
 * and widescreen YouTube embeds, used on both the homepage carousel and `/testimonials`.
 */
export const StoryVideoModal: React.FC<StoryVideoModalProps> = ({ video, onClose }) => {
  useEffect(() => {
    if (!video) return;

    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      html.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [video, onClose]);

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`relative w-full ${
              isDirectVideoUrl(video.url) ? 'max-w-md sm:max-w-lg' : 'max-w-4xl'
            } bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/20`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-zinc-900 border-b border-zinc-800 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                {video.originCountry && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs font-semibold shrink-0">
                    {video.originFlagCode && <CountryFlag code={video.originFlagCode} />}
                    <span>{video.originCountry}</span>
                  </span>
                )}
                <span className="text-sm font-bold truncate">{video.title}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                aria-label="Close video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isDirectVideoUrl(video.url) ? (
              <div className="relative w-full bg-black flex items-center justify-center p-0">
                <video
                  src={video.url}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[75vh] object-contain bg-black"
                />
              </div>
            ) : (
              <div className="relative pt-[56.25%] w-full bg-zinc-950">
                <iframe
                  src={getYouTubeEmbedUrl(video.url)}
                  title={video.title}
                  className="absolute inset-0 w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
