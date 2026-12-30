import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader, type FontData } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { PROJECTS } from '../data/portfolio';
import { assetUrl, isMobileViewport } from '../lib/utils';

export interface Corridor3DProps {
  /** Normalized progress inside phase 3 (0 = corridor start at 8s, 1 = title reveal hold at 11s) */
  progressRef: React.MutableRefObject<number>;
  /** True while this phase should actively render */
  active: boolean;
  /** Called if WebGL context cannot be created or is lost */
  onFallback: () => void;
}

function createBrushedMetalTextures(mobile: boolean): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const actx = albedoCanvas.getContext('2d')!;
  const grad = actx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#eef1f5');
  grad.addColorStop(0.35, '#cfd5de');
  grad.addColorStop(0.55, '#aeb5c0');
  grad.addColorStop(0.8, '#e3e7ed');
  grad.addColorStop(1, '#b8bfc9');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#525252';
  rctx.fillRect(0, 0, width, height);

  // Horizontal brushed hairline streaks (lighter on mobile for instant startup)
  const streakCount = mobile ? 220 : 900;
  for (let i = 0; i < streakCount; i++) {
    const y = Math.random() * height;
    const alpha = 0.03 + Math.random() * 0.09;
    const shade = Math.random() > 0.5 ? 255 : 100;
    actx.fillStyle = `rgba(${shade},${shade},${shade},${alpha})`;
    actx.fillRect(0, y, width, 1);

    const bVal = 110 + Math.floor(Math.random() * 45);
    bctx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.35)`;
    bctx.fillRect(0, y, width, 1);

    const rVal = 60 + Math.floor(Math.random() * 65);
    rctx.fillStyle = `rgba(${rVal},${rVal},${rVal},0.3)`;
    rctx.fillRect(0, y, width, 1);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

function createPlaqueTexture(index: string, name: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(13, 12, 12, 0.94)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 180, 84, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  ctx.fillStyle = '#FFB454';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.fillText(index, 26, 65);

  ctx.fillStyle = '#F8F1E6';
  ctx.font = '700 34px "Barlow Condensed", sans-serif';
  const displayTitle = name.length > 32 ? `${name.slice(0, 31)}…` : name;
  ctx.fillText(displayTitle.toUpperCase(), 88, 68);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createRedBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(512, 256, 30, 512, 256, 560);
  grad.addColorStop(0, '#7a1f28');
  grad.addColorStop(0.38, '#4e141a');
  grad.addColorStop(0.75, '#250a0d');
  grad.addColorStop(1, '#0d0c0c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAmberPortalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  grad.addColorStop(0, 'rgba(255, 244, 214, 1)');
  grad.addColorStop(0.28, 'rgba(255, 200, 108, 0.96)');
  grad.addColorStop(0.58, 'rgba(205, 110, 32, 0.65)');
  grad.addColorStop(0.84, 'rgba(64, 29, 33, 0.18)');
  grad.addColorStop(1, 'rgba(13, 12, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#180c0d');

  // Warm overhead key panel
  const topLight = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 12),
    new THREE.MeshBasicMaterial({ color: '#fff3df' })
  );
  topLight.position.set(0, 12, 8);
  topLight.rotation.x = Math.PI / 2;
  envScene.add(topLight);

  // Amber right rim strip
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 26),
    new THREE.MeshBasicMaterial({ color: '#ffb454' })
  );
  rightStrip.position.set(16, 2, 0);
  rightStrip.rotation.y = -Math.PI / 2;
  envScene.add(rightStrip);

  // Crisp silver-cool left fill strip
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 26),
    new THREE.MeshBasicMaterial({ color: '#d7e0eb' })
  );
  leftStrip.position.set(-16, 3, 2);
  leftStrip.rotation.y = Math.PI / 2;
  envScene.add(leftStrip);

  // Deep oxblood floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: '#4d191e' })
  );
  floorBounce.position.set(0, -12, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (obj.material instanceof THREE.Material) obj.material.dispose();
    }
  });
  pmrem.dispose();
  return envRT.texture;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export default function Corridor3D({ progressRef, active, onFallback }: Corridor3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const activeRef = useRef(active);
  const startLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = active;
    if (active && !document.hidden) {
      startLoopRef.current?.();
    }
  }, [active]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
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
    scene.background = new THREE.Color('#0d0c0c');
    const fog = new THREE.FogExp2('#160c0c', 0.032);
    scene.fog = fog;

    const getSize = () => ({
      width: Math.max(1, container.clientWidth || window.innerWidth),
      height: Math.max(1, container.clientHeight || window.innerHeight),
    });

    const initialSize = getSize();
    const camera = new THREE.PerspectiveCamera(
      48,
      initialSize.width / initialSize.height,
      0.1,
      180
    );
    camera.position.set(0, 0.15, 9.2);

    renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialSize.width, initialSize.height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'corridor-canvas';
    container.appendChild(renderer.domElement);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onFallback();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    // Environment & lighting
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;
    disposables.push(() => envTex.dispose());

    const ambientLight = new THREE.AmbientLight('#402725', 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#fff2df', 2.4);
    keyLight.position.set(6, 12, 22);
    scene.add(keyLight);

    const amberRim = new THREE.PointLight('#ffb454', 32, 65, 1.4);
    amberRim.position.set(0, 0.8, -19);
    scene.add(amberRim);

    const redBackLight = new THREE.PointLight('#c92a38', 0, 80, 1.3);
    redBackLight.position.set(0, 1.5, -24);
    scene.add(redBackLight);

    const leftRim = new THREE.DirectionalLight('#dfe6f0', 1.35);
    leftRim.position.set(-14, 4, 16);
    scene.add(leftRim);

    // Brushed metal PBR material for extruded HARSHA VARDHAN title
    const metalMaps = createBrushedMetalTextures(mobile);
    disposables.push(() => {
      metalMaps.map.dispose();
      metalMaps.bumpMap.dispose();
      metalMaps.roughnessMap.dispose();
    });

    const metalMaterial = new THREE.MeshStandardMaterial({
      color: '#e6eaef',
      map: metalMaps.map,
      bumpMap: metalMaps.bumpMap,
      bumpScale: 0.025,
      roughnessMap: metalMaps.roughnessMap,
      metalness: 0.9,
      roughness: 0.28,
      envMapIntensity: 1.45,
    });
    const sideMetalMaterial = new THREE.MeshStandardMaterial({
      color: '#9ba2ad',
      roughnessMap: metalMaps.roughnessMap,
      metalness: 0.88,
      roughness: 0.36,
      envMapIntensity: 1.25,
      emissive: '#351114',
      emissiveIntensity: 0.28,
    });
    disposables.push(() => {
      metalMaterial.dispose();
      sideMetalMaterial.dispose();
    });

    // Corridor shell group (fades out cleanly as title pull-back happens)
    const corridorGroup = new THREE.Group();
    scene.add(corridorGroup);

    const shellMat = new THREE.MeshStandardMaterial({
      color: '#151112',
      metalness: 0.65,
      roughness: 0.45,
      transparent: true,
      opacity: 1,
    });
    const stripMat = new THREE.MeshBasicMaterial({
      color: '#ffb454',
      transparent: true,
      opacity: 0.78,
    });
    const oxbloodWallMat = new THREE.MeshStandardMaterial({
      color: '#2e1013',
      metalness: 0.35,
      roughness: 0.65,
      transparent: true,
      opacity: 1,
    });
    disposables.push(() => {
      shellMat.dispose();
      stripMat.dispose();
      oxbloodWallMat.dispose();
    });

    // Floor & ceiling planes
    const floorGeo = new THREE.PlaneGeometry(14, 42);
    const floor = new THREE.Mesh(floorGeo, shellMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -2.65, -8);
    corridorGroup.add(floor);

    const ceiling = new THREE.Mesh(floorGeo, shellMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 2.95, -8);
    corridorGroup.add(ceiling);
    disposables.push(() => floorGeo.dispose());

    // Side recessed corridor backing walls
    const wallGeo = new THREE.BoxGeometry(0.4, 5.8, 42);
    const leftWall = new THREE.Mesh(wallGeo, oxbloodWallMat);
    leftWall.position.set(-4.35, 0.15, -8);
    corridorGroup.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeo, oxbloodWallMat);
    rightWall.position.set(4.35, 0.15, -8);
    corridorGroup.add(rightWall);
    disposables.push(() => wallGeo.dispose());

    // Perspective amber guide strips along floor & ceiling edges
    const railGeo = new THREE.BoxGeometry(0.08, 0.04, 40);
    for (const xPos of [-3.4, 3.4]) {
      const fRail = new THREE.Mesh(railGeo, stripMat);
      fRail.position.set(xPos, -2.6, -8);
      corridorGroup.add(fRail);

      const cRail = new THREE.Mesh(railGeo, stripMat);
      cRail.position.set(xPos, 2.9, -8);
      corridorGroup.add(cRail);
    }
    disposables.push(() => railGeo.dispose());

    // Alternating recessed 16:9 project panels along corridor inward walls
    const textureLoader = new THREE.TextureLoader();
    const panelGeo = new THREE.PlaneGeometry(4.0, 2.25); // exact 16:9
    const frameGeo = new THREE.BoxGeometry(4.24, 2.49, 0.12);
    const plaqueGeo = new THREE.PlaneGeometry(4.0, 0.58);
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#cfd5de',
      metalness: 0.85,
      roughness: 0.3,
      transparent: true,
      opacity: 1,
    });
    const panelMaterials: Array<THREE.MeshBasicMaterial | THREE.MeshStandardMaterial> = [frameMat];
    disposables.push(() => {
      panelGeo.dispose();
      frameGeo.dispose();
      plaqueGeo.dispose();
      frameMat.dispose();
    });

    const panelZPositions = [2.4, -2.6, -7.6, -12.6, -17.6];
    PROJECTS.forEach((project, idx) => {
      const isRight = idx % 2 === 0;
      const sideSign = isRight ? 1 : -1;
      const bay = new THREE.Group();
      bay.position.set(sideSign * 3.55, 0.18, panelZPositions[idx]);
      bay.rotation.y = isRight ? -Math.PI / 2 + 0.24 : Math.PI / 2 - 0.24;

      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.z = -0.07;
      bay.add(frame);

      const artTex = textureLoader.load(assetUrl(project.image));
      artTex.colorSpace = THREE.SRGBColorSpace;
      artTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      disposables.push(() => artTex.dispose());

      const artMat = new THREE.MeshBasicMaterial({
        map: artTex,
        transparent: true,
        opacity: 1,
      });
      panelMaterials.push(artMat);
      disposables.push(() => artMat.dispose());

      const artMesh = new THREE.Mesh(panelGeo, artMat);
      bay.add(artMesh);

      const plaqueTex = createPlaqueTexture(project.index, project.name);
      disposables.push(() => plaqueTex.dispose());
      const plaqueMat = new THREE.MeshBasicMaterial({
        map: plaqueTex,
        transparent: true,
        opacity: 1,
      });
      panelMaterials.push(plaqueMat);
      disposables.push(() => plaqueMat.dispose());

      const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaqueMesh.position.set(0, -1.5, 0.02);
      bay.add(plaqueMesh);

      corridorGroup.add(bay);
    });

    // Far-end amber vanishing point portal (seamlessly matches monitor glow at t=8.0s)
    const portalTex = createAmberPortalTexture();
    const portalGeo = new THREE.PlaneGeometry(16, 16);
    const portalMat = new THREE.MeshBasicMaterial({
      map: portalTex,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    const portal = new THREE.Mesh(portalGeo, portalMat);
    portal.position.set(0, 0.2, -26);
    scene.add(portal);
    disposables.push(() => {
      portalTex.dispose();
      portalGeo.dispose();
      portalMat.dispose();
    });

    // Deep oxblood red studio backdrop behind the metallic title reveal
    const redBackdropTex = createRedBackdropTexture();
    const redBackdropGeo = new THREE.PlaneGeometry(110, 62);
    const redBackdropMat = new THREE.MeshBasicMaterial({
      map: redBackdropTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const redBackdrop = new THREE.Mesh(redBackdropGeo, redBackdropMat);
    redBackdrop.position.set(0, 0, -32);
    scene.add(redBackdrop);
    disposables.push(() => {
      redBackdropTex.dispose();
      redBackdropGeo.dispose();
      redBackdropMat.dispose();
    });

    // Build extruded brushed-metal capitals spelling HARSHA VARDHAN
    const fontLoader = new FontLoader();
    const font = fontLoader.parse(helvetikerBold as unknown as FontData);

    const textOpts = {
      font,
      size: 2.35,
      depth: 4.8,
      curveSegments: mobile ? 4 : 8,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.06,
      bevelOffset: 0,
      bevelSegments: mobile ? 2 : 4,
    };

    const harshaGeo = new TextGeometry('HARSHA', textOpts);
    harshaGeo.computeBoundingBox();
    const hBox = harshaGeo.boundingBox!;
    const harshaWidth = hBox.max.x - hBox.min.x;
    const harshaHeight = hBox.max.y - hBox.min.y;
    // Align HARSHA so its RIGHT edge sits cleanly at x = 0 for exact gap symmetry
    harshaGeo.translate(-hBox.max.x, -(hBox.min.y + harshaHeight / 2), -2.4);

    const vardhanGeo = new TextGeometry('VARDHAN', textOpts);
    vardhanGeo.computeBoundingBox();
    const vBox = vardhanGeo.boundingBox!;
    const vardhanWidth = vBox.max.x - vBox.min.x;
    const vardhanHeight = vBox.max.y - vBox.min.y;
    // Align VARDHAN so its LEFT edge sits cleanly at x = 0
    vardhanGeo.translate(-vBox.min.x, -(vBox.min.y + vardhanHeight / 2), -2.4);

    disposables.push(() => {
      harshaGeo.dispose();
      vardhanGeo.dispose();
    });

    const harshaMesh = new THREE.Mesh(harshaGeo, [metalMaterial, sideMetalMaterial]);
    const vardhanMesh = new THREE.Mesh(vardhanGeo, [metalMaterial, sideMetalMaterial]);

    const titleGroup = new THREE.Group();
    titleGroup.position.set(0, 0.25, -21);
    titleGroup.add(harshaMesh);
    titleGroup.add(vardhanMesh);
    scene.add(titleGroup);

    const handleResize = () => {
      const { width, height } = getSize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Subtle render loop that pauses when tab is hidden or phase is inactive
    let rafId: number | null = null;
    let isDisposed = false;

    const renderFrame = () => {
      if (isDisposed) return;

      const p = Math.max(0, Math.min(1, progressRef.current));
      const aspect = camera.aspect;
      const isPortrait = aspect < 0.9;

      // Split into corridor glide (0 -> 0.56) and tilt-up metallic reveal (0.56 -> 1)
      const glideT = easeInOutCubic(Math.min(1, p / 0.56));
      const revealRaw = Math.max(0, (p - 0.48) / 0.52);
      const revealT = easeOutQuart(Math.min(1, revealRaw));

      // Compute final camera distance so HARSHA VARDHAN fits viewport width cleanly
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const finalGap = 1.05;
      const totalWidth = isPortrait
        ? Math.max(harshaWidth, vardhanWidth)
        : harshaWidth + vardhanWidth + finalGap;
      const totalHeight = isPortrait ? harshaHeight + vardhanHeight + 1.15 : harshaHeight;

      const distForWidth = totalWidth / 2 / (Math.tan(fovRad / 2) * aspect) * 1.18;
      const distForHeight = (totalHeight / 2 / Math.tan(fovRad / 2)) * 1.85;
      const finalZ = -21 + Math.max(distForWidth, distForHeight);

      // Opening path glides down the gap between HARSHA and VARDHAN
      const openGap = 8.4;
      if (!isPortrait) {
        harshaMesh.position.set(
          THREE.MathUtils.lerp(-openGap / 2, -finalGap / 2, revealT),
          0,
          0
        );
        vardhanMesh.position.set(
          THREE.MathUtils.lerp(openGap / 2, finalGap / 2, revealT),
          0,
          0
        );
        // Center total bounding box ([-harshaWidth - gap/2, +vardhanWidth + gap/2]) at x = 0
        titleGroup.position.x = THREE.MathUtils.lerp(
          0,
          -(vardhanWidth - harshaWidth) * 0.5,
          revealT
        );
      } else {
        // Portrait phones stack HARSHA above VARDHAN cleanly during the reveal
        harshaMesh.position.set(
          THREE.MathUtils.lerp(-openGap / 2, harshaWidth * 0.5, revealT),
          THREE.MathUtils.lerp(0, harshaHeight * 0.62, revealT),
          0
        );
        vardhanMesh.position.set(
          THREE.MathUtils.lerp(openGap / 2, -vardhanWidth * 0.5, revealT),
          THREE.MathUtils.lerp(0, -vardhanHeight * 0.62, revealT),
          0
        );
        titleGroup.position.x = 0;
      }

      // Slight sculptural rotation during reveal to catch beveled highlights
      titleGroup.rotation.x = THREE.MathUtils.lerp(0, -0.06, Math.sin(revealT * Math.PI));
      titleGroup.rotation.y = THREE.MathUtils.lerp(0, 0.08, Math.sin(revealT * Math.PI));

      // Camera trajectory: forward down corridor -> tilt up & pull back to reveal wordmark
      const camZGlide = THREE.MathUtils.lerp(9.2, -10.5, glideT);
      const camYGlide = THREE.MathUtils.lerp(0.15, 0.25, glideT);
      const camZ = THREE.MathUtils.lerp(camZGlide, finalZ, revealT);
      const camY = THREE.MathUtils.lerp(camYGlide, isPortrait ? 1.0 : 1.65, revealT);
      const camX = Math.sin(glideT * Math.PI) * 0.28 * (1 - revealT);

      camera.position.set(camX, camY, camZ);
      const lookY = THREE.MathUtils.lerp(0.15, 0.2, revealT);
      const lookZ = THREE.MathUtils.lerp(-24, -21, revealT);
      camera.lookAt(0, lookY, lookZ);

      // Fade corridor walls/panels out as letters become the hero monument
      const shellOpacity = Math.max(0, 1 - Math.max(0, (p - 0.52) / 0.26));
      shellMat.opacity = shellOpacity;
      oxbloodWallMat.opacity = shellOpacity;
      stripMat.opacity = shellOpacity * 0.78;
      for (const m of panelMaterials) {
        m.opacity = shellOpacity;
      }
      corridorGroup.visible = shellOpacity > 0.01;

      // Crossfade amber portal -> deep oxblood red studio backdrop
      portalMat.opacity = Math.max(0.15, 1 - revealT * 1.15);
      redBackdropMat.opacity = Math.min(1, revealT * 1.35);
      redBackLight.intensity = revealT * 72;
      fog.density = THREE.MathUtils.lerp(0.032, 0.008, revealT);

      renderer.render(scene, camera);

      if (activeRef.current && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (isDisposed || rafId !== null) return;
      renderFrame();
    };
    startLoopRef.current = startLoop;

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (activeRef.current) {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    // Warm render one frame immediately during preload, then loop once active
    renderFrame();

    return () => {
      isDisposed = true;
      startLoopRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      for (const dispose of disposables) {
        try {
          dispose();
        } catch {
          // Ignore double-dispose
        }
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onFallback, progressRef]);

  return <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />;
}
