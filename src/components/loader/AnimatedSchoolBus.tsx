'use client';

import React from 'react';

interface AnimatedSchoolBusProps {
  isDriving?: boolean;
  isEnteringGate?: boolean;
  className?: string;
}

export default function AnimatedSchoolBus({
  isDriving = true,
  isEnteringGate = false,
  className = '',
}: AnimatedSchoolBusProps) {
  return (
    <div
      className={`relative select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 210 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto overflow-visible"
      >
        <defs>
          <linearGradient id="busBodyGrad" x1="0" y1="18" x2="0" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4DC82" />
            <stop offset="55%" stopColor="#E5C158" />
            <stop offset="100%" stopColor="#C49328" />
          </linearGradient>
          <linearGradient id="headlightBeam" x1="176" y1="58" x2="256" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBF0BE" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#E5C158" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#E5C158" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="windowGlass" x1="0" y1="26" x2="0" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#43301E" />
            <stop offset="100%" stopColor="#24190E" />
          </linearGradient>
        </defs>

        <ellipse cx="96" cy="84" rx="68" ry="5.5" fill="#020617" fillOpacity="0.55" />

        {isDriving && (
          <g>
            <circle cx="16" cy="69" r="5" fill="#E2E8F0" fillOpacity="0.55" className="animate-exhaust-1" />
            <circle cx="12" cy="66" r="4" fill="#CBD5E1" fillOpacity="0.48" className="animate-exhaust-2" />
            <circle cx="18" cy="71" r="3.5" fill="#F8FAFC" fillOpacity="0.45" className="animate-exhaust-3" />
            <line x1="4" y1="30" x2="20" y2="30" stroke="#FCD34D" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" className="animate-speed-streak" />
            <line x1="-4" y1="42" x2="14" y2="42" stroke="#94A3B8" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" className="animate-speed-streak" />
          </g>
        )}

        <path
          d="M174 55 L248 42 L248 80 L174 66 Z"
          fill="url(#headlightBeam)"
          className="transition-opacity duration-300"
          opacity={isEnteringGate ? 0.95 : 0.72}
        />

        <g
          className={isDriving ? 'animate-bus-bob' : ''}
          style={{
            transformOrigin: '100px 68px',
            transform: isEnteringGate ? 'rotate(1.4deg) translateY(-1px)' : undefined,
          }}
        >
          <rect x="17" y="67" width="12" height="5" rx="2.5" fill="#64748B" />
          <rect x="46" y="14" width="66" height="4" rx="2" fill="#5A3E1E" />
          <rect x="128" y="12" width="12" height="7" rx="3" fill="#C83219" />
          <circle cx="134" cy="14" r="3.5" fill="#FBF0BE" opacity="0.9" />

          <path
            d="M28 24 C28 19.5 31.5 16 36 16 H139 C144 16 147.5 19.5 149 24.5 L155 44 H168 C173.5 44 177 47.5 177 53 V67 C177 70.5 174 73 170 73 H32 C28.5 73 26 70.5 26 67 V28 C26 25.5 26.8 24 28 24 Z"
            fill="url(#busBodyGrad)"
            stroke="#4A3319"
            strokeWidth="1.8"
          />

          <path
            d="M37 19 H137 C140 19 142 20.5 143 22.5 H34 C34.5 20.5 35.5 19 37 19 Z"
            fill="#FBF6E4"
            fillOpacity="0.72"
          />

          <rect x="26" y="51" width="149" height="4.5" fill="#3B2814" />
          <rect x="26" y="57.5" width="124" height="2" fill="#3B2814" fillOpacity="0.65" />

          <text
            x="88"
            y="67.5"
            textAnchor="middle"
            fill="#B92B14"
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="1.6"
            style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
          >
            NISSI SCHOOL
          </text>

          {[34, 59, 84, 109].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="25" width="20" height="20" rx="3.5" fill="url(#windowGlass)" stroke="#0F172A" strokeWidth="1.4" />
              <path d={`M${x + 3} 28 L${x + 8} 28 L${x + 4} 38 L${x + 2.5} 38 Z`} fill="#FFFFFF" fillOpacity="0.16" />
              <circle cx={x + 10} cy={idx % 2 === 0 ? 35.5 : 36.5} r="4" fill={idx === 1 ? '#FDE68A' : idx === 2 ? '#FCA5A5' : '#BAE6FD'} />
              <path
                d={`M${x + 5.5} 44.5 C${x + 5.5} 40.5 ${x + 14.5} 40.5 ${x + 14.5} 44.5`}
                fill={idx === 0 ? '#38BDF8' : idx === 1 ? '#F472B6' : idx === 2 ? '#34D399' : '#FB923C'}
              />
              {idx === 2 && (
                <path d={`M${x + 14} 37 L${x + 17.5} 31.5`} stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
              )}
            </g>
          ))}

          <path d="M134 25 H144.5 L150.5 45 H134 V25 Z" fill="url(#windowGlass)" stroke="#0F172A" strokeWidth="1.4" />
          <circle cx="141" cy="36" r="3.6" fill="#FDE68A" />
          <path d="M137 33.5 H146.5 L144.5 31.5 H138 Z" fill="#1E3A8A" />
          <path d="M136.5 44.5 C136.5 40.5 145 40.5 145.5 44.5" fill="#1E40AF" />

          <polygon points="128,46 132,46 134,48 134,52 132,54 128,54 126,52 126,48" fill="#DC2626" stroke="#FFFFFF" strokeWidth="0.9" />

          <rect x="171" y="54" width="6" height="10" rx="2" fill="#334155" />
          <line x1="172.5" y1="56.5" x2="175.5" y2="56.5" stroke="#94A3B8" strokeWidth="1" />
          <line x1="172.5" y1="59" x2="175.5" y2="59" stroke="#94A3B8" strokeWidth="1" />
          <line x1="172.5" y1="61.5" x2="175.5" y2="61.5" stroke="#94A3B8" strokeWidth="1" />

          <circle cx="174.5" cy="59" r="3.2" fill="#FEF08A" />
          <circle cx="175.2" cy="59" r="1.5" fill="#FFFFFF" />

          <rect x="169" y="68" width="12" height="5" rx="2.5" fill="#3B2814" />
          <rect x="22" y="68" width="10" height="5" rx="2.5" fill="#3B2814" />
          <rect x="25" y="55" width="3.5" height="8" rx="1.5" fill="#C83219" />

          <path d="M44 73 A13 13 0 0 1 70 73 Z" fill="#1A120A" />
          <path d="M132 73 A13 13 0 0 1 158 73 Z" fill="#1A120A" />
        </g>

        <g transform="translate(57, 73)">
          <g className={isDriving ? 'animate-wheel-spin' : ''}>
            <circle cx="0" cy="0" r="11" fill="#1C140C" stroke="#523B24" strokeWidth="2" />
            <circle cx="0" cy="0" r="5.5" fill="#F2E4C8" />
            <circle cx="0" cy="0" r="2.2" fill="#3B2814" />
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#7A5C3B" strokeWidth="1.4" />
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#7A5C3B" strokeWidth="1.4" />
          </g>
        </g>

        <g transform="translate(145, 73)">
          <g className={isDriving ? 'animate-wheel-spin' : ''}>
            <circle cx="0" cy="0" r="11" fill="#1C140C" stroke="#523B24" strokeWidth="2" />
            <circle cx="0" cy="0" r="5.5" fill="#F2E4C8" />
            <circle cx="0" cy="0" r="2.2" fill="#3B2814" />
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#7A5C3B" strokeWidth="1.4" />
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#7A5C3B" strokeWidth="1.4" />
          </g>
        </g>
      </svg>
    </div>
  );
}
