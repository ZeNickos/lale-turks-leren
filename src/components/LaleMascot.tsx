import React, { useId } from 'react';

export type MascotMood = 'happy' | 'curious' | 'celebrating' | 'listening' | 'encouraging';

interface LaleMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Dodo — playful hand-cut paper / risograph ink silhouette Dodo bird
 * with a tiny tilted top hat, signature oversized yellow-ringed expressive eye,
 * organic slightly messy edges, and lively CSS animations per mood.
 */
export const LaleMascot: React.FC<LaleMascotProps> = ({
  mood = 'happy',
  size = 84,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const roughFilterId = `dodo-paper-${uid}`;

  const isListening = mood === 'listening';
  const isCelebrating = mood === 'celebrating';
  const isCurious = mood === 'curious';

  const moodClass = isCelebrating
    ? 'dodo-anim-celebrate'
    : isListening
    ? 'dodo-anim-listen'
    : isCurious
    ? 'dodo-anim-curious'
    : 'dodo-anim-idle';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`lale-mascot dodo-paper-mascot ${moodClass} ${className}`}
      aria-label="Dodo mascotte"
    >
      <defs>
        {/* Subtle hand-cut paper / ink-stamp edge texture (works cleanly at all sizes) */}
        <filter id={roughFilterId} x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.065"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="2.4"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      <g className="dodo-body-group" filter={`url(#${roughFilterId})`}>
        {/* Little sketchy ink feet (left & right — subtle step/hop animation) */}
        <g className="dodo-feet-group" stroke="#1B1A18" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
          {/* Back leg */}
          <path d="M 46 95 L 43 108 M 36 109 L 43 108 L 49 111" />
          {/* Front leg */}
          <path d="M 64 95 L 66 108 M 59 110 L 66 108 L 74 109" />
        </g>

        {/* Hand-cut matte black ink Dodo silhouette:
            plump rounded body + fluffy little tail tuft on left + curved bulbous Dodo beak on right */}
        <path
          d="M 27 82
             C 22 77, 17 75, 19 69
             C 21 65, 26 67, 29 66
             C 27 57, 32 45, 38 35
             C 44 25, 58 21, 70 27
             C 78 31, 82 37, 89 39
             C 99 41, 108 46, 106 56
             C 104 64, 96 67, 88 63
             C 82 60, 79 62, 79 71
             C 79 84, 72 95, 56 97
             C 40 99, 30 92, 27 82 Z"
          fill="#1B1A18"
        />

        {/* Subtle dry-brush paper speckles on the belly for authentic print feel */}
        <g fill="#F3EFE6" opacity="0.22">
          <circle cx="40" cy="72" r="1.5" />
          <circle cx="46" cy="79" r="1.2" />
          <circle cx="36" cy="78" r="1.1" />
          <circle cx="52" cy="85" r="1.3" />
          <circle cx="43" cy="65" r="1.0" />
          <circle cx="62" cy="78" r="1.1" />
        </g>

        {/* Signature tiny tilted paper top hat on the crown of the Dodo's head */}
        <g className="dodo-hat-group">
          <path
            d="M 34 29 L 61 19 L 63 23 L 36 33 Z"
            fill="#1B1A18"
          />
          <path
            d="M 38 26 L 34 11 L 52 5 L 57 20 Z"
            fill="#1B1A18"
          />
          {/* Thin warm yellow ribbon band on the hat (ties into the 2-color palette!) */}
          <path
            d="M 37.5 23.5 L 55.8 17.2 L 56.8 20.2 L 38.5 26.5 Z"
            fill="#FFD466"
          />
        </g>

        {/* Signature oversized quirky paper-cut eye (warm yellow outer ring + cream white + ink pupil) */}
        <g className="dodo-eye-group">
          <circle cx="65" cy="45" r="13.5" fill="#FFD466" />
          <circle cx="65.4" cy="44.8" r="9.8" fill="#FFFDF7" />
          {isCelebrating ? (
            <path
              d="M 59.5 46 Q 65.5 39.5 71.5 46"
              stroke="#1B1A18"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <circle
              cx={isCurious ? 68 : isListening ? 67.5 : 66.8}
              cy={isCurious ? 42.5 : 44.5}
              r={isListening ? 5.2 : 4.6}
              fill="#1B1A18"
            />
          )}
        </g>
      </g>

      {/* Playful hand-drawn accents when celebrating or listening */}
      {isCelebrating && (
        <g className="dodo-sparkles" fill="#FFD466" stroke="#1B1A18" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M 14 34 L 16.5 27 L 19 34 L 25 36.5 L 19 39 L 16.5 45 L 14 39 L 8 36.5 Z" />
          <path d="M 96 18 L 98 12 L 100 18 L 105 20 L 100 22 L 98 27 L 96 22 L 91 20 Z" />
        </g>
      )}

      {isListening && (
        <g stroke="#FF7862" strokeWidth="3.2" strokeLinecap="round" fill="none" className="dodo-sound-waves">
          <path d="M 109 42 Q 114 50 109 58" />
          <path d="M 114 37 Q 120 50 114 63" opacity="0.65" />
        </g>
      )}
    </svg>
  );
};
