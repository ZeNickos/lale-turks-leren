import React from 'react';

interface WordIllustrationProps {
  name: string;
  emoji?: string;
  size?: number;
  bg?: string;
}

/**
 * Hand-crafted editorial pastel SVG illustrations designed for visual learners.
 * Warm ink outlines (#1F1E1C) paired with playful pastel fills matching the app's aesthetic.
 */
export const WordIllustration: React.FC<WordIllustrationProps> = ({
  name,
  emoji,
  size = 128,
  bg,
}) => {
  if (name === 'badge' && emoji) {
    const circleFill = bg || '#FFF3CC';
    return (
      <div
        style={{
          width: size,
          height: size,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="geometricPrecision"
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Hand-cut organic paper stamp circle (matches Dodo logo aesthetic) */}
          <path
            d="M 61 15
               C 86 14.5, 105.5 34.5, 104.5 60.5
               C 103.5 86, 84.5 105.5, 59 104.5
               C 33.5 103.5, 14.5 84.5, 15.5 59
               C 16.5 33.5, 36 15.5, 61 15 Z"
            fill={circleFill}
            stroke="#1B1A18"
            strokeWidth="3"
          />
          <circle
            cx="60"
            cy="60"
            r="38"
            fill="none"
            stroke="#1B1A18"
            strokeWidth="1.4"
            strokeDasharray="4 6"
            opacity="0.28"
          />
          {/* Tiny hand-cut ink & coral Dodo feather accent on top-right edge */}
          <path
            d="M 88 26 C 92 20, 99 16, 106 16 C 105 23, 100 29, 93 31 Z"
            fill="#1B1A18"
          />
          <path
            d="M 99 19 C 101.5 17, 104 16, 106 16 C 105.8 18.8, 104.8 21.2, 103.2 23 Z"
            fill="#FF7862"
          />
          <circle cx="23" cy="89" r="3.6" fill="#FF7862" />
        </svg>
        <span
          role="img"
          aria-hidden="true"
          style={{
            fontSize: Math.round(size * 0.42),
            lineHeight: 1,
            position: 'relative',
            zIndex: 1,
            filter: 'drop-shadow(0 2px 0 rgba(31,30,28,0.12))',
          }}
        >
          {emoji}
        </span>
      </div>
    );
  }
  const renderArtwork = () => {
    switch (name) {
      // MEEST GEBRUIKT
      case 'wave':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <path
              d="M44 74 C36 66 36 46 42 38 C45 34 50 37 49 44 L48 52 L53 31 C55 26 61 27 61 33 L59 50 L66 32 C68 27 74 29 72 35 L67 52 L75 39 C78 35 83 38 80 44 L70 64 C68 72 64 82 54 83 C47 84 44 79 44 74 Z"
              fill="#FFD466"
              stroke="#1F1E1C"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M26 42 Q22 33 28 26" stroke="#FF7862" strokeWidth="3" strokeLinecap="round" />
            <path d="M90 36 Q96 42 93 52" stroke="#FF7862" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'heart':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFE7E1" />
            <path
              d="M60 88 C60 88 26 68 26 46 C26 34 35 27 45 27 C52 27 57 31 60 36 C63 31 68 27 75 27 C85 27 94 34 94 46 C94 68 60 88 60 88 Z"
              fill="#FF7862"
              stroke="#1F1E1C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <circle cx="44" cy="44" r="5" fill="#FFFFFF" opacity="0.7" />
          </g>
        );
      case 'check':
        return (
          <g>
            <circle cx="60" cy="60" r="40" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="3.2" />
            <path
              d="M40 61 L54 74 L82 44"
              stroke="#1F1E1C"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'cross':
        return (
          <g>
            <circle cx="60" cy="60" r="40" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="3.2" />
            <path
              d="M44 44 L76 76 M76 44 L44 76"
              stroke="#1F1E1C"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'sparkles':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#F0EAFF" />
            <path
              d="M60 22 L68 48 L94 56 L68 64 L60 90 L52 64 L26 56 L52 48 Z"
              fill="#FFD466"
              stroke="#1F1E1C"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="88" cy="30" r="5" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="2.2" />
            <circle cx="32" cy="84" r="4" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="2.2" />
          </g>
        );
      case 'sunrise':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <path d="M22 76 H98" stroke="#1F1E1C" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M36 76 A24 24 0 0 1 84 76 Z"
              fill="#FFD466"
              stroke="#1F1E1C"
              strokeWidth="3.2"
            />
            <path d="M60 26 V38 M34 38 L42 46 M86 38 L78 46 M24 58 H34 M86 58 H96" stroke="#FF7862" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );
      case 'chat':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F2FF" />
            <rect
              x="24"
              y="32"
              width="72"
              height="48"
              rx="18"
              fill="#A8D5FF"
              stroke="#1F1E1C"
              strokeWidth="3.2"
            />
            <path d="M40 80 L34 94 L54 80" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="3.2" strokeLinejoin="round" />
            <circle cx="46" cy="56" r="4" fill="#1F1E1C" />
            <circle cx="60" cy="56" r="4" fill="#1F1E1C" />
            <circle cx="74" cy="56" r="4" fill="#1F1E1C" />
          </g>
        );
      case 'smile':
        return (
          <g>
            <circle cx="60" cy="60" r="40" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3.2" />
            <circle cx="46" cy="52" r="4.5" fill="#1F1E1C" />
            <circle cx="74" cy="52" r="4.5" fill="#1F1E1C" />
            <ellipse cx="38" cy="64" rx="5" ry="3" fill="#FF7862" opacity="0.55" />
            <ellipse cx="82" cy="64" rx="5" ry="3" fill="#FF7862" opacity="0.55" />
            <path d="M43 68 Q60 84 77 68" stroke="#1F1E1C" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'bye':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F6E8" />
            <rect x="34" y="34" width="52" height="58" rx="14" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="3.2" />
            <path d="M46 56 L60 44 L74 56" stroke="#1F1E1C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M60 44 V78" stroke="#1F1E1C" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );
      case 'moon':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E8E4F8" />
            <path
              d="M72 30 A30 30 0 1 0 90 74 A24 24 0 1 1 72 30 Z"
              fill="#FFD466"
              stroke="#1F1E1C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <circle cx="80" cy="40" r="3.5" fill="#1F1E1C" />
            <circle cx="88" cy="54" r="2.5" fill="#1F1E1C" />
          </g>
        );

      // DIEREN
      case 'cat':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            {/* Ears */}
            <path d="M34 48 L30 24 L50 38 Z" fill="#FFB38A" stroke="#1F1E1C" strokeWidth="3" strokeLinejoin="round" />
            <path d="M86 48 L90 24 L70 38 Z" fill="#FFB38A" stroke="#1F1E1C" strokeWidth="3" strokeLinejoin="round" />
            {/* Face */}
            <ellipse cx="60" cy="62" rx="32" ry="28" fill="#FFB38A" stroke="#1F1E1C" strokeWidth="3.2" />
            {/* Eyes */}
            <circle cx="48" cy="58" r="4" fill="#1F1E1C" />
            <circle cx="72" cy="58" r="4" fill="#1F1E1C" />
            {/* Nose & mouth */}
            <path d="M56 66 L64 66 L60 71 Z" fill="#FF7862" stroke="#1F1E1C" strokeWidth="2" />
            <path d="M53 74 Q60 79 67 74" stroke="#1F1E1C" strokeWidth="2.4" strokeLinecap="round" />
            {/* Whiskers */}
            <path d="M22 60 H36 M22 68 H36 M84 60 H98 M84 68 H98" stroke="#1F1E1C" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'dog':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F6E8" />
            {/* Floppy ears */}
            <ellipse cx="29" cy="58" rx="11" ry="22" fill="#C98A5B" stroke="#1F1E1C" strokeWidth="3" />
            <ellipse cx="91" cy="58" rx="11" ry="22" fill="#C98A5B" stroke="#1F1E1C" strokeWidth="3" />
            {/* Head */}
            <circle cx="60" cy="58" r="28" fill="#E8B98A" stroke="#1F1E1C" strokeWidth="3.2" />
            {/* Snout */}
            <ellipse cx="60" cy="68" rx="14" ry="11" fill="#FFF7EB" stroke="#1F1E1C" strokeWidth="2.4" />
            <ellipse cx="60" cy="64" rx="5.5" ry="4" fill="#1F1E1C" />
            {/* Eyes */}
            <circle cx="48" cy="52" r="3.8" fill="#1F1E1C" />
            <circle cx="72" cy="52" r="3.8" fill="#1F1E1C" />
            {/* Tongue */}
            <path d="M56 76 Q60 86 64 76" fill="#FF7862" stroke="#1F1E1C" strokeWidth="2.2" />
          </g>
        );
      case 'bird':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F2FF" />
            {/* Body */}
            <path
              d="M30 68 C30 44 48 34 66 36 C80 38 88 48 88 60 C88 76 72 86 52 86 C38 86 30 78 30 68 Z"
              fill="#A8D5FF"
              stroke="#1F1E1C"
              strokeWidth="3.2"
            />
            {/* Wing */}
            <path d="M46 62 C52 52 68 52 72 64 C66 72 52 72 46 62 Z" fill="#6CB4F5" stroke="#1F1E1C" strokeWidth="2.6" />
            {/* Beak */}
            <path d="M87 52 L100 57 L87 62 Z" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.6" strokeLinejoin="round" />
            {/* Eye */}
            <circle cx="74" cy="49" r="3.5" fill="#1F1E1C" />
            {/* Legs */}
            <path d="M54 86 V96 M66 86 V96" stroke="#1F1E1C" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'fish':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F2FF" />
            {/* Tail */}
            <path d="M36 60 L18 42 L22 60 L18 78 Z" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="3" strokeLinejoin="round" />
            {/* Body */}
            <ellipse cx="64" cy="60" rx="30" ry="20" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
            {/* Stripes */}
            <path d="M56 42 Q62 60 56 78 M68 41 Q74 60 68 79" stroke="#FFD466" strokeWidth="4" fill="none" />
            {/* Eye */}
            <circle cx="80" cy="56" r="4" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="2.2" />
            <circle cx="81" cy="56" r="2" fill="#1F1E1C" />
          </g>
        );
      case 'horse':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <path
              d="M42 88 L46 44 C46 32 58 26 70 30 L84 48 C88 54 84 62 76 62 L66 60 L66 88 Z"
              fill="#C98A5B"
              stroke="#1F1E1C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M46 36 C36 42 34 56 38 72" stroke="#5A3A22" strokeWidth="7" strokeLinecap="round" />
            <circle cx="64" cy="44" r="3.5" fill="#1F1E1C" />
          </g>
        );
      case 'butterfly':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#F0EAFF" />
            {/* Left wings */}
            <ellipse cx="40" cy="48" rx="18" ry="16" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3" />
            <ellipse cx="44" cy="72" rx="13" ry="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="3" />
            {/* Right wings */}
            <ellipse cx="80" cy="48" rx="18" ry="16" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3" />
            <ellipse cx="76" cy="72" rx="13" ry="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="3" />
            {/* Body */}
            <rect x="56" y="38" width="8" height="46" rx="4" fill="#1F1E1C" />
            <path d="M58 38 Q50 26 44 28 M62 38 Q70 26 76 28" stroke="#1F1E1C" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'turtle':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F6E8" />
            {/* Head */}
            <circle cx="88" cy="66" r="11" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="3" />
            <circle cx="91" cy="64" r="2.5" fill="#1F1E1C" />
            {/* Legs */}
            <rect x="34" y="74" width="12" height="12" rx="5" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="2.8" />
            <rect x="64" y="74" width="12" height="12" rx="5" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="2.8" />
            {/* Shell */}
            <path
              d="M26 76 A30 28 0 0 1 84 76 Z"
              fill="#5EA874"
              stroke="#1F1E1C"
              strokeWidth="3.2"
            />
            <path d="M44 54 L55 62 L66 54 M55 62 V76" stroke="#1F1E1C" strokeWidth="2.4" />
          </g>
        );
      case 'cow':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F6E8" />
            <ellipse cx="32" cy="46" rx="10" ry="6" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="2.8" />
            <ellipse cx="88" cy="46" rx="10" ry="6" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="2.8" />
            <rect x="34" y="34" width="52" height="54" rx="22" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="3.2" />
            <circle cx="44" cy="44" r="8" fill="#1F1E1C" />
            <ellipse cx="60" cy="72" rx="24" ry="14" fill="#FFC2DC" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="51" cy="72" r="3" fill="#1F1E1C" />
            <circle cx="69" cy="72" r="3" fill="#1F1E1C" />
            <circle cx="48" cy="54" r="3.5" fill="#1F1E1C" />
            <circle cx="72" cy="54" r="3.5" fill="#1F1E1C" />
          </g>
        );

      // DAGELIJKSE DINGEN
      case 'house':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F2FF" />
            <path d="M24 58 L60 28 L96 58 Z" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="34" y="58" width="52" height="34" rx="4" fill="#FFF7EB" stroke="#1F1E1C" strokeWidth="3.2" />
            <rect x="52" y="70" width="16" height="22" rx="3" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.8" />
            <rect x="39" y="65" width="9" height="9" rx="2" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="2.2" />
          </g>
        );
      case 'sun':
        return (
          <g>
            <circle cx="60" cy="60" r="24" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3.2" />
            <path
              d="M60 18 V28 M60 92 V102 M18 60 H28 M92 60 H102 M30 30 L38 38 M82 82 L90 90 M90 30 L82 38 M38 82 L30 90"
              stroke="#1F1E1C"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'book':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#F0EAFF" />
            <rect x="30" y="30" width="60" height="62" rx="8" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="3.2" />
            <path d="M42 30 V92" stroke="#1F1E1C" strokeWidth="3" />
            <rect x="50" y="44" width="30" height="8" rx="3" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="2.2" />
            <path d="M50 64 H76 M50 74 H68" stroke="#1F1E1C" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case 'car':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFE7E1" />
            <path
              d="M24 68 L30 48 C32 42 38 38 46 38 H74 C82 38 88 42 90 48 L96 68 Z"
              fill="#FF7862"
              stroke="#1F1E1C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <rect x="20" y="60" width="80" height="18" rx="8" fill="#FF7862" stroke="#1F1E1C" strokeWidth="3.2" />
            <rect x="40" y="44" width="40" height="14" rx="4" fill="#E3F2FF" stroke="#1F1E1C" strokeWidth="2.6" />
            <circle cx="38" cy="78" r="9" fill="#1F1E1C" />
            <circle cx="38" cy="78" r="4" fill="#FFF7EB" />
            <circle cx="82" cy="78" r="9" fill="#1F1E1C" />
            <circle cx="82" cy="78" r="4" fill="#FFF7EB" />
          </g>
        );
      case 'key':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <circle cx="42" cy="60" r="16" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3.2" />
            <circle cx="42" cy="60" r="6" fill="#FFF3CC" stroke="#1F1E1C" strokeWidth="2.6" />
            <path d="M58 60 H94 M80 60 V72 M90 60 V69" stroke="#1F1E1C" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );
      case 'clock':
        return (
          <g>
            <circle cx="60" cy="60" r="38" fill="#FFFFFF" stroke="#1F1E1C" strokeWidth="3.4" />
            <circle cx="60" cy="60" r="31" fill="#E3F2FF" />
            <path d="M60 60 V38 M60 60 L76 68" stroke="#1F1E1C" strokeWidth="3.6" strokeLinecap="round" />
            <circle cx="60" cy="60" r="4" fill="#FF7862" stroke="#1F1E1C" strokeWidth="2" />
          </g>
        );
      case 'flower':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F6E8" />
            <path d="M60 66 V94" stroke="#3B8C54" strokeWidth="4" strokeLinecap="round" />
            <circle cx="60" cy="36" r="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="76" cy="48" r="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="70" cy="66" r="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="50" cy="66" r="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="44" cy="48" r="12" fill="#FF94C2" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="60" cy="52" r="10" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.8" />
          </g>
        );
      case 'phone':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F2FF" />
            <rect x="40" y="24" width="40" height="72" rx="10" fill="#1F1E1C" />
            <rect x="44" y="32" width="32" height="54" rx="5" fill="#A8D5FF" />
            <circle cx="60" cy="91" r="2.5" fill="#FFFFFF" />
          </g>
        );

      // ETEN & DRINKEN
      case 'water':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#E3F2FF" />
            <path
              d="M60 22 C60 22 34 54 34 72 A26 26 0 0 0 86 72 C86 54 60 22 60 22 Z"
              fill="#7CC4FA"
              stroke="#1F1E1C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M47 70 A12 12 0 0 0 58 84" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'tea':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFE7E1" />
            {/* Iconic Turkish tulip-shaped çay glass */}
            <path
              d="M42 36 H78 L72 58 C78 68 78 82 68 88 H52 C42 82 42 68 48 58 Z"
              fill="#D95D39"
              stroke="#1F1E1C"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <ellipse cx="60" cy="90" rx="26" ry="5" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.8" />
            <path d="M52 24 Q56 18 52 14 M66 24 Q70 18 66 14" stroke="#1F1E1C" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'coffee':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <path d="M36 46 H78 V72 C78 82 68 88 57 88 C46 88 36 82 36 72 Z" fill="#8C5A3C" stroke="#1F1E1C" strokeWidth="3.2" />
            <path d="M78 52 H86 C92 52 92 68 86 68 H78" stroke="#1F1E1C" strokeWidth="3.2" fill="none" />
            <path d="M48 34 Q52 28 48 24 M62 34 Q66 28 62 24" stroke="#1F1E1C" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'bread':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <ellipse cx="60" cy="64" rx="34" ry="20" fill="#E8A96B" stroke="#1F1E1C" strokeWidth="3.2" />
            <path d="M44 50 L50 62 M58 47 L64 60 M72 50 L78 62" stroke="#1F1E1C" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'apple':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFE7E1" />
            <path
              d="M60 40 C48 34 32 44 34 64 C36 82 48 92 60 88 C72 92 84 82 86 64 C88 44 72 34 60 40 Z"
              fill="#FF6B5B"
              stroke="#1F1E1C"
              strokeWidth="3.2"
            />
            <path d="M60 40 Q62 28 68 24" stroke="#1F1E1C" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="70" cy="32" rx="9" ry="5" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="2.4" />
          </g>
        );
      case 'cheese':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <path d="M24 76 L92 76 L92 48 L24 62 Z" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3.2" strokeLinejoin="round" />
            <path d="M24 62 L62 38 L92 48" fill="#FFE599" stroke="#1F1E1C" strokeWidth="3.2" strokeLinejoin="round" />
            <circle cx="50" cy="68" r="4.5" fill="#E6A82E" />
            <circle cx="74" cy="62" r="5.5" fill="#E6A82E" />
          </g>
        );
      case 'soup':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFE7E1" />
            <path d="M26 60 H94 C94 80 78 90 60 90 C42 90 26 80 26 60 Z" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="3.2" />
            <ellipse cx="60" cy="60" rx="34" ry="8" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.8" />
            <path d="M46 42 Q50 34 46 28 M60 40 Q64 32 60 26 M74 42 Q78 34 74 28" stroke="#1F1E1C" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case 'egg':
        return (
          <g>
            <circle cx="60" cy="60" r="42" fill="#FFF3CC" />
            <path
              d="M60 26 C42 26 32 54 36 74 C40 88 50 92 60 92 C70 92 80 88 84 74 C88 54 78 26 60 26 Z"
              fill="#FFF9F0"
              stroke="#1F1E1C"
              strokeWidth="3.2"
            />
            <circle cx="60" cy="66" r="14" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.6" />
          </g>
        );

      // GRAMMATICA (Visuele bouwblokken)
      case 'pronouns':
        return (
          <g>
            <circle cx="60" cy="60" r="44" fill="#F0EAFF" />
            <circle cx="38" cy="48" r="11" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="60" cy="42" r="12" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="2.8" />
            <circle cx="82" cy="48" r="11" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="2.8" />
            <rect x="26" y="64" width="24" height="18" rx="8" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.6" />
            <rect x="48" y="60" width="24" height="22" rx="8" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="2.6" />
            <rect x="70" y="64" width="24" height="18" rx="8" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="2.6" />
          </g>
        );
      case 'harmony':
        return (
          <g>
            <circle cx="60" cy="60" r="44" fill="#F0EAFF" />
            <rect x="22" y="34" width="34" height="52" rx="12" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3" />
            <rect x="64" y="34" width="34" height="52" rx="12" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="3" />
            <text x="39" y="65" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1F1E1C">-lar</text>
            <text x="81" y="65" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1F1E1C">-ler</text>
          </g>
        );
      case 'varyok':
        return (
          <g>
            <circle cx="60" cy="60" r="44" fill="#F0EAFF" />
            <rect x="20" y="38" width="36" height="44" rx="12" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="3" />
            <rect x="64" y="38" width="36" height="44" rx="12" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="3" />
            <text x="38" y="65" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1F1E1C">VAR</text>
            <text x="82" y="65" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1F1E1C">YOK</text>
          </g>
        );
      case 'lego':
        return (
          <g>
            <circle cx="60" cy="60" r="44" fill="#F0EAFF" />
            <rect x="22" y="48" width="44" height="30" rx="8" fill="#A8D5FF" stroke="#1F1E1C" strokeWidth="3" />
            <rect x="66" y="48" width="32" height="30" rx="8" fill="#FFD466" stroke="#1F1E1C" strokeWidth="3" />
            <text x="44" y="68" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1F1E1C">Ev</text>
            <text x="82" y="68" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1F1E1C">+de</text>
          </g>
        );
      case 'negation':
        return (
          <g>
            <circle cx="60" cy="60" r="44" fill="#FFE7E1" />
            <rect x="24" y="42" width="72" height="36" rx="18" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="3" />
            <text x="60" y="65" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1F1E1C">DEĞİL</text>
          </g>
        );
      case 'sentence':
      default:
        return (
          <g>
            <circle cx="60" cy="60" r="44" fill="#F0EAFF" />
            <rect x="16" y="46" width="26" height="28" rx="8" fill="#FFD466" stroke="#1F1E1C" strokeWidth="2.6" />
            <rect x="46" y="46" width="26" height="28" rx="8" fill="#A8DFB5" stroke="#1F1E1C" strokeWidth="2.6" />
            <rect x="76" y="46" width="28" height="28" rx="8" fill="#FF9E8A" stroke="#1F1E1C" strokeWidth="2.6" />
            <text x="29" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1F1E1C">Wie</text>
            <text x="59" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1F1E1C">Wat</text>
            <text x="90" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1F1E1C">Doe</text>
          </g>
        );
    }
  };

  return (
    <div
      style={{
        width: size,
        height: size,
        background: bg || 'transparent',
        borderRadius: bg ? '24px' : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {renderArtwork()}
      </svg>
    </div>
  );
};
