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
import { COMIC_PANELS, CONTACT, MONITOR_PANEL, PROJECTS } from '../data/portfolio';
import { prepareMonitor } from '../lib/monitor';
import { assetUrl, detectWebGLSupport, isMobileViewport } from '../lib/utils';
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
const MONITOR_DURATION = 2.3;
const MONITOR_END = 7.7; // 5.4 + 2.3
const CORRIDOR_END = 9.7;
const BURST_END = 10.5;
const REVEAL_END = 14.4;

function getChapterLabel(t: number): string {
  if (t < COMIC_END) return '01 / 04 — THE DEVELOPER';
  if (t < MONITOR_END) return '02 / 04 — MONITOR PORTAL';
  if (t < BURST_END) return '03 / 04 — PROJECT UNIVERSE';
  return '04 / 04 — THE REVEAL';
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
  const corridorLayerRef = useRef<HTMLDivElement>(null);
  const burstLayerRef = useRef<HTMLDivElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef<IntroState>('PRELOADING');
  const corridorProgressRef = useRef(0);
  const burstProgressRef = useRef(0);
  const revealProgressRef = useRef(0);
  const monitorProgressRef = useRef(0);
  const monitorSeekRef = useRef<((progress: number) => number) | null>(null);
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
  // Mount & pre-warm Corridor3D right away so all 5 project textures decode BEFORE 7.7s!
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
    const nextElapsed = `${clamped.toFixed(1).padStart(4, '0')}S`;
    const nextChapter = getChapterLabel(clamped);
    setElapsedLabel((prev) => (prev === nextElapsed ? prev : nextElapsed));
    setChapterLabel((prev) => (prev === nextChapter ? prev : nextChapter));
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${clamped / TOTAL_DURATION})`;
    }
  }, []);

  // Preload & decode comic images, monitor, ALL 5 project covers, and homepage portrait at t=0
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

    const mobile = isMobileViewport();
    const immediateUrls = [
      ...COMIC_PANELS.map((p) => assetUrl(p.src)),
      assetUrl(MONITOR_PANEL.src),
    ];
    const deferredUrls = [
      ...PROJECTS.map((p) => assetUrl(p.image)),
      assetUrl(CONTACT.heroPortrait),
    ];

    const decodeBatch = (list: string[]) => {
      void Promise.allSettled(
        list.map(async (src) => {
          const img = new Image();
          img.decoding = 'async';
          img.src = src;
          if (typeof img.decode === 'function') await img.decode();
        })
      );
    };

    let deferredTimer: number | null = null;
    if (mobile) {
      // On mobile phones, decode intro scenes first so Panel 01 starts lag-free,
      // then warm project covers & hero portrait gently in the background.
      decodeBatch(immediateUrls);
      deferredTimer = window.setTimeout(() => decodeBatch(deferredUrls), 650);
    } else {
      decodeBatch([...immediateUrls, ...deferredUrls]);
    }

    return () => {
      if (deferredTimer !== null) window.clearTimeout(deferredTimer);
      document.body.classList.remove('intro-locked');
      window.removeEventListener('keydown', onKeyDown);
      stopAll();
    };
  }, [finishIntro, stopAll]);

  // Prepare monitor transform helper ONCE per resize or decoded image dimension change
  useEffect(() => {
    const stage = monitorLayerRef.current;
    const img = monitorImgRef.current;
    if (!stage || !img) return;

    const rebuildMonitor = () => {
      if (stage.clientWidth > 0 && stage.clientHeight > 0) {
        try {
          const seek = prepareMonitor(stage, img);
          monitorSeekRef.current = seek;
          seek(monitorProgressRef.current);
        } catch {
          // Ignore zero-size transient layout
        }
      }
    };

    rebuildMonitor();
    const ro = new ResizeObserver(rebuildMonitor);
    ro.observe(stage);
    img.addEventListener('load', rebuildMonitor);

    return () => {
      ro.disconnect();
      img.removeEventListener('load', rebuildMonitor);
      monitorSeekRef.current = null;
    };
  }, []);

  // Single authoritative 14.40s GSAP master timeline (StrictMode-safe via gsap.context)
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
      if (monitorLayerRef.current) {
        gsap.set(monitorLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 1 });
      }
      if (corridorLayerRef.current) {
        gsap.set(corridorLayerRef.current, { display: 'block', visibility: 'visible', opacity: 0, pointerEvents: 'none' });
      }
      for (const layer of [burstLayerRef.current, revealLayerRef.current]) {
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
          tl.fromTo(img, { scale: 1.0 }, { scale: 1.06, duration: dur, ease: 'none' }, 0);
        } else {
          tl.set(el, { display: 'block', visibility: 'visible', opacity: 0 }, panel.start - 0.06);
          tl.to(el, { opacity: 1, duration: 0.16, ease: 'power2.out' }, panel.start - 0.06);
          tl.fromTo(
            img,
            { scale: idx === 5 ? 1.01 : 1.0 },
            { scale: idx === 5 ? 1.06 : 1.055, duration: dur, ease: 'power1.out' },
            panel.start - 0.06
          );
        }

        // Subtle golden light reflection strictly during eyes scene (4.10 -> 5.40s)
        if (idx === 5 && eyesReflectionRef.current) {
          tl.fromTo(
            eyesReflectionRef.current,
            { xPercent: -120, opacity: 0 },
            { xPercent: 120, opacity: 0.34, duration: 0.95, ease: 'sine.inOut' },
            panel.start + 0.1
          );
          tl.to(eyesReflectionRef.current, { opacity: 0, duration: 0.15 }, panel.end - 0.18);
        }

        // Hide previous comic panel promptly after crossfade
        if (idx > 0) {
          const prevEl = comicPanelRefs.current[idx - 1];
          if (prevEl) {
            tl.set(prevEl, { opacity: 0, visibility: 'hidden', display: 'none' }, panel.start + 0.12);
          }
        }

        // Restrained warm dissolve pulse (no bright flashes!)
        if (idx > 0 && dissolveRef.current) {
          tl.fromTo(dissolveRef.current, { opacity: 0 }, { opacity: 0.24, duration: 0.08 }, panel.start - 0.07);
          tl.to(dissolveRef.current, { opacity: 0, duration: 0.2 }, panel.start + 0.01);
        }

        if (idx === 2) {
          tl.to(img, { y: 5, duration: 0.05, ease: 'power4.out' }, panel.start + 0.1);
          tl.to(img, { y: 0, duration: 0.14, ease: 'power2.out' }, panel.start + 0.15);
        }

        if (panel.sfx && sfx) {
          const beatTime = panel.start + 0.1;
          tl.fromTo(
            sfx,
            { opacity: 0, scale: 0.56, rotation: panel.sfx.rotate - 6 },
            { opacity: 1, scale: 1.04, rotation: panel.sfx.rotate, duration: 0.12, ease: 'back.out(2)' },
            beatTime
          );
          tl.to(sfx, { opacity: 0, scale: 1.14, y: -10, duration: 0.18 }, panel.end - 0.18);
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

      // 02. MONITOR PORTAL using exact supplied monitor.mjs seek() (5.40 -> 7.70s)
      // Hard-end eyes layer BY 5.40s — NO ghosting or overlap on top of the monitor!
      if (comicLayerRef.current) {
        tl.to(comicLayerRef.current, { opacity: 0, duration: 0.14, ease: 'power2.in' }, COMIC_END - 0.14);
        tl.set(comicLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 0 }, COMIC_END);
      }

      if (monitorLayerRef.current && monitorImgRef.current) {
        tl.set(
          monitorLayerRef.current,
          { display: 'block', visibility: 'visible', opacity: 1 },
          COMIC_END - 0.14
        );
        tl.call(
          () => {
            if (finishedRef.current) return;
            stateRef.current = 'MONITOR_TRANSITION';
            const stage = monitorLayerRef.current;
            const img = monitorImgRef.current;
            if (stage && img && !monitorSeekRef.current && stage.clientWidth > 0 && stage.clientHeight > 0) {
              monitorSeekRef.current = prepareMonitor(stage, img);
            }
            monitorProgressRef.current = 0;
            monitorSeekRef.current?.(0);
          },
          [],
          COMIC_END - 0.14
        );
      }

      // Drive prepareMonitor's seek() cleanly from the master timeline (zero extra loops, zero flash!)
      const monState = { p: 0 };
      tl.to(
        monState,
        {
          p: 1,
          duration: MONITOR_DURATION,
          ease: 'none',
          onUpdate: () => {
            monitorProgressRef.current = monState.p;
            const fade = monitorSeekRef.current ? monitorSeekRef.current(monState.p) : Math.max(0, (monState.p - 0.8) / 0.2);
            if (corridorLayerRef.current) {
              corridorLayerRef.current.style.opacity = fade.toFixed(3);
            }
          },
        },
        COMIC_END
      );

      // Start Corridor3D RAF slightly ahead of crossfade (t = 7.15s) so its first frame is crisp!
      tl.call(
        () => {
          if (finishedRef.current) return;
          setCorridorActive(true);
          setRevealMounted(true);
        },
        [],
        MONITOR_END - 0.55
      );

      // 03. 3D PROJECT CORRIDOR (7.70 -> 9.70s)
      tl.call(() => {
        if (!finishedRef.current) stateRef.current = 'PROJECT_CORRIDOR';
      }, [], MONITOR_END);

      if (corridorLayerRef.current) {
        tl.set(corridorLayerRef.current, { opacity: 1 }, MONITOR_END);
      }
      if (monitorLayerRef.current) {
        tl.set(monitorLayerRef.current, { display: 'none', visibility: 'hidden' }, MONITOR_END + 0.05);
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

      // 04. CYBERPUNK GOLDEN ENERGY BURST (9.70 -> 10.50s)
      tl.call(() => {
        if (finishedRef.current) return;
        stateRef.current = 'CYBERPUNK_BURST';
        setBurstActive(true);
      }, [], CORRIDOR_END - 0.02);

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
          onUpdate: () => { burstProgressRef.current = burstState.p; },
        },
        CORRIDOR_END
      );

      if (corridorLayerRef.current) {
        tl.to(corridorLayerRef.current, { opacity: 0, duration: 0.25 }, CORRIDOR_END + 0.25);
        tl.set(corridorLayerRef.current, { display: 'none', visibility: 'hidden', opacity: 0 }, CORRIDOR_END + 0.52);
      }

      // 05. SMOOTH DOT-FREE LIQUID-METAL NAME REVEAL (10.50 -> 14.40s)
      tl.call(() => {
        if (finishedRef.current) return;
        stateRef.current = 'LIQUID_NAME_REVEAL';
        setRevealActive(true);
        setCorridorActive(false);
      }, [], BURST_END - 0.34);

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
        tl.to(revealLayerRef.current, { opacity: 0.1, duration: 0.78, ease: 'power2.inOut' }, REVEAL_END - 0.8);
      }

      if (import.meta.env.DEV) {
        (window as unknown as { __INTRO_SEEK__?: (sec: number) => void }).__INTRO_SEEK__ = (sec: number) => {
          tl.pause(Math.max(0, Math.min(TOTAL_DURATION, sec)), false);
          clock.t = sec;
          syncHudAtTime(sec);
          if (sec >= COMIC_END && sec <= MONITOR_END) {
            const p = (sec - COMIC_END) / MONITOR_DURATION;
            monitorProgressRef.current = p;
            const fade = monitorSeekRef.current ? monitorSeekRef.current(p) : Math.max(0, (p - 0.8) / 0.2);
            if (corridorLayerRef.current) corridorLayerRef.current.style.opacity = fade.toFixed(3);
            if (p >= 0.72) setCorridorActive(true);
          }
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
        {/* Layer 10: Comic scenes 01..06 (ends cleanly BY 5.40s!) */}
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

        {/* Layer 20: Solid dark opaque Monitor Portal (driven by exact monitor.mjs prepareMonitor!) */}
        <div ref={monitorLayerRef} className="monitor-layer" aria-hidden="true">
          <img
            ref={monitorImgRef}
            src={assetUrl(MONITOR_PANEL.src)}
            alt=""
            decoding="async"
          />
        </div>

        {/* Layer 30: Pre-mounted & warmed 3D Project Corridor (fades smoothly over monitor via seek() fade!) */}
        <div ref={corridorLayerRef} className="corridor-layer" aria-hidden="true">
          {useWebGL ? (
            <Suspense fallback={<CorridorFallback progress={fallbackCorridorP} />}>
              <LazyCorridor3D
                progressRef={corridorProgressRef}
                active={corridorActive}
                onFallback={handleWebGLFallback}
              />
            </Suspense>
          ) : (
            <CorridorFallback progress={fallbackCorridorP} />
          )}
        </div>

        {/* Layer 35: Cyberpunk Golden Energy Burst */}
        <div ref={burstLayerRef} className="cyberpunk-burst-layer" aria-hidden="true">
          <CyberpunkBurst progressRef={burstProgressRef} active={burstActive} />
        </div>

        {/* Layer 40: Spotless Dot-Free Liquid-Metal Name Reveal */}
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
