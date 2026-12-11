import React from 'react';
import { StorySceneId } from '../data/stories';

interface StorySceneArtProps {
  scene: StorySceneId;
  height?: number;
}

/**
 * Calm, warm storybook header illustrations (Dual Coding Theory)
 * setting the atmosphere for each graded story.
 */
export const StorySceneArt: React.FC<StorySceneArtProps> = ({ scene, height = 148 }) => {
  const renderScene = () => {
    switch (scene) {
      case 'park-cat':
        return (
          <>
            <rect width="600" height="180" fill="#E3F6E8" />
            <circle cx="490" cy="48" r="28" fill="#FFD466" />
            <path d="M0 135 Q150 105 320 130 T600 122 L600 180 L0 180 Z" fill="#A8DFB5" />
            <path d="M0 152 Q200 132 420 150 T600 144 L600 180 L0 180 Z" fill="#7BC48E" />
            {/* Park bench */}
            <rect x="210" y="106" width="160" height="12" rx="4" fill="#B67E52" />
            <rect x="210" y="122" width="160" height="10" rx="4" fill="#9E683E" />
            <rect x="225" y="132" width="8" height="22" fill="#5A4636" />
            <rect x="347" y="132" width="8" height="22" fill="#5A4636" />
            {/* Sleeping orange cat */}
            <ellipse cx="290" cy="100" rx="22" ry="12" fill="#FF9466" />
            <circle cx="272" cy="96" r="10" fill="#FF9466" />
            <polygon points="265,89 269,80 274,88" fill="#FF9466" />
            <polygon points="274,88 279,80 282,90" fill="#FF9466" />
            <path d="M312 100 Q328 96 324 108" stroke="#E06F41" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Tree left */}
            <rect x="82" y="88" width="14" height="58" rx="4" fill="#8C5D3B" />
            <circle cx="89" cy="70" r="34" fill="#5CA972" />
            <circle cx="110" cy="78" r="24" fill="#71BC86" />
          </>
        );
      case 'garden-tea':
        return (
          <>
            <rect width="600" height="180" fill="#FFF3CC" />
            <circle cx="110" cy="50" r="30" fill="#FFE08A" />
            <path d="M0 136 Q200 118 420 138 T600 130 L600 180 L0 180 Z" fill="#A8DFB5" />
            {/* Garden table & tulip tea glass */}
            <rect x="240" y="120" width="120" height="10" rx="5" fill="#8C5D3B" />
            <rect x="295" y="130" width="10" height="36" fill="#6E472C" />
            <path d="M286 92 L314 92 L308 118 L292 118 Z" fill="#D9534F" opacity="0.88" />
            <ellipse cx="300" cy="119" rx="16" ry="3.5" fill="#FFFFFF" />
            <path d="M295 82 Q299 74 295 66" stroke="#C99A5B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M305 84 Q309 76 305 68" stroke="#C99A5B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Open book */}
            <path d="M322 117 Q336 111 350 117 L350 108 Q336 102 322 108 Z" fill="#FFFFFF" stroke="#8C5D3B" strokeWidth="1.5" />
            {/* Tree canopy */}
            <circle cx="480" cy="52" r="56" fill="#7BC48E" />
            <circle cx="535" cy="72" r="44" fill="#5CA972" />
          </>
        );
      case 'neighbor':
        return (
          <>
            <rect width="600" height="180" fill="#FFEAF3" />
            {/* Warm cozy houses */}
            <rect x="140" y="64" width="130" height="116" rx="8" fill="#FFFDF8" stroke="#E0B6C9" strokeWidth="2" />
            <polygon points="130,68 205,22 280,68" fill="#FF9E8A" />
            <rect x="188" y="114" width="34" height="66" rx="16" fill="#B67E52" />
            <circle cx="214" cy="148" r="3" fill="#FFD466" />
            <rect x="330" y="74" width="130" height="106" rx="8" fill="#FFF8E8" stroke="#E0C9A6" strokeWidth="2" />
            <polygon points="320,78 395,32 470,78" fill="#A8D5FF" />
            <rect x="378" y="118" width="34" height="62" rx="16" fill="#6F9EC9" />
            {/* Plate of cookies between neighbors */}
            <ellipse cx="300" cy="150" rx="28" ry="8" fill="#FFFFFF" stroke="#D1B7A1" strokeWidth="2" />
            <circle cx="290" cy="146" r="7" fill="#D4955A" />
            <circle cx="304" cy="144" r="7" fill="#C48348" />
            <circle cx="312" cy="148" r="6" fill="#D4955A" />
          </>
        );
      case 'istanbul-morning':
        return (
          <>
            <defs>
              <linearGradient id="istSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFE1A8" />
                <stop offset="100%" stopColor="#FFF6DC" />
              </linearGradient>
            </defs>
            <rect width="600" height="180" fill="url(#istSky)" />
            <circle cx="470" cy="54" r="32" fill="#FF9E7A" opacity="0.85" />
            {/* Bosphorus water */}
            <rect x="0" y="124" width="600" height="56" fill="#7AB8E8" />
            <path d="M40 144 Q110 138 180 144 T320 144 T480 144" stroke="#B5DCFA" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* Silhouette domes & minarets */}
            <path d="M120 124 Q175 68 230 124 Z" fill="#5D4C6E" opacity="0.72" />
            <rect x="108" y="64" width="7" height="60" fill="#5D4C6E" opacity="0.72" />
            <rect x="235" y="68" width="7" height="56" fill="#5D4C6E" opacity="0.72" />
            {/* Seagulls */}
            <path d="M310 56 Q318 48 326 56 Q334 48 342 56" stroke="#4A4252" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M366 74 Q372 68 378 74 Q384 68 390 74" stroke="#4A4252" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        );
      case 'amsterdam-bike':
        return (
          <>
            <rect width="600" height="180" fill="#E3F2FF" />
            <circle cx="510" cy="42" r="24" fill="#FFD466" />
            {/* Canal houses */}
            <rect x="65" y="54" width="64" height="80" fill="#FF9E8A" />
            <polygon points="65,54 97,28 129,54" fill="#D96E58" />
            <rect x="132" y="44" width="66" height="90" fill="#FFD466" />
            <polygon points="132,44 165,20 198,44" fill="#D9A834" />
            <rect x="201" y="58" width="62" height="76" fill="#A8DFB5" />
            <polygon points="201,58 232,34 263,58" fill="#6BB880" />
            {/* Canal & bridge */}
            <rect x="0" y="132" width="600" height="48" fill="#7AB8E8" />
            <path d="M320 132 Q420 90 520 132 Z" fill="#B87A56" />
            <path d="M368 132 Q420 108 472 132 Z" fill="#7AB8E8" />
            {/* Minimalist bicycle on bridge */}
            <circle cx="402" cy="103" r="11" stroke="#1F1E1C" strokeWidth="3" fill="none" />
            <circle cx="438" cy="103" r="11" stroke="#1F1E1C" strokeWidth="3" fill="none" />
            <path d="M402 103 L418 89 L438 103 M418 89 L434 89" stroke="#1F1E1C" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'lost-keys':
        return (
          <>
            <rect width="600" height="180" fill="#FFE7E1" />
            {/* Cozy front door */}
            <rect x="235" y="28" width="130" height="152" rx="12" fill="#8C5D3B" />
            <rect x="255" y="46" width="90" height="54" rx="6" fill="#FFF3CC" opacity="0.8" />
            {/* Golden key in lock */}
            <circle cx="344" cy="116" r="7" fill="#FFD466" stroke="#7A5400" strokeWidth="2" />
            <rect x="350" y="113" width="22" height="5" rx="2" fill="#FFD466" stroke="#7A5400" strokeWidth="1.5" />
            <circle cx="386" cy="96" r="4" fill="#FF7862" />
            <circle cx="398" cy="108" r="3" fill="#FFD466" />
          </>
        );
      case 'market':
        return (
          <>
            <rect width="600" height="180" fill="#FFF4EC" />
            {/* Striped market awning */}
            <rect x="80" y="34" width="440" height="44" rx="10" fill="#FF7862" />
            <rect x="135" y="34" width="55" height="44" fill="#FFFFFF" />
            <rect x="245" y="34" width="55" height="44" fill="#FFFFFF" />
            <rect x="355" y="34" width="55" height="44" fill="#FFFFFF" />
            <rect x="465" y="34" width="55" height="44" fill="#FFFFFF" />
            {/* Market table & fruit crates */}
            <rect x="90" y="124" width="420" height="56" fill="#D4A373" />
            <circle cx="160" cy="116" r="14" fill="#FF9838" />
            <circle cx="182" cy="118" r="14" fill="#FF8524" />
            <circle cx="290" cy="116" r="14" fill="#E64B4B" />
            <circle cx="312" cy="118" r="14" fill="#D63B3B" />
            <circle cx="420" cy="116" r="14" fill="#7BC48E" />
            <circle cx="442" cy="118" r="14" fill="#5CA972" />
          </>
        );
      case 'rain-cafe':
        return (
          <>
            <rect width="600" height="180" fill="#D9E4F0" />
            {/* Warm glowing café window */}
            <rect x="180" y="28" width="240" height="132" rx="16" fill="#FFE6B3" stroke="#6E4E37" strokeWidth="6" />
            <line x1="300" y1="28" x2="300" y2="160" stroke="#6E4E37" strokeWidth="4" />
            <line x1="180" y1="94" x2="420" y2="94" stroke="#6E4E37" strokeWidth="4" />
            {/* Coffee cup silhouette */}
            <rect x="268" y="126" width="32" height="22" rx="6" fill="#6E4E37" />
            <path d="M276 118 Q280 110 276 104" stroke="#C98A4B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Raindrops outside */}
            {[60, 105, 145, 455, 495, 540].map((x, idx) => (
              <line
                key={x}
                x1={x}
                y1={24 + (idx % 3) * 26}
                x2={x - 10}
                y2={50 + (idx % 3) * 26}
                stroke="#6C92B8"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ))}
          </>
        );
      case 'train':
        return (
          <>
            <rect width="600" height="180" fill="#E3F2FF" />
            <path d="M0 128 Q160 96 340 122 T600 116 L600 180 L0 180 Z" fill="#A8DFB5" />
            {/* Sleek train */}
            <rect x="110" y="76" width="380" height="54" rx="18" fill="#FFFFFF" stroke="#1A4B7A" strokeWidth="3" />
            <rect x="110" y="110" width="380" height="12" fill="#FF7862" />
            {[155, 225, 295, 365, 430].map((x) => (
              <rect key={x} x={x} y="88" width="44" height="18" rx="5" fill="#B5DBFF" />
            ))}
            <line x1="0" y1="138" x2="600" y2="138" stroke="#5B6770" strokeWidth="4" />
          </>
        );
      case 'sea-weekend':
        return (
          <>
            <defs>
              <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4C4FF" />
                <stop offset="100%" stopColor="#FFE7D6" />
              </linearGradient>
            </defs>
            <rect width="600" height="180" fill="url(#seaSky)" />
            <circle cx="300" cy="96" r="34" fill="#FFD466" />
            <rect x="0" y="112" width="600" height="68" fill="#5EA9D6" />
            <path d="M0 146 Q150 132 300 146 T600 146 L600 180 L0 180 Z" fill="#F2D7A7" />
            {/* Little lighthouse / pension */}
            <rect x="462" y="62" width="24" height="58" fill="#FFFFFF" stroke="#49308A" strokeWidth="2" />
            <polygon points="458,62 474,44 490,62" fill="#FF7862" />
          </>
        );
      case 'kitchen-recipe':
        return (
          <>
            <rect width="600" height="180" fill="#FFF3E0" />
            {/* Cozy soup pot */}
            <rect x="210" y="88" width="180" height="68" rx="22" fill="#FF7862" />
            <rect x="192" y="96" width="22" height="10" rx="5" fill="#1F1E1C" />
            <rect x="386" y="96" width="22" height="10" rx="5" fill="#1F1E1C" />
            <ellipse cx="300" cy="88" rx="88" ry="12" fill="#FFD466" />
            {/* Aromatic steam */}
            <path d="M262 66 Q272 52 262 36" stroke="#D99B52" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M300 62 Q310 46 300 30" stroke="#D99B52" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M338 66 Q348 52 338 36" stroke="#D99B52" strokeWidth="4" fill="none" strokeLinecap="round" />
          </>
        );
      case 'night-ferry':
        return (
          <>
            <rect width="600" height="180" fill="#1F2947" />
            {/* Crescent moon & stars */}
            <circle cx="490" cy="46" r="20" fill="#FFE89E" />
            <circle cx="498" cy="42" r="18" fill="#1F2947" />
            {[80, 150, 240, 350, 420].map((x, idx) => (
              <circle key={x} cx={x} cy={28 + (idx % 3) * 18} r="2.5" fill="#FFE89E" opacity="0.85" />
            ))}
            {/* Night water */}
            <rect x="0" y="122" width="600" height="58" fill="#141C33" />
            {/* Ferry silhouette with warm golden windows */}
            <path d="M160 124 L440 124 L420 142 L180 142 Z" fill="#FFFFFF" />
            <rect x="200" y="96" width="200" height="28" rx="6" fill="#F3EFE6" />
            {[216, 248, 280, 312, 344, 370].map((x) => (
              <rect key={x} x={x} y="104" width="18" height="12" rx="3" fill="#FFD466" />
            ))}
            <rect x="288" y="76" width="24" height="20" fill="#FF7862" />
            {/* Shimmer on water */}
            <path d="M210 156 L390 156" stroke="#FFD466" strokeWidth="3" opacity="0.5" strokeDasharray="16 12" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 600 180"
      preserveAspectRatio="xMidYMid slice"
      style={{
        width: '100%',
        height,
        display: 'block',
      }}
      aria-hidden="true"
    >
      {renderScene()}
    </svg>
  );
};
