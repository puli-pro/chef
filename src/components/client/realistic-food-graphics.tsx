'use client';

import React from 'react';

/**
 * Photorealistic artisanal SVG vector illustrations of authentic Indian wedding delicacies.
 * Transparent backgrounds, rich dimensional gradients, culinary textures, and authentic highlights.
 * STRICTLY NO BOWLS OR KATORIS - pure food cutouts.
 */

interface FoodGraphicProps {
  id: string;
  size?: number;
  className?: string;
}

/* =====================================================================
   1. BOTTOM SHELF FOOD CUTOUTS (58x58 transparent food-only graphics)
   ===================================================================== */
export function FoodShelfIcon({ id, size = 58, className = '' }: FoodGraphicProps) {
  switch (id) {
    case 'dish-biryani':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-rice-base" cx="48%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="25%" stopColor="#fef08a" />
              <stop offset="65%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
            <linearGradient id="sh-onion-fry" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id="sh-cashew" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          {/* Natural mound of saffron basmati rice */}
          <path
            d="M 16 68 Q 24 38 50 30 Q 76 38 84 68 Q 72 82 50 84 Q 26 82 16 68 Z"
            fill="url(#sh-rice-base)"
            filter="drop-shadow(0 4px 6px rgba(69,26,3,0.35))"
          />
          {/* Individual slender basmati rice grain texture */}
          {Array.from({ length: 22 }).map((_, i) => {
            const rx = 28 + (i % 6) * 8 + (i > 10 ? 4 : 0);
            const ry = 42 + Math.floor(i / 5) * 8;
            const rot = (i * 37) % 60 - 30;
            return (
              <ellipse
                key={i}
                cx={rx}
                cy={ry}
                rx="4.5"
                ry="1.4"
                fill={i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fef08a' : '#fbbf24'}
                transform={`rotate(${rot} ${rx} ${ry})`}
                opacity="0.9"
              />
            );
          })}
          {/* Fried caramelized onions (birista) */}
          <path d="M 38 48 Q 46 44 54 50" stroke="url(#sh-onion-fry)" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 48 62 Q 58 58 66 64" stroke="url(#sh-onion-fry)" strokeWidth="2" strokeLinecap="round" />
          <path d="M 28 58 Q 36 54 42 60" stroke="url(#sh-onion-fry)" strokeWidth="1.8" strokeLinecap="round" />
          {/* Golden roasted cashew nut */}
          <path
            d="M 44 38 C 42 34, 52 32, 56 36 C 60 40, 56 46, 50 44 C 47 43, 45 40, 44 38 Z"
            fill="url(#sh-cashew)"
            filter="drop-shadow(0 1px 2px rgba(0,0,0,0.3))"
          />
          {/* Fresh mint leaf */}
          <path
            d="M 52 46 C 58 40, 68 44, 66 52 C 60 54, 54 50, 52 46 Z"
            fill="#15803d"
            stroke="#166534"
            strokeWidth="0.5"
          />
          <path d="M 54 48 Q 62 48 64 50" stroke="#86efac" strokeWidth="0.8" fill="none" />
        </svg>
      );

    case 'dish-dal-makhani':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-dal-pool" cx="45%" cy="40%" r="52%">
              <stop offset="0%" stopColor="#542611" />
              <stop offset="45%" stopColor="#361507" />
              <stop offset="85%" stopColor="#220b02" />
              <stop offset="100%" stopColor="#140601" />
            </radialGradient>
            <radialGradient id="sh-butter" cx="35%" cy="30%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
            <linearGradient id="sh-cream-streak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="100%" stopColor="rgba(254,240,138,0.2)" />
            </linearGradient>
          </defs>
          {/* Luscious organic pool of velvety dark dal makhani */}
          <path
            d="M 18 52 C 16 34, 34 22, 54 22 C 76 22, 88 36, 86 54 C 84 74, 68 84, 48 84 C 28 84, 20 70, 18 52 Z"
            fill="url(#sh-dal-pool)"
            filter="drop-shadow(0 5px 7px rgba(20,6,1,0.45))"
          />
          {/* Surface texture of slow-cooked lentils */}
          <circle cx="34" cy="42" r="3" fill="#1b0a02" opacity="0.8" />
          <circle cx="68" cy="48" r="3.2" fill="#1b0a02" opacity="0.8" />
          <circle cx="44" cy="68" r="2.8" fill="#1b0a02" opacity="0.8" />
          <circle cx="60" cy="64" r="3.5" fill="#1b0a02" opacity="0.8" />
          {/* Cream swirl ribbon */}
          <path
            d="M 30 50 Q 40 34 60 38 Q 74 42 66 58 Q 58 70 42 64"
            stroke="url(#sh-cream-streak)"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Melting white churned butter dollop */}
          <ellipse
            cx="48"
            cy="46"
            rx="10"
            ry="8"
            fill="url(#sh-butter)"
            filter="drop-shadow(0 2px 4px rgba(0,0,0,0.35))"
          />
          <ellipse cx="46" cy="44" rx="4" ry="2.5" fill="#ffffff" opacity="0.9" />
        </svg>
      );

    case 'dish-shahi-paneer':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-makhani-gravy" cx="42%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="45%" stopColor="#ea580c" />
              <stop offset="80%" stopColor="#c2410c" />
              <stop offset="100%" stopColor="#7c2d12" />
            </radialGradient>
            <linearGradient id="sh-paneer-cube" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          {/* Rich silky orange-amber cashew gravy puddle */}
          <path
            d="M 18 50 C 18 30, 36 20, 56 22 C 78 24, 88 40, 84 60 C 80 80, 62 86, 44 84 C 24 82, 18 70, 18 50 Z"
            fill="url(#sh-makhani-gravy)"
            filter="drop-shadow(0 5px 7px rgba(124,45,18,0.4))"
          />
          {/* Soft seared paneer cubes with golden crust */}
          <g filter="drop-shadow(0 2px 3px rgba(0,0,0,0.25))">
            {/* Cube 1 */}
            <rect
              x="30"
              y="38"
              width="15"
              height="15"
              rx="2.5"
              fill="url(#sh-paneer-cube)"
              transform="rotate(-8 37 45)"
            />
            <path d="M 32 40 L 42 42" stroke="#b45309" strokeWidth="1.2" opacity="0.75" />
            {/* Cube 2 */}
            <rect
              x="52"
              y="36"
              width="16"
              height="15"
              rx="2.5"
              fill="url(#sh-paneer-cube)"
              transform="rotate(14 60 43)"
            />
            <path d="M 54 38 L 65 42" stroke="#b45309" strokeWidth="1.2" opacity="0.75" />
            {/* Cube 3 */}
            <rect
              x="42"
              y="54"
              width="15"
              height="14"
              rx="2.5"
              fill="url(#sh-paneer-cube)"
              transform="rotate(-18 49 61)"
            />
          </g>
          {/* Cream swirl */}
          <path
            d="M 28 54 Q 40 46 62 50 Q 74 54 70 66"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
            fill="none"
          />
          {/* Fresh cilantro garnish */}
          <circle cx="48" cy="48" r="1.5" fill="#15803d" />
          <circle cx="56" cy="56" r="1.3" fill="#15803d" />
        </svg>
      );

    case 'dish-butter-naan':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-naan-dough" cx="45%" cy="40%" r="58%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="35%" stopColor="#fef3c7" />
              <stop offset="75%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#d97706" />
            </radialGradient>
            <radialGradient id="sh-char-blister" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e0b02" />
              <stop offset="65%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#78350f" />
            </radialGradient>
          </defs>
          {/* Teardrop folded clay-oven tandoori naan flatbread */}
          <path
            d="M 22 74 C 18 52, 28 28, 50 18 C 74 24, 84 50, 80 72 C 74 86, 30 88, 22 74 Z"
            fill="url(#sh-naan-dough)"
            stroke="#b45309"
            strokeWidth="1.2"
            filter="drop-shadow(0 6px 8px rgba(180,83,9,0.35))"
          />
          {/* Tandoori charred blister bubbles */}
          <ellipse cx="44" cy="36" rx="5" ry="3.5" fill="url(#sh-char-blister)" opacity="0.9" />
          <ellipse cx="62" cy="46" rx="6.5" ry="4" fill="url(#sh-char-blister)" opacity="0.88" />
          <ellipse cx="36" cy="58" rx="7" ry="4.5" fill="url(#sh-char-blister)" opacity="0.92" />
          <ellipse cx="56" cy="68" rx="8" ry="5" fill="url(#sh-char-blister)" opacity="0.85" />
          <circle cx="50" cy="52" r="2.5" fill="#451a03" opacity="0.75" />
          {/* Molten butter glaze sheen */}
          <path
            d="M 34 32 Q 52 28 64 36"
            stroke="#fef08a"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.8"
            fill="none"
          />
          {/* Fresh chopped coriander specks */}
          <circle cx="48" cy="44" r="1.4" fill="#15803d" />
          <circle cx="40" cy="48" r="1.2" fill="#15803d" />
          <circle cx="64" cy="58" r="1.3" fill="#15803d" />
        </svg>
      );

    case 'dish-paneer-tikka':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <linearGradient id="sh-tikka-marinade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
            <linearGradient id="sh-capsicum" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="sh-onion-slice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
          </defs>
          {/* Bamboo skewer */}
          <line x1="16" y1="84" x2="84" y2="16" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          {/* Charred paneer cube 1 */}
          <rect
            x="24"
            y="54"
            width="20"
            height="18"
            rx="3"
            fill="url(#sh-tikka-marinade)"
            transform="rotate(22 34 63)"
            filter="drop-shadow(0 3px 4px rgba(0,0,0,0.3))"
          />
          <path d="M 28 58 L 40 64" stroke="#180404" strokeWidth="2" strokeLinecap="round" />
          {/* Green Capsicum cube */}
          <rect
            x="40"
            y="42"
            width="16"
            height="15"
            rx="2.5"
            fill="url(#sh-capsicum)"
            transform="rotate(18 48 49)"
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.25))"
          />
          <path d="M 43 45 L 53 49" stroke="#052e16" strokeWidth="1.5" strokeLinecap="round" />
          {/* Charred paneer cube 2 */}
          <rect
            x="52"
            y="26"
            width="20"
            height="18"
            rx="3"
            fill="url(#sh-tikka-marinade)"
            transform="rotate(25 62 35)"
            filter="drop-shadow(0 3px 4px rgba(0,0,0,0.3))"
          />
          <path d="M 56 30 L 68 36" stroke="#180404" strokeWidth="2" strokeLinecap="round" />
          {/* Red Onion petal */}
          <path
            d="M 68 18 C 76 22, 78 30, 72 36 C 68 32, 66 24, 68 18 Z"
            fill="url(#sh-onion-slice)"
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.2))"
          />
        </svg>
      );

    case 'dish-gulab-jamun':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-jamun-1" cx="38%" cy="32%" r="62%">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="40%" stopColor="#5b2408" />
              <stop offset="85%" stopColor="#331203" />
              <stop offset="100%" stopColor="#1a0801" />
            </radialGradient>
            <radialGradient id="sh-jamun-2" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#a14710" />
              <stop offset="45%" stopColor="#662909" />
              <stop offset="90%" stopColor="#381504" />
              <stop offset="100%" stopColor="#1e0a02" />
            </radialGradient>
            <radialGradient id="sh-syrup" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(245,158,11,0.5)" />
              <stop offset="70%" stopColor="rgba(217,119,6,0.25)" />
              <stop offset="100%" stopColor="rgba(180,83,9,0)" />
            </radialGradient>
          </defs>
          {/* Glistening amber sugar syrup puddle */}
          <ellipse cx="50" cy="56" rx="42" ry="24" fill="url(#sh-syrup)" />
          {/* Gulab Jamun 1 */}
          <circle
            cx="38"
            cy="52"
            r="18"
            fill="url(#sh-jamun-1)"
            filter="drop-shadow(0 6px 8px rgba(26,8,1,0.55))"
          />
          {/* Glossy syrup highlight 1 */}
          <ellipse cx="33" cy="44" rx="6" ry="3" fill="#ffffff" opacity="0.45" transform="rotate(-25 33 44)" />
          {/* Gulab Jamun 2 */}
          <circle
            cx="62"
            cy="48"
            r="17"
            fill="url(#sh-jamun-2)"
            filter="drop-shadow(0 6px 8px rgba(26,8,1,0.55))"
          />
          {/* Glossy syrup highlight 2 */}
          <ellipse cx="58" cy="41" rx="5.5" ry="2.8" fill="#ffffff" opacity="0.45" transform="rotate(-25 58 41)" />
          {/* Crushed pistachio sliver */}
          <rect x="36" y="46" width="3" height="1.5" rx="0.5" fill="#4ade80" />
          <rect x="62" y="43" width="3.5" height="1.8" rx="0.5" fill="#4ade80" />
          {/* Silver vark hint */}
          <polygon points="41,50 44,48 43,52" fill="#ffffff" opacity="0.8" />
        </svg>
      );

    case 'dish-papad':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-papad-dough" cx="45%" cy="45%" r="52%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="40%" stopColor="#fef08a" />
              <stop offset="80%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </radialGradient>
          </defs>
          {/* Crisp circular roasted papad disc */}
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="url(#sh-papad-dough)"
            stroke="#a16207"
            strokeWidth="0.8"
            filter="drop-shadow(0 5px 6px rgba(161,98,7,0.35))"
          />
          {/* Burnt lentil roast specks */}
          <circle cx="34" cy="36" r="2.2" fill="#451a03" opacity="0.9" />
          <circle cx="58" cy="30" r="2.6" fill="#451a03" opacity="0.9" />
          <circle cx="48" cy="48" r="1.8" fill="#451a03" opacity="0.85" />
          <circle cx="68" cy="54" r="2.8" fill="#451a03" opacity="0.9" />
          <circle cx="32" cy="62" r="2.4" fill="#451a03" opacity="0.9" />
          <circle cx="54" cy="68" r="2.2" fill="#451a03" opacity="0.85" />
          {/* Cracked roasted crisp line */}
          <path d="M 38 42 Q 52 50 64 44" stroke="#78350f" strokeWidth="1" fill="none" opacity="0.6" />
        </svg>
      );

    case 'dish-chutneys':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-mint" cx="40%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="50%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
            <radialGradient id="sh-mango" cx="40%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
            <linearGradient id="sh-lemon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>
          </defs>
          {/* Emerald Mint-Coriander Chutney dollop */}
          <ellipse
            cx="34"
            cy="52"
            rx="16"
            ry="14"
            fill="url(#sh-mint)"
            filter="drop-shadow(0 4px 5px rgba(20,83,45,0.4))"
          />
          <ellipse cx="31" cy="48" rx="5" ry="3" fill="#86efac" opacity="0.5" />
          {/* Amber Mango Chunda dollop */}
          <ellipse
            cx="66"
            cy="50"
            rx="16"
            ry="14"
            fill="url(#sh-mango)"
            filter="drop-shadow(0 4px 5px rgba(180,83,9,0.4))"
          />
          <ellipse cx="63" cy="46" rx="5" ry="3" fill="#fef08a" opacity="0.6" />
          {/* Fresh Lemon Crescent Wedge */}
          <path
            d="M 40 76 C 50 68, 62 68, 70 76 Z"
            fill="url(#sh-lemon)"
            stroke="#a16207"
            strokeWidth="0.8"
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.25))"
          />
          {/* Pinch of white salt */}
          <circle cx="50" cy="32" r="3" fill="#ffffff" filter="drop-shadow(0 1px 2px rgba(0,0,0,0.2))" />
        </svg>
      );

    case 'dish-banana-chips':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-chip" cx="45%" cy="45%" r="52%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </radialGradient>
          </defs>
          {/* Stack of golden plantain rounds */}
          <ellipse cx="36" cy="58" rx="15" ry="12" fill="url(#sh-chip)" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.2))" />
          <ellipse cx="56" cy="62" rx="15" ry="12" fill="url(#sh-chip)" filter="drop-shadow(0 2px 3px rgba(0,0,0,0.2))" />
          <ellipse cx="46" cy="44" rx="16" ry="13" fill="url(#sh-chip)" filter="drop-shadow(0 3px 4px rgba(0,0,0,0.3))" />
          {/* Banana chip core ring */}
          <ellipse cx="46" cy="44" rx="4" ry="3" stroke="#854d0e" strokeWidth="0.8" fill="none" opacity="0.6" />
          {/* Crispy curry leaf */}
          <path d="M 58 38 C 66 34, 70 42, 64 46 Z" fill="#15803d" />
        </svg>
      );

    case 'dish-desi-ghee':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className={`drop-shadow-md transition-transform duration-200 ${className}`}
          fill="none"
        >
          <defs>
            <radialGradient id="sh-ghee-drop" cx="40%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#facc15" />
              <stop offset="85%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          {/* Golden molten ghee swirl & splash */}
          <path
            d="M 50 18 C 58 30, 78 44, 76 64 C 74 80, 58 84, 46 82 C 30 80, 24 66, 28 50 C 30 38, 44 26, 50 18 Z"
            fill="url(#sh-ghee-drop)"
            filter="drop-shadow(0 5px 7px rgba(180,83,9,0.45))"
          />
          {/* Translucent liquid reflection highlight */}
          <path
            d="M 44 32 C 40 44, 36 56, 38 68"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.75"
            fill="none"
          />
          {/* Little droplet */}
          <circle cx="70" cy="38" r="4" fill="url(#sh-ghee-drop)" />
        </svg>
      );

    default:
      return null;
  }
}

