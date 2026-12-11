import React from 'react';

interface IconProps {
  size?: number;
  color?: string;
  accent?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Hand-cut paper & ink Dodo feather (matches the matte-black + coral Dodo logo style).
 * Crisp pure vector with organic slightly imperfect cut-paper silhouette.
 */
export const DodoFeather: React.FC<IconProps> = ({
  size = 24,
  color = '#1B1A18',
  accent = '#FF7862',
  className = '',
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="geometricPrecision"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Hand-cut matte black feather silhouette with organic notch */}
    <path
      d="M 10 41
         C 14 35, 16 28, 19 21
         C 22 14, 29 7, 39 6
         C 39.5 14, 36 22, 30 27.5
         L 25.5 26.8
         L 28.5 30.2
         C 24 34, 18.5 36.2, 13.5 37.8
         L 9.5 42.5 Z"
      fill={color}
    />
    {/* Coral feather tip accent */}
    <path
      d="M 31 11.5 C 33.8 8.8, 36.5 7, 39 6 C 39.2 9.5, 38.2 13, 36.4 16 C 34.4 14.8, 32.6 13.4, 31 11.5 Z"
      fill={accent}
    />
    {/* Crisp warm-paper central quill line */}
    <path
      d="M 12 39.5 Q 23 26 35.5 10.5"
      stroke="#FFFDF7"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Cute 3-toed hand-cut Dodo footprint ink stamp — great for progress trails & quest steps!
 */
export const DodoFootprint: React.FC<IconProps> = ({
  size = 20,
  color = '#1B1A18',
  className = '',
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="geometricPrecision"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path
      d="M 18 28 L 18 14 M 18 21 L 9 12 M 18 21 L 27 12 M 18 25 L 18 31"
      stroke={color}
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="9" cy="11.5" r="2.2" fill={color} />
    <circle cx="18" cy="12" r="2.3" fill={color} />
    <circle cx="27" cy="11.5" r="2.2" fill={color} />
  </svg>
);

/**
 * Signature tilted Dodo top hat with warm coral band — used for Levels, Mastery Exams & Ranks!
 */
export const DodoMiniHat: React.FC<IconProps> = ({
  size = 22,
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

/**
 * Hand-cut ink & coral sparkle star for celebrations and daily highlights.
 */
export const DodoSparkleStamp: React.FC<IconProps> = ({
  size = 18,
  color = '#1B1A18',
  accent = '#FF7862',
  className = '',
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="geometricPrecision"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path
      d="M 16 3 L 19.2 12.2 L 28.5 15.5 L 19.2 18.8 L 16 28 L 12.8 18.8 L 3.5 15.5 L 12.8 12.2 Z"
      fill={accent}
      stroke={color}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);
