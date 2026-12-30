import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Pause, Play } from 'lucide-react';
import type { TechCategoryId, TechItem } from '../data/techStack';
import { detectWebGLSupport, isMobileViewport, isReducedMotion } from '../lib/utils';
import AhvLogo from './AhvLogo';

interface TechSphere3DProps {
  items: TechItem[];
  activeCategory: TechCategoryId;
  hoveredId: string | null;
  selectedId: string | null;
  paused: boolean;
  onTogglePause: () => void;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

/** Evenly distributed Fibonacci sphere coordinates */
function fibonacciPoint(i: number, n: number): THREE.Vector3 {
  const y = 1 - (i / Math.max(1, n - 1)) * 2;
  const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = 2.399963229728653 * i; // golden angle
  return new THREE.Vector3(Math.cos(theta) * radiusAtY, y, Math.sin(theta) * radiusAtY);
}

export default function TechSphere3D({
  items,
  activeCategory,
  hoveredId,
  selectedId,
  paused,
  onTogglePause,
  onHover,
  onSelect,
}: TechSphere3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [useWebGL, setUseWebGL] = useState<boolean>(() => detectWebGLSupport());
  const rotRef = useRef({ x: 0.18, y: 0, velX: 0, velY: 0, dragging: false, lastX: 0, lastY: 0 });
  const hoveredRef = useRef(hoveredId);
  const selectedRef = useRef(selectedId);
  const pausedRef = useRef(paused);
  const catRef = useRef(activeCategory);

  useEffect(() => { hoveredRef.current = hoveredId; }, [hoveredId]);
  useEffect(() => { selectedRef.current = selectedId; }, [selectedId]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { catRef.current = activeCategory; }, [activeCategory]);

  // Precompute Fibonacci unit vectors once per item list
  const sphereNodes = useMemo(
    () =>
      items.map((item, idx) => ({
        item,
        dir: fibonacciPoint(idx, items.length),
      })),
    [items]
  );

  // Rotate selected node smoothly toward the viewer (+Z front)
  const targetRotRef = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!selectedId) {
      targetRotRef.current = null;
      return;
    }
    const node = sphereNodes.find((n) => n.item.id === selectedId);
    if (!node) return;
    const { x, y, z } = node.dir;
    const targetY = -Math.atan2(x, z);
    const targetX = Math.asin(Math.max(-0.85, Math.min(0.85, y)));
    targetRotRef.current = { x: targetX, y: targetY };
  }, [selectedId, sphereNodes]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const host = canvasHostRef.current;
    if (!wrap || !host) return;
    const reduced = isReducedMotion();
    const mobile = isMobileViewport();

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let ringsGroup: THREE.Group | null = null;
    const disposables: Array<() => void> = [];

    if (useWebGL) {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !mobile,
          alpha: true,
          powerPreference: 'high-performance',
        });
        const w = Math.max(1, host.clientWidth || 420);
        const h = Math.max(1, host.clientHeight || 420);
        renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.className = 'tech-sphere-canvas';
        host.appendChild(renderer.domElement);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 40);
        camera.position.z = 4.6;

        // Subtle dark golden wireframe sphere
        const wireGeo = new THREE.SphereGeometry(1.42, mobile ? 14 : 20, mobile ? 10 : 14);
        const wireMat = new THREE.MeshBasicMaterial({
          color: '#FFB454',
          wireframe: true,
          transparent: true,
          opacity: 0.11,
        });
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        ringsGroup = new THREE.Group();
        ringsGroup.add(wireMesh);
        disposables.push(() => {
          wireGeo.dispose();
          wireMat.dispose();
        });

        // 3 thin golden orbital rings
        const ringConfigs = [
          { r: 1.58, tiltX: Math.PI * 0.42, tiltZ: 0.25, opacity: 0.48 },
          { r: 1.66, tiltX: -Math.PI * 0.34, tiltZ: -0.45, opacity: 0.32 },
          { r: 1.48, tiltX: Math.PI * 0.14, tiltZ: 0.9, opacity: 0.24 },
        ];
        for (const cfg of ringConfigs) {
          const rGeo = new THREE.TorusGeometry(cfg.r, 0.009, mobile ? 6 : 8, mobile ? 48 : 96);
          const rMat = new THREE.MeshBasicMaterial({
            color: '#FFD98A',
            transparent: true,
            opacity: cfg.opacity,
          });
          const ring = new THREE.Mesh(rGeo, rMat);
          ring.rotation.x = cfg.tiltX;
          ring.rotation.z = cfg.tiltZ;
          ringsGroup.add(ring);
          disposables.push(() => {
            rGeo.dispose();
            rMat.dispose();
          });
        }

        scene.add(ringsGroup);
      } catch {
        setUseWebGL(false);
        renderer = null;
      }
    }

    const onResize = () => {
      if (!renderer || !camera || !host) return;
      const w = Math.max(1, host.clientWidth || 420);
      const h = Math.max(1, host.clientHeight || 420);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(wrap);

    let inView = false;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView && !document.hidden && rafId === null) startLoop();
      },
      { threshold: 0.05, rootMargin: '200px 0px' }
    );
    io.observe(wrap);

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    const tmpVec = new THREE.Vector3();
    let lastMs = performance.now();
    let rafId: number | null = null;
    let disposed = false;

    const tick = (nowMs: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
      lastMs = nowMs;

      const r = rotRef.current;

      if (targetRotRef.current && !r.dragging) {
        r.x += (targetRotRef.current.x - r.x) * (1 - Math.exp(-dt * 5.5));
        r.y += (targetRotRef.current.y - r.y) * (1 - Math.exp(-dt * 5.5));
      } else if (!r.dragging) {
        r.x += r.velX;
        r.y += r.velY;
        r.velX *= 0.92;
        r.velY *= 0.92;
        if (!reduced && !pausedRef.current && !selectedRef.current) {
          const speedScale = hoveredRef.current ? 0.25 : 1.0;
          // ~1 full revolution every 48 seconds
          r.y += dt * ((Math.PI * 2) / 48) * speedScale;
        }
      }

      if (ringsGroup && renderer && scene && camera) {
        ringsGroup.rotation.x = r.x;
        ringsGroup.rotation.y = r.y;
        renderer.render(scene, camera);
      }

      // Project Fibonacci sphere nodes directly onto DOM badges (zero React re-renders!)
      const boxW = wrap.clientWidth || 420;
      const boxH = wrap.clientHeight || 420;
      const spherePxR = Math.min(boxW, boxH) * 0.37;
      euler.set(r.x, r.y, 0, 'YXZ');

      const curCat = catRef.current;
      const curHover = hoveredRef.current;
      const curSel = selectedRef.current;

      for (const node of sphereNodes) {
        const el = badgeRefs.current[node.item.id];
        if (!el) continue;

        tmpVec.copy(node.dir).applyEuler(euler);
        const px = tmpVec.x * spherePxR;
        const py = -tmpVec.y * spherePxR;
        const depth = (tmpVec.z + 1) / 2; // 0 = back, 1 = front

        const matchesCat = curCat === 'All' || node.item.category === curCat;
        const isFocus = node.item.id === curHover || node.item.id === curSel;
        const baseOpacity = matchesCat ? 0.25 + depth * 0.75 : 0.08 + depth * 0.1;
        const opacity = isFocus ? 1 : baseOpacity;
        const scale = isFocus ? 1.18 : 0.72 + depth * 0.34;

        el.style.transform = `translate(-50%, -50%) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = `${isFocus ? 40 : Math.round(depth * 20) + 5}`;
      }

      if (inView && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (disposed || rafId !== null) return;
      lastMs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const onVis = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (inView) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    tick(performance.now());

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      io.disconnect();
      for (const fn of disposables) fn();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      }
    };
  }, [sphereNodes, useWebGL]);

  // Smooth click-and-drag rotation (never hijacks normal page vertical scroll!)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    targetRotRef.current = null;
    rotRef.current.dragging = true;
    rotRef.current.lastX = e.clientX;
    rotRef.current.lastY = e.clientY;
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rotRef.current.dragging) return;
    const dx = e.clientX - rotRef.current.lastX;
    const dy = e.clientY - rotRef.current.lastY;
    rotRef.current.lastX = e.clientX;
    rotRef.current.lastY = e.clientY;
    rotRef.current.velY = dx * 0.006;
    rotRef.current.velX = dy * 0.004;
    rotRef.current.y += dx * 0.007;
    rotRef.current.x = Math.max(-1.0, Math.min(1.0, rotRef.current.x + dy * 0.005));
  };
  const handlePointerUp = () => {
    rotRef.current.dragging = false;
  };

  return (
    <div
      ref={wrapRef}
      className="tech-sphere-wrap"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      role="region"
      aria-label="Interactive 3D technology sphere"
    >
      <div className="tech-sphere-halo" aria-hidden="true" />
      <div ref={canvasHostRef} className="tech-sphere-canvas-host" aria-hidden="true" />

      {/* Camera-facing glowing central AHV monogram */}
      <div className="tech-sphere-core" aria-hidden="true">
        <AhvLogo compact />
      </div>

      {/* Fibonacci billboard technology nodes */}
      <div className="tech-sphere-nodes">
        {sphereNodes.map(({ item }) => {
          const isActive = item.id === selectedId || item.id === hoveredId;
          return (
            <button
              key={item.id}
              type="button"
              ref={(el) => {
                badgeRefs.current[item.id] = el;
              }}
              className={`sphere-node-pill ${isActive ? 'is-active' : ''}`}
              style={{ '--node-color': item.brandColor } as React.CSSProperties}
              onPointerEnter={() => onHover(item.id)}
              onPointerLeave={() => onHover(null)}
              onClick={() => onSelect(item.id)}
              title={item.name}
            >
              {item.shortName}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="sphere-pause-btn"
        onClick={onTogglePause}
        aria-label={paused ? 'Resume sphere rotation' : 'Pause sphere rotation'}
      >
        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
        <span>{paused ? 'Resume' : 'Pause'}</span>
      </button>
    </div>
  );
}
