import { useRef } from 'react';
import { CONTACT } from '../data/portfolio';
import { assetUrl, isReducedMotion } from '../lib/utils';
import GoldenCircleParticles from './GoldenCircleParticles';

interface HeroComicPortraitProps {
  /** Normalized cursor coordinates from parent hero [-1..1] */
  heroPointer: { x: number; y: number; active: boolean };
  /** Trigger key to replay the dot-matrix formation */
  playKey: number;
  /** Temporarily hide while cinematic intro overlay is active */
  hidden?: boolean;
}

/**
 * Isolated stacking hierarchy so golden dots ALWAYS stay behind the character:
 *   z-index 1 — Soft burgundy + restrained golden ambient glow
 *   z-index 2 — Permanent animated Three.js golden dot-matrix circle
 *   z-index 3 — Opaque extracted transparent comic character (NO mix-blend-mode, NO opacity!)
 * Character is ~122% of circle diameter so hair rises cleanly above the upper circle boundary!
 */
export default function HeroComicPortrait({
  heroPointer,
  playKey,
  hidden = false,
}: HeroComicPortraitProps) {
  const circleWrapRef = useRef<HTMLDivElement>(null);
  const circlePointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  const reduced = isReducedMotion();
  const px = !reduced && heroPointer.active ? heroPointer.x : 0;
  const py = !reduced && heroPointer.active ? heroPointer.y : 0;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = circleWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    circlePointerRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      active: true,
    };
  };

  const handlePointerLeave = () => {
    circlePointerRef.current = { x: 0.5, y: 0.5, active: false };
  };

  return (
    <div
      className={`hero-visual-stack ${hidden ? 'is-intro-hidden' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `perspective(1200px) rotateY(${(px * 2).toFixed(2)}deg) rotateX(${(-py * 1.5).toFixed(2)}deg)`,
      }}
    >
      {/* Layer 1: Restrained burgundy + golden ambient glow */}
      <div className="hero-ambient-glow" aria-hidden="true" />

      {/* Layer 2: Permanent golden dot-matrix circle (strictly BEHIND character!)
          Deferred while intro overlay is active so no extra WebGL context runs on load. */}
      <div
        ref={circleWrapRef}
        className="hero-matrix-circle-box"
        style={{
          transform: `translate(-50%, -50%) translate3d(${(px * 5).toFixed(1)}px, ${(py * 4).toFixed(1)}px, 0)`,
        }}
        aria-hidden="true"
      >
        {!hidden && (
          <GoldenCircleParticles pointerRef={circlePointerRef} playKey={playKey} />
        )}
      </div>

      {/* Layer 3: Extracted transparent comic character (~122% of circle diameter)
          Hair rises ~12-14% above circle top; NO opacity, NO blend-mode, NO particles in front! */}
      <img
        src={assetUrl(CONTACT.heroPortrait)}
        alt="Golden comic portrait of Aripaka Harsha Vardhan"
        className="hero-character-foreground"
        decoding="async"
      />
    </div>
  );
}
