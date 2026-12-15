import React from 'react';
import { DecisionLevel } from '../types';

export function SafeGoLogoMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Shield outline */}
      <path
        d="M20 3L34 8.5V19.5C34 27.9 27.9 34.4 20 37C12.1 34.4 6 27.9 6 19.5V8.5L20 3Z"
        fill="#145849"
      />
      {/* Mountain peaks inside shield */}
      <path
        d="M9.5 25.5L16.5 15.5L21 21.2L24.8 16.5L30.5 25.5H9.5Z"
        fill="#235A79"
      />
      {/* Winding highland road curve */}
      <path
        d="M17.8 29.8C18.5 26.8 23.2 25.6 22.1 22.8C21.2 20.6 18.2 20.3 19.5 18.2"
        stroke="#F6F8F4"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Checkmark accent */}
      <path
        d="M24.2 12.2L26.3 14.3L30.5 10"
        stroke="#F6F8F4"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HighlandRoadHeroSvg({ className = 'w-full h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Minh họa núi cao Bắc Hà, cung đường đèo uốn lượn và biểu tượng khiên an toàn"
    >
      <rect width="520" height="340" rx="20" fill="#EBF1EC" />

      {/* Soft morning sun / highland mist bands */}
      <circle cx="408" cy="76" r="34" fill="#B57A14" fillOpacity="0.16" />
      <circle cx="408" cy="76" r="20" fill="#B57A14" fillOpacity="0.28" />

      {/* Far mountain ridge */}
      <path
        d="M0 198L76 122L144 166L238 92L328 158L418 108L520 176V340H0V198Z"
        fill="#235A79"
        fillOpacity="0.24"
      />

      {/* Mid mountain ridge */}
      <path
        d="M0 226L94 152L186 206L294 134L394 198L468 156L520 194V340H0V226Z"
        fill="#145849"
        fillOpacity="0.45"
      />

      {/* Mist ribbon */}
      <path
        d="M28 186C96 172 156 196 226 184C296 172 362 198 486 180"
        stroke="#F6F8F4"
        strokeWidth="8"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />

      {/* Foreground highland hills */}
      <path
        d="M0 252C82 222 162 230 244 252C332 274 426 242 520 218V340H0V252Z"
        fill="#145849"
      />

      {/* Winding mountain road */}
      <path
        d="M174 340C178 302 254 298 266 270C276 248 214 242 228 220C240 202 292 198 286 176"
        stroke="#F6F8F4"
        strokeWidth="22"
        strokeLinecap="round"
        strokeOpacity="0.24"
      />
      <path
        d="M174 340C178 302 254 298 266 270C276 248 214 242 228 220C240 202 292 198 286 176"
        stroke="#1C3630"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M174 340C178 302 254 298 266 270C276 248 214 242 228 220C240 202 292 198 286 176"
        stroke="#F6F8F4"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="7 8"
      />

      {/* Stylized terraced lines on hillside */}
      <path
        d="M36 284C78 272 118 276 144 286"
        stroke="#F6F8F4"
        strokeWidth="1.6"
        strokeOpacity="0.3"
        strokeLinecap="round"
      />
      <path
        d="M24 304C72 290 116 296 148 308"
        stroke="#F6F8F4"
        strokeWidth="1.6"
        strokeOpacity="0.24"
        strokeLinecap="round"
      />
      <path
        d="M352 276C396 266 446 258 494 246"
        stroke="#F6F8F4"
        strokeWidth="1.6"
        strokeOpacity="0.28"
        strokeLinecap="round"
      />
      <path
        d="M342 298C394 288 446 280 498 268"
        stroke="#F6F8F4"
        strokeWidth="1.6"
        strokeOpacity="0.22"
        strokeLinecap="round"
      />

      {/* Safety Shield Emblem on the left foreground */}
      <g transform="translate(52, 60)">
        <path
          d="M44 4L82 18V46C82 69 65.5 87 44 95C22.5 87 6 69 6 46V18L44 4Z"
          fill="#FFFFFF"
          stroke="#145849"
          strokeWidth="3"
        />
        <path
          d="M44 13L73 24V45C73 63.2 60.2 77.6 44 84.5C27.8 77.6 15 63.2 15 45V24L44 13Z"
          fill="#145849"
        />
        <path
          d="M30 48.5L39.5 58L59 38.5"
          stroke="#F6F8F4"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Road caution diamond sign (right side) */}
      <g transform="translate(388, 174)">
        <rect
          x="22"
          y="46"
          width="4"
          height="32"
          rx="2"
          fill="#F6F8F4"
          fillOpacity="0.85"
        />
        <path
          d="M24 4L44 24L24 44L4 24L24 4Z"
          fill="#B57A14"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path
          d="M20 31C20 26 28 24 28 19C28 16.5 25.5 15 23 15"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M25.5 12.5L22.5 15L25.5 17.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function DecisionIconSvg({
  level,
  className = 'w-7 h-7 shrink-0',
}: {
  level: DecisionLevel;
  className?: string;
}) {
  if (level === 'red') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M10.5 3H21.5L29 10.5V21.5L21.5 29H10.5L3 21.5V10.5L10.5 3Z"
          fill="#A63632"
        />
        <path
          d="M11.5 11.5L20.5 20.5M20.5 11.5L11.5 20.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (level === 'yellow') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M16 4L29 27H3L16 4Z"
          fill="#B57A14"
          stroke="#B57A14"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M16 12V19" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="16" cy="23.2" r="1.6" fill="#FFFFFF" />
      </svg>
    );
  }
  if (level === 'green') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M16 3L27 7.5V16C27 22.8 22.2 27.9 16 30C9.8 27.9 5 22.8 5 16V7.5L16 3Z"
          fill="#145849"
        />
        <path
          d="M11 16.5L14.5 20L21.5 13"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="#235A79" />
      <path
        d="M12.8 12.6C12.8 10.8 14.2 9.6 16.1 9.6C18 9.6 19.3 10.7 19.3 12.3C19.3 13.7 18.4 14.5 17 15.3C16.1 15.8 15.8 16.3 15.8 17.5V18.2"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="15.9" cy="22.3" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}

export function BadgeMedalSvg({
  earned,
  className = 'w-11 h-11 shrink-0',
}: {
  earned: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <path
        d="M22 3L37 9V21.5C37 30.8 30.6 38 22 41C13.4 38 7 30.8 7 21.5V9L22 3Z"
        fill={earned ? '#145849' : '#E2E8E4'}
        stroke={earned ? '#0E4035' : '#BCC8C1'}
        strokeWidth="2"
      />
      <path
        d="M12.5 28L18.5 19.5L22.5 24.5L26 20L31.5 28H12.5Z"
        fill={earned ? '#235A79' : '#CBD5CF'}
      />
      {earned ? (
        <path
          d="M16.5 15.5L20.5 19.5L28 12"
          stroke="#F6F8F4"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <circle cx="22" cy="15" r="3" stroke="#85968D" strokeWidth="2" />
      )}
    </svg>
  );
}
