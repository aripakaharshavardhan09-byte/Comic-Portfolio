import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, ChevronUp, GraduationCap } from 'lucide-react';
import { EDUCATION, EXPERIENCE } from '../data/portfolio';
import { isReducedMotion } from '../lib/utils';
import GlowingBorder from './GlowingBorder';

gsap.registerPlugin(ScrollTrigger);

export default function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedKeys, setExpandedKeys] = useState<string[]>(() =>
    EXPERIENCE.map((e) => `${e.organization}-${e.period}`)
  );

  const toggleItem = (key: string) => {
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.timeline-rail-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.timeline-rail-wrap',
            start: 'top 76%',
            end: 'bottom 68%',
            scrub: 0.45,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.exp-entry').forEach((entry, idx) => {
        const node = entry.querySelector('.timeline-node');
        gsap.fromTo(
          entry,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            delay: idx * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: entry,
              start: 'top 82%',
              once: true,
              onEnter: () => {
                node?.classList.add('is-lit');
              },
            },
          }
        );
      });

      gsap.fromTo(
        '.edu-entry',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.edu-list',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="section"
      aria-labelledby="experience-heading"
    >
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">03 / Experience</span>
          <h2 id="experience-heading" className="section-heading">
            Journey &amp; Roles
          </h2>
        </div>

        <div className="timeline-grid">
          <div className="timeline-rail-wrap">
            <h3 className="sub-heading">Experience</h3>
            <div className="timeline-vertical">
              <div className="timeline-rail-track" aria-hidden="true">
                <div className="timeline-rail-fill" />
              </div>

              {EXPERIENCE.map((item) => {
                const key = `${item.organization}-${item.period}`;
                const isOpen = expandedKeys.includes(key);
                const bodyId = `exp-detail-${item.organization.replace(/\s+/g, '-').toLowerCase()}`;

                return (
                  <article key={key} className="timeline-item-pro exp-entry">
                    <span className="timeline-node" aria-hidden="true" />
                    <GlowingBorder radius={4}>
                      <div className="timeline-card">
                        <div className="timeline-card-head">
                          <div>
                            <p className="timeline-period">{item.period}</p>
                            <h4 className="timeline-title">
                              {item.role}{' '}
                              <span className="timeline-org">– {item.organization}</span>
                            </h4>
                            <p className="timeline-location">{item.location}</p>
                          </div>

                          <button
                            type="button"
                            className="timeline-expand-btn"
                            aria-expanded={isOpen}
                            aria-controls={bodyId}
                            aria-label={
                              isOpen
                                ? `Collapse ${item.organization} details`
                                : `Expand ${item.organization} details`
                            }
                            onClick={() => toggleItem(key)}
                          >
                            {isOpen ? (
                              <ChevronUp size={16} aria-hidden="true" />
                            ) : (
                              <ChevronDown size={16} aria-hidden="true" />
                            )}
                          </button>
                        </div>

                        <div
                          id={bodyId}
                          className={`timeline-collapsible ${isOpen ? 'is-open' : ''}`}
                        >
                          <ul className="timeline-bullets">
                            {item.bullets.map((bullet) => (
                              <li key={bullet}>{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </GlowingBorder>
                  </article>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="sub-heading">
              <GraduationCap
                size={20}
                style={{
                  display: 'inline',
                  verticalAlign: '-3px',
                  marginRight: '0.5rem',
                  color: 'var(--accent-amber)',
                }}
                aria-hidden="true"
              />
              Education
            </h3>
            <div className="timeline-list edu-list">
              {EDUCATION.map((edu) => (
                <article key={edu.institution} className="timeline-item edu-entry">
                  <GlowingBorder radius={4}>
                    <div className="timeline-card">
                      <p className="timeline-period">{edu.period}</p>
                      <h4 className="timeline-title">{edu.institution}</h4>
                      <p className="timeline-location">{edu.degree}</p>
                    </div>
                  </GlowingBorder>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
