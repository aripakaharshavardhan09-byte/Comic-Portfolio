import { Github, Linkedin, Mail } from 'lucide-react';
import { CONTACT } from '../data/portfolio';

interface SocialRailProps {
  visible: boolean;
}

const SOCIALS = [
  {
    label: 'GitHub',
    tooltip: 'GitHub',
    href: CONTACT.github || 'https://github.com/aripakaharshavardhan09-byte',
    icon: <Github size={20} aria-hidden="true" />,
    external: true,
  },
  {
    label: 'LinkedIn',
    tooltip: 'LinkedIn',
    href:
      CONTACT.linkedin ||
      'https://www.linkedin.com/in/harsha-vardhan-aripaka-992381350/',
    icon: <Linkedin size={20} aria-hidden="true" />,
    external: true,
  },
  {
    label: 'Email Me',
    tooltip: 'Email Me',
    href: CONTACT.emailUri,
    icon: <Mail size={20} aria-hidden="true" />,
    external: false,
  },
];

export default function SocialRail({ visible }: SocialRailProps) {
  return (
    <nav
      className={`social-rail ${visible ? 'is-visible' : ''}`}
      aria-label="Social media links"
    >
      <ul className="social-rail-list">
        {SOCIALS.map((item) => (
          <li key={item.label} className="social-rail-item">
            <a
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              aria-label={item.label}
              className="social-rail-link"
            >
              {item.icon}
              <span className="social-rail-tooltip" role="tooltip">
                {item.tooltip}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <span className="social-rail-line" aria-hidden="true" />
    </nav>
  );
}
