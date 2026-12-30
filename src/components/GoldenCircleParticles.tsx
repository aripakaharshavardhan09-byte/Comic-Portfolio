import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isMobileViewport, isReducedMotion } from '../lib/utils';

interface GoldenCircleParticlesProps {
  /** Normalized cursor coordinates inside circle box [0..1] */
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  /** Incremented to replay formation (0 -> 2.2s, then continuous matrix idle!) */
  playKey: number;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uFormation;
  uniform float uPixelRatio;
  uniform float uDotSize;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uHoverRadius;
  uniform float uGridSpacing;

  attribute vec3 aStart;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aAngle;

  varying vec3 vColor;
  varying float vAlpha;

  float easeOutCubic(float t) {
    return 1.0 - pow(1.0 - t, 3.0);
  }

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    float f = uFormation; // 0.0 -> 1.0 over 2.2s, then stays 1.0 permanently!

    // Phase 1: emergence (0.0 -> 0.5s => 0.0 -> 0.23)
    float emergeT = clamp(f / 0.23, 0.0, 1.0);
    // Phase 2: curved attraction to matrix grid (0.5 -> 1.5s => 0.23 -> 0.68)
    float attractT = easeInOutCubic(clamp((f - 0.16) / 0.52, 0.0, 1.0));
    // Phase 3: settle cleanly into crisp matrix (1.5 -> 2.2s => 0.68 -> 1.0)
    float settleT = easeOutCubic(clamp((f - 0.55) / 0.45, 0.0, 1.0));

    // Curved trajectory swirl while converging
    float swirlAmt = sin(attractT * 3.14159265) * 0.24 * (1.0 - settleT);
    float ang = aAngle + (1.0 - attractT) * 1.4;
    vec3 curveOffset = vec3(cos(ang) * swirlAmt, sin(ang) * swirlAmt, 0.0);

    vec3 pos = mix(aStart, position, attractT) + curveOffset;

    // Phase 4: permanent calm dot-matrix idle motion (10-18% of grid spacing max!)
    float idleWeight = settleT;
    float wave = sin(uTime * 1.35 + aPhase + length(position.xy) * 2.4);
    float driftX = sin(uTime * 0.85 + aPhase * 1.7) * uGridSpacing * 0.14 * idleWeight;
    float driftY = cos(uTime * 0.78 + aPhase * 1.3) * uGridSpacing * 0.14 * idleWeight;
    float radial = wave * uGridSpacing * 0.10 * idleWeight;
    vec2 radialDir = length(position.xy) > 0.001 ? normalize(position.xy) : vec2(0.0);
    pos.xy += vec2(driftX, driftY) + radialDir * radial;

    // Subtle travelling brightness wave across the circular matrix
    float sweepWave = sin(uTime * 1.15 - position.x * 2.6 - position.y * 1.8 + aPhase * 0.25);
    float shimmer = 0.78 + 0.22 * sweepWave;

