import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { CONTACT } from './data/portfolio';
import {
  assetUrl,
  getViewMode,
  isReducedMotion,
} from './lib/utils';
import CinematicIntro from './components/CinematicIntro';
import Header from './components/Header';
import HeroNameDisplay from './components/HeroNameDisplay';
import HeroComicPortrait from './components/HeroComicPortrait';
import AboutSection from './components/AboutSection';
import ExperienceSection from './components/ExperienceSection';
import SkillsSection from './components/SkillsSection';
import ProjectsSection from './components/ProjectsSection';
import RecruiterView from './components/RecruiterView';
import AnimatedButton from './components/AnimatedButton';
import GlowingBorder from './components/GlowingBorder';
import SocialRail from './components/SocialRail';
import UniverseParticles from './components/UniverseParticles';
import ComicBurstBackground from './components/ComicBurstBackground';
import ComicCursor from './components/ComicCursor';

gsap.registerPlugin(ScrollTrigger);

function shouldPlayIntroInitially(): boolean {
  if (typeof window === 'undefined') return false;
  if (getViewMode() === 'recruiter') return false;
  const hash = window.location.hash || '';
  // Allow fresh root ("") or "#top" loads to always launch the intro; preserve intentional deep links
  if (hash.length > 1 && hash !== '#top') return false;
  if (isReducedMotion()) return false;
  return true;
}

