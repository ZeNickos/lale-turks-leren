import React from 'react';

export type MascotMood = 'happy' | 'curious' | 'celebrating' | 'listening' | 'encouraging';

interface LaleMascotProps {
  mood?: MascotMood;
  size?: number;
  animate?: boolean;
  className?: string;
}

/**
 * Dodo — razor-sharp pure-vector hand-cut paper / risograph ink Dodo silhouette
 * (zero raster SVG filters, so it stays 100% crisp on both 1x laptops and Retina displays!).
 * Features organic slightly imperfect cut-paper contours, tiny tilted top hat with yellow band,
 * and signature oversized yellow-ringed expressive eye.
 */
export const LaleMascot: React.FC<LaleMascotProps> = ({
  mood = 'happy',
  size = 84,
  animate = true,
  className = '',
}) => {
  const isListening = mood === 'listening';
  const isCelebrating = mood === 'celebrating';
  const isCurious = mood === 'curious';

  const moodClass = !animate
    ? 'dodo-anim-static'
    : isCelebrating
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
      viewBox="12 2 100 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="geometricPrecision"
      className={`lale-mascot dodo-paper-mascot ${moodClass} ${className}`}
      aria-label="Dodo mascotte"
    >
      <g className="dodo-body-group">
        {/* Hand-cut sketchy ink feet */}
        <g
          className="dodo-feet-group"
          stroke="#1B1A18"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 46 93 L 44.5 107.5 M 37.5 108.5 L 44.5 107.5 L 50.5 110.5 M 44.5 107.5 L 43 112" />
          <path d="M 65 93.5 L 67 107.5 M 60.5 109.5 L 67 107.5 L 74.5 108.5 M 67 107.5 L 68.5 112" />
        </g>

        {/* Organic hand-cut matte black ink Dodo silhouette (pure crisp vector with subtle cut-paper irregularities):
            fluffy tail feathers on left, plump belly, gentle chest tuft, bulbous hooked Dodo beak on right */}
        <path
          d="M 27.5 81
             C 24.5 78.5, 20 79.5, 18.5 75.5
             C 17.5 73, 21.5 72.5, 23 71
             C 19.5 69.5, 16.5 67, 18 63.5
             C 19.5 60.5, 24.5 62.5, 27 63.5
             C 25 60, 24.5 56.5, 27.5 55.5
             C 29.8 54.8, 31.5 58, 32.5 59.5
             C 34 51, 38.5 41.5, 43.5 34.5
             C 48.5 27.2, 58 23.2, 68.5 26.8
             C 75.5 29.2, 80.5 35.5, 85.5 37.8
             C 91.5 40.2, 98.8 39.2, 104.2 44.2
             C 108.8 48.5, 109 57.2, 104 61.5
             C 101.8 63.4, 99.6 62, 98.8 59.8
             C 96.2 61.8, 91.2 61.8, 86.2 59.2
             C 82 57, 79 59.2, 79.2 65.5
             C 81.5 67.2, 82 70.5, 80.2 72.5
             C 81 79.5, 76.5 89.2, 66.5 94
             C 56.8 98.6, 43.5 97.5, 35.5 91.5
             C 30.8 88, 28.8 84, 27.5 81 Z"
          fill="#1B1A18"
        />

        {/* Crisp tiny paper-grain flecks on the belly for authentic risograph charm */}
        <g fill="#F3EFE6" opacity="0.22">
          <circle cx="40.5" cy="73" r="1.3" />
          <circle cx="46.5" cy="80" r="1.0" />
          <circle cx="37" cy="79.5" r="0.95" />
          <circle cx="53" cy="86" r="1.15" />
          <circle cx="44" cy="66.5" r="0.9" />
          <circle cx="63" cy="79" r="1.0" />
        </g>

        {/* Single seamless hand-cut tilted top hat perched right on the crown of the head */}
        <g className="dodo-hat-group">
          <g transform="translate(5, -0.5)">
            <path
              d="M 35.5 29.5
                 L 39.4 28.0
                 L 34.8 11.4
                 L 53.2 5.4
                 L 58.2 20.8
                 L 62.5 19.2
                 L 64.2 23.4
                 L 37.2 33.4 Z"
              fill="#1B1A18"
            />
            <path
              d="M 38.4 23.8 L 57.0 17.4 L 58.0 20.6 L 39.4 27.0 Z"
              fill="#FF7862"
            />
          </g>
        </g>

        {/* Signature oversized quirky paper-cut eye (warm coral outer ring + cream white + crisp ink pupil) */}
        <g className="dodo-eye-group">
          <path
            d="M 65.5 31.8
               C 73.2 31.6, 79 37.6, 78.6 45.2
               C 78.2 52.8, 72.1 58.4, 64.6 58.2
               C 57.1 58, 51.6 52.1, 51.9 44.6
               C 52.2 37.1, 58 32, 65.5 31.8 Z"
            fill="#FF7862"
          />
          <path
            d="M 65.4 35.4
               C 70.9 35.2, 75.1 39.6, 74.8 45.1
               C 74.5 50.6, 70.2 54.6, 64.8 54.5
               C 59.3 54.3, 55.4 50.1, 55.6 44.7
               C 55.8 39.3, 60 35.6, 65.4 35.4 Z"
            fill="#FFFDF7"
          />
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
              cx={isCurious ? 68 : isListening ? 67.5 : 66.4}
              cy={isCurious ? 42.5 : 44.6}
              r={isListening ? 5.1 : 4.5}
              fill="#1B1A18"
            />
          )}
        </g>
      </g>

      {/* Playful hand-drawn accents when celebrating or listening */}
      {isCelebrating && (
        <g
          className="dodo-sparkles"
          fill="#FFD466"
          stroke="#1B1A18"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M 14 34 L 16.5 27 L 19 34 L 25 36.5 L 19 39 L 16.5 45 L 14 39 L 8 36.5 Z" />
          <path d="M 96 18 L 98 12 L 100 18 L 105 20 L 100 22 L 98 27 L 96 22 L 91 20 Z" />
        </g>
      )}

      {isListening && (
        <g
          stroke="#FF7862"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          className="dodo-sound-waves"
        >
          <path d="M 109 42 Q 114 50 109 58" />
          <path d="M 114 37 Q 120 50 114 63" opacity="0.65" />
        </g>
      )}
    </svg>
  );
};
