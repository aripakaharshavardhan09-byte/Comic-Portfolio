import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ExternalLink, Github, Pin } from 'lucide-react';
import { PROJECTS, type ProjectDetail } from '../data/portfolio';
import { assetUrl, isReducedMotion } from '../lib/utils';
import AnimatedButton from './AnimatedButton';
import CaseStudyModal from './CaseStudyModal';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsSectionProps {
  highlightedId: string | null;
  onModalStateChange?: (isOpen: boolean) => void;
}

/** Format long vertical title cleanly on word boundaries (no truncation/ellipsis!) */
function renderVerticalTitleLines(name: string): string[] {
  const upper = name.toUpperCase();
  if (upper === 'STUDENT ACADEMIC MANAGEMENT SYSTEM') {
    return ['STUDENT ACADEMIC', 'MANAGEMENT SYSTEM'];
  }
  return [upper];
}

export default function ProjectsSection({
  highlightedId,
  onModalStateChange,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stripRefs = useRef<Record<string, HTMLElement | null>>({});
  const stripsContainerRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const hoverTimerRef = useRef<number | null>(null);
  const isScrollingRef = useRef(false);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const transitionLockUntilRef = useRef(0);

  const [activeId, setActiveId] = useState<string>(PROJECTS[0].id);
  const [pinnedId, setPinnedId] = useState<string | null>(PROJECTS[0].id);
  const [modalProject, setModalProject] = useState<ProjectDetail | null>(null);
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null);
  const [vFontPx, setVFontPx] = useState<number>(19);

  // Pause hover-based project switching during active vertical scrolling
  useEffect(() => {
    const onScroll = () => {
      isScrollingRef.current = true;
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      scrollIdleTimerRef.current = window.setTimeout(() => {
        isScrollingRef.current = false;
      }, 220);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
      if (scrollIdleTimerRef.current !== null) window.clearTimeout(scrollIdleTimerRef.current);
    };
  }, []);

  const activateStrip = (id: string, pin = false) => {
    if (pin) {
      setPinnedId(id);
    }
    setActiveId((prev) => {
      if (prev === id) return prev;
      transitionLockUntilRef.current = performance.now() + 560;
      return id;
    });
  };

  const scheduleHoverActivate = (id: string) => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (id === activeId || isScrollingRef.current) return;
    if (performance.now() < transitionLockUntilRef.current) return;
    // Short 130ms hover intent delay prevents rapid flicker & accidental switches
    hoverTimerRef.current = window.setTimeout(() => {
      if (!isScrollingRef.current && performance.now() >= transitionLockUntilRef.current) {
        activateStrip(id, false);
      }
      hoverTimerRef.current = null;
    }, 130);
  };

  const cancelHoverActivate = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  // Sync when a skill chip jumps straight to a project
  useEffect(() => {
    if (highlightedId) {
      setActiveId(highlightedId);
      setPinnedId(highlightedId);
    }
  }, [highlightedId]);

  useEffect(() => {
    onModalStateChange?.(Boolean(modalProject));
  }, [modalProject, onModalStateChange]);

  // Measure available vertical height so EVERY collapsed project title fits cleanly
  useEffect(() => {
    const computeFontSize = () => {
      const container = stripsContainerRef.current;
      if (!container) return;
      const h = container.clientHeight;
      if (h <= 0) return;
      // Reserve space for number + top/bottom safe padding (~128px)
      const usableH = Math.max(200, h - 128);
      // Longest single-line vertical title is "STUDENT ACADEMIC" / "MANAGEMENT SYSTEM" (17 chars)
      // At Barlow Condensed bold (~0.48em avg char width), calculate comfortable font size
      const next = Math.min(22, Math.max(14, Math.floor((usableH / 17.5) * 1.45)));
      setVFontPx(next);
    };

    computeFontSize();
    const ro = new ResizeObserver(computeFontSize);
    if (stripsContainerRef.current) ro.observe(stripsContainerRef.current);
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(computeFontSize);
    }
    return () => ro.disconnect();
  }, []);

  // Sequential strip entrance when Section 05 scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.project-strip',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: '.strips-container',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const openCaseStudy = (project: ProjectDetail, triggerEl?: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl || stripRefs.current[project.id] || null;
    const stripEl = stripRefs.current[project.id];
    setSourceRect(stripEl ? stripEl.getBoundingClientRect() : null);
    setActiveId(project.id);
    setPinnedId(project.id);
    setModalProject(project);
  };

  const closeCaseStudy = () => {
    setModalProject(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus({ preventScroll: true });
    });
  };

  const navigateModal = (direction: 'prev' | 'next') => {
    if (!modalProject) return;
    const idx = PROJECTS.findIndex((p) => p.id === modalProject.id);
    const nextIdx =
      direction === 'next'
        ? (idx + 1) % PROJECTS.length
        : (idx - 1 + PROJECTS.length) % PROJECTS.length;
    const nextProj = PROJECTS[nextIdx];
    setActiveId(nextProj.id);
    setPinnedId(nextProj.id);
    setModalProject(nextProj);
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="section projects-section"
      aria-labelledby="work-heading"
    >
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">05 / Selected Works</span>
          <h2 id="work-heading" className="section-heading">
            Projects
          </h2>
        </div>

        {/* Desktop (>=1024px): 5 Collapsing Vertical Strips
            Tablet/Mobile (<1024px): Vertical Collapsing Accordion with horizontal titles */}
        <div
          ref={stripsContainerRef}
          className="strips-container"
          onPointerLeave={() => {
            cancelHoverActivate();
            if (pinnedId && pinnedId !== activeId) {
              activateStrip(pinnedId, false);
            }
          }}
        >
          {PROJECTS.map((project) => {
            const isActive = activeId === project.id;
            const isPinned = pinnedId === project.id;
            const isHighlighted = highlightedId === project.id;
            const verticalLines = renderVerticalTitleLines(project.name);

            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                ref={(el) => {
                  stripRefs.current[project.id] = el;
                }}
                tabIndex={0}
                aria-expanded={isActive}
                className={`project-strip ${isActive ? 'is-expanded' : 'is-collapsed'} ${isHighlighted ? 'is-highlighted' : ''}`}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse' && !isActive) {
                    scheduleHoverActivate(project.id);
                  }
                }}
                onPointerLeave={cancelHoverActivate}
                onFocus={() => {
                  if (!isActive) activateStrip(project.id, false);
                }}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.closest('a, button')) return;
                  cancelHoverActivate();
                  activateStrip(project.id, true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    const target = e.target as HTMLElement;
                    if (target.closest('a, button')) return;
                    e.preventDefault();
                    cancelHoverActivate();
                    activateStrip(project.id, true);
                  }
                }}
              >
                {/* Collapsed strip intentional blurred dark thumbnail (no half-word fragments!) */}
                <img
                  src={assetUrl(project.image)}
                  alt=""
                  aria-hidden="true"
                  className="strip-collapsed-bg"
                  loading="lazy"
                  decoding="async"
                />
                <div className="strip-collapsed-scrim" aria-hidden="true" />

                {/* Top row: project number & desktop vertical title area */}
                <div className="strip-collapsed-layout">
                  <div className="project-number">{project.index}</div>

                  <div className="project-title-area">
                    <p
                      className="collapsed-project-title"
                      style={{ fontSize: `${vFontPx}px` }}
                    >
                      {verticalLines.map((line) => (
                        <span key={line} className="collapsed-title-line">
                          {line}
                        </span>
                      ))}
                    </p>
                  </div>

                  {/* Mobile / tablet horizontal header title */}
                  <p className="accordion-header-title">{project.name}</p>
                </div>

                {/* Expanded full-width non-overlapping 16:9 media + content panel */}
                <div className="strip-expanded-panel">
                  <div className="strip-expanded-header">
                    <span className="project-number-exp">{project.index}</span>
                    <div className="proj-strip-badges">
                      <span className="project-badge-mini">Concept artwork</span>
                      <button
                        type="button"
                        className={`proj-pin-btn ${isPinned ? 'is-pinned' : ''}`}
                        aria-label={isPinned ? 'Unpin project strip' : 'Pin project strip open'}
                        aria-pressed={isPinned}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPinnedId((prev) =>
                            prev === project.id ? null : project.id
                          );
                        }}
                      >
                        <Pin size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Dedicated 16:9 two-layer media container (ZERO cropping!) */}
                  <div className="project-media">
                    <img
                      src={assetUrl(project.image)}
                      alt=""
                      aria-hidden="true"
                      className="project-media-bg"
                      loading="lazy"
                      decoding="async"
                    />
                    <img
                      src={assetUrl(project.image)}
                      alt={project.imageAlt}
                      className="project-media-fg"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  {/* Dedicated content region below artwork — never overlaps cover text! */}
                  <div className="proj-strip-content">
                    <p className="project-kicker">{project.subtitle}</p>
                    <h3 className="proj-strip-title">
                      {project.name}
                      {project.alternateTitle && (
                        <span className="project-alt">({project.alternateTitle})</span>
                      )}
                    </h3>
                    <p className="proj-strip-summary">{project.summary}</p>

                    <ul className="tag-row" aria-label={`${project.name} stack`}>
                      {project.stack.map((tech) => (
                        <li key={tech} className="tag">
                          {tech}
                        </li>
                      ))}
                    </ul>

                    <div className="proj-strip-actions">
                      <AnimatedButton
                        variant="primary"
                        icon={<ArrowUpRight size={15} aria-hidden="true" />}
                        onClick={(e) => openCaseStudy(project, e.currentTarget)}
                      >
                        View Case Study
                      </AnimatedButton>

                      {project.repo && (
                        <AnimatedButton
                          href={project.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          icon={<Github size={14} aria-hidden="true" />}
                        >
                          GitHub
                        </AnimatedButton>
                      )}

                      {project.demo && (
                        <AnimatedButton
                          href={project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          icon={<ExternalLink size={14} aria-hidden="true" />}
                        >
                          Live Demo
                        </AnimatedButton>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {modalProject && (
        <CaseStudyModal
          project={modalProject}
          sourceRect={sourceRect}
          onClose={closeCaseStudy}
          onSelectProject={navigateModal}
        />
      )}
    </section>
  );
}