export default function App() {
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroHeadingRef = useRef<HTMLHeadingElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<'portfolio' | 'recruiter'>(() =>
    getViewMode()
  );
  const [showIntro, setShowIntro] = useState<boolean>(() =>
    shouldPlayIntroInitially()
  );
  const [introKey, setIntroKey] = useState(0);
  const [heroAnimateKey] = useState(0);
  const [particlePlayKey, setParticlePlayKey] = useState(0);
  const [heroInstant, setHeroInstant] = useState(false);
  const [heroPointer, setHeroPointer] = useState({ x: 0, y: 0, active: false });
  const [highlightedProject, setHighlightedProject] = useState<string | null>(
    null
  );
  const [caseStudyOpen, setCaseStudyOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  // Sync browser back/forward navigation with ?view=recruiter
  useEffect(() => {
    const onPopState = () => {
      const next = getViewMode();
      setViewMode(next);
      if (next === 'recruiter') setShowIntro(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Subtle hero detail entrance synchronized right after intro finishes
  useEffect(() => {
    if (showIntro || viewMode === 'recruiter') return;
    const heroEl = heroSectionRef.current;
    if (!heroEl) return;

    if (heroInstant || isReducedMotion()) {
      gsap.set(
        [
          '.hero-role-stack',
          '.hero-location',
          '.hero-edu-line',
          '.hero-affil-line',
          '.hero-actions',
        ],
        { clearProps: 'transform,opacity' }
      );
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(
        '.hero-role-stack',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
        0.55
      )
        .fromTo(
          '.hero-location',
          { opacity: 0, x: -16 },
          { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' },
          0.72
        )
        .fromTo(
          '.hero-edu-line',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' },
          0.88
        )
        .fromTo(
          '.hero-affil-line',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' },
          1.0
        )
        .fromTo(
          '.hero-actions',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power4.out' },
          1.15
        );
    }, heroSectionRef);

    return () => ctx.revert();
  }, [heroAnimateKey, heroInstant, showIntro, viewMode]);

  // Section 06 Contact reveal
  useEffect(() => {
    if (viewMode === 'recruiter' || isReducedMotion()) return;
    const el = contactRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact-reveal-line',
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.16,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.contact-amber-rule',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.8,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 72%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.contact-row-wrap',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.contact-actions',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, contactRef);

    return () => ctx.revert();
  }, [viewMode]);

  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse') return;
      const rect = heroSectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      setHeroPointer({ x, y, active: true });
    },
    []
  );

  const handleHeroPointerLeave = useCallback(() => {
    setHeroPointer({ x: 0, y: 0, active: false });
  }, []);

  const openRecruiterView = useCallback(() => {
    setShowIntro(false);
    setViewMode('recruiter');
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'recruiter');
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const exitRecruiterView = useCallback(() => {
    setViewMode('portfolio');
    const url = new URL(window.location.href);
    url.searchParams.delete('view');
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleIntroFinish = useCallback(
    (reason: 'complete' | 'skip' | 'recruiter') => {
      setShowIntro(false);
      // NEVER replay a second name animation after the intro already revealed the name!
      setHeroInstant(true);
      setParticlePlayKey((k) => k + 1);
      if (reason === 'skip') {
        window.requestAnimationFrame(() => {
          heroHeadingRef.current?.focus({ preventScroll: true });
        });
      }
    },
    []
  );

  const handleReplayIntro = useCallback(() => {
    if (viewMode === 'recruiter') exitRecruiterView();
    setHeroInstant(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  }, [exitRecruiterView, viewMode]);

  // Press R outside inputs to replay intro
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (showIntro || viewMode === 'recruiter' || caseStudyOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== 'r' && event.key !== 'R') return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      handleReplayIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [caseStudyOpen, handleReplayIntro, showIntro, viewMode]);

  const handleJumpToProject = useCallback((projectId: string) => {
    setHighlightedProject(projectId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedProject(null);
    }, 2400);

    const el = document.getElementById('work');
    if (el) {
      el.scrollIntoView({
        behavior: isReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.emailAddress);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      window.location.href = CONTACT.emailUri;
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: isReducedMotion() ? 'auto' : 'smooth',
    });
  }, []);

  if (viewMode === 'recruiter') {
    return <RecruiterView onExitRecruiter={exitRecruiterView} />;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        onReplayIntro={handleReplayIntro}
        onOpenRecruiter={openRecruiterView}
      />

      {/* Global subtle universe particle system across ALL 6 sections (mounted once intro finishes) */}
      {!showIntro && <UniverseParticles />}

      {/* Smooth lag-free golden comic cursor effect (auto-disabled on touch & reduced motion) */}
      <ComicCursor />

      {/* Fixed vertical social rail on bottom-left (hidden during intro & case study modal) */}
      <SocialRail visible={!showIntro && !caseStudyOpen} />

      <main id="main-content">
        {/* SECTION 01 — HOME / HERO */}
        <section
          id="top"
          ref={heroSectionRef}
          data-section="01"
          className="hero hero-comic-edition"
          aria-labelledby="hero-heading"
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          {/* Full-screen animated comic radial burst background across ENTIRE hero viewport */}
          <ComicBurstBackground
            idSuffix="hero-burst"
            originX={63}
            originY={50}
            parallaxX={heroPointer.active ? heroPointer.x : 0}
            parallaxY={heroPointer.active ? heroPointer.y : 0}
            className="hero-full-comic-bg"
          />
          <div className="hero-film-grain" aria-hidden="true" />
          <div
            className="hero-cursor-light"
            style={{
              background: `radial-gradient(600px circle at ${((heroPointer.x + 1) * 50).toFixed(1)}% ${((heroPointer.y + 1) * 50).toFixed(1)}%, rgba(255, 176, 0, 0.08), transparent 65%)`,
            }}
            aria-hidden="true"
          />

          <div className="hero-comic-grid">
            {/* Left column (55-60%): Single-line custom name & exact hierarchy */}
            <div className="hero-copy hero-copy-comic">
              {/* 1. ARIPAKA HARSHAVARDHAN on ONE horizontal line */}
              <HeroNameDisplay
                pointer={heroPointer}
                headingRef={heroHeadingRef}
                animateKey={heroAnimateKey}
                instant={heroInstant}
              />

              {/* 2. Role lines */}
              <div className="hero-role-stack">
                {CONTACT.roleLines.map((line) => (
                  <span key={line} className="hero-role-pill">
                    {line}
                  </span>
                ))}
              </div>

              {/* 3. Location */}
              <p className="hero-location">
                <MapPin
                  size={17}
                  className="hero-pin-icon"
                  aria-hidden="true"
                />
                <span>{CONTACT.location}</span>
              </p>

              {/* 4. Education & Affiliations */}
              <div className="hero-credentials">
                <p className="hero-credential-item hero-edu-line">
                  <GraduationCap size={16} aria-hidden="true" />
                  <span>{CONTACT.educationShort}</span>
                </p>
                <p className="hero-credential-item hero-affil-line">
                  <Briefcase size={16} aria-hidden="true" />
                  <span>{CONTACT.affiliationsShort}</span>
                </p>
              </div>

              {/* 5. Action Buttons with border-draw + fill-up animation */}
              <div className="hero-actions">
                <AnimatedButton
                  href="#work"
                  variant="primary"
                  icon={<ArrowDown size={15} aria-hidden="true" />}
                >
                  View Projects
                </AnimatedButton>
                <AnimatedButton
                  href={assetUrl(CONTACT.resumePdf)}
                  download="Harsha-Vardhan-Resume.pdf"
                  icon={<Download size={15} aria-hidden="true" />}
                >
                  Download Resume
                </AnimatedButton>
              </div>
            </div>

            {/* Right column (40-45%): Layered Golden Comic Portrait + Dot-Matrix Circle */}
            <div className="hero-comic-col">
              <HeroComicPortrait
                heroPointer={heroPointer}
                playKey={particlePlayKey}
                hidden={showIntro}
              />
            </div>
          </div>
        </section>

        {/* SECTION 02 — ABOUT ME */}
        <AboutSection />

        {/* SECTION 03 — EXPERIENCE */}
        <ExperienceSection />

        {/* SECTION 04 — TECHNICAL SKILLS */}
        <SkillsSection onJumpToProject={handleJumpToProject} />

        {/* SECTION 05 — SELECTED WORKS (5 Collapsing Strips + 3D Case Study Modal) */}
        <ProjectsSection
          highlightedId={highlightedProject}
          onModalStateChange={setCaseStudyOpen}
        />

        {/* SECTION 06 — CONTACT */}
        <section
          id="contact"
          ref={contactRef}
          className="section contact-section"
          aria-labelledby="contact-heading"
        >
          <div className="contact-ambient-drift" aria-hidden="true" />
          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <div className="contact-grid">
              <div>
                <span className="eyebrow">06 / Contact</span>
                <h2
                  id="contact-heading"
                  className="contact-title contact-title-riking"
                  aria-label="Let's Connect - Hire me!"
                >
                  <span className="mask-line">
                    <span className="contact-reveal-line contact-line-silver">
                      LET&apos;S CONNECT
                    </span>
                  </span>
                  <span className="mask-line">
                    <span className="contact-reveal-line contact-line-gold">
                      — HIRE ME!
                    </span>
                  </span>
                </h2>
                <span className="contact-amber-rule" aria-hidden="true" />
                <p className="contact-lead">
                  Based in {CONTACT.location}. Reach out directly by email,
                  GitHub, or LinkedIn — or download the latest Resume PDF.
                </p>

                <div style={{ marginTop: '1.65rem' }}>
                  <AnimatedButton
                    onClick={handleBackToTop}
                    icon={<ArrowUp size={14} aria-hidden="true" />}
                  >
                    Back to Top
                  </AnimatedButton>
                </div>
              </div>

              <div className="contact-actions">
                <div className="contact-row-wrap">
                  <GlowingBorder radius={4}>
                    <div className="contact-row">
                      <a
                        href={CONTACT.emailUri}
                        style={{ textDecoration: 'none', minWidth: 0 }}
                      >
                        <span className="contact-row-label">
                          <Mail
                            size={12}
                            style={{
                              display: 'inline',
                              verticalAlign: '-2px',
                              marginRight: '0.35rem',
                            }}
                            aria-hidden="true"
                          />
                          Send Email
                        </span>
                        <span className="contact-row-value">
                          {CONTACT.emailAddress}
                        </span>
                      </a>
                      <button
                        type="button"
                        className="copy-email-btn"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                      >
                        {emailCopied ? (
                          <>
                            <Check size={12} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </GlowingBorder>
                </div>

                {CONTACT.linkedin && (
                  <div className="contact-row-wrap">
                    <GlowingBorder radius={4}>
                      <a
                        href={CONTACT.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row"
                      >
                        <div>
                          <span className="contact-row-label">
                            <Linkedin
                              size={12}
                              style={{
                                display: 'inline',
                                verticalAlign: '-2px',
                                marginRight: '0.35rem',
                              }}
                              aria-hidden="true"
                            />
                            LinkedIn
                          </span>
                          <span className="contact-row-value">
                            harsha-vardhan-aripaka-992381350
                          </span>
                        </div>
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </a>
                    </GlowingBorder>
                  </div>
                )}

                {CONTACT.github && (
                  <div className="contact-row-wrap">
                    <GlowingBorder radius={4}>
                      <a
                        href={CONTACT.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row"
                      >
                        <div>
                          <span className="contact-row-label">
                            <Github
                              size={12}
                              style={{
                                display: 'inline',
                                verticalAlign: '-2px',
                                marginRight: '0.35rem',
                              }}
                              aria-hidden="true"
                            />
                            GitHub
                          </span>
                          <span className="contact-row-value">
                            github.com/aripakaharshavardhan09-byte
                          </span>
                        </div>
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </a>
                    </GlowingBorder>
                  </div>
                )}

                <div className="contact-row-wrap">
                  <GlowingBorder radius={4}>
                    <a
                      href={assetUrl(CONTACT.resumePdf)}
                      download="Harsha-Vardhan-Resume.pdf"
                      className="contact-row"
                    >
                      <div>
                        <span className="contact-row-label">
                          <Download
                            size={12}
                            style={{
                              display: 'inline',
                              verticalAlign: '-2px',
                              marginRight: '0.35rem',
                            }}
                            aria-hidden="true"
                          />
                          Download Resume
                        </span>
                        <span className="contact-row-value">
                          Harsha-Vardhan-Resume.pdf
                        </span>
                      </div>
                      <Download size={18} aria-hidden="true" />
                    </a>
                  </GlowingBorder>
                </div>
              </div>
            </div>

            {/* Compact horizontal social links for mobile */}
            <div className="mobile-social-row" aria-label="Social links">
              <a
                href={CONTACT.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              >
                <Github size={20} aria-hidden="true" />
              </a>
              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin size={20} aria-hidden="true" />
              </a>
              <a href={CONTACT.emailUri} aria-label="Email Me">
                <Mail size={20} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Clean minimal footer — ONLY single Back to Top button positioned bottom-right */}
      <footer className="site-footer site-footer-minimal">
        <div className="container footer-minimal-inner">
          <AnimatedButton
            href="#top"
            icon={<ArrowUp size={15} aria-hidden="true" />}
            onClick={(e) => {
              e.preventDefault();
              handleBackToTop();
              heroHeadingRef.current?.focus({ preventScroll: true });
            }}
          >
            Back to Top
          </AnimatedButton>
        </div>
      </footer>

      {showIntro && (
        <CinematicIntro
          key={introKey}
          onFinish={handleIntroFinish}
          onRecruiterView={openRecruiterView}
        />
      )}
    </>
  );
}
