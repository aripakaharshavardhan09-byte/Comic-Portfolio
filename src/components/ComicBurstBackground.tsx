import { useMemo } from 'react';

interface ComicBurstBackgroundProps {
  /** Radial burst origin in viewport % (default: hero 62%, 50%) */
  originX?: number;
  originY?: number;
  /** Subtle pointer parallax offsets (px) */
  parallaxX?: number;
  parallaxY?: number;
  /** Unique suffix for SVG pattern/gradient IDs to prevent duplicate-ID conflicts */
  idSuffix?: string;
  className?: string;
}

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Full-screen procedural comic-book radial burst background adapted strictly
 * to the obsidian / burgundy / crimson / golden amber portfolio palette.
 * Inspired by comic halftone & perspective speed-line composition.
 */
export default function ComicBurstBackground({
  originX = 62,
  originY = 50,
  parallaxX = 0,
  parallaxY = 0,
  idSuffix,
  className = '',
}: ComicBurstBackgroundProps) {
  const suffix = idSuffix ?? `${Math.round(originX)}-${Math.round(originY)}`;
  const patternId = `comic-halftone-${suffix}`;
  const gradId = `comic-ray-gold-${suffix}`;

  const { wedges, lines, accents } = useMemo(() => {
    const cx = (originX / 100) * 1600;
    const cy = (originY / 100) * 900;
    const outerR = 1900;

    // 44 tapered radial comic wedges
    const wedgeList = Array.from({ length: 44 }, (_, i) => {
      const baseAngle = (i / 44) * Math.PI * 2;
      const spread = 0.022 + seeded(i * 3 + 1) * 0.036;
      const rStart = 120 + seeded(i * 7 + 2) * 160;
      const a1 = baseAngle - spread;
      const a2 = baseAngle + spread;
      const x1 = cx + Math.cos(a1) * rStart;
      const y1 = cy + Math.sin(a1) * rStart;
      const x2 = cx + Math.cos(a1) * outerR;
      const y2 = cy + Math.sin(a1) * outerR;
      const x3 = cx + Math.cos(a2) * outerR;
      const y3 = cy + Math.sin(a2) * outerR;
      const x4 = cx + Math.cos(a2) * rStart;
      const y4 = cy + Math.sin(a2) * rStart;
      const isGold = i % 7 === 0;
      return {
        d: `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} L${x4.toFixed(1)},${y4.toFixed(1)} Z`,
        fill: isGold ? `url(#${gradId})` : i % 2 === 0 ? '#74152B' : '#510E20',
        opacity: isGold ? 0.09 : 0.055 + seeded(i * 5) * 0.045,
      };
    });

    // 74 thin directional speed lines
    const lineList = Array.from({ length: 74 }, (_, i) => {
      const ang = (i / 74) * Math.PI * 2 + (seeded(i * 11) - 0.5) * 0.04;
      const r1 = 150 + seeded(i * 13) * 320;
      const r2 = outerR;
      const isAmber = i % 5 === 0;
      return {
        x1: (cx + Math.cos(ang) * r1).toFixed(1),
        y1: (cy + Math.sin(ang) * r1).toFixed(1),
        x2: (cx + Math.cos(ang) * r2).toFixed(1),
        y2: (cy + Math.sin(ang) * r2).toFixed(1),
        stroke: isAmber ? '#FFB454' : '#74152B',
        width: isAmber ? 1.4 : 0.9,
        opacity: isAmber ? 0.13 : 0.09 + seeded(i * 17) * 0.05,
      };
    });

    // 14 subtle angled ink accent shards
    const accentList = Array.from({ length: 14 }, (_, i) => {
      const ang = (i / 14) * Math.PI * 2 + 0.18;
      const r = 360 + seeded(i * 19) * 380;
      const len = 70 + seeded(i * 23) * 90;
      const x1 = cx + Math.cos(ang) * r;
      const y1 = cy + Math.sin(ang) * r;
      const x2 = cx + Math.cos(ang) * (r + len);
      const y2 = cy + Math.sin(ang) * (r + len);
      return {
        x1: x1.toFixed(1),
        y1: y1.toFixed(1),
        x2: x2.toFixed(1),
        y2: y2.toFixed(1),
        opacity: 0.06 + seeded(i * 29) * 0.04,
      };
    });

    return { wedges: wedgeList, lines: lineList, accents: accentList };
  }, [originX, originY, gradId]);

  return (
    <div className={`comic-burst-bg ${className}`} aria-hidden="true">
      {/* Layer 1: Deep obsidian -> burgundy radial gradient */}
      <div
        className="comic-burst-gradient"
        style={{
          background: `radial-gradient(ellipse 68% 78% at ${originX}% ${originY}%, rgba(116, 21, 43, 0.42) 0%, rgba(38, 8, 16, 0.56) 44%, rgba(7, 7, 8, 0.94) 84%), #070708`,
          transform: `translate3d(${(parallaxX * 3.5).toFixed(1)}px, ${(parallaxY * 3.5).toFixed(1)}px, 0)`,
        }}
      />

      {/* Layer 2 & 3: Full-viewport SVG radial wedges + speed lines + ink accents */}
      <svg
        className="comic-burst-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        style={{
          transform: `translate3d(${(parallaxX * 6.5).toFixed(1)}px, ${(parallaxY * 6.5).toFixed(1)}px, 0)`,
        }}
      >
        <defs>
          <radialGradient id={gradId} cx={`${originX}%`} cy={`${originY}%`} r="85%">
            <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#FFB000" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#510E20" stopOpacity="0.1" />
          </radialGradient>

          <pattern
            id={patternId}
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="4" r="1.4" fill="#FFB454" />
            <circle cx="13" cy="13" r="1.0" fill="#74152B" />
          </pattern>
        </defs>

        <g className="comic-burst-breath">
          {wedges.map((w, i) => (
            <path key={`w-${i}`} d={w.d} fill={w.fill} opacity={w.opacity} />
          ))}
          {lines.map((l, i) => (
            <line
              key={`l-${i}`}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke={l.stroke}
              strokeWidth={l.width}
              opacity={l.opacity}
            />
          ))}
          {accents.map((a, i) => (
            <line
              key={`a-${i}`}
              x1={a.x1}
              y1={a.y1}
              x2={a.x2}
              y2={a.y2}
              stroke="#FFD98A"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity={a.opacity}
            />
          ))}
        </g>

        {/* Edge-concentrated comic halftone overlay */}
        <rect
          x="0"
          y="0"
          width="1600"
          height="900"
          fill={`url(#${patternId})`}
          opacity="0.065"
          className="comic-halftone-rect"
        />
      </svg>

      {/* Soft readability vignette keeping left hero text razor clear without erasing rays */}
      <div className="comic-burst-readability-mask" />
    </div>
  );
}
