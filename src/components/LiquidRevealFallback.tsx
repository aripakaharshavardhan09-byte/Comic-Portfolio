interface LiquidRevealFallbackProps {
  /** Normalized progress inside Chapter 04 [0..1] */
  progress: number;
}

/**
 * Lightweight SVG/CSS liquid-metal fallback used if WebGL is unavailable.
 */
export default function LiquidRevealFallback({
  progress,
}: LiquidRevealFallbackProps) {
  const fillPercent = Math.max(0, Math.min(100, Math.round(progress * 145)));

  return (
    <div className="liquid-fallback-stage" aria-hidden="true">
      <div className="liquid-fallback-waves" />
      <p
        className="liquid-fallback-wordmark"
        style={
          {
            '--liq-fill': `${fillPercent}%`,
          } as React.CSSProperties
        }
      >
        HARSHA VARDHAN
      </p>
    </div>
  );
}
