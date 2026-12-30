import { useLayoutEffect, useRef, useState } from 'react';
import { CONTACT } from '../data/portfolio';
import { isReducedMotion } from '../lib/utils';

interface HeroNameDisplayProps {
  /** Normalized cursor coordinates [-1..1] inside hero */
  pointer: { x: number; y: number; active: boolean };
  /** Ref forwarded to semantic <h1> for skip-intro focus */
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  /** Incremented to trigger entrance / golden sweep */
  animateKey: number;
  /** Skip entrance delay immediately when user clicks Skip intro */
  instant?: boolean;
}

/**
 * Vertically stacked custom typography:
 *   ARIPAKA           (KAFTAN fallback: Cinzel, golden metallic, left-aligned)
 *   HARSHA VARDHAN    (RIKING fallback: Anton, bold 3D metallic silver, ONE line with space!)
 */
export default function HeroNameDisplay({
  pointer,
  headingRef,
  animateKey,
  instant = false,
}: HeroNameDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const nameLineRef = useRef<HTMLSpanElement>(null);
  const [fontSizePx, setFontSizePx] = useState<number>(82);

  const reduced = isReducedMotion();
  const mainName = `${CONTACT.firstName} ${CONTACT.lastName}`;
  const tokens = mainName.split('');

  // Measure actual rendered width of "HARSHA VARDHAN" and scale cleanly to fit column
  // (never clips, never overflows, never compresses individual letters!)
  useLayoutEffect(() => {
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const container = containerRef.current;
      const line = nameLineRef.current;
      if (!container || !line) return;
      const availW = container.clientWidth;
      if (availW <= 0) return;

      const testSize = 100;
      const prevSize = line.style.fontSize;
      line.style.fontSize = `${testSize}px`;
      const naturalW = line.scrollWidth;
      line.style.fontSize = prevSize;

      if (naturalW > 0) {
        const fitted = Math.min(98, Math.max(28, ((availW - 4) / naturalW) * testSize));
        setFontSizePx(Math.floor(fitted));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(measure);
    }
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [animateKey]);

  const rotY = !reduced && pointer.active ? pointer.x * 4 : 0; // max ±4° horizontal
  const rotX = !reduced && pointer.active ? -pointer.y * 3 : 0; // max ±3° vertical

  return (
    <div ref={containerRef} className="hero-stacked-name-wrap">
      <h1
        id="hero-heading"
        ref={headingRef}
        key={animateKey}
        tabIndex={-1}
        aria-label="ARIPAKA HARSHA VARDHAN"
        className={`hero-stacked-h1 ${instant || reduced ? 'is-instant' : 'is-animated'}`}
        style={{
          transform: `perspective(1100px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`,
        }}
      >
        <span className="stacked-surname-kaftan">{CONTACT.surname}</span>

        <span
          ref={nameLineRef}
          className="stacked-mainname-riking"
          style={{ fontSize: `${fontSizePx}px` }}
          aria-hidden="true"
        >
          {tokens.map((char, idx) =>
            char === ' ' ? (
              <span key={`space-${idx}`} className="name-word-space">
                &nbsp;
              </span>
            ) : (
              <span
                key={`${char}-${idx}`}
                className="name-letter-3d"
                style={
                  {
                    '--letter-delay': `${(0.18 + idx * 0.04).toFixed(3)}s`,
                  } as React.CSSProperties
                }
              >
                {char}
              </span>
            )
          )}
          <span className="name-golden-sweep" aria-hidden="true" />
        </span>
      </h1>
    </div>
  );
}
