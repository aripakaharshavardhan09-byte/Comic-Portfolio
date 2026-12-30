import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FontLoader, type FontData } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { CONTACT } from '../data/portfolio';
import { detectWebGLSupport, isReducedMotion } from '../lib/utils';

interface HeroName3DProps {
  /** Normalized pointer target in [-1, 1] relative to hero section */
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  /** Incremented whenever a metallic light sweep should play */
  sweepTrigger: number;
  /** Ref forwarded to the semantic <h1> for skip-intro focus management */
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}

function createBrushedMetalMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;

  const albedo = document.createElement('canvas');
  albedo.width = w;
  albedo.height = h;
  const actx = albedo.getContext('2d')!;
  const grad = actx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, '#e3e5ea');
  grad.addColorStop(0.5, '#b8bcc4');
  grad.addColorStop(0.75, '#eceef2');
  grad.addColorStop(1, '#c3c6ce');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, w, h);

  const bump = document.createElement('canvas');
  bump.width = w;
  bump.height = h;
  const bctx = bump.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  const rough = document.createElement('canvas');
  rough.width = w;
  rough.height = h;
  const rctx = rough.getContext('2d')!;
  rctx.fillStyle = '#525252';
  rctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 820; i++) {
    const y = Math.random() * h;
    const shade = Math.random() > 0.45 ? 255 : 105;
    actx.fillStyle = `rgba(${shade},${shade},${shade},${0.03 + Math.random() * 0.08})`;
    actx.fillRect(0, y, w, 1);

    const b = 112 + Math.floor(Math.random() * 38);
    bctx.fillStyle = `rgba(${b},${b},${b},0.35)`;
    bctx.fillRect(0, y, w, 1);

    const r = 64 + Math.floor(Math.random() * 42);
    rctx.fillStyle = `rgba(${r},${r},${r},0.28)`;
    rctx.fillRect(0, y, w, 1);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

function createHeroEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#191113');

  // Crisp bright overhead softbox so silver reads bright and legible
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 14),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  topBox.position.set(0, 12, 10);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Subtle frontal silver fill so flat faces never go muddy
  const frontFill = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 12),
    new THREE.MeshBasicMaterial({ color: '#d8dbe2' })
  );
  frontFill.position.set(0, 2, 16);
  frontFill.rotation.y = Math.PI;
  envScene.add(frontFill);

  // Warm golden amber right rim
  const amberRim = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 22),
    new THREE.MeshBasicMaterial({ color: '#ffb454' })
  );
  amberRim.position.set(15, 2, 2);
  amberRim.rotation.y = -Math.PI / 2;
  envScene.add(amberRim);

  // Subtle cool-ivory left rim
  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 22),
    new THREE.MeshBasicMaterial({ color: '#e5ebf4' })
  );
  coolRim.position.set(-15, 4, 3);
  coolRim.rotation.y = Math.PI / 2;
  envScene.add(coolRim);

  // Deep burgundy floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(38, 38),
    new THREE.MeshBasicMaterial({ color: '#401d21' })
  );
  floorBounce.position.set(0, -10, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const rt = pmrem.fromScene(envScene, 0.035);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (obj.material instanceof THREE.Material) obj.material.dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

const MAX_ROT_Y = THREE.MathUtils.degToRad(4); // max 4 deg horizontal
const MAX_ROT_X = THREE.MathUtils.degToRad(3); // max 3 deg vertical

export default function HeroName3D({
  pointerRef,
  sweepTrigger,
  headingRef,
}: HeroName3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const sweepProgressRef = useRef(0);
  const [useWebGL, setUseWebGL] = useState<boolean>(() => detectWebGLSupport());
  const [webglReady, setWebglReady] = useState(false);

  // Trigger subtle golden light sweep when requested
  useEffect(() => {
    sweepProgressRef.current = 0;
  }, [sweepTrigger]);

  useEffect(() => {
    if (!useWebGL) return;
    const host = canvasHostRef.current;
    const wrap = wrapRef.current;
    if (!host || !wrap) return;

    const reduced = isReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseWebGL(false);
      return;
    }

    const disposables: Array<() => void> = [];
    const scene = new THREE.Scene();

    const getSize = () => ({
      w: Math.max(1, host.clientWidth || 640),
      h: Math.max(1, host.clientHeight || 260),
    });
    const init = getSize();
    const camera = new THREE.PerspectiveCamera(34, init.w / init.h, 0.1, 100);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(init.w, init.h);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'hero-name-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setUseWebGL(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // Environment lighting
    const env = createHeroEnv(renderer);
    scene.environment = env;
    disposables.push(() => env.dispose());

    // Studio key + subtle golden rim + sweep light
    scene.add(new THREE.AmbientLight('#4d3c3a', 0.85));

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(2, 9, 14);
    scene.add(keyLight);

    const leftFill = new THREE.DirectionalLight('#e3e8f0', 1.35);
    leftFill.position.set(-10, 2, 10);
    scene.add(leftFill);

    const goldenRim = new THREE.DirectionalLight('#ffb454', 1.9);
    goldenRim.position.set(10, -2, -5);
    scene.add(goldenRim);

    const sweepLight = new THREE.PointLight('#ffd284', 0, 24, 1.3);
    sweepLight.position.set(-8, 1.2, 5.2);
    scene.add(sweepLight);

    // Materials: brushed silver face (metalness 0.91, roughness 0.28), darker side faces
    const maps = createBrushedMetalMaps();
    disposables.push(() => {
      maps.map.dispose();
      maps.bumpMap.dispose();
      maps.roughnessMap.dispose();
    });

    const faceMat = new THREE.MeshStandardMaterial({
      color: '#eceef2',
      map: maps.map,
      bumpMap: maps.bumpMap,
      bumpScale: 0.018,
      roughnessMap: maps.roughnessMap,
      metalness: 0.91,
      roughness: 0.28,
      envMapIntensity: 1.4,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: '#5a5f68',
      roughnessMap: maps.roughnessMap,
      metalness: 0.87,
      roughness: 0.36,
      emissive: '#2c1114',
      emissiveIntensity: 0.32,
      envMapIntensity: 1.05,
    });
    disposables.push(() => {
      faceMat.dispose();
      sideMat.dispose();
    });

    // Build extruded beveled HARSHA / VARDHAN stacked left-aligned
    const font = new FontLoader().parse(helvetikerBold as unknown as FontData);
    const geoOpts = {
      font,
      size: 1.62,
      depth: 0.56,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.032,
      bevelOffset: 0,
      bevelSegments: 4,
    };

    const harshaGeo = new TextGeometry(CONTACT.firstName, geoOpts);
    harshaGeo.computeBoundingBox();
    const hb = harshaGeo.boundingBox!;
    const hH = hb.max.y - hb.min.y;
    const hW = hb.max.x - hb.min.x;
    harshaGeo.translate(-hb.min.x, -hb.min.y, -0.28);

    const vardhanGeo = new TextGeometry(CONTACT.lastName, geoOpts);
    vardhanGeo.computeBoundingBox();
    const vb = vardhanGeo.boundingBox!;
    const vH = vb.max.y - vb.min.y;
    const vW = vb.max.x - vb.min.x;
    vardhanGeo.translate(-vb.min.x, -vb.min.y, -0.28);

    disposables.push(() => {
      harshaGeo.dispose();
      vardhanGeo.dispose();
    });

    const lineGap = 0.28;
    const totalW = Math.max(hW, vW);
    const totalH = hH + vH + lineGap;

    const wordGroup = new THREE.Group();
    const harshaMesh = new THREE.Mesh(harshaGeo, [faceMat, sideMat]);
    const vardhanMesh = new THREE.Mesh(vardhanGeo, [faceMat, sideMat]);

    // Left-align both lines at x = -totalW / 2 so ARIPAKA aligns seamlessly with H & V
    harshaMesh.position.set(-totalW / 2, totalH / 2 - hH, 0);
    vardhanMesh.position.set(-totalW / 2, -totalH / 2, 0);

    wordGroup.add(harshaMesh);
    wordGroup.add(vardhanMesh);
    scene.add(wordGroup);

    // Subtle soft ambient shadow plane behind the letters
    const shadowGeo = new THREE.PlaneGeometry(totalW * 1.15, totalH * 1.25);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d')!;
    const sg = sctx.createRadialGradient(128, 64, 18, 128, 64, 122);
    sg.addColorStop(0, 'rgba(0,0,0,0.52)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 256, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.set(-0.08, -0.14, -0.95);
    scene.add(shadowPlane);
    disposables.push(() => {
      shadowGeo.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
    });

    // Fit camera tightly around the left-aligned 2-line wordmark with room for ±4° rotation
    const fitCamera = () => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const distW = (totalW / 2 / (Math.tan(fovRad / 2) * camera.aspect)) * 1.13;
      const distH = (totalH / 2 / Math.tan(fovRad / 2)) * 1.26;
      camera.position.set(0, 0, Math.max(distW, distH));
      camera.lookAt(0, 0, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };

    fitCamera();
    setWebglReady(true);

    const resizeObserver = new ResizeObserver(fitCamera);
    resizeObserver.observe(host);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && !document.hidden && rafId === null) startLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    let curRotX = 0;
    let curRotY = 0;
    let lastTime = performance.now();
    let rafId: number | null = null;
    let disposed = false;

    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetY = !reduced && pointerRef.current.active ? pointerRef.current.x * MAX_ROT_Y : 0;
      const targetX = !reduced && pointerRef.current.active ? -pointerRef.current.y * MAX_ROT_X : 0;

      const lerpFactor = 1 - Math.exp(-dt * 7.5);
      curRotX += (targetX - curRotX) * lerpFactor;
      curRotY += (targetY - curRotY) * lerpFactor;

      wordGroup.rotation.x = curRotX;
      wordGroup.rotation.y = curRotY;

      // Subtle metallic light sweep across letters (0 -> 1 over ~1.45s)
      if (!reduced && sweepProgressRef.current < 1) {
        sweepProgressRef.current = Math.min(1, sweepProgressRef.current + dt / 1.45);
        const s = sweepProgressRef.current;
        const ease = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
        sweepLight.position.x = THREE.MathUtils.lerp(-totalW * 0.72, totalW * 0.72, ease);
        sweepLight.intensity = Math.sin(s * Math.PI) * 34;
      } else {
        sweepLight.intensity = 0;
      }

      renderer.render(scene, camera);

      if (inView && !document.hidden) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (disposed || rafId !== null) return;
      lastTime = performance.now();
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
    startLoop();

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const fn of disposables) {
        try {
          fn();
        } catch {
          // Ignore double-dispose
        }
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [pointerRef, useWebGL]);

  return (
    <div ref={wrapRef} className="hero-name-3d-wrap">
      {/* Always keep semantic HTML H1 accessible for SEO, screen readers, and fallback */}
      <h1
        id="hero-heading"
        ref={headingRef}
        tabIndex={-1}
        className={`hero-title metal-3d-fallback ${useWebGL && webglReady ? 'sr-only' : ''}`}
      >
        <span className="hero-title-line" data-hero-line="first">
          {CONTACT.firstName}
        </span>
        <span className="hero-title-line" data-hero-line="last">
          {CONTACT.lastName}
        </span>
      </h1>

      {useWebGL && (
        <div
          ref={canvasHostRef}
          className={`hero-name-canvas-host ${webglReady ? 'is-ready' : ''}`}
          aria-hidden="true"
        />
      )}

      {/* Subtle CSS amber specular sweep overlay for crisp sheen */}
      <span className="hero-name-sweep" key={sweepTrigger} aria-hidden="true" />
    </div>
  );
}
