import React from 'react';

interface InkIconProps {
  size?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Bold, minimalist hand-cut black ink icons inspired by linocut / indie editorial symbols
 * (matching the Dodo mascot's playful, slightly imperfect matte-ink silhouette aesthetic).
 */

/** Quirky hand-cut little house with two peep-eyes (Vandaag / Home) */
export const InkHouse: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 5 14.5 L 16.2 4.5 L 27.5 14.2 L 26 27.2 L 6.2 27.5 Z"
      fill={color}
    />
    <ellipse cx="12.5" cy="18.2" rx="2.6" ry="2.2" fill="#FFFDF7" />
    <circle cx="13" cy="18.2" r="1.2" fill={color} />
    <ellipse cx="19.5" cy="18.2" rx="2.6" ry="2.2" fill="#FFFDF7" />
    <circle cx="20" cy="18.2" r="1.2" fill={color} />
  </svg>
);

/** Bold hand-cut open book / pages (Leren) */
export const InkBook: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 4 7.5 C 9 6.2, 13.5 7.2, 16 10 C 18.5 7.2, 23 6.2, 28 7.5 L 27.2 24.8 C 22.8 23.6, 18.4 24.5, 16 26.8 C 13.6 24.5, 9.2 23.6, 4.8 24.8 Z"
      fill={color}
    />
    <path d="M 16 10.5 L 16 25.2" stroke="#FFFDF7" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M 8.5 13.2 L 12.8 13.8 M 8.5 17.8 L 12.5 18.2" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 19.2 13.8 L 23.5 13.2 M 19.5 18.2 L 23.5 17.8" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Bold hand-drawn ink spiral ("Momentum" — Grammatica / SRS) */
export const InkSpiral: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 16.2 16.2 C 16.2 14.5, 18.4 14.4, 18.8 16.2 C 19.3 18.8, 16.1 20.6, 13.8 19.5 C 10.6 18, 10.3 13.2, 13.2 10.8 C 16.8 7.8, 22.5 9.2, 24.2 13.8 C 26 18.8, 22.8 24.8, 16.8 25.8 C 10.2 26.8, 5.2 21.5, 5.5 14.8 C 5.8 9.2, 10.2 5, 16.4 4.8"
      stroke={color}
      strokeWidth="3.1"
      strokeLinecap="round"
    />
  </svg>
);

/** Bold hand-cut speech bubble with quirky eyes (Gesprekken) */
export const InkChat: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 16 5 C 23.5 4.8, 28.5 9.2, 28.2 15.6 C 28 21.8, 22.8 25.5, 15.5 25.2 L 8.2 28.5 L 9.8 23.2 C 5.6 21.2, 3.8 18.4, 4 14.8 C 4.2 9, 9.2 5.2, 16 5 Z"
      fill={color}
    />
    <circle cx="12.2" cy="15.2" r="2.2" fill="#FFFDF7" />
    <circle cx="19.8" cy="15.2" r="2.2" fill="#FFFDF7" />
  </svg>
);

/** Bold 5-petal organic ink flower ("Growth" — Woordenlijst) */
export const InkFlower: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 16 4 C 19.8 4, 21.2 8.2, 19.6 11.4 C 22.8 9.6, 27.6 10.8, 28 14.6 C 28.4 18.2, 24.4 20.2, 21.2 19.2 C 23.8 21.8, 23.6 26.8, 20.2 28 C 17 29.2, 14.5 26, 15 22.6 C 12.2 25.6, 7.6 25.6, 6.2 22.4 C 4.8 19.2, 7.8 16.2, 11.2 16 C 7.6 14.8, 5.4 11.2, 7.6 8.4 C 9.8 5.6, 13.8 7.8, 14.4 11 C 13.2 7.8, 12.6 4, 16 4 Z"
      fill={color}
    />
    <circle cx="16.2" cy="16.2" r="2.8" fill="#FFFDF7" />
  </svg>
);

/** Bold spiky hand-cut ink star/sunburst ("Inspiration" — Voortgang / Score) */
export const InkStarBurst: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 15.8 3 L 18.4 11.8 L 26.8 6.8 L 21.2 14.4 L 29.5 16.8 L 20.8 18.8 L 25.2 27.2 L 17.2 21.2 L 15 29.5 L 13.2 20.8 L 5.4 25.8 L 10.8 18 L 2.8 15.2 L 11.4 13.6 L 7.6 5.2 L 14.2 11.5 Z"
      fill={color}
    />
  </svg>
);

/** Bold hand-cut ink heart ("Intention" — Samen Leren) */
export const InkHeart: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 16 27.5 C 16 27.5, 4.5 20.2, 4.5 12.2 C 4.5 7.4, 8.2 4.8, 11.8 5.2 C 14 5.5, 15.4 7, 16 8.8 C 16.8 6.8, 18.5 5.2, 20.8 5.2 C 24.4 5.2, 27.6 8, 27.5 12.4 C 27.4 20.2, 16 27.5, 16 27.5 Z"
      fill={color}
    />
  </svg>
);

/** Bold hand-cut ink eye ("Vision" — Insights / Woord van Vandaag) */
export const InkEye: React.FC<InkIconProps> = ({
  size = 20,
  color = 'currentColor',
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" shapeRendering="geometricPrecision" className={className} style={style} aria-hidden="true">
    <path
      d="M 3 16.2 C 7 9.5, 25 9.2, 29 16 C 25.2 22.8, 7.2 22.8, 3 16.2 Z"
      fill={color}
    />
    <circle cx="16" cy="16" r="4.6" fill="#FFFDF7" />
    <circle cx="16.4" cy="15.8" r="2.2" fill={color} />
  </svg>
);

/** Signature tilted Dodo top hat with warm coral band — used for Levels */
export const DodoMiniHat: React.FC<InkIconProps & { accent?: string }> = ({
  size = 20,
  color = '#1B1A18',
  accent = '#FF7862',
  className = '',
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="geometricPrecision"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path
      d="M 5 30.5
         L 10 28.8
         L 6.5 11.5
         L 25.5 5.8
         L 30.2 21.8
         L 35 20.2
         L 36.6 24.6
         L 6.8 34.8 Z"
      fill={color}
    />
    <path
      d="M 9.2 24.2 L 28.8 18.0 L 29.8 21.4 L 10.2 27.6 Z"
      fill={accent}
    />
  </svg>
);
