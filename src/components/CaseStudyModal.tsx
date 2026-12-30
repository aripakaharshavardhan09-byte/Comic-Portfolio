import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  X,
} from 'lucide-react';
import type { ProjectDetail } from '../data/portfolio';
import { assetUrl, isReducedMotion } from '../lib/utils';
import AnimatedButton from './AnimatedButton';
import GlowingBorder from './GlowingBorder';

interface CaseStudyModalProps {
  project: ProjectDetail;
  sourceRect: DOMRect | null;
  onClose: () => void;
  onSelectProject: (direction: 'prev' | 'next') => void;
}

export default function CaseStudyModal({
  project,
  sourceRect,
  onClose,
  onSelectProject,
}: CaseStudyModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('entering');

  // Manage shared-element 3D entrance, focus trap, Escape key & scroll lock
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const card = cardRef.current;
    const reduced = isReducedMotion();

    if (card && !reduced && sourceRect) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dx = sourceRect.left + sourceRect.width / 2 - vw / 2;
      const dy = sourceRect.top + sourceRect.height / 2 - vh / 2;
      const sx = Math.max(0.32, Math.min(0.85, sourceRect.width / Math.min(vw * 0.9, 1040)));
      const sy = Math.max(0.32, Math.min(0.85, sourceRect.height / Math.min(vh * 0.88, 760)));
      card.style.transform = `perspective(1200px) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, -120px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotateX(7deg) rotateY(-5deg)`;
      card.style.opacity = '0.35';
    }

    const frameId = window.requestAnimationFrame(() => {
      if (card) {
        card.style.transform = 'perspective(1200px) translate3d(0, 0, 0) scale(1) rotateX(0deg) rotateY(0deg)';
        card.style.opacity = '1';
      }
      setPhase('open');
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  const triggerClose = () => {
    if (phase === 'closing') return;
    setPhase('closing');
    const card = cardRef.current;
    if (card && !isReducedMotion()) {
      card.style.transform = 'perspective(1200px) translate3d(0, 32px, -80px) scale(0.92) rotateX(6deg)';
      card.style.opacity = '0';
      window.setTimeout(onClose, 360);
    } else {
      onClose();
    }
  };

  return (
    <div
      className={`case-modal-backdrop ${phase === 'open' ? 'is-open' : ''} ${phase === 'closing' ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) triggerClose();
      }}
    >
      <div ref={cardRef} className="case-modal-3d-shell">
        <GlowingBorder radius={6} active className="case-modal-glow">
          <div className="case-modal-inner">
            <button
              ref={closeBtnRef}
              type="button"
              className="case-modal-close"
              onClick={triggerClose}
              aria-label="Close case study"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <div className="case-modal-hero">
              <img
                src={assetUrl(project.image)}
                alt={project.imageAlt}
                className="case-modal-hero-img"
              />
              <div className="case-modal-hero-overlay" />
              <div className="case-modal-hero-copy">
                <span className="project-badge case-modal-badge">
                  {project.index} · Concept artwork
                </span>
                <p className="project-kicker">{project.subtitle}</p>
                <h2 id="case-modal-title" className="case-modal-title metal-text">
                  {project.name}
                  {project.alternateTitle && (
                    <span className="project-alt">({project.alternateTitle})</span>
                  )}
                </h2>
              </div>
            </div>

            <div className="case-modal-body">
              <div className="case-modal-grid">
                <div className="case-modal-stagger">
                  <p className="case-study-label">Project Overview</p>
                  <p className="case-study-text">{project.purpose}</p>
                </div>

                <div className="case-modal-stagger">
                  <p className="case-study-label">Problem Statement</p>
                  <p className="case-study-text">{project.problemStatement}</p>
                </div>

                <div className="case-modal-stagger">
                  <p className="case-study-label">Proposed Solution</p>
                  <p className="case-study-text">{project.proposedSolution}</p>
                </div>

                <div className="case-modal-stagger">
                  <p className="case-study-label">My Contribution</p>
                  <p className="case-study-text">{project.contribution}</p>
                </div>
              </div>

              <div className="case-modal-details-row case-modal-stagger">
                <div>
                  <p className="case-study-label">Key Features</p>
                  <ul className="case-study-list">
                    {project.keyFeatures.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="case-study-label">Technical Implementation</p>
                  <ul className="case-study-list">
                    {project.implementation.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>

                  <p className="case-study-label" style={{ marginTop: '1.25rem' }}>
                    Technologies Used
                  </p>
                  <ul className="tag-row">
                    {project.stack.map((tech) => (
                      <li key={tech} className="tag">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="case-modal-disclosure case-modal-stagger">
                <span className="concept-pill">Concept artwork</span>
                <span>{project.note}</span>
              </div>

              <div className="case-modal-actions case-modal-stagger">
                <div className="case-modal-ext-links">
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
                      variant="primary"
                      icon={<ExternalLink size={14} aria-hidden="true" />}
                    >
                      Live Demo
                    </AnimatedButton>
                  )}
                </div>

                <div className="case-modal-nav-links">
                  <AnimatedButton
                    onClick={() => onSelectProject('prev')}
                    icon={<ArrowLeft size={14} aria-hidden="true" />}
                  >
                    Previous Project
                  </AnimatedButton>
                  <AnimatedButton
                    onClick={() => onSelectProject('next')}
                    icon={<ArrowRight size={14} aria-hidden="true" />}
                  >
                    Next Project
                  </AnimatedButton>
                  <AnimatedButton onClick={triggerClose}>
                    Back to Projects
                  </AnimatedButton>
                </div>
              </div>
            </div>
          </div>
        </GlowingBorder>
      </div>
    </div>
  );
}
