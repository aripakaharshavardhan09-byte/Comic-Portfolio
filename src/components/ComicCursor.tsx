import { useEffect, useRef } from 'react';
import { isReducedMotion } from '../lib/utils';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  angle: number;
}

interface Burst {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

const SPARK_COLORS = ['#FFB000', '#FFD98A', '#FFB454', '#74152B'];

/**
 * Ultra-smooth, lag-free golden comic cursor effect matching the obsidian / burgundy / amber theme.
 * - Zero React re-renders per mouse move (single fixed canvas + direct rAF)
 * - Auto-disabled on touch devices and prefers-reduced-motion
 * - Pauses rAF automatically when idle or when the tab is hidden
 * - Crisp diamond speed sparks on motion + 6-ray golden comic starburst pop on click
 */
export default function ComicCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isReducedMotion()) return;
    const isTouchOnly = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (isTouchOnly) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const target = { x: -200, y: -200, active: false };
    const ring = { x: -200, y: -200, scale: 1 };
    let hoveringInteractive = false;
    let lastEmitX = -200;
    let lastEmitY = -200;
    const trail: Array<{ x: number; y: number }> = [];
    const sparks: Spark[] = [];
    const bursts: Burst[] = [];
    let rafId: number | null = null;
    let lastMs = performance.now();
    let idleTime = 0;

    const ensureLoop = () => {
      idleTime = 0;
      if (rafId === null && !document.hidden) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!target.active) {
        ring.x = target.x;
        ring.y = target.y;
        target.active = true;
      }

      const el = e.target as HTMLElement | null;
      hoveringInteractive = Boolean(el?.closest('a, button, [role="tab"], input, select, textarea'));

      trail.push({ x: target.x, y: target.y });
      if (trail.length > 10) trail.shift();

      const dx = target.x - lastEmitX;
      const dy = target.y - lastEmitY;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        lastEmitX = target.x;
        lastEmitY = target.y;
        if (sparks.length < 28) {
          const ang = Math.atan2(dy, dx) + Math.PI + (Math.random() - 0.5) * 0.9;
          const speed = 18 + Math.random() * 44;
          sparks.push({
            x: target.x,
            y: target.y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            size: 2.2 + Math.random() * 2.8,
            life: 0,
            maxLife: 0.34 + Math.random() * 0.16,
            color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
            angle: Math.random() * Math.PI,
          });
        }
      }

      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      bursts.push({ x: e.clientX, y: e.clientY, life: 0, maxLife: 0.28 });
      ring.scale = 0.72;
      ensureLoop();
    };

    const onPointerLeave = () => {
      target.active = false;
      trail.length = 0;
      ensureLoop();
    };

    const tick = (nowMs: number) => {
      const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
      lastMs = nowMs;

      ctx.clearRect(0, 0, width, height);

      if (target.active) {
        const lerp = 1 - Math.exp(-dt * 20);
        ring.x += (target.x - ring.x) * lerp;
        ring.y += (target.y - ring.y) * lerp;
        const desiredScale = hoveringInteractive ? 1.48 : 1.0;
        ring.scale += (desiredScale - ring.scale) * (1 - Math.exp(-dt * 14));
      }

      // Tapered golden ink speed ribbon trail
      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const t = i / trail.length;
          ctx.strokeStyle = i % 2 === 0 ? '#FFB000' : '#FFD98A';
          ctx.globalAlpha = t * 0.34;
          ctx.lineWidth = t * 2.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
        // Gently decay tail when pointer slows
        if (idleTime > 0.04) trail.shift();
      }

      // Crisp geometric golden comic diamond sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle + s.life * 4);
        ctx.globalAlpha = k * 0.85;
        ctx.fillStyle = s.color;
        const sz = s.size * k;
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }

      // Click comic starburst pop (6 crisp golden rays + expanding ring)
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        const k = b.life / b.maxLife;
        const fade = 1 - k;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.strokeStyle = '#FFD98A';
        ctx.globalAlpha = fade * 0.88;
        ctx.lineWidth = 1.6;
        for (let r = 0; r < 6; r++) {
          const ang = (r / 6) * Math.PI * 2 + 0.25;
          const r1 = 8 + k * 14;
          const r2 = 16 + k * 24;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 10 + k * 20, 0, Math.PI * 2);
        ctx.strokeStyle = '#FFB000';
        ctx.globalAlpha = fade * 0.55;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // Subtle golden comic reticle ring
      if (target.active) {
        const r = 13 * ring.scale;
        ctx.save();
        ctx.translate(ring.x, ring.y);
        ctx.strokeStyle = hoveringInteractive ? '#FFD98A' : 'rgba(255, 180, 84, 0.78)';
        ctx.lineWidth = hoveringInteractive ? 1.7 : 1.25;
        ctx.globalAlpha = hoveringInteractive ? 0.95 : 0.78;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        // Precision center dot
        ctx.fillStyle = '#FFB000';
        ctx.beginPath();
        ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      idleTime += dt;

      const hasWork =
        sparks.length > 0 ||
        bursts.length > 0 ||
        trail.length > 1 ||
        Math.hypot(target.x - ring.x, target.y - ring.y) > 0.35;

      if ((hasWork || idleTime < 0.25) && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="comic-cursor-canvas" aria-hidden="true" />;
}