    // Interactive cursor ripple / gentle repulsion (80-120px radius, 8-15px max shift)
    float hoverBoost = 0.0;
    if (uPointerActive > 0.01) {
      vec2 diff = pos.xy - uPointer;
      float dist = length(diff);
      if (dist < uHoverRadius) {
        float normD = 1.0 - (dist / uHoverRadius);
        float influence = normD * normD * uPointerActive;
        vec2 pushDir = dist > 0.0001 ? normalize(diff) : vec2(0.0, 1.0);
        // Subtle outward shift while preserving clean separation between dots
        pos.xy += pushDir * influence * 0.048;
        hoverBoost = influence;
      }
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    // Keep dot sizes strictly crisp and small so gaps between dots are ALWAYS visible!
    float scalePop = mix(0.65, 1.0, emergeT) * (1.0 + hoverBoost * 0.32);
    gl_PointSize = uDotSize * uPixelRatio * scalePop;

    vColor = aColor * (shimmer + hoverBoost * 0.42);
    vAlpha = clamp(emergeT * (0.72 + 0.28 * shimmer + hoverBoost * 0.25), 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv);
    if (r > 0.5) discard;
    // Crisp anti-aliased dot edge — NO blurry halo that merges dots together!
    float dotMask = 1.0 - smoothstep(0.36, 0.5, r);
    gl_FragColor = vec4(vColor, dotMask * vAlpha);
  }
`;

// Primarily golden-yellow dots (no orange/red wash)
const GOLD_PALETTE = [
  new THREE.Color('#FFB000'), // primary gold
  new THREE.Color('#FFD54A'), // bright yellow
  new THREE.Color('#FFB454'), // warm amber
  new THREE.Color('#E89A19'), // deep gold
];

/**
 * Permanent high-precision circular golden dot-matrix rendered via Three.js.
 * NEVER merges into a solid circle — visible dark gaps remain at all times!
 */
export default function GoldenCircleParticles({
  pointerRef,
  playKey,
}: GoldenCircleParticlesProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const formationRef = useRef(isReducedMotion() ? 1 : 0);

  useEffect(() => {
    formationRef.current = isReducedMotion() ? 1 : 0;
  }, [playKey]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = isReducedMotion();
    const mobile = isMobileViewport();
    const isTouchOnly =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 2;

    const getSize = () => ({
      w: Math.max(1, host.clientWidth || 480),
      h: Math.max(1, host.clientHeight || 480),
    });

    const init = getSize();
    const dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(init.w, init.h);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'particle-circle-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    // Regular 2D square grid clipped cleanly to circular radius!
    // Desktop: ~58 cells across ~500px => ~9px spacing, ~3.4px dot diameter (clear dark gaps!)
    // Mobile: ~36 cells across ~300px => ~8.3px spacing, ~2.8px dot diameter (~1000 crisp dots)
    const cells = mobile ? 36 : 58;
    const circleRadius = 0.96;
    const ndcSpacing = 2.0 / cells;

    const positions: number[] = [];
    const starts: number[] = [];
    const colors: number[] = [];
    const phases: number[] = [];
    const angles: number[] = [];

    for (let gy = 0; gy < cells; gy++) {
      for (let gx = 0; gx < cells; gx++) {
        const tx = ((gx + 0.5) / cells) * 2 - 1;
        const ty = ((gy + 0.5) / cells) * 2 - 1;
        const dist = Math.hypot(tx, ty);
        if (dist > circleRadius) continue;

        positions.push(tx, ty, 0);

        const ang = Math.atan2(ty, tx);
        angles.push(ang);
        phases.push(Math.random() * Math.PI * 2);

        // Scattered starting positions around character
        const sDist = 0.72 + Math.random() * 0.72;
        const sAng = ang + (Math.random() - 0.5) * 1.1;
        starts.push(Math.cos(sAng) * sDist, Math.sin(sAng) * sDist, 0);

        // Mostly golden yellow with subtle bright-yellow core accents
        const rNorm = dist / circleRadius;
        let col: THREE.Color;
        const pick = Math.random();
        if (rNorm < 0.55 && pick > 0.5) {
          col = GOLD_PALETTE[1]; // #FFD54A bright yellow
        } else if (pick > 0.75) {
          col = GOLD_PALETTE[2]; // #FFB454 warm amber
        } else if (rNorm > 0.85 && pick < 0.35) {
          col = GOLD_PALETTE[3]; // #E89A19 deep gold
        } else {
          col = GOLD_PALETTE[0]; // #FFB000 primary gold
        }
        colors.push(col.r, col.g, col.b);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('aStart', new THREE.Float32BufferAttribute(starts, 3));
    geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
    geometry.setAttribute('aAngle', new THREE.Float32BufferAttribute(angles, 1));

    // Calculate crisp dot diameter ~36-40% of cell spacing so gaps ALWAYS stay clearly visible!
    const computeDotSize = (boxPx: number) => {
      const cellPx = boxPx / cells;
      const clamped = mobile
        ? Math.min(2.6, Math.max(1.7, cellPx * 0.35))
        : Math.min(4.0, Math.max(2.6, cellPx * 0.39));
      return clamped;
    };

    const uniforms = {
      uTime: { value: 0 },
      uFormation: { value: reduced ? 1 : 0 },
      uPixelRatio: { value: dpr },
      uDotSize: { value: computeDotSize(Math.min(init.w, init.h)) },
      uPointer: { value: new THREE.Vector2(99, 99) },
      uPointerActive: { value: 0 },
      uHoverRadius: { value: 0.42 }, // ~100-115px on desktop circle
      uGridSpacing: { value: ndcSpacing },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const onResize = () => {
      const { w, h } = getSize();
      const nextDpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      uniforms.uPixelRatio.value = nextDpr;
      uniforms.uDotSize.value = computeDotSize(Math.min(w, h));
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(host);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && !document.hidden && rafId === null) startLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    let ptrSmoothActive = 0;
    const ptrSmooth = new THREE.Vector2(0, 0);
    let lastNow = performance.now();
    let rafId: number | null = null;
    let disposed = false;

    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!reduced) {
        uniforms.uTime.value += dt;
        if (formationRef.current < 1) {
          formationRef.current = Math.min(1, formationRef.current + dt / 2.2);
        }
      } else {
        formationRef.current = 1;
      }
      uniforms.uFormation.value = formationRef.current;

      const allowHover = !reduced && !isTouchOnly && pointerRef.current.active;
      const targetAct = allowHover ? 1 : 0;
      ptrSmoothActive += (targetAct - ptrSmoothActive) * (1 - Math.exp(-dt * 9));
      uniforms.uPointerActive.value = ptrSmoothActive;

      if (allowHover) {
        const px = pointerRef.current.x * 2 - 1;
        const py = -(pointerRef.current.y * 2 - 1);
        ptrSmooth.x += (px - ptrSmooth.x) * (1 - Math.exp(-dt * 12));
        ptrSmooth.y += (py - ptrSmooth.y) * (1 - Math.exp(-dt * 12));
        uniforms.uPointer.value.copy(ptrSmooth);
      }

      renderer.render(scene, camera);

      if (inView && !document.hidden && !reduced) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (disposed || rafId !== null) return;
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(render);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (inView) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    // Always draw one frame immediately (handles reduced-motion too!)
    render(performance.now());

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [pointerRef]);

  return <div ref={hostRef} className="particle-circle-layer" aria-hidden="true" />;
}
