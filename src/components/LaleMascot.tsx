import React from 'react';

export type MascotMood = 'happy' | 'curious' | 'celebrating' | 'listening' | 'encouraging';

interface LaleMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Dodo — minimalist side-profile Dodo head logo with a tiny top hat,
 * bold uniform ink strokes (#1F1E1C), and warm coral (#FF7862) / cream palette.
 */
export const LaleMascot: React.FC<LaleMascotProps> = ({
  mood = 'happy',
  size = 84,
  className = '',
}) => {
  const isListening = mood === 'listening';
  const isCelebrating = mood === 'celebrating';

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
      {/* Cute tilted mini top hat on the back of the head */}
      <g transform={isCelebrating ? 'translate(0, -4) rotate(-36 39 32)' : 'rotate(-36 39 32)'}>
        {/* Hat crown */}
        <rect
          x="29"
          y="14"
          width="20"
          height="17"
          rx="3"
          fill="#1F1E1C"
        />
        {/* Subtle glossy highlight stripe on hat */}
        <rect
          x="33"
          y="17"
          width="3.2"
          height="10"
          rx="1.6"
          fill="#FFFFFF"
          opacity="0.22"
        />
        {/* Hat brim */}
        <rect
          x="23"
          y="29"
          width="32"
          height="5"
          rx="2.5"
          fill="#1F1E1C"
        />
      </g>

      {/* Main Dodo head & neck silhouette (clean side profile facing right, coral #FF7862) */}
      <path
        d="M36 98
           C34 86, 40 77, 36 69
           C28 60, 27 44, 37 35
           C48 25, 66 26, 75 37
           C79 42, 81 47, 86 48
           C96 47, 108 53, 107 66
           C106 78, 94 84, 84 79
           C79 76, 76 72, 71 73
           C66 74, 65 82, 70 91
           C72 95, 73 98, 73 98
           Z"
        fill="#FF7862"
        stroke="#1F1E1C"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle coral shadow curve under the neck */}
      <path
        d="M44 94 C44 84, 48 77, 45 71"
        stroke="#E45F4A"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Iconic continuous Dodo face mask + bulbous beak in warm light peach/cream */}
      <path
        d="M57 38
           C46 38, 40 47, 42 57
           C44 65, 53 69, 62 67
           C68 66, 74 66, 79 71
           C85 78, 97 79, 101 69
           C104 60, 96 51, 86 52
           C79 53, 74 49, 71 44
           C67 39, 62 38, 57 38 Z"
        fill="#FFE7E1"
        stroke="#1F1E1C"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft glossy white highlight dot on the rounded beak tip (matching the reference!) */}
      <ellipse
        cx="93.5"
        cy="61"
        rx="4"
        ry="2.6"
        transform="rotate(20 93.5 61)"
        fill="#FFFFFF"
        opacity="0.88"
      />

      {/* Minimalist expressive dot eye */}
      {isCelebrating ? (
        <path
          d="M52 53 Q57 47 62 53"
          stroke="#1F1E1C"
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <circle
          cx={mood === 'curious' ? 58.5 : 56.5}
          cy={mood === 'curious' ? 51.5 : 52.5}
          r="4.2"
          fill="#1F1E1C"
        />
      )}

      {/* Sparkles when celebrating */}
      {isCelebrating && (
        <g fill="#FFD466" stroke="#1F1E1C" strokeWidth="1.6">
          <path d="M16 32 L18.5 25 L21 32 L28 34.5 L21 37 L18.5 44 L16 37 L9 34.5 Z" />
          <path d="M98 22 L100 16 L102 22 L108 24 L102 26 L100 32 L98 26 L92 24 Z" />
        </g>
      )}
    </svg>
  );
};
