import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader, type FontData } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { isMobileViewport } from '../lib/utils';

export interface LiquidMetalRevealProps {
  /** Normalized progress inside reveal [0.00 -> 1.00] (10.50s -> 14.40s) */
  progressRef: React.MutableRefObject<number>;
  active: boolean;
  onFallback: () => void;
}

// ------------------------------------------------------------------
// 1. Full-screen Comic Radial Burst + Deep Burgundy Silk Waves Shader
//    ZERO dots over the typography!
// ------------------------------------------------------------------
const BACKDROP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

const BACKDROP_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 p = uv - vec2(0.5);
    vec2 aspectP = p * vec2(1.78, 1.0);
    float dist = length(aspectP);
    float angle = atan(aspectP.y, aspectP.x);

    // Smooth flowing burgundy silk waves (low frequency, NO grain/dots!)
    float wave1 = sin(p.x * 3.8 + uTime * 0.45) * cos(p.y * 2.9 - uTime * 0.35);
    float wave2 = sin((p.x + p.y) * 5.2 - uTime * 0.28);
    float silk = (wave1 * 0.5 + wave2 * 0.5) * 0.5 + 0.5;

    vec3 cBlack = vec3(0.027, 0.027, 0.031);  // #070708
    vec3 cBurg  = vec3(0.149, 0.031, 0.063);  // #260810
    vec3 cCrim  = vec3(0.318, 0.055, 0.125);  // #510E20
    vec3 cRed   = vec3(0.455, 0.082, 0.169);  // #74152B
    vec3 cAmber = vec3(0.710, 0.416, 0.082);  // #B56A15
    vec3 cGold  = vec3(1.000, 0.706, 0.329);  // #FFB454

    vec3 col = mix(cBlack, cBurg, smoothstep(0.1, 0.85, silk));
    col = mix(col, cCrim, smoothstep(0.45, 0.95, silk) * 0.65);

    // Large comic radial explosion wedges originating behind the name
    float wedgePattern = sin(angle * 22.0 + sin(uTime * 0.25) * 0.08);
    float wedges = smoothstep(0.25, 0.72, wedgePattern) * smoothstep(0.08, 0.32, dist);
    col = mix(col, cRed, wedges * 0.22);

    // Fine directional speed lines radiating outward
    float fineLines = pow(max(0.0, sin(angle * 56.0 + uTime * 0.12)), 14.0);
    col += mix(cAmber, cGold, 0.5) * fineLines * smoothstep(0.18, 0.55, dist) * 0.16;

    // Warm golden backlight centered behind HARSHA VARDHAN
    float glow = exp(-dist * dist * 3.1);
    col += mix(cCrim, cAmber, 0.45) * glow * (0.42 + 0.14 * uProgress);

    // Smooth dark vignette on outer edges
    float vig = 1.0 - smoothstep(0.36, 1.08, dist);
    col *= mix(0.42, 1.05, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ------------------------------------------------------------------
// 2. SPOTLESS, SMOOTH Continuous Liquid-Metal Fill Shader
//    ZERO bubbles, ZERO dots, ZERO noise artifacts, ZERO holes!
// ------------------------------------------------------------------
const LIQUID_VERTEX = /* glsl */ `
  uniform float uMinY;
  uniform float uMaxY;
  varying vec3 vNormalV;
  varying vec3 vViewPos;
  varying float vNormY;
  varying float vLocalX;

  void main() {
    vNormY = clamp((position.y - uMinY) / max(0.001, (uMaxY - uMinY)), 0.0, 1.0);
    vLocalX = position.x;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIQUID_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uFillProgress;
  uniform float uWaveAmplitude;
  uniform float uSweepX;
  uniform float uPolishMix;

  varying vec3 vNormalV;
  varying vec3 vViewPos;
  varying float vNormY;
  varying float vLocalX;

  void main() {
    vec3 N = normalize(vNormalV);
    vec3 V = normalize(vViewPos);

    // Bright smooth studio lighting for spotless polished metal
    vec3 keyDir  = normalize(vec3(0.32, 0.72, 0.96));
    vec3 fillDir = normalize(vec3(-0.68, 0.35, 0.72));
    float diff   = max(dot(N, keyDir), 0.0);
    float fill   = max(dot(N, fillDir), 0.0);
    float spec   = pow(max(dot(reflect(-keyDir, N), V), 0.0), 46.0);
    float fres   = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Smooth continuous low-frequency rolling wave surface (NO high-freq dots/bubbles!)
    float wave =
      sin(vLocalX * 3.1 + uTime * 4.2) * 0.65 +
      sin(vLocalX * 5.7 - uTime * 2.9) * 0.35;
    float surfaceY = uFillProgress * 1.16 - 0.08 + wave * uWaveAmplitude;

    vec3 cShell      = vec3(0.11, 0.088, 0.10);   // Dark metallic shell
    vec3 cDeepGold   = vec3(0.710, 0.416, 0.082); // #B56A15
    vec3 cLiquidGold = vec3(1.000, 0.690, 0.000); // #FFB000
    vec3 cChampagne  = vec3(1.000, 0.851, 0.541); // #FFD98A
    vec3 cSilver     = vec3(0.910, 0.910, 0.925); // #E8E8EC

    // Smooth continuous fill mask inside letter interior
    float liquidMask = smoothstep(surfaceY + 0.025, surfaceY - 0.02, vNormY);
    float meniscus   = exp(-abs(vNormY - surfaceY) * 34.0)
                     * smoothstep(0.02, 0.12, uFillProgress)
                     * smoothstep(1.02, 0.84, uFillProgress);

    // Smooth continuous vertical metallic gradient (molten gold)
    vec3 molten = mix(cDeepGold, cLiquidGold, clamp(0.32 + diff * 0.56 + fill * 0.18, 0.0, 1.0));
    molten = mix(molten, cChampagne, clamp(spec * 0.8 + fres * 0.38 + meniscus * 0.95, 0.0, 1.0));

    // Final spotless polished front face (bright silver + warm champagne bevel highlight)
    float isFront = smoothstep(0.42, 0.82, abs(N.z));
    vec3 frontPolish = mix(cSilver * (0.58 + diff * 0.48 + fill * 0.16), cChampagne, 0.24 + fres * 0.42);
    frontPolish += vec3(1.0, 0.95, 0.86) * spec * 1.1;

    vec3 sidePolish = vec3(0.24, 0.15, 0.14) + cLiquidGold * (diff * 0.48 + fres * 0.34);
    vec3 polished = mix(sidePolish, frontPolish, isFront);

    vec3 filled = mix(molten, polished, uPolishMix);

    // Smooth left-to-right metallic light sweep restricted strictly to letter surface
    float sweep = exp(-pow((vLocalX - uSweepX) * 0.65, 2.0));
    filled += cChampagne * sweep * 0.68 * uPolishMix;

    vec3 shell = cShell + cLiquidGold * fres * 0.72;
    vec3 col = mix(shell, filled, liquidMask);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

interface LetterUnit {
  mesh: THREE.Mesh;
  uniforms: Record<string, THREE.IUniform>;
  targetY: number;
  index: number;
}

/**
 * Smooth, dot-free, bubble-free Liquid-Metal 3D Name Reveal (10.50 -> 14.40s).
 * Note: Uses bundled helvetiker_bold.typeface.json geometry fallback for missing BROND font.
 */
export default function LiquidMetalReveal({
  progressRef,
  active,
  onFallback,
}: LiquidMetalRevealProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const startLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = active;
    if (active && !document.hidden) startLoopRef.current?.();
  }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const mobile = isMobileViewport();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      onFallback();
      return;
    }

    const disposables: Array<() => void> = [];
    const scene = new THREE.Scene();

    const getSize = () => ({
      w: Math.max(1, host.clientWidth || window.innerWidth),
      h: Math.max(1, host.clientHeight || window.innerHeight),
    });
    const init = getSize();
    const camera = new THREE.PerspectiveCamera(42, init.w / init.h, 0.1, 100);
    camera.position.set(0, 0, 18);

    renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(init.w, init.h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'liquid-reveal-canvas';
    host.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onFallback();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // 1. Comic radial burst + flowing burgundy silk backdrop
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
    };
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERTEX,
      fragmentShader: BACKDROP_FRAGMENT,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.frustumCulled = false;
    bgMesh.renderOrder = -10;
    scene.add(bgMesh);
    disposables.push(() => {
      bgGeo.dispose();
      bgMat.dispose();
    });

    // 2. Opaque, spotless extruded 3D beveled letters for "HARSHA VARDHAN"
    const font = new FontLoader().parse(helvetikerBold as unknown as FontData);
    const textOpts = {
      font,
      size: 1.58,
      depth: 0.54,
      curveSegments: mobile ? 4 : 10,
      bevelEnabled: true,
      bevelThickness: 0.068,
      bevelSize: 0.03,
      bevelOffset: 0,
      bevelSegments: mobile ? 2 : 5,
    };

    const isPortrait = init.w / init.h < 0.85;
    const lines = isPortrait ? ['HARSHA', 'VARDHAN'] : ['HARSHA VARDHAN'];

    const lettersGroup = new THREE.Group();
    scene.add(lettersGroup);

    const letterUnits: LetterUnit[] = [];
    let globalIdx = 0;
    let totalBoundsW = 0;
    let totalBoundsH = 0;

    const lineHeight = 2.18;
    const spaceGap = 0.72;
    const charSpacing = 0.085;

    lines.forEach((lineStr, lineIdx) => {
      const charInfos: Array<{ ch: string; geo?: THREE.BufferGeometry; w: number; minX: number; minY: number; maxY: number }> = [];
      let lineW = 0;

      for (const ch of lineStr) {
        if (ch === ' ') {
          charInfos.push({ ch, w: spaceGap, minX: 0, minY: 0, maxY: 1 });
          lineW += spaceGap;
          continue;
        }
        const geo = new TextGeometry(ch, textOpts);
        geo.computeBoundingBox();
        const bb = geo.boundingBox!;
        const w = bb.max.x - bb.min.x;
        charInfos.push({ ch, geo, w, minX: bb.min.x, minY: bb.min.y, maxY: bb.max.y });
        lineW += w + charSpacing;
      }
      lineW -= charSpacing;
      totalBoundsW = Math.max(totalBoundsW, lineW);
      const yOffset = (lines.length - 1) * 0.5 * lineHeight - lineIdx * lineHeight - 0.74;
      totalBoundsH = Math.max(totalBoundsH, lines.length * lineHeight);

      let cursorX = -lineW / 2;
      for (const info of charInfos) {
        if (!info.geo) {
          cursorX += info.w;
          continue;
        }
        info.geo.translate(-info.minX, 0, -0.27);
        disposables.push(() => info.geo!.dispose());

        const uniforms: Record<string, THREE.IUniform> = {
          uTime: { value: 0 },
          uMinY: { value: info.minY },
          uMaxY: { value: info.maxY },
          uFillProgress: { value: 0 },
          uWaveAmplitude: { value: 0.055 },
          uSweepX: { value: -6 },
          uPolishMix: { value: 0 },
        };

        const mat = new THREE.ShaderMaterial({
          vertexShader: LIQUID_VERTEX,
          fragmentShader: LIQUID_FRAGMENT,
          uniforms,
          transparent: false,
          depthTest: true,
          depthWrite: true,
        });
        disposables.push(() => mat.dispose());

        const mesh = new THREE.Mesh(info.geo, mat);
        mesh.position.set(cursorX, yOffset, 0);
        mesh.renderOrder = 1;
        lettersGroup.add(mesh);

        letterUnits.push({
          mesh,
          uniforms,
          targetY: yOffset,
          index: globalIdx++,
        });
        cursorX += info.w + charSpacing;
      }
    });

    const fitCamera = () => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      // Fit HARSHA VARDHAN cleanly across ~78-82% desktop width
      const distW = (totalBoundsW / 2 / (Math.tan(fovRad / 2) * camera.aspect)) * 1.24;
      const distH = (totalBoundsH / 2 / Math.tan(fovRad / 2)) * 2.15;
      camera.position.z = Math.max(distW, distH);
      renderer.setSize(w, h);
    };
    fitCamera();
    window.addEventListener('resize', fitCamera);

    let rafId: number | null = null;
    let disposed = false;
    let lastNow = performance.now();
    let elapsedTime = 0;

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      elapsedTime += dt;

      const p = Math.max(0, Math.min(1, progressRef.current));
      const sec = p * 3.9;

      bgUniforms.uTime.value = elapsedTime;
      bgUniforms.uProgress.value = p;

      const totalLetters = Math.max(1, letterUnits.length);

      for (const unit of letterUnits) {
        const staggerOffset = (unit.index / totalLetters) * 0.28;
        const dropRaw = Math.max(0, Math.min(1, (sec - staggerOffset) / 0.48));
        const dropE = easeOutQuart(dropRaw);

        unit.mesh.position.y = unit.targetY + (1 - dropE) * 0.85;
        unit.mesh.position.z = (1 - dropE) * 1.05;
        unit.mesh.rotation.x = (1 - dropE) * THREE.MathUtils.degToRad(8);

        const fillDelay = 0.62 + (unit.index / totalLetters) * 0.45;
        const fillRaw = Math.max(0, Math.min(1, (sec - fillDelay) / 1.05));
        const fillE = fillRaw < 0.5 ? 2 * fillRaw * fillRaw : 1 - Math.pow(-2 * fillRaw + 2, 2) / 2;

        const polishRaw = Math.max(0, Math.min(1, (sec - 2.05) / 0.62));
        const waveAmp = 0.055 * (1 - polishRaw * 0.96);

        const sweepRaw = Math.max(0, Math.min(1, (sec - 2.2) / 0.88));
        const sweepWorldX = THREE.MathUtils.lerp(-totalBoundsW * 0.5, totalBoundsW * 0.5, sweepRaw);

        unit.uniforms.uTime.value = elapsedTime;
        unit.uniforms.uFillProgress.value = fillE;
        unit.uniforms.uWaveAmplitude.value = waveAmp;
        unit.uniforms.uPolishMix.value = polishRaw;
        unit.uniforms.uSweepX.value = sweepWorldX - unit.mesh.position.x;
      }

      const settleT = Math.max(0, Math.min(1, (sec - 2.2) / 1.3));
      lettersGroup.scale.setScalar(THREE.MathUtils.lerp(1.03, 0.96, settleT));

      renderer.render(scene, camera);

      if (activeRef.current && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (disposed || rafId !== null) return;
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };
    startLoopRef.current = startLoop;

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (activeRef.current) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    renderFrame(performance.now());

    return () => {
      disposed = true;
      startLoopRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', fitCamera);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const fn of disposables) {
        try {
          fn();
        } catch {
          // Ignore
        }
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [onFallback, progressRef]);

  return <div ref={hostRef} className="liquid-reveal-host" aria-hidden="true" />;
}
