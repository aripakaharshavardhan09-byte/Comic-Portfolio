import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { FastForward, FileText, Volume2, VolumeX } from 'lucide-react';
import { COMIC_PANELS, CONTACT, MONITOR_PANEL } from '../data/portfolio';
import { assetUrl, detectWebGLSupport } from '../lib/utils';
import { introSound } from '../lib/sound';
import AhvLogo from './AhvLogo';
import CorridorFallback from './CorridorFallback';
import CyberpunkBurst from './CyberpunkBurst';
import LiquidRevealFallback from './LiquidRevealFallback';

const LazyCorridor3D = lazy(() => import('./Corridor3D'));
const LazyLiquidMetalReveal = lazy(() => import('./LiquidMetalReveal'));

type IntroState =
  | 'PRELOADING'
  | 'COMIC_SEQUENCE'
  | 'MONITOR_TRANSITION'
  | 'PROJECT_CORRIDOR'
  | 'CYBERPUNK_BURST'
  | 'LIQUID_NAME_REVEAL'
  | 'HOMEPAGE_TRANSITION'
  | 'COMPLETE';

interface CinematicIntroProps {
  onFinish: (reason: 'complete' | 'skip' | 'recruiter') => void;
  onRecruiterView: () => void;
}

// Single authoritative 14.40s synchronized timeline
const TOTAL_DURATION = 14.4;
const COMIC_END = 5.4;
const MONITOR_REVEAL_END = 6.0;
const MONITOR_LIFT_END = 6.6;
const MONITOR_END = 7.7; // 2.30s (0.30s faster!)
const CORRIDOR_END = 9.7;
const BURST_END = 10.5;
const REVEAL_END = 14.4;

function getChapterLabel(t: number): string {
  if (t < COMIC_END) return '01 / 04 — THE DEVELOPER';
  if (t < MONITOR_END) return '02 / 04 — MONITOR PORTAL';
  if (t < BURST_END) return '03 / 04 — PROJECT UNIVERSE';
  return '04 / 04 — THE REVEAL';
}

function computeMonitorZoomTransform(
  viewportW: number,
  viewportH: number,
  anchorXRatio: number,
  anchorYRatio: number,
  scale: number,
  liftY = 0
): { tx: number; ty: number } {
  const imgAspect = 16 / 9;
  const vpAspect = viewportW / Math.max(1, viewportH);

  let renderW: number;
  let renderH: number;
  let offsetX: number;
  let offsetY: number;

  if (vpAspect > imgAspect) {
    renderW = viewportW;
    renderH = viewportW / imgAspect;
    offsetX = 0;
    offsetY = (viewportH - renderH) / 2;
  } else {
    renderH = viewportH;
    renderW = viewportH * imgAspect;
    offsetX = (viewportW - renderW) / 2;
    offsetY = 0;
  }

  const anchorX = offsetX + anchorXRatio * renderW;
  const anchorY = offsetY + anchorYRatio * renderH;
  return {
    tx: viewportW / 2 - anchorX * scale,
    ty: viewportH / 2 - anchorY * scale + liftY,
  };
}

