import { useEffect, useRef } from 'react';
import { isReducedMotion } from '../lib/utils';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  color: string;
  layer: 0 | 1 | 2; // 0: distant (50%), 1: middle (35%), 2: foreground (15%)
  offX: number;
  offY: number;
  hasGlow: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

function pickStarColor(): string {
  const n = Math.random();
  if (n < 0.45) return '#FFB454'; // 45% golden amber
  if (n < 0.70) return '#FFD98A'; // 25% champagne gold
  if (n < 0.90) return '#F8F5F0'; // 20% warm white
  return '#9E243C'; // 10% muted crimson
}

/**
 * Enhanced global shared universe particle canvas spanning ALL 6 sections.
 * Adaptive density (450-650 large desktop, 300-450 laptop, 180-280 tablet, 90-160 mobile),
 * 3 depth speed groups, occasional subtle shooting star (every 12-15s),
 * gentle cursor deflection (90-130px radius, 10-16px max shift) & subtle scroll parallax.
 */
export default function UniverseParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = isReducedMotion();

    const getCount = (w: number) => {
      if (w >= 1440) return 520; // large desktop: 450-650
      if (w >= 1024) return 360; // laptop: 300-450
      if (w >= 640) return 220; // tablet: 180-280
      return 64; // lightweight mobile density for smooth scrolling
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 640;
    let dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    let stars: Star[] = [];
    let shooter: ShootingStar | null = null;
    let nextShooterAt = 9 + Math.random() * 6;

    const initStars = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 640;
      dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const total = getCount(width);
      stars = Array.from({ length: total }, () => {
        const pickL = Math.random();
        const layer: 0 | 1 | 2 = pickL < 0.5 ? 0 : pickL < 0.85 ? 1 : 2;
        const speed =
          layer === 0
            ? 4 + Math.random() * 4 // distant: 4-8 px/s
            : layer === 1
              ? 8 + Math.random() * 8 // middle: 8-16 px/s
              : 16 + Math.random() * 9; // foreground: 16-25 px/s
        const r =
          layer === 0
            ? 0.5 + Math.random() * 0.4 // 0.5-0.9px
            : layer === 1
              ? 1.0 + Math.random() * 0.5 // 1.0-1.5px
              : 1.45 + Math.random() * 0.55; // 1.45-2.0px
        const alpha =
          layer === 0
            ? 0.22 + Math.random() * 0.2 // min 0.22
            : layer === 1
              ? 0.36 + Math.random() * 0.2 // avg 0.40-0.55
              : 0.52 + Math.random() * 0.28; // bright 0.65-0.80
        const angle = (Math.random() - 0.5) * 0.7 - Math.PI * 0.18;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r,
          alpha,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.7 + Math.random() * 1.5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: pickStarColor(),
          layer,
          offX: 0,
          offY: 0,
          hasGlow: !isMobile && layer === 2 && r > 1.6,
        };
      });
    };

    initStars();

    const pointer = { x: -9999, y: -9999, active: false };
    const isTouchOnly =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    const onPointerMove = (e: PointerEvent) => {
      if (isTouchOnly || e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    let scrollY = window.scrollY;
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const onResize = () => {
      initStars();
      if (reduced) drawFrame(0, 0);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const drawFrame = (nowSec: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      const influenceR = 112;
      const maxPush = 13;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reduced && dt > 0) {
          s.x += (s.vx + Math.sin(nowSec * 0.4 + s.twinklePhase) * 2.2) * dt;
          s.y += (s.vy + Math.cos(nowSec * 0.35 + s.twinklePhase) * 1.8) * dt;
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
          if (s.y < -8) s.y = height + 8;
          if (s.y > height + 8) s.y = -8;
        }

        const parallaxFactor = s.layer === 0 ? 0.02 : s.layer === 1 ? 0.045 : 0.075;
        let py = (s.y - scrollY * parallaxFactor) % height;
        if (py < 0) py += height;

        let targetOX = 0;
        let targetOY = 0;
        if (!reduced && pointer.active) {
          const dx = s.x - pointer.x;
          const dy = py - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < influenceR && dist > 0.001) {
            const strength = (1 - dist / influenceR) * maxPush * (0.4 + s.layer * 0.3);
            targetOX = (dx / dist) * strength;
            targetOY = (dy / dist) * strength;
          }
        }
        s.offX += (targetOX - s.offX) * 0.09;
        s.offY += (targetOY - s.offY) * 0.09;

        const drawX = s.x + s.offX;
        const drawY = py + s.offY;

        const twinkle = reduced
          ? 1
          : 0.72 + 0.28 * Math.sin(nowSec * s.twinkleSpeed + s.twinklePhase);
        ctx.globalAlpha = Math.min(0.85, s.alpha * twinkle);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.hasGlow) {
          ctx.globalAlpha = s.alpha * twinkle * 0.24;
          ctx.beginPath();
          ctx.arc(drawX, drawY, s.r * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional thin subtle shooting star (once every 10-16s)
      if (!reduced) {
        if (!shooter && nowSec >= nextShooterAt) {
          shooter = {
            x: Math.random() * width * 0.65,
            y: Math.random() * height * 0.4,
            vx: 360 + Math.random() * 140,
            vy: 150 + Math.random() * 60,
            life: 0,
            maxLife: 0.68,
          };
          nextShooterAt = nowSec + 11 + Math.random() * 5;
        }
        if (shooter) {
          shooter.life += dt;
          shooter.x += shooter.vx * dt;
          shooter.y += shooter.vy * dt;
          const k = shooter.life / shooter.maxLife;
          const fade = Math.sin(k * Math.PI) * 0.55;
          const tx = shooter.x - shooter.vx * 0.14;
          const ty = shooter.y - shooter.vy * 0.14;
          const grad = ctx.createLinearGradient(tx, ty, shooter.x, shooter.y);
          grad.addColorStop(0, 'rgba(255, 217, 138, 0)');
          grad.addColorStop(1, `rgba(255, 217, 138, ${fade.toFixed(3)})`);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(shooter.x, shooter.y);
          ctx.stroke();
          if (shooter.life >= shooter.maxLife) shooter = null;
        }
      }

      ctx.globalAlpha = 1;
    };

    let rafId: number | null = null;
    let lastMs = performance.now();
    let disposed = false;

    const loop = (nowMs: number) => {
      if (disposed || document.hidden) {
        rafId = null;
        return;
      }
      const elapsedMs = nowMs - lastMs;
      // Gently cap mobile background starfield to ~30fps so touch scrolling stays silky
      if (isMobile && elapsedMs < 32) {
        rafId = window.requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, elapsedMs / 1000);
      lastMs = nowMs;
      drawFrame(nowMs / 1000, dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!reduced && rafId === null) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (reduced) drawFrame(0, 0);
    else rafId = window.requestAnimationFrame(loop);

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="universe-particles-canvas" aria-hidden="true" />;
}
