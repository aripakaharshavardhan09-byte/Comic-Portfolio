import { ArrowLeft, Download, Printer } from 'lucide-react';
import AhvLogo from './AhvLogo';
import {
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  PROFESSIONAL_SUMMARY,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolio';
import { assetUrl } from '../lib/utils';

interface RecruiterViewProps {
  onExitRecruiter: () => void;
}

export default function RecruiterView({ onExitRecruiter }: RecruiterViewProps) {
  return (
    <div className="recruiter-page">
      <div className="recruiter-toolbar">
        <div className="recruiter-toolbar-inner">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
            <AhvLogo compact />
            <span className="recruiter-toolbar-label">Recruiter View</span>
          </div>
          <div className="recruiter-toolbar-actions">
            <button type="button" className="btn btn-ghost" onClick={onExitRecruiter}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Full portfolio</span>
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              <Printer size={14} aria-hidden="true" />
              <span>Print</span>
            </button>
            <a
              href={assetUrl(CONTACT.resumePdf)}
              download="Harsha-Vardhan-Resume.pdf"
              className="btn btn-primary"
              style={{ minHeight: '36px', padding: '0.4rem 0.85rem', fontSize: '0.7rem' }}
            >
              <Download size={14} aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>
        </div>
      </div>

      <main className="recruiter-sheet">
        <header className="recruiter-header">
          <h1 className="recruiter-name">{CONTACT.fullName}</h1>
          <p className="recruiter-role">{CONTACT.role}</p>
          <div className="recruiter-contact-bar">
            <span>{CONTACT.location}</span>
            <a href={CONTACT.emailUri}>{CONTACT.emailAddress}</a>
            {CONTACT.linkedin && (
              <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            )}
            {CONTACT.github && (
              <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            )}
          </div>
        </header>

        <section className="recruiter-section" aria-labelledby="rec-summary-h">
          <h2 id="rec-summary-h" className="recruiter-section-title">
            Professional Summary
          </h2>
          <p className="recruiter-summary">{PROFESSIONAL_SUMMARY}</p>
        </section>

        <section className="recruiter-section" aria-labelledby="rec-skills-h">
          <h2 id="rec-skills-h" className="recruiter-section-title">
            Technical Skills
          </h2>
          <div className="recruiter-skills-table">
            {SKILL_GROUPS.map((group) => (
              <p key={group.domain} className="recruiter-skill-row" style={{ margin: 0 }}>
                <strong>{group.domain}:</strong>{' '}
                {group.core.map((s) => s.label).join(', ')}
              </p>
            ))}
          </div>
        </section>

        <section className="recruiter-section" aria-labelledby="rec-exp-h">
          <h2 id="rec-exp-h" className="recruiter-section-title">
            Experience
          </h2>
          {EXPERIENCE.map((item) => (
            <article key={`${item.organization}-${item.period}`} className="recruiter-item">
              <div className="recruiter-item-head">
                <h3 className="recruiter-item-title">
                  {item.role} – {item.organization}
                </h3>
                <span className="recruiter-item-date">{item.period}</span>
              </div>
              <p className="recruiter-item-sub">{item.location}</p>
              <ul className="recruiter-bullets">
                {item.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="recruiter-section" aria-labelledby="rec-proj-h">
          <h2 id="rec-proj-h" className="recruiter-section-title">
            Projects
          </h2>
          {PROJECTS.map((project) => (
            <article key={project.id} className="recruiter-item">
              <div className="recruiter-item-head">
                <h3 className="recruiter-item-title">
                  {project.name}
                  {project.alternateTitle ? ` (${project.alternateTitle})` : ''} –{' '}
                  {project.subtitle}
                </h3>
                <div className="recruiter-links">
                  {project.repo && (
                    <a href={project.repo} target="_blank" rel="noopener noreferrer">
                      GitHub
                    </a>
                  )}
                  {project.demo && (
                    <a href={project.demo} target="_blank" rel="noopener noreferrer">
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
              <p className="recruiter-item-sub">{project.stack.join(', ')}</p>
              <ul className="recruiter-bullets">
                {project.implementation.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="recruiter-section" aria-labelledby="rec-edu-h">
          <h2 id="rec-edu-h" className="recruiter-section-title">
            Education
          </h2>
          {EDUCATION.map((edu) => (
            <article key={edu.institution} className="recruiter-item">
              <div className="recruiter-item-head">
                <h3 className="recruiter-item-title">{edu.institution}</h3>
                <span className="recruiter-item-date">{edu.period}</span>
              </div>
              <p className="recruiter-item-sub">{edu.degree}</p>
            </article>
          ))}
        </section>

        <p className="recruiter-note">
          Notes: Phone number is omitted from the public portfolio and PDF for privacy.
          Project artwork in the visual portfolio represents illustrative concepts.
          SpinClean payment and map integrations were documented only (no live payments
          claimed). Student Academic Management System was a team contribution with no
          real student records displayed.
        </p>
      </main>
    </div>
  );
}