export default function CinematicIntro({
  onFinish,
  onRecruiterView,
}: CinematicIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const comicLayerRef = useRef<HTMLDivElement>(null);
  const comicPanelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const comicImgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const eyesReflectionRef = useRef<HTMLDivElement>(null);
  const sfxRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dissolveRef = useRef<HTMLDivElement>(null);
  const monitorLayerRef = useRef<HTMLDivElement>(null);
  const monitorImgRef = useRef<HTMLImageElement>(null);
  const monitorPortalRef = useRef<HTMLDivElement>(null);
  const corridorLayerRef = useRef<HTMLDivElement>(null);
  const burstLayerRef = useRef<HTMLDivElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef<IntroState>('PRELOADING');
  const corridorProgressRef = useRef(0);
  const burstProgressRef = useRef(0);
  const revealProgressRef = useRef(0);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const finishedRef = useRef(false);
  const useWebGLRef = useRef(true);

  const [soundOn, setSoundOn] = useState(false);
  const [chapterLabel, setChapterLabel] = useState('01 / 04 — THE DEVELOPER');
  const [elapsedLabel, setElapsedLabel] = useState('00.0S');
  const [useWebGL, setUseWebGL] = useState<boolean>(() => {
    const ok = detectWebGLSupport();
    useWebGLRef.current = ok;
    return ok;
  });
  const [corridorMounted, setCorridorMounted] = useState(false);
  const [corridorActive, setCorridorActive] = useState(false);
  const [burstActive, setBurstActive] = useState(false);
  const [revealMounted, setRevealMounted] = useState(false);
  const [revealActive, setRevealActive] = useState(false);
  const [fallbackCorridorP, setFallbackCorridorP] = useState(0);
  const [fallbackRevealP, setFallbackRevealP] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    useWebGLRef.current = useWebGL;
  }, [useWebGL]);

  const stopAll = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    introSound.stopAll();
    setCorridorActive(false);
    setBurstActive(false);
    setRevealActive(false);
  }, []);

  /** Strictly idempotent completion — executes ONLY once! */
  const finishIntro = useCallback(
    (reason: 'complete' | 'skip' | 'recruiter') => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stateRef.current = 'COMPLETE';
      stopAll();
      introSound.dispose();

      if (reason === 'complete') {
        setIsExiting(true);
        window.setTimeout(() => onFinish(reason), 460);
      } else {
        onFinish(reason);
      }
    },
    [onFinish, stopAll]
  );

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    introSound.setEnabled(next);
    if (next) introSound.playClick();
  };

  const handleWebGLFallback = useCallback(() => {
    setUseWebGL(false);
  }, []);

  const syncHudAtTime = useCallback((t: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, t));
    setElapsedLabel(`${clamped.toFixed(1).padStart(4, '0')}S`);
    setChapterLabel(getChapterLabel(clamped));
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${clamped / TOTAL_DURATION})`;
    }
  }, []);

  useEffect(() => {
    document.body.classList.add('intro-locked');
    stateRef.current = 'PRELOADING';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finishIntro('skip');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    void import('./Corridor3D').catch(() => setUseWebGL(false));
    void import('./LiquidMetalReveal').catch(() => setUseWebGL(false));

    const urls = [
      ...COMIC_PANELS.map((p) => assetUrl(p.src)),
      assetUrl(MONITOR_PANEL.src),
      assetUrl(CONTACT.heroPortrait),
    ];
    void Promise.allSettled(
      urls.map(async (src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') await img.decode();
      })
    );

    return () => {
      document.body.classList.remove('intro-locked');
      window.removeEventListener('keydown', onKeyDown);
      stopAll();
    };
  }, [finishIntro, stopAll]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const clock = { t: 0 };

      if (comicLayerRef.current) {
        gsap.set(comicLayerRef.current, { display: 'block', visibility: 'visible', opacity: 1 });
      }
      comicPanelRefs.current.forEach((panel, i) => {
        if (!panel) return;
        gsap.set(panel, {
          opacity: i === 0 ? 1 : 0,
          visibility: i === 0 ? 'visible' : 'hidden',
          display: i === 0 ? 'block' : 'none',
          pointerEvents: 'none',
        });
      });
      for (const layer of [
        monitorLayerRef.current,
        corridorLayerRef.current,
        burstLayerRef.current,
        revealLayerRef.current,
      ]) {
        if (layer) gsap.set(layer, { display: 'none', visibility: 'hidden', opacity: 0 });
      }

      const tl = gsap.timeline({
        onUpdate: () => {
          if (finishedRef.current) return;
          syncHudAtTime(clock.t);
        },
        onComplete: () => {
          if (!finishedRef.current) {
            stateRef.current = 'HOMEPAGE_TRANSITION';
            finishIntro('complete');
          }
        },
      });
      timelineRef.current = tl;

      tl.to(clock, { t: TOTAL_DURATION, duration: TOTAL_DURATION, ease: 'none' }, 0);

      // 01. COMIC SEQUENCE (0.00 -> 5.40s)
      tl.call(() => { stateRef.current = 'COMIC_SEQUENCE'; }, [], 0);

      COMIC_PANELS.forEach((panel, idx) => {
        const el = comicPanelRefs.current[idx];
        const img = comicImgRefs.current[idx];
        const sfx = sfxRefs.current[idx];
        const dur = panel.end - panel.start;
        if (!el || !img) return;

        if (idx === 0) {
          tl.set(el, { display: 'block', visibility: 'visible', opacity: 1 }, 0);
          tl.fromTo(
            el,
            { clipPath: 'circle(16% at 50% 48%)' },
            { clipPath: 'circle(115% at 50% 48%)', duration: 0.62, ease: 'power3.out' },
            0
          );
          tl.fromTo(img, { scale: 1.0 }, { scale: 1.065, duration: dur, ease: 'none' }, 0);
        } else {
          tl.set(el, { display: 'block', visibility: 'visible', opacity: 0 }, panel.start - 0.08);
          tl.to(el, { opacity: 1, duration: 0.2, ease: 'power2.out' }, panel.start - 0.08);
          tl.fromTo(
            img,
            { scale: idx === 5 ? 1.02 : 1.0 },
            { scale: idx === 5 ? 1.075 : 1.065, duration: dur + 0.08, ease: 'power1.out' },
            panel.start - 0.08
          );
        }

        if (idx === 5 && eyesReflectionRef.current) {
          tl.fromTo(
            eyesReflectionRef.current,
            { xPercent: -120, opacity: 0 },
            { xPercent: 120, opacity: 0.42, duration: 1.05, ease: 'sine.inOut' },
            panel.start + 0.12
          );
          tl.to(eyesReflectionRef.current, { opacity: 0, duration: 0.22 }, panel.end - 0.2);
        }

        if (idx > 0) {
          const prevEl = comicPanelRefs.current[idx - 1];
          if (prevEl) {
            tl.set(prevEl, { opacity: 0, visibility: 'hidden', display: 'none' }, panel.start + 0.14);
          }
        }

        if (idx > 0 && dissolveRef.current) {
          tl.fromTo(dissolveRef.current, { opacity: 0 }, { opacity: 0.34, duration: 0.1 }, panel.start - 0.09);
          tl.to(dissolveRef.current, { opacity: 0, duration: 0.24 }, panel.start + 0.01);
        }

        if (idx === 2) {
          tl.to(img, { y: 6, duration: 0.05, ease: 'power4.out' }, panel.start + 0.1);
          tl.to(img, { y: 0, duration: 0.16, ease: 'power2.out' }, panel.start + 0.15);
        }

        if (panel.sfx && sfx) {
          const beatTime = panel.start + 0.1;
          tl.fromTo(
            sfx,
            { opacity: 0, scale: 0.54, rotation: panel.sfx.rotate - 8 },
            { opacity: 1, scale: 1.04, rotation: panel.sfx.rotate, duration: 0.13, ease: 'back.out(2)' },
            beatTime
          );
          tl.to(sfx, { opacity: 0, scale: 1.16, y: -12, duration: 0.2 }, panel.end - 0.2);
          tl.call(
            () => {
              if (!introSound.isEnabled()) return;
              if (idx === 1) introSound.playClack();
              else if (idx === 2) introSound.playThud();
              else if (idx === 3) introSound.playZap();
              else if (idx === 4) introSound.playClick();
            },
            [],
            beatTime
          );
        }
      });

      // 02. FASTER MONITOR ENTRY (5.40 -> 7.70s = 2.30s, 0.30s faster!)
      tl.call(
        () => {
          if (finishedRef.current) return;
          stateRef.current = 'MONITOR_TRANSITION';
          setCorridorMounted(true);
        },
        [],
        COMIC_END - 0.02
      );

      if (monitorLayerRef.current && monitorImgRef.current && monitorPortalRef.current) {
        tl.set(monitorLayerRef.current, { display: 'block', visibility: 'visible', opacity: 0 }, COMIC_END - 0.12);
        tl.to(monitorLayerRef.current, { opacity: 1, duration: 0.28, ease: 'power2.out' }, COMIC_END - 0.1);

        if (comicLayerRef.current) {
          tl.to(comicLayerRef.current, { opacity: 0, duration: 0.2 }, COMIC_END - 0.06);
          tl.set(comicLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 0 }, COMIC_END + 0.16);
        }

        const zoomState = { p: 0 };
        const applyMonitorTransform = () => {
          const imgEl = monitorImgRef.current;
          if (!imgEl) return;
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const elapsed = COMIC_END + zoomState.p * (MONITOR_END - COMIC_END);

          let scale = 1.0;
          let liftY = 0;

          if (elapsed <= MONITOR_REVEAL_END) {
            const k = (elapsed - COMIC_END) / (MONITOR_REVEAL_END - COMIC_END);
            scale = 1.0 + k * 0.07;
          } else if (elapsed <= MONITOR_LIFT_END) {
            const k = gsap.parseEase('power2.inOut')(
              (elapsed - MONITOR_REVEAL_END) / (MONITOR_LIFT_END - MONITOR_REVEAL_END)
            );
            scale = 1.07 + k * 0.38;
            liftY = k * Math.min(28, vh * 0.032);
          } else {
            const k = gsap.parseEase('power3.in')(
              (elapsed - MONITOR_LIFT_END) / (MONITOR_END - MONITOR_LIFT_END)
            );
            const targetScale = vw < vh ? 6.8 : 5.4;
            scale = 1.45 + k * (targetScale - 1.45);
            liftY = (1 - k) * Math.min(28, vh * 0.032);
          }

          const { tx, ty } = computeMonitorZoomTransform(
            vw,
            vh,
            MONITOR_PANEL.anchorXRatio,
            MONITOR_PANEL.anchorYRatio,
            scale,
            liftY
          );
          imgEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        };

        tl.call(applyMonitorTransform, [], COMIC_END - 0.12);
        tl.to(
          zoomState,
          { p: 1, duration: MONITOR_END - COMIC_END, ease: 'none', onUpdate: applyMonitorTransform },
          COMIC_END
        );

        tl.fromTo(
          monitorPortalRef.current,
          { opacity: 0 },
          { opacity: 0.96, duration: 0.56, ease: 'power2.in' },
          MONITOR_END - 0.58
        );
      }

      // 03. 3D PROJECT CORRIDOR (7.70 -> 9.70s)
      tl.call(
        () => {
          if (finishedRef.current) return;
          stateRef.current = 'PROJECT_CORRIDOR';
          setCorridorActive(true);
          setRevealMounted(true);
        },
        [],
        MONITOR_END - 0.04
      );

      if (corridorLayerRef.current) {
        tl.set(corridorLayerRef.current, { display: 'block', visibility: 'visible', opacity: 0 }, MONITOR_END - 0.08);
        tl.to(corridorLayerRef.current, { opacity: 1, duration: 0.36, ease: 'power2.out' }, MONITOR_END - 0.06);
      }
      if (monitorLayerRef.current) {
        tl.to(monitorLayerRef.current, { opacity: 0, duration: 0.32 }, MONITOR_END + 0.05);
        tl.set(monitorLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 0 }, MONITOR_END + 0.38);
      }

      const p3State = { p: 0 };
      tl.to(
        p3State,
        {
          p: 1,
          duration: CORRIDOR_END - MONITOR_END,
          ease: 'none',
          onUpdate: () => {
            const mapped = p3State.p * 0.48;
            corridorProgressRef.current = mapped;
            if (!useWebGLRef.current) setFallbackCorridorP(mapped);
          },
        },
        MONITOR_END
      );

      // 04. CYBERPUNK GOLDEN ENERGY BURST (9.70 -> 10.50s = 0.80s)
      tl.call(
        () => {
          if (finishedRef.current) return;
          stateRef.current = 'CYBERPUNK_BURST';
          setBurstActive(true);
        },
        [],
        CORRIDOR_END - 0.02
      );

      if (burstLayerRef.current) {
        tl.set(burstLayerRef.current, { display: 'block', visibility: 'visible', opacity: 1 }, CORRIDOR_END - 0.02);
      }

      const burstState = { p: 0 };
      tl.to(
        burstState,
        {
          p: 1,
          duration: BURST_END - CORRIDOR_END,
          ease: 'none',
          onUpdate: () => {
            burstProgressRef.current = burstState.p;
          },
        },
        CORRIDOR_END
      );

      if (corridorLayerRef.current) {
        tl.to(corridorLayerRef.current, { opacity: 0, duration: 0.25 }, CORRIDOR_END + 0.25);
        tl.set(corridorLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 0 }, CORRIDOR_END + 0.52);
      }

      // 05. LIQUID-METAL 3D NAME REVEAL (10.50 -> 14.40s)
      // Burst shockwave reveals 3D letter silhouettes seamlessly!
      tl.call(
        () => {
          if (finishedRef.current) return;
          stateRef.current = 'LIQUID_NAME_REVEAL';
          setRevealActive(true);
          setCorridorActive(false);
        },
        [],
        BURST_END - 0.34
      );

      if (revealLayerRef.current) {
        tl.set(revealLayerRef.current, { display: 'block', visibility: 'visible', opacity: 0 }, BURST_END - 0.32);
        tl.to(revealLayerRef.current, { opacity: 1, duration: 0.32, ease: 'power2.out' }, BURST_END - 0.3);
      }
      if (burstLayerRef.current) {
        tl.to(burstLayerRef.current, { opacity: 0, duration: 0.22 }, BURST_END - 0.08);
        tl.set(burstLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 0 }, BURST_END + 0.16);
      }

      const p4State = { p: 0 };
      tl.to(
        p4State,
        {
          p: 1,
          duration: REVEAL_END - BURST_END,
          ease: 'none',
          onUpdate: () => {
            revealProgressRef.current = p4State.p;
            if (!useWebGLRef.current) setFallbackRevealP(p4State.p);
          },
        },
        BURST_END
      );

      // Direct seamless dissolve into homepage hero (13.60 -> 14.40s) — NO duplicate name!
      if (revealLayerRef.current) {
        tl.to(
          revealLayerRef.current,
          { opacity: 0.12, duration: 0.78, ease: 'power2.inOut' },
          REVEAL_END - 0.8
        );
      }

      if (import.meta.env.DEV) {
        (window as unknown as { __INTRO_SEEK__?: (sec: number) => void }).__INTRO_SEEK__ = (
          sec: number
        ) => {
          tl.pause(Math.max(0, Math.min(TOTAL_DURATION, sec)), false);
          clock.t = sec;
          syncHudAtTime(sec);
          if (sec >= COMIC_END) setCorridorMounted(true);
          if (sec >= MONITOR_END && sec < CORRIDOR_END) setCorridorActive(true);
          if (sec >= CORRIDOR_END && sec <= BURST_END) {
            setBurstActive(true);
            burstProgressRef.current = (sec - CORRIDOR_END) / (BURST_END - CORRIDOR_END);
          }
          if (sec >= BURST_END - 0.32) {
            setRevealMounted(true);
            setRevealActive(true);
            revealProgressRef.current = Math.max(0, Math.min(1, (sec - BURST_END) / (REVEAL_END - BURST_END)));
            setFallbackRevealP(revealProgressRef.current);
          }
        };
      }
    }, rootRef);

    return () => {
      if (import.meta.env.DEV) {
        delete (window as unknown as { __INTRO_SEEK__?: (sec: number) => void }).__INTRO_SEEK__;
      }
      ctx.revert();
    };
  }, [finishIntro, syncHudAtTime]);

  return (
    <div
      ref={rootRef}
      className={`intro-overlay ${isExiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic introduction sequence"
    >
      <div className="intro-hud-top">
        <div className="intro-hud-brand">
          <AhvLogo compact />
        </div>

        <div className="intro-controls">
          <button
            type="button"
            className="intro-btn"
            onClick={handleToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Turn sound effects off' : 'Turn sound effects on'}
          >
            {soundOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
            <span>{soundOn ? 'Sound on' : 'Sound off'}</span>
          </button>

          <button
            type="button"
            className="intro-btn"
            onClick={() => {
              finishIntro('recruiter');
              onRecruiterView();
            }}
          >
            <FileText size={14} aria-hidden="true" />
            <span>Recruiter view</span>
          </button>

          <button
            type="button"
            className="intro-btn intro-btn-primary"
            onClick={() => finishIntro('skip')}
            aria-label="Skip intro sequence"
          >
            <FastForward size={14} aria-hidden="true" />
            <span>Skip intro</span>
          </button>
        </div>
      </div>

      <div className="intro-stage">
        <div ref={comicLayerRef} className="comic-layer" aria-hidden="true">
          {COMIC_PANELS.map((panel, idx) => (
            <div
              key={panel.src}
              ref={(el) => {
                comicPanelRefs.current[idx] = el;
              }}
              className="comic-panel"
            >
              <img
                ref={(el) => {
                  comicImgRefs.current[idx] = el;
                }}
                src={assetUrl(panel.src)}
                alt=""
                decoding="async"
              />
              {idx === 5 && <div ref={eyesReflectionRef} className="eyes-golden-reflection" />}
              {panel.sfx && (
                <div
                  ref={(el) => {
                    sfxRefs.current[idx] = el;
                  }}
                  className="comic-sfx"
                  style={{ left: panel.sfx.x, top: panel.sfx.y }}
                >
                  {panel.sfx.text}
                </div>
              )}
            </div>
          ))}
          <div className="comic-vignette" />
          <div ref={dissolveRef} className="gold-dissolve" />
        </div>

        <div ref={monitorLayerRef} className="monitor-layer" aria-hidden="true">
          <img
            ref={monitorImgRef}
            src={assetUrl(MONITOR_PANEL.src)}
            alt=""
            className="monitor-zoom-img"
            decoding="async"
          />
          <div ref={monitorPortalRef} className="monitor-amber-portal" />
        </div>

        <div ref={corridorLayerRef} className="corridor-layer" aria-hidden="true">
          {corridorMounted &&
            (useWebGL ? (
              <Suspense fallback={<CorridorFallback progress={fallbackCorridorP} />}>
                <LazyCorridor3D
                  progressRef={corridorProgressRef}
                  active={corridorActive}
                  onFallback={handleWebGLFallback}
                />
              </Suspense>
            ) : (
              <CorridorFallback progress={fallbackCorridorP} />
            ))}
        </div>

        {/* Layer 35 — Cyberpunk Golden Energy Burst (9.70 -> 10.50s) */}
        <div ref={burstLayerRef} className="cyberpunk-burst-layer" aria-hidden="true">
          <CyberpunkBurst progressRef={burstProgressRef} active={burstActive} />
        </div>

        {/* Layer 40 — Liquid-Metal 3D Name Reveal (10.50 -> 14.40s) */}
        <div ref={revealLayerRef} className="liquid-reveal-layer" aria-hidden="true">
          {revealMounted &&
            (useWebGL ? (
              <Suspense fallback={<LiquidRevealFallback progress={fallbackRevealP} />}>
                <LazyLiquidMetalReveal
                  progressRef={revealProgressRef}
                  active={revealActive}
                  onFallback={handleWebGLFallback}
                />
              </Suspense>
            ) : (
              <LiquidRevealFallback progress={fallbackRevealP} />
            ))}
        </div>
      </div>

      <div className="intro-hud-bottom" aria-hidden="true">
        <div className="intro-status-row">
          <span>{chapterLabel}</span>
          <span>{elapsedLabel} / 14.4S</span>
        </div>
        <div className="intro-progress-track">
          <div ref={progressFillRef} className="intro-progress-fill" />
        </div>
      </div>
    </div>
  );
}
