import { useState, type ReactNode } from 'react';
import { isReducedMotion } from '../lib/utils';

interface GlowingBorderProps {
  children: ReactNode;
  className?: string;
  radius?: number;
  active?: boolean;
}

/**
 * Reusable cursor-responsive glowing amber/burgundy border wrapper.
 * Resting state: thin 1px subtle border. Hover/focus-within: travelling
 * golden highlight + soft edge spotlight + outer/inner amber glow.
 */
export default function GlowingBorder({
  children,
  className = '',
  radius = 4,
  active = false,
}: GlowingBorderProps) {
  const [spot, setSpot] = useState({ x: 50, y: 50, angle: 0, hovered: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    setSpot({ x, y, angle, hovered: true });
  };

  const handleLeave = () => {
    setSpot((prev) => ({ ...prev, hovered: false }));
  };

  const isLit = active || spot.hovered;

  return (
    <div
      className={`glow-border-shell ${isLit ? 'is-lit' : ''} ${className}`}
      style={
        {
          borderRadius: `${radius}px`,
          '--gb-x': `${spot.x.toFixed(1)}%`,
          '--gb-y': `${spot.y.toFixed(1)}%`,
          '--gb-angle': `${spot.angle.toFixed(1)}deg`,
          '--gb-radius': `${radius}px`,
        } as React.CSSProperties
      }
      onPointerMove={isReducedMotion() ? undefined : handleMove}
      onPointerLeave={handleLeave}
    >
      <span className="glow-border-ring" aria-hidden="true" />
      <span className="glow-border-spot" aria-hidden="true" />
      <div className="glow-border-inner" style={{ borderRadius: `${Math.max(0, radius - 1)}px` }}>
        {children}
      </div>
    </div>
  );
}
