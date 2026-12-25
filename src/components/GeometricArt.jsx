import React from 'react';

/**
 * Reusable high-fashion geometric SVG graphic artworks inspired by
 * luxury perfume cut-crystal facets, couture arches, and foil-stamped boxes.
 * Crisp vector geometry — zero blur, zero mushy gradients — looks like custom print art.
 */

/** 1. Cut-Crystal Facet & Diamond Frame (ideal for top-right corners on Rich Pink or White) */
export function CrystalFacetArt({
  stroke = '#FFFFFF',
  accent = '#EF232A',
  className = '',
  opacity = 0.28,
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 280"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      {/* Outer angled prism frame */}
      <polygon points="280,0 280,240 40,0" stroke={stroke} strokeWidth="1.2" />
      <polygon points="280,0 280,185 95,0" stroke={stroke} strokeWidth="1.2" />
      <polygon points="280,0 280,130 150,0" stroke={stroke} strokeWidth="1.2" />

      {/* Interlocking cut-crystal diamonds */}
      <polygon points="196,26 254,84 196,142 138,84" stroke={stroke} strokeWidth="1.3" />
      <polygon points="196,46 234,84 196,122 158,84" stroke={stroke} strokeWidth="1" />
      <line x1="196" y1="26" x2="196" y2="142" stroke={stroke} strokeWidth="0.9" />
      <line x1="138" y1="84" x2="254" y2="84" stroke={stroke} strokeWidth="0.9" />

      {/* Solid highlight diamond core + fine nodes */}
      <polygon points="196,74 206,84 196,94 186,84" fill={stroke} />
      <polygon points="244,158 252,166 244,174 236,166" fill={accent} />
      <circle cx="114" cy="36" r="3" fill={stroke} />
      <circle cx="244" cy="212" r="2.5" fill={stroke} />
    </svg>
  );
}

/** 2. Couture Concentric Arches & Architectural Grid (ideal for bottom-right or full card backdrop) */
export function CoutureArchArt({
  stroke = '#FFFFFF',
  className = '',
  opacity = 0.24,
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 220"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      {/* Concentric quarter-circle arches */}
      <path d="M260,220 L260,20 A200,200 0 0,0 60,220 Z" stroke={stroke} strokeWidth="1.2" />
      <path d="M260,220 L260,65 A155,155 0 0,0 105,220 Z" stroke={stroke} strokeWidth="1.2" />
      <path d="M260,220 L260,110 A110,110 0 0,0 150,220 Z" stroke={stroke} strokeWidth="1.2" />
      <path d="M260,220 L260,155 A65,65 0 0,0 195,220 Z" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="1.2" />

      {/* Crisp radial facet rays */}
      <line x1="260" y1="220" x2="115" y2="75" stroke={stroke} strokeWidth="1" />
      <line x1="260" y1="220" x2="185" y2="35" stroke={stroke} strokeWidth="0.9" />
      <line x1="260" y1="220" x2="75" y2="145" stroke={stroke} strokeWidth="0.9" />

      {/* Geometric corner diamond */}
      <polygon points="150,110 159,119 150,128 141,119" fill={stroke} />
    </svg>
  );
}

/** 3. Prism Honeycomb & Diagonal Lines (ideal for Trust Cards & Campaign Panels) */
export function PrismMeshArt({
  stroke = '#FFFFFF',
  className = '',
  opacity = 0.22,
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 200"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      {/* Crisp isometric hexagon cluster */}
      <polygon points="175,18 212,39 212,81 175,102 138,81 138,39" stroke={stroke} strokeWidth="1.3" />
      <polygon points="175,32 199,46 199,74 175,88 151,74 151,46" stroke={stroke} strokeWidth="0.9" />
      <polygon points="212,81 249,102 249,144 212,165 175,144 175,102" stroke={stroke} strokeWidth="1.2" />
      <polygon points="138,81 175,102 175,144 138,165 101,144 101,102" stroke={stroke} strokeWidth="1.1" />
      <polygon points="175,52 183,60 175,68 167,60" fill={stroke} />

      {/* Parallel framing lines */}
      <line x1="90" y1="0" x2="240" y2="150" stroke={stroke} strokeWidth="1" />
      <line x1="130" y1="0" x2="240" y2="110" stroke={stroke} strokeWidth="1" />
      <circle cx="138" cy="123" r="3" fill={stroke} />
    </svg>
  );
}

/** 4. Minimal Corner Ribbon Frame (bottom-left companion accent) */
export function CornerLinesArt({
  stroke = '#FFFFFF',
  className = '',
  opacity = 0.24,
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      <path d="M0,40 L160,200" stroke={stroke} strokeWidth="1.3" />
      <path d="M0,82 L118,200" stroke={stroke} strokeWidth="1.3" />
      <path d="M0,124 L76,200" stroke={stroke} strokeWidth="1.3" />
      <rect x="22" y="148" width="24" height="24" transform="rotate(45 34 160)" stroke={stroke} strokeWidth="1.2" />
      <rect x="30" y="156" width="8" height="8" transform="rotate(45 34 160)" fill={stroke} />
    </svg>
  );
}
