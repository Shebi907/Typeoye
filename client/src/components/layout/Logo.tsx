import React from 'react';
import typeoyeLogo from '../../assets/typeoye-logo-transparent.png';

interface LogoProps {
  /** Height of the logo mark in pixels (default 33). Width auto-scales to keep the original aspect ratio. */
  size?: number;
  /** Horizontal gap between the mark and the wordmark, in pixels (default 5). */
  gap?: number;
  wordmarkSize?: number;
  brandColors?: boolean;
  markSrc?: string;
}

/**
 * Shared Typeoye logo — transparent PNG mark + wordmark.
 * Used identically in the navbar and footer.
 *
 * Mark:       speech-bubble/audio-wave logo on a transparent background
 *             (typeoye-logo-transparent.png) — no box, no cropped square.
 * "Type":     white       #FFFFFF  bold
 * "oye":      lavender    #C7B8FF
 */
export function Logo({ size = 33, gap = 5, wordmarkSize, brandColors = false, markSrc = typeoyeLogo }: LogoProps) {
  // Render in rem so the mark and gap scale with the app's fluid root
  // font-size (identical below 1280px, scales up on wide monitors).
  const toRem = (px: number) => `${px / 16}rem`;

  return (
    <span className="flex items-center select-none" style={{ gap: toRem(gap) }}>
      {/* Transparent logo mark — height-based so the aspect ratio is preserved */}
      <img
        src={markSrc}
        alt="Typeoye"
        className="flex-shrink-0"
        style={{ height: toRem(size), width: 'auto', objectFit: 'contain', filter: markSrc === typeoyeLogo && !brandColors ? 'drop-shadow(0 1px 2px rgba(10, 20, 60, 0.4))' : undefined }}
      />

      {/* Wordmark */}
      <span className={`${wordmarkSize ? '' : 'text-lg'} font-bold leading-none`} style={wordmarkSize ? { fontSize: `${wordmarkSize}px` } : undefined}>
        <span style={{ color: brandColors ? '#000000' : '#ffffff' }}>Type</span>
        <span className={`logo-wordmark-oye${brandColors ? ' logo-wordmark-brand' : ''}`} style={{ color: brandColors ? '#1760FD' : '#C7B8FF' }}>oye</span>
      </span>
    </span>
  );
}
