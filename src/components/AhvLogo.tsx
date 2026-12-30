interface AhvLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Custom metallic golden AHV monogram SVG logo.
 * Dimensions: 56x48px desktop, 48x44px mobile.
 */
export default function AhvLogo({ compact = false, className = '' }: AhvLogoProps) {
  return (
    <span className={`ahv-logo ${compact ? 'is-compact' : ''} ${className}`}>
      <svg
        viewBox="0 0 56 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="ahv-logo-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ahvGold" x1="0" y1="0" x2="56" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE299" />
            <stop offset="48%" stopColor="#FFB000" />
            <stop offset="100%" stopColor="#D67A12" />
          </linearGradient>
          <linearGradient id="ahvTextGrad" x1="0" y1="10" x2="0" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0C2" />
            <stop offset="45%" stopColor="#FFB454" />
            <stop offset="100%" stopColor="#C97310" />
          </linearGradient>
        </defs>

        {/* Dark transparent base */}
        <rect
          x="1.5"
          y="1.5"
          width="53"
          height="45"
          rx="4"
          fill="rgba(20, 14, 15, 0.82)"
          stroke="rgba(255, 180, 84, 0.38)"
          strokeWidth="1"
        />

        {/* Animated golden border draw path on hover */}
        <rect
          x="1.5"
          y="1.5"
          width="53"
          height="45"
          rx="4"
          pathLength={100}
          className="ahv-logo-draw"
          stroke="url(#ahvGold)"
          strokeWidth="1.6"
        />

        {/* Subtle corner accent ticks */}
        <path d="M5 9V5H9M47 5H51V9M51 39V43H47M9 43H5V39" stroke="rgba(255,213,74,0.45)" strokeWidth="1" />

        {/* Optically centered AHV monogram */}
        <text
          x="28"
          y="30.5"
          textAnchor="middle"
          fill="url(#ahvTextGrad)"
          fontFamily="'Barlow Condensed', 'Anton', system-ui, sans-serif"
          fontWeight="800"
          fontSize="22"
          letterSpacing="1.8"
        >
          AHV
        </text>
      </svg>
    </span>
  );
}
