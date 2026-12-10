import React from 'react';

export type MascotMood = 'happy' | 'curious' | 'celebrating' | 'listening' | 'encouraging';

interface LaleMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Lale — expressive coral flower/tulip companion inspired by the Aptivo reference aesthetic.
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
      aria-label="Dodo, jouw Turkse taalmaatje"
    >
      {/* Cute 5-petal coral blossom silhouette with bold ink outline */}
      <g>
        <circle cx="60" cy="30" r="22" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
        <circle cx="88" cy="49" r="22" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
        <circle cx="77" cy="83" r="22" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
        <circle cx="43" cy="83" r="22" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
        <circle cx="32" cy="49" r="22" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
        {/* Inner fill to merge petals seamlessly */}
        <circle cx="60" cy="60" r="34" fill="#FF7862" />
      </g>

      {/* Soft rosy cheeks */}
      <ellipse cx="38" cy="67" rx="5.5" ry="3.2" fill="#FF4D4D" opacity="0.35" />
      <ellipse cx="82" cy="67" rx="5.5" ry="3.2" fill="#FF4D4D" opacity="0.35" />

      {/* Big expressive eyes */}
      <g>
        {/* Left eye */}
        <ellipse cx="48" cy="57" rx="9.5" ry="11.5" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="2.6" />
        <circle
          cx={mood === 'curious' ? 50 : 49}
          cy={mood === 'celebrating' ? 55 : 58}
          r="5.2"
          fill="#1F1E1C"
        />
        <circle cx="47" cy="54.5" r="2" fill="#FFFFFF" />

        {/* Right eye */}
        <ellipse cx="72" cy="57" rx="9.5" ry="11.5" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="2.6" />
        <circle
          cx={mood === 'curious' ? 74 : 71}
          cy={mood === 'celebrating' ? 55 : 58}
          r="5.2"
          fill="#1F1E1C"
        />
        <circle cx="69" cy="54.5" r="2" fill="#FFFFFF" />

        {/* Cute eyelashes */}
        <path d="M41 46 L39 42" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
        <path d="M48 44 L48 40" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
        <path d="M72 44 L72 40" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
        <path d="M79 46 L81 42" stroke="#1F1E1C" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Expressive mouth */}
      {mood === 'celebrating' ? (
        <path
          d="M52 71 Q60 82 68 71 Z"
          fill="#1F1E1C"
          stroke="#1F1E1C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ) : mood === 'listening' ? (
        <circle cx="60" cy="74" r="4.5" fill="#1F1E1C" />
      ) : mood === 'curious' ? (
        <path
          d="M54 73 Q60 76 66 72"
          stroke="#1F1E1C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M53 71 Q60 78 67 71"
          stroke="#1F1E1C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}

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
