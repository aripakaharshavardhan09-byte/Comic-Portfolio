import { useEffect, useRef } from 'react';
import { isMobileViewport } from '../lib/utils';

interface CyberpunkBurstProps {
  /** Normalized progress inside burst window [0..1] (maps to 9.70s -> 10.50s) */
  progressRef: React.MutableRefObject<number>;
  /** True while burst should render actively */
  active: boolean;
}

interface BurstParticle {
  angle: number;
  startR: number;
  maxOutR: number;
  speed: number;
  size: number;
  kind: 'streak' | 'spark' | 'shard';
  color: string;
  phase: number;
}

const COLORS = ['#FFB000', '#FFD166', '#FFB454', '#FFE8B5', '#E87919'];

/**
 * Signature 0.80s golden cyberpunk energy burst (9.70s -> 10.50s):
 *   Phase 1 (0.00 -> 0.42): Particles & radial energy trails converge inward
 *   Phase 2 (0.42 -> 0.56): Compressed glowing golden core (dark anticipation pulse)
 *   Phase 3 (0.56 -> 1.00): Controlled outward golden shockwave, radial streaks & shards
 */
export default function CyberpunkBurst({
  progressRef,
  active,
}: CyberpunkBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mobile = isMobileViewport();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const maxDim = Math.max(width, height);
    const count = mobile ? 40 : 78;
    const particles: BurstParticle[] = Array.from({ length: count }, (_, i) => {
      const kind: BurstParticle['kind'] =
        i % 5 === 0 ? 'shard' : i % 2 === 0 ? 'streak' : 'spark';
      return {
        angle: (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.22,
        startR: (0.28 + Math.random() * 0.34) * maxDim,
        maxOutR: (0.35 + Math.random() * 0.45) * maxDim,
        speed: 0.75 + Math.random() * 0.5,
        size: kind === 'shard' ? 4 + Math.random() * 5 : 1.5 + Math.random() * 2.2,
        kind,
        color: COLORS[i % COLORS.length],
        phase: Math.random() * Math.PI * 2,
      };
    });

    let rafId: number | null = null;
    let disposed = false;

    const render = () => {
      if (disposed) return;
      const p = Math.max(0, Math.min(1, progressRef.current));
      const cx = width * 0.5;
      const cy = height * 0.5;

      ctx.clearRect(0, 0, width, height);

      // Subtle dark anticipation backdrop
      const bgDim =
        p < 0.56
          ? 0.35 + (p / 0.56) * 0.52
          : Math.max(0, 0.87 * (1 - (p - 0.56) / 0.44));
      ctx.fillStyle = `rgba(12, 5, 8, ${bgDim.toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);

      if (p < 0.56) {
        // Phase 1 & 2: Collection -> Compressed Core
        const t = p / 0.44;
        const collectT = Math.min(1, t);
        const eased = collectT * collectT * (3 - 2 * collectT);

        // Converging particles & luminous inward streaks
        for (const pt of particles) {
          const r = pt.startR * (1 - eased * 0.94);
          const x = cx + Math.cos(pt.angle) * r;
          const y = cy + Math.sin(pt.angle) * r;
          const trailR = r + (1 - eased * 0.5) * 34;
          const tx = cx + Math.cos(pt.angle) * trailR;
          const ty = cy + Math.sin(pt.angle) * trailR;

          ctx.strokeStyle = pt.color;
          ctx.globalAlpha = 0.25 + eased * 0.6;
          ctx.lineWidth = pt.kind === 'streak' ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.stroke();
        }

        // Subtle electromagnetic arcs near center during compression
        if (p > 0.28) {
          const arcAlpha = Math.sin(((p - 0.28) / 0.28) * Math.PI) * 0.65;
          ctx.strokeStyle = '#FFD166';
          ctx.globalAlpha = arcAlpha;
          ctx.lineWidth = 1.25;
          for (let a = 0; a < 4; a++) {
            const baseAng = a * (Math.PI / 2) + p * 8;
            ctx.beginPath();
            ctx.arc(cx, cy, 24 + (1 - eased) * 58, baseAng, baseAng + 0.72);
            ctx.stroke();
          }
        }

        // Compressing golden energy core
        const coreR = 14 + eased * 26 + (p > 0.42 ? Math.sin(p * 40) * 4 : 0);
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 2.8);
        grad.addColorStop(0, 'rgba(255, 244, 210, 0.95)');
        grad.addColorStop(0.28, 'rgba(255, 196, 78, 0.85)');
        grad.addColorStop(0.65, 'rgba(232, 121, 25, 0.28)');
        grad.addColorStop(1, 'rgba(81, 14, 32, 0)');
        ctx.globalAlpha = 0.65 + eased * 0.35;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Phase 3: Outward golden shockwave, radial streaks & shards
        const outT = (p - 0.56) / 0.44;
        const easeOut = 1 - Math.pow(1 - outT, 3);
        const fade = Math.max(0, 1 - Math.pow(outT, 1.55));

        // Expanding crisp golden shockwave ring
        const ringR = easeOut * maxDim * 0.62;
        ctx.strokeStyle = '#FFD166';
        ctx.globalAlpha = fade * 0.85;
        ctx.lineWidth = Math.max(1, (1 - outT) * 6);
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary subtle crimson/amber trailing ring
        if (outT > 0.08) {
          ctx.strokeStyle = '#FFB000';
          ctx.globalAlpha = fade * 0.45;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR * 0.78, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Amber lens flare horizontal line across screen
        const flareH = Math.max(1.5, (1 - outT) * 4.5);
        const flareGrad = ctx.createLinearGradient(cx - width * 0.45, cy, cx + width * 0.45, cy);
        flareGrad.addColorStop(0, 'rgba(255,180,84,0)');
        flareGrad.addColorStop(0.5, `rgba(255,232,181,${(fade * 0.8).toFixed(3)})`);
        flareGrad.addColorStop(1, 'rgba(255,180,84,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = flareGrad;
        ctx.fillRect(cx - width * 0.45, cy - flareH / 2, width * 0.9, flareH);

        // Outward streaks, sparks & geometric fragments
        for (const pt of particles) {
          const r = easeOut * pt.maxOutR * pt.speed;
          const x = cx + Math.cos(pt.angle) * r;
          const y = cy + Math.sin(pt.angle) * r;
          ctx.globalAlpha = fade * 0.85;
          if (pt.kind === 'shard') {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(pt.angle + outT * 2.2);
            ctx.fillStyle = pt.color;
            ctx.fillRect(-pt.size / 2, -pt.size / 3, pt.size, pt.size * 0.5);
            ctx.restore();
          } else if (pt.kind === 'streak') {
            const tr = Math.max(0, r - 38 * (1 - outT * 0.4));
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(pt.angle) * tr, cy + Math.sin(pt.angle) * tr);
            ctx.lineTo(x, y);
            ctx.stroke();
          } else {
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(x, y, pt.size * (0.6 + (1 - outT) * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.globalAlpha = 1;
      if (active && !document.hidden) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    if (active) {
      rafId = window.requestAnimationFrame(render);
    }

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, progressRef]);

  return <canvas ref={canvasRef} className="cyberpunk-burst-canvas" aria-hidden="true" />;
}
