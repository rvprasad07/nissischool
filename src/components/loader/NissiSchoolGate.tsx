'use client';

import React from 'react';

interface NissiSchoolGateProps {
  isOpen: boolean;
  isBusEntering: boolean;
}

export function NissiSchoolGateBack({ isOpen, isBusEntering }: NissiSchoolGateProps) {
  return (
    <svg
      viewBox="0 0 210 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full overflow-visible select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="portalGlow" cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity={isBusEntering ? '0.62' : isOpen ? '0.38' : '0.12'} />
          <stop offset="60%" stopColor="#D99B26" stopOpacity={isBusEntering ? '0.24' : '0.08'} />
          <stop offset="100%" stopColor="#091423" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pillarStoneBack" x1="0" y1="60" x2="0" y2="176" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2D9C8" />
          <stop offset="50%" stopColor="#C9BEA8" />
          <stop offset="100%" stopColor="#9C907A" />
        </linearGradient>
        <linearGradient id="archMetal" x1="25" y1="15" x2="185" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      <ellipse cx="105" cy="128" rx="76" ry="58" fill="url(#portalGlow)" />

      <g opacity={isOpen ? 0.45 : 0.18} className="transition-opacity duration-500">
        <circle cx="88" cy="126" r="22" fill="#1E3A2F" />
        <circle cx="122" cy="130" r="26" fill="#163026" />
        <circle cx="105" cy="116" r="18" fill="#234739" />
      </g>

      <g>
        <rect x="18" y="76" width="28" height="100" rx="2" fill="url(#pillarStoneBack)" stroke="#645B4B" strokeWidth="1.4" />
        <line x1="18" y1="100" x2="46" y2="100" stroke="#786E5C" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="18" y1="125" x2="46" y2="125" stroke="#786E5C" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="18" y1="150" x2="46" y2="150" stroke="#786E5C" strokeOpacity="0.45" strokeWidth="1" />
        <rect x="13" y="69" width="38" height="9" rx="2" fill="#E8E1D3" stroke="#645B4B" strokeWidth="1.2" />
        <rect x="14" y="170" width="36" height="8" rx="1.5" fill="#8C816E" />
        <rect x="26" y="54" width="12" height="15" rx="2" fill="#FDE68A" stroke="#92400E" strokeWidth="1.4" />
        <path d="M23 54 L32 47 L41 54 Z" fill="#1E293B" />
        <circle cx="32" cy="61" r="14" fill="#FDE047" fillOpacity="0.22" />
      </g>

      <g>
        <path d="M32 70 C36 22 174 22 178 70" stroke="url(#archMetal)" strokeWidth="12" strokeLinecap="round" />
        <path d="M36 70 C40 31 170 31 174 70" stroke="#D99B26" strokeWidth="2" strokeLinecap="round" />
        <circle cx="52" cy="50" r="3.5" stroke="#D99B26" strokeWidth="1.5" />
        <circle cx="158" cy="50" r="3.5" stroke="#D99B26" strokeWidth="1.5" />

        <path d="M95 14 H115 V26 C115 32 105 37 105 37 C105 37 95 32 95 26 V14 Z" fill="#0F2A4A" stroke="#F5B82E" strokeWidth="1.8" />
        <path d="M105 19 L107.2 24 L112 24.4 L108.3 27.6 L109.4 32.3 L105 29.8 L100.6 32.3 L101.7 27.6 L98 24.4 L102.8 24 Z" fill="#F5B82E" />

        <rect x="44" y="38" width="122" height="24" rx="4" fill="#0F2A4A" stroke="#F5B82E" strokeWidth="1.8" />
        <rect x="47.5" y="41.5" width="115" height="17" rx="2" stroke="#F5B82E" strokeOpacity="0.38" strokeWidth="0.9" />
        <text
          x="105"
          y="54.2"
          textAnchor="middle"
          fill="#FEF3C7"
          fontSize="11.2"
          fontWeight="800"
          letterSpacing="2"
          style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
        >
          NISSI SCHOOL
        </text>
      </g>

      <g
        style={{
          transformOrigin: '46px 128px',
          transform: isOpen ? 'scaleX(0.18) skewY(-8deg)' : 'scaleX(1)',
          transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <rect x="46" y="92" width="58" height="82" fill="#0F172A" fillOpacity="0.38" stroke="#475569" strokeWidth="2" />
        {[56, 68, 80, 92].map((barX) => (
          <g key={barX}>
            <line x1={barX} y1="88" x2={barX} y2="174" stroke="#64748B" strokeWidth="2.2" />
            <polygon points={`${barX},82 ${barX - 3},89 ${barX + 3},89`} fill="#D99B26" />
          </g>
        ))}
        <line x1="46" y1="114" x2="104" y2="114" stroke="#64748B" strokeWidth="2" />
        <line x1="46" y1="154" x2="104" y2="154" stroke="#64748B" strokeWidth="2" />
      </g>

      <g
        style={{
          transformOrigin: '164px 128px',
          transform: isOpen ? 'scaleX(0.18) skewY(8deg)' : 'scaleX(1)',
          transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <rect x="106" y="92" width="58" height="82" fill="#0F172A" fillOpacity="0.38" stroke="#475569" strokeWidth="2" />
        {[118, 130, 142, 154].map((barX) => (
          <g key={barX}>
            <line x1={barX} y1="88" x2={barX} y2="174" stroke="#64748B" strokeWidth="2.2" />
            <polygon points={`${barX},82 ${barX - 3},89 ${barX + 3},89`} fill="#D99B26" />
          </g>
        ))}
        <line x1="106" y1="114" x2="164" y2="114" stroke="#64748B" strokeWidth="2" />
        <line x1="106" y1="154" x2="164" y2="154" stroke="#64748B" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function NissiSchoolGateFront({ isBusEntering }: { isBusEntering: boolean }) {
  return (
    <svg
      viewBox="0 0 210 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full overflow-visible select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pillarStoneFront" x1="0" y1="60" x2="0" y2="176" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6ECD6" />
          <stop offset="50%" stopColor="#DFCCA6" />
          <stop offset="100%" stopColor="#B59E74" />
        </linearGradient>
      </defs>

      <g>
        <rect x="164" y="76" width="30" height="100" rx="2" fill="url(#pillarStoneFront)" stroke="#5A452B" strokeWidth="1.4" />
        <line x1="164" y1="100" x2="194" y2="100" stroke="#7A6242" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="164" y1="125" x2="194" y2="125" stroke="#7A6242" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="164" y1="150" x2="194" y2="150" stroke="#7A6242" strokeOpacity="0.45" strokeWidth="1" />
        <rect x="159" y="69" width="40" height="9" rx="2" fill="#FAF2DF" stroke="#5A452B" strokeWidth="1.2" />
        <rect x="160" y="170" width="38" height="8" rx="1.5" fill="#9A835E" />
        <rect x="173" y="54" width="12" height="15" rx="2" fill="#FBF0BE" stroke="#8C6218" strokeWidth="1.4" />
        <path d="M170 54 L179 47 L188 54 Z" fill="#3B2814" />
        <circle
          cx="179"
          cy="61"
          r={isBusEntering ? '19' : '14'}
          fill="#E5C158"
          fillOpacity={isBusEntering ? '0.38' : '0.24'}
          className="transition-all duration-300"
        />
      </g>
    </svg>
  );
}
