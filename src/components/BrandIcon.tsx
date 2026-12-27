import { useId } from 'react';

interface BrandIconProps {
  className?: string;
}

/**
 * Self-contained inline SVG matching public/icon.svg so branding never
 * breaks when running as a standalone file:// offline HTML document.
 */
export function BrandIcon({ className = 'w-9 h-9' }: BrandIconProps) {
  const uid = useId().replace(/:/g, '');
  const greenId = `br-green-${uid}`;
  const yellowId = `br-yellow-${uid}`;
  const blueId = `br-blue-${uid}`;
  const glassId = `glass-badge-${uid}`;
  const clipId = `sphere-clip-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={greenId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00AD43" />
          <stop offset="100%" stopColor="#007E2E" />
        </linearGradient>
        <linearGradient id={yellowId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE61A" />
          <stop offset="100%" stopColor="#F7C900" />
        </linearGradient>
        <radialGradient id={blueId} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#0D3FA6" />
          <stop offset="100%" stopColor="#001D5E" />
        </radialGradient>
        <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#221242" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#0F071E" stopOpacity="0.96" />
        </linearGradient>
        <clipPath id={clipId}>
          <circle cx="256" cy="256" r="108" />
        </clipPath>
      </defs>

      <rect width="512" height="512" rx="96" fill={`url(#${greenId})`} />
      <path d="M0 0 L512 0 L512 200 C340 240 160 150 0 210 Z" fill="#FFFFFF" opacity="0.06" />
      <polygon points="256,56 468,256 256,456 44,256" fill={`url(#${yellowId})`} />
      <circle cx="256" cy="256" r="108" fill={`url(#${blueId})`} />

      <g clipPath={`url(#${clipId})`}>
        <path
          d="M 132 238 Q 258 192 384 276 L 384 302 Q 258 218 132 264 Z"
          fill="#FFFFFF"
          opacity="0.96"
        />
        <circle cx="212" cy="286" r="4.5" fill="#FFFFFF" opacity="0.9" />
        <circle cx="252" cy="304" r="5" fill="#FFFFFF" opacity="0.95" />
        <circle cx="236" cy="322" r="4" fill="#FFFFFF" opacity="0.88" />
        <circle cx="272" cy="322" r="3.8" fill="#FFFFFF" opacity="0.85" />
        <circle cx="292" cy="296" r="4.2" fill="#FFFFFF" opacity="0.9" />
        <circle cx="288" cy="210" r="4.5" fill="#FFFFFF" opacity="0.9" />
      </g>

      <g>
        <rect
          x="284"
          y="284"
          width="184"
          height="184"
          rx="46"
          fill={`url(#${glassId})`}
          stroke="#D8B4FE"
          strokeOpacity="0.58"
          strokeWidth="5"
        />
        <path
          d="M 304 294 L 448 294 C 456 294 460 300 460 308 L 460 326 C 410 342 340 330 292 340 L 292 308 C 292 300 296 294 304 294 Z"
          fill="#FFFFFF"
          opacity="0.09"
        />
        <text
          x="376"
          y="394"
          textAnchor="middle"
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
          fontWeight="800"
          fontSize="84"
          letterSpacing="-2"
          fill="#F5F3FF"
        >
          PT
        </text>
        <rect x="336" y="416" width="80" height="8" rx="4" fill="#C084FC" />
      </g>
    </svg>
  );
}
