import React, { useId } from 'react';

export type MascotMood = 'happy' | 'curious' | 'celebrating' | 'listening' | 'encouraging';

interface LaleMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Dodo — clean minimalist side-profile Dodo head logo with a single continuous outer line,
 * tiny tilted top hat, and warm coral (#FF7862) / peach-cream (#FFE7E1) palette.
 */
export const LaleMascot: React.FC<LaleMascotProps> = ({
  mood = 'happy',
  size = 84,
  className = '',
}) => {
  const clipId = useId();
  const isListening = mood === 'listening';
  const isCelebrating = mood === 'celebrating';

  // Single continuous outer silhouette of head, neck, and bulbous Dodo beak (fills viewBox generously!)
  const headPath = `
    M 33 108
    C 32 95, 39 84, 32 74
    C 21 62, 22 41, 35 30
    C 49 18, 70 21, 79 36
    C 83 43, 86 46, 94 46
    C 107 46, 115 55, 113 69
    C 111 83, 97 89, 86 82
    C 80 78, 76 74, 71 76
    C 65 78, 66 89, 73 102
    C 76 107, 76 110, 72 111
    C 58 114, 42 112, 33 108 Z
  `;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`lale-mascot ${isListening ? 'mascot-pulse' : ''} ${
        isCelebrating ? 'mascot-bounce' : ''
      } ${className}`}
      aria-label="Dodo logo"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={headPath} />
        </clipPath>
      </defs>

      {/* Cute tilted mini top hat on the back of the head */}
      <g transform={isCelebrating ? 'translate(0, -4) rotate(-36 33 28)' : 'rotate(-36 33 28)'}>
        <rect x="21" y="7" width="24" height="20" rx="3.5" fill="#1F1E1C" />
        <rect x="26" y="10.5" width="3.8" height="12" rx="1.9" fill="#FFFFFF" opacity="0.24" />
        <rect x="14" y="25" width="38" height="5.8" rx="2.9" fill="#1F1E1C" />
      </g>

      {/* 1. Base coral fill (no stroke here — avoids double borders!) */}
      <path d={headPath} fill="#FF7862" />

      {/* 2. Continuous light peach face + beak clipped cleanly inside the head, with ONE clean dividing line */}
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M 60 32
             C 45 32, 38 44, 41 58
             C 44 70, 56 75, 68 72
             C 77 70, 82 77, 92 86
             L 120 88
             L 120 38
             L 78 32 Z"
          fill="#FFE7E1"
          stroke="#1F1E1C"
          strokeWidth="5.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Soft white glossy highlight dot on the rounded beak tip */}
        <ellipse
          cx="100"
          cy="61"
          rx="4.6"
          ry="2.9"
          transform="rotate(18 100 61)"
          fill="#FFFFFF"
          opacity="0.9"
        />
      </g>

      {/* 3. Single continuous outer ink outline around the entire Dodo head & beak */}
      <path
        d={headPath}
        fill="none"
        stroke="#1F1E1C"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Minimalist expressive dot eye */}
      {isCelebrating ? (
        <path
          d="M52 53 Q58 46 64 53"
          stroke="#1F1E1C"
          strokeWidth="4.6"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <circle
          cx={mood === 'curious' ? 60 : 57.5}
          cy={mood === 'curious' ? 51 : 52.5}
          r="4.8"
          fill="#1F1E1C"
        />
      )}

      {/* Sparkles when celebrating */}
      {isCelebrating && (
        <g fill="#FFD466" stroke="#1F1E1C" strokeWidth="1.6">
          <path d="M12 36 L14.5 29 L17 36 L24 38.5 L17 41 L14.5 48 L12 41 L5 38.5 Z" />
          <path d="M102 18 L104 12 L106 18 L112 20 L106 22 L104 28 L102 22 L96 20 Z" />
        </g>
      )}
    </svg>
  );
};