/* =====================================================================
   2. PLATED FOOD GRAPHICS (Directly on the Banana Leaf, NO BOWLS!)
   ===================================================================== */
export function PlatedFoodGraphic({ id }: { id: string }) {
  switch (id) {
    case 'dish-biryani':
      return (
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
            <defs>
              <radialGradient id="leaf-biryani-base" cx="48%" cy="45%" r="50%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="20%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#f59e0b" />
                <stop offset="85%" stopColor="#d97706" />
                <stop offset="100%" stopColor="#92400e" />
              </radialGradient>
              <radialGradient id="rice-shadow" cx="50%" cy="50%" r="50%">
                <stop offset="60%" stopColor="rgba(10,30,15,0.6)" />
                <stop offset="100%" stopColor="rgba(10,30,15,0)" />
              </radialGradient>
            </defs>
            {/* Natural drop shadow on the leaf */}
            <ellipse cx="100" cy="118" rx="84" ry="46" fill="url(#rice-shadow)" />

            {/* Steaming Saffron Rice Mound */}
            <path
              d="M 30 115 Q 40 50 100 36 Q 160 50 170 115 Q 146 142 100 146 Q 50 142 30 115 Z"
              fill="url(#leaf-biryani-base)"
            />

            {/* 60+ individual slender basmati rice grains */}
            {Array.from({ length: 48 }).map((_, i) => {
              const angle = (i * 137.5) * (Math.PI / 180);
              const r = Math.sqrt(i / 48) * 52;
              // Round to fixed decimals so server and browser render identical SVG (avoids hydration mismatch)
              const x = (100 + r * Math.cos(angle)).toFixed(2);
              const y = (92 + r * Math.sin(angle) * 0.72).toFixed(2);
              const rot = ((i * 47) % 90) - 45;
              const col = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fef08a' : '#fbbf24';
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx="6.5"
                  ry="2"
                  fill={col}
                  transform={`rotate(${rot} ${x} ${y})`}
                  opacity="0.95"
                />
              );
            })}

            {/* Crispy Fried Caramelized Onions (Birista) */}
            <path d="M 76 68 Q 94 62 108 72" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
            <path d="M 96 92 Q 116 86 132 94" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
            <path d="M 62 98 Q 78 92 90 102" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 106 116 Q 124 110 138 120" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />

            {/* Golden Roasted Cashews */}
            <path
              d="M 88 54 C 84 48, 100 44, 106 50 C 112 56, 106 64, 98 62 C 94 60, 90 56, 88 54 Z"
              fill="#fef3c7"
              stroke="#d97706"
              strokeWidth="0.8"
            />
            <path
              d="M 120 78 C 116 72, 130 68, 136 74 C 142 80, 136 88, 128 86 Z"
              fill="#fef3c7"
              stroke="#d97706"
              strokeWidth="0.8"
            />

            {/* Fresh Green Mint & Coriander leaves */}
            <path d="M 102 72 C 114 62, 128 68, 126 80 C 116 84, 106 78, 102 72 Z" fill="#15803d" />
            <path d="M 78 88 C 88 78, 100 84, 98 94 C 90 98, 82 92, 78 88 Z" fill="#15803d" />
          </svg>

          {/* Steaming Wisps */}
          <div className="absolute -top-3 font-mono text-base opacity-75 animate-steam text-amber-100">☁</div>
          <div className="absolute top-2 right-12 font-mono text-xs opacity-65 animate-steam-delayed text-amber-100">☁</div>
        </div>
      );

    case 'dish-dal-makhani':
      return (
        <div className="relative w-36 h-30 sm:w-42 sm:h-34 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 160 130" className="w-full h-full drop-shadow-2xl">
            <defs>
              <radialGradient id="leaf-dal-makhani" cx="44%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#4a220e" />
                <stop offset="45%" stopColor="#301306" />
                <stop offset="85%" stopColor="#1e0902" />
                <stop offset="100%" stopColor="#100501" />
              </radialGradient>
              <radialGradient id="leaf-butter-glow" cx="35%" cy="30%" r="55%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </radialGradient>
            </defs>
            {/* Natural slow-simmered dal puddle directly spreading on the leaf */}
            <path
              d="M 22 62 C 18 36, 44 20, 80 20 C 120 20, 142 40, 138 68 C 134 98, 108 114, 76 112 C 38 110, 26 90, 22 62 Z"
              fill="url(#leaf-dal-makhani)"
            />
            {/* Real whole black urad lentil grains showing */}
            <circle cx="48" cy="46" r="3.2" fill="#120501" opacity="0.8" />
            <circle cx="106" cy="54" r="3.5" fill="#120501" opacity="0.8" />
            <circle cx="68" cy="88" r="3.8" fill="#120501" opacity="0.8" />
            <circle cx="98" cy="84" r="3.2" fill="#120501" opacity="0.8" />
            {/* Fresh cream ribbon swirl */}
            <path
              d="M 42 60 Q 60 38 98 44 Q 120 50 108 74 Q 96 94 66 84"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.8"
              fill="none"
            />
            {/* Melting freshly churned white butter (Makhan) dollop */}
            <ellipse
              cx="78"
              cy="58"
              rx="14"
              ry="11"
              fill="url(#leaf-butter-glow)"
              className="animate-butter-melt"
            />
            <ellipse cx="75" cy="55" rx="5" ry="3.5" fill="#ffffff" opacity="0.9" />
          </svg>
        </div>
      );

    case 'dish-shahi-paneer':
      return (
        <div className="relative w-36 h-32 sm:w-42 sm:h-36 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-2xl">
            <defs>
              <radialGradient id="leaf-paneer-gravy" cx="42%" cy="38%" r="56%">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="45%" stopColor="#ea580c" />
                <stop offset="80%" stopColor="#c2410c" />
                <stop offset="100%" stopColor="#7c2d12" />
              </radialGradient>
              <linearGradient id="leaf-paneer-cube" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="70%" stopColor="#fef3c7" />
                <stop offset="100%" stopColor="#fde047" />
              </linearGradient>
            </defs>
            {/* Silky Cashew-Makhani Gravy puddle directly on leaf */}
            <path
              d="M 22 68 C 20 40, 46 24, 82 24 C 122 24, 142 46, 138 78 C 134 108, 104 122, 70 120 C 38 118, 24 96, 22 68 Z"
              fill="url(#leaf-paneer-gravy)"
            />
            {/* Paneer Cubes with golden seared crust */}
            <g>
              <rect x="42" y="46" width="22" height="20" rx="3.5" fill="url(#leaf-paneer-cube)" transform="rotate(-12 53 56)" />
              <path d="M 45 49 L 58 53" stroke="#b45309" strokeWidth="1.8" opacity="0.8" />
              <rect x="78" y="44" width="24" height="21" rx="3.5" fill="url(#leaf-paneer-cube)" transform="rotate(16 90 54)" />
              <path d="M 82 48 L 96 52" stroke="#b45309" strokeWidth="1.8" opacity="0.8" />
              <rect x="62" y="76" width="22" height="20" rx="3.5" fill="url(#leaf-paneer-cube)" transform="rotate(-18 73 86)" />
              <path d="M 66 80 L 78 84" stroke="#b45309" strokeWidth="1.8" opacity="0.8" />
            </g>
            {/* Fresh Cream Drizzle Swirl */}
            <path
              d="M 38 78 Q 62 62 104 68 Q 124 74 116 94"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.85"
              fill="none"
            />
            {/* Ginger Julienne & Cilantro */}
            <line x1="56" y1="52" x2="68" y2="48" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="88" y1="68" x2="98" y2="62" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="72" cy="64" r="2" fill="#15803d" />
            <circle cx="84" cy="82" r="1.8" fill="#15803d" />
          </svg>
        </div>
      );

    case 'dish-butter-naan':
      return (
        <div className="relative w-40 h-34 sm:w-46 sm:h-38 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 170 140" className="w-full h-full drop-shadow-2xl">
            <defs>
              <radialGradient id="leaf-naan-dough" cx="44%" cy="40%" r="58%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="35%" stopColor="#fef3c7" />
                <stop offset="75%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#d97706" />
              </radialGradient>
            </defs>
            {/* Charred Folded Artisan Tandoori Naan */}
            <path
              d="M 30 105 C 22 72, 36 34, 76 22 C 118 28, 142 66, 136 102 C 126 124, 52 126, 30 105 Z"
              fill="url(#leaf-naan-dough)"
              stroke="#b45309"
              strokeWidth="1.6"
            />
            {/* Tandoor Char Blisters */}
            <ellipse cx="64" cy="50" rx="9" ry="6" fill="#301306" opacity="0.9" />
            <ellipse cx="98" cy="62" rx="10" ry="6.5" fill="#301306" opacity="0.88" />
            <ellipse cx="56" cy="84" rx="11" ry="7" fill="#301306" opacity="0.92" />
            <ellipse cx="96" cy="98" rx="12" ry="7.5" fill="#301306" opacity="0.85" />
            {/* Glistening melted ghee glaze */}
            <path
              d="M 52 42 Q 80 36 108 48"
              stroke="#fef08a"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.85"
              fill="none"
            />
            {/* Cilantro flecks */}
            <circle cx="72" cy="62" r="2" fill="#15803d" />
            <circle cx="88" cy="78" r="2.2" fill="#15803d" />
            <circle cx="58" cy="70" r="1.8" fill="#15803d" />
          </svg>
        </div>
      );

    case 'dish-paneer-tikka':
      return (
        <div className="relative w-38 h-32 sm:w-44 sm:h-36 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 160 130" className="w-full h-full drop-shadow-2xl">
            <line x1="20" y1="110" x2="140" y2="20" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
            {/* Cube 1 */}
            <rect x="36" y="70" width="26" height="24" rx="4" fill="#dc2626" transform="rotate(22 49 82)" />
            <path d="M 40 76 L 56 84" stroke="#180404" strokeWidth="2.5" strokeLinecap="round" />
            {/* Green Capsicum */}
            <rect x="58" y="52" width="20" height="20" rx="3" fill="#16a34a" transform="rotate(18 68 62)" />
            <path d="M 62 56 L 74 62" stroke="#052e16" strokeWidth="2" strokeLinecap="round" />
            {/* Cube 2 */}
            <rect x="76" y="34" width="26" height="24" rx="4" fill="#dc2626" transform="rotate(25 89 46)" />
            <path d="M 80 40 L 96 48" stroke="#180404" strokeWidth="2.5" strokeLinecap="round" />
            {/* Onion Petal */}
            <path d="M 104 22 C 114 28, 118 40, 110 48 C 104 42, 102 30, 104 22 Z" fill="#db2777" />
          </svg>
        </div>
      );

    case 'dish-gulab-jamun':
      return (
        <div className="relative w-32 h-28 sm:w-38 sm:h-32 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 140 120" className="w-full h-full drop-shadow-2xl">
            <ellipse cx="70" cy="70" rx="55" ry="32" fill="rgba(245,158,11,0.3)" />
            {/* Jamun 1 */}
            <circle cx="52" cy="64" r="24" fill="#451a03" />
            <ellipse cx="46" cy="54" rx="8" ry="4" fill="#ffffff" opacity="0.45" transform="rotate(-25 46 54)" />
            {/* Jamun 2 */}
            <circle cx="86" cy="58" r="22" fill="#522005" />
            <ellipse cx="80" cy="49" rx="7" ry="3.5" fill="#ffffff" opacity="0.45" transform="rotate(-25 80 49)" />
            {/* Pistachio slivers & vark */}
            <rect x="50" y="58" width="4.5" height="2" rx="0.8" fill="#4ade80" />
            <rect x="86" y="52" width="4" height="2" rx="0.8" fill="#4ade80" />
            <polygon points="58,62 62,60 60,65" fill="#ffffff" opacity="0.85" />
          </svg>
        </div>
      );

    case 'dish-papad':
      return (
        <div className="relative w-36 h-36 sm:w-42 sm:h-42 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 150 150" className="w-full h-full drop-shadow-2xl">
            <circle cx="75" cy="75" rx="58" ry="58" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
            <circle cx="48" cy="54" r="3.5" fill="#451a03" opacity="0.9" />
            <circle cx="86" cy="44" r="4" fill="#451a03" opacity="0.9" />
            <circle cx="72" cy="74" r="3" fill="#451a03" opacity="0.85" />
            <circle cx="106" cy="84" r="4.2" fill="#451a03" opacity="0.9" />
            <circle cx="46" cy="98" r="3.6" fill="#451a03" opacity="0.9" />
            <circle cx="84" cy="108" r="3.2" fill="#451a03" opacity="0.85" />
            <path d="M 54 62 Q 78 76 98 66" stroke="#78350f" strokeWidth="1.5" fill="none" opacity="0.6" />
          </svg>
        </div>
      );

    case 'dish-chutneys':
      return (
        <div className="relative w-32 h-26 sm:w-36 sm:h-30 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 140 100" className="w-full h-full drop-shadow-2xl">
            {/* Mint Chutney dollop */}
            <ellipse cx="44" cy="50" rx="22" ry="18" fill="#16a34a" />
            <ellipse cx="40" cy="44" rx="7" ry="4" fill="#86efac" opacity="0.55" />
            {/* Mango Chunda dollop */}
            <ellipse cx="94" cy="48" rx="22" ry="18" fill="#ea580c" />
            <ellipse cx="90" cy="42" rx="7" ry="4" fill="#fef08a" opacity="0.65" />
            {/* Lemon Wedge */}
            <path d="M 54 84 C 68 72, 86 72, 98 84 Z" fill="#facc15" stroke="#a16207" strokeWidth="1" />
            {/* Salt */}
            <circle cx="68" cy="24" r="4" fill="#ffffff" />
          </svg>
        </div>
      );

    case 'dish-banana-chips':
      return (
        <div className="relative w-32 h-24 sm:w-36 sm:h-28 flex items-center justify-center animate-drop-food select-none pointer-events-none">
          <svg viewBox="0 0 140 100" className="w-full h-full drop-shadow-2xl">
            <ellipse cx="46" cy="62" rx="20" ry="15" fill="#facc15" stroke="#a16207" strokeWidth="0.8" />
            <ellipse cx="78" cy="68" rx="20" ry="15" fill="#eab308" stroke="#a16207" strokeWidth="0.8" />
            <ellipse cx="62" cy="44" rx="22" ry="16" fill="#fde047" stroke="#a16207" strokeWidth="0.8" />
            <ellipse cx="62" cy="44" rx="5" ry="3.5" stroke="#854d0e" strokeWidth="1" fill="none" opacity="0.7" />
          </svg>
        </div>
      );

    case 'dish-desi-ghee':
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-35 animate-ghee-flow"
          viewBox="0 0 500 500"
          fill="none"
        >
          <path
            d="M 220 160 Q 250 240 235 290 Q 230 330 255 365"
            stroke="#fde047"
            strokeWidth="5.5"
            strokeLinecap="round"
            filter="drop-shadow(0 3px 6px rgba(234, 179, 8, 0.8))"
          />
          <path
            d="M 275 190 Q 285 235 268 285"
            stroke="#facc15"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.95"
          />
        </svg>
      );

    default:
      return null;
  }
}
