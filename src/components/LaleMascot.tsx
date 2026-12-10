import React from 'react';

export type MascotMood = 'happy' | 'curious' | 'celebrating' | 'listening' | 'encouraging';

interface LaleMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Dodo — expressive coral dodo-head mascot & logo in the signature warm coral/cream/ink palette.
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
      aria-label="Dodo logo en taalmaatje"
    >
      {/* Iconic playful 3-feather Dodo tuft on top */}
      <path
        d="M52 24 C45 10, 35 12, 41 25"
        fill="#FF7862"
        stroke="#1F1E1C"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M60 22 C58 6, 69 5, 67 22"
        fill="#FF7862"
        stroke="#1F1E1C"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M68 25 C77 12, 86 17, 75 29"
        fill="#FF7862"
        stroke="#1F1E1C"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Fluffy neck / collar base */}
      <path
        d="M36 86 C36 101, 84 101, 84 86"
        fill="#FF9E8A"
        stroke="#1F1E1C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Round friendly Dodo head in signature coral #FF7862 */}
      <ellipse
        cx="56"
        cy="60"
        rx="34"
        ry="33"
        fill="#FF7862"
        stroke="#1F1E1C"
        strokeWidth="3.2"
      />

      {/* Soft lighter coral facial mask (classic dodo face contour) */}
      <path
        d="M35 61 C35 44, 52 38, 68 44 C78 48, 84 57, 83 68 C82 80, 68 87, 54 87 C41 87, 35 76, 35 61 Z"
        fill="#FF9E8A"
        opacity="0.55"
      />

      {/* Soft rosy cheek */}
      <ellipse cx="42" cy="70" rx="6" ry="3.6" fill="#FF4D4D" opacity="0.38" />

      {/* Big expressive eyes (matching the original mascot personality!) */}
      <g>
        {/* Left eye */}
        <ellipse
          cx="45"
          cy="54"
          rx="9"
          ry="11"
          fill="#FFFFFF"
          stroke="#1F1E1C"
          strokeWidth="2.6"
        />
        <circle
          cx={mood === 'curious' ? 47.5 : 46.5}
          cy={mood === 'celebrating' ? 51.5 : 54.5}
          r="5"
          fill="#1F1E1C"
        />
        <circle cx="44.5" cy="51.2" r="2" fill="#FFFFFF" />

        {/* Right eye */}
        <ellipse
          cx="66"
          cy="54"
          rx="9"
          ry="11"
          fill="#FFFFFF"
          stroke="#1F1E1C"
          strokeWidth="2.6"
        />
        <circle
          cx={mood === 'curious' ? 68.5 : 67.5}
          cy={mood === 'celebrating' ? 51.5 : 54.5}
          r="5"
          fill="#1F1E1C"
        />
        <circle cx="65.5" cy="51.2" r="2" fill="#FFFFFF" />

        {/* Cute eyelashes */}
        <path d="M38 43 L36 39" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
        <path d="M45 41 L45 37" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
        <path d="M66 41 L66 37" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
        <path d="M73 43 L75 39" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Signature curved Dodo beak (warm pastel yellow #FFD466 with hooked tip!) */}
      <g>
        {/* Lower beak when celebrating / talking */}
        {(isCelebrating || isListening) && (
          <path
            d="M66 73 C77 73, 86 76, 89 81 C80 86, 68 84, 62 77 Z"
            fill="#F3C14B"
            stroke="#1F1E1C"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        )}

        {/* Main upper curved Dodo beak */}
        <path
          d="M59 64 C68 58, 92 57, 102 67 C106 71, 106 79, 98 82 C95 83, 94 78, 91 76 C83 74, 71 76, 60 73 C56 72, 55 67, 59 64 Z"
          fill="#FFD466"
          stroke="#1F1E1C"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Beak ridge highlight + iconic dodo hooked-tip band */}
        <path
          d="M88 61 C95 62, 100 66, 102 71 C98 73, 94 72, 91 69"
          fill="#FF9E8A"
          opacity="0.55"
        />
        <path
          d="M88 61 C92 65, 92 71, 89 75"
          stroke="#1F1E1C"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Cute nostril dot */}
        <circle cx="75" cy="65" r="2.1" fill="#1F1E1C" />

        {/* Friendly smile line along beak */}
        <path
          d={
            mood === 'curious'
              ? 'M62 71 Q74 73 84 70'
              : 'M61 70 Q73 75 86 71'
          }
          stroke="#1F1E1C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>

      {/* Sparkles when celebrating */}
      {isCelebrating && (
        <g fill="#FFD466" stroke="#1F1E1C" strokeWidth="1.5">
          <path d="M16 24 L19 16 L22 24 L30 27 L22 30 L19 38 L16 30 L8 27 Z" />
          <path d="M98 18 L100 12 L102 18 L108 20 L102 22 L100 28 L98 22 L92 20 Z" />
        </g>
      )}
    </svg>
  );
};
