import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { ABOUT_PARAGRAPHS, CONTACT } from '../data/portfolio';
import { assetUrl, isReducedMotion } from '../lib/utils';
import AnimatedButton from './AnimatedButton';
import GlowingBorder from './GlowingBorder';

gsap.registerPlugin(ScrollTrigger);

function renderHighlightedParagraph(text: string, highlights: string[]) {
  if (highlights.length === 0) return text;
  const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(pattern);
  const lowerSet = new Set(highlights.map((h) => h.toLowerCase()));

  return parts.map((part, i) =>
    lowerSet.has(part.toLowerCase()) ? (
      <span key={i} className="about-keyword">
        {part}
      </span>
    ) : (
      part
    )
  );
}

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-portrait-frame',
        { clipPath: 'inset(0 100% 0 0)', scale: 1.04 },
        {
          clipPath: 'inset(0 0% 0 0)',
          scale: 1,
          duration: 1.05,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 76%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.about-golden-aura',
        { y: -22 },
        {
          y: 26,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.about-heading-line',
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 75%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.about-paragraph',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 70%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReducedMotion() || e.pointerType !== 'mouse') return;
    const rect = portraitWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      ry: (px - 0.5) * 6,
      rx: (0.5 - py) * 5,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section about-section"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <div className="about-grid-reordered about-grid-enlarged">
          {/* Left 45-50%: Enlarged midnight developer comic portrait (for variety vs hero!) */}
          <div
            ref={portraitWrapRef}
            className="about-portrait-stage about-portrait-large"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            <div className="about-golden-aura" aria-hidden="true" />
            <div className="about-halftone" aria-hidden="true" />

            <GlowingBorder radius={4}>
              <div
                className="about-portrait-frame about-portrait-frame-large"
                style={{
                  transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <img
                  src={assetUrl(CONTACT.portrait)}
                  alt="Midnight comic illustration portrait of Aripaka Harsha Vardhan in his workspace"
                  loading="lazy"
                  decoding="async"
                />
                <span className="about-corner about-corner-tl" aria-hidden="true" />
                <span className="about-corner about-corner-tr" aria-hidden="true" />
                <span className="about-corner about-corner-bl" aria-hidden="true" />
                <span className="about-corner about-corner-br" aria-hidden="true" />
                <span className="about-sweep-light" aria-hidden="true" />
                <span
                  className="about-portrait-sheen"
                  style={{
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 180, 84, 0.24), transparent 56%)`,
                  }}
                  aria-hidden="true"
                />
              </div>
            </GlowingBorder>
          </div>

          {/* Right 50-55%: Heading, personal story, View Experience CTA */}
          <div className="about-copy-stage">
            <span className="eyebrow">02 / About Me</span>

            <h2 id="about-heading" className="section-heading about-heading-mask">
              <span className="mask-line">
                <span className="about-heading-line">The Developer</span>
              </span>
              <span className="mask-line">
                <span className="about-heading-line metal-text">
                  Behind the Code.
                </span>
              </span>
            </h2>

            <div className="about-paragraphs">
              {ABOUT_PARAGRAPHS.map((p) => (
                <p key={p.text} className="about-paragraph">
                  {renderHighlightedParagraph(p.text, p.highlights)}
                </p>
              ))}
            </div>

            <div className="about-meta-strip">
              <div>
                <p className="about-fact-label">Location</p>
                <p className="about-fact-value">{CONTACT.location}</p>
              </div>
              <div>
                <p className="about-fact-label">Degree</p>
                <p className="about-fact-value">
                  B.Tech AI &amp; ML · Third Year, Second Semester
                </p>
              </div>
            </div>

            <div className="about-cta-row">
              <AnimatedButton
                href="#experience"
                icon={<ArrowDown size={15} aria-hidden="true" />}
              >
                View Experience
              </AnimatedButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
