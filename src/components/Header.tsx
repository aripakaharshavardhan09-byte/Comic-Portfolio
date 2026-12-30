import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FileText, Menu, RotateCcw, X } from 'lucide-react';
import AhvLogo from './AhvLogo';

interface HeaderProps {
  onReplayIntro: () => void;
  onOpenRecruiter: () => void;
}

const NAV_ITEMS = [
  { id: 'about', href: '#about', label: 'About', num: '02' },
  { id: 'experience', href: '#experience', label: 'Experience', num: '03' },
  { id: 'skills', href: '#skills', label: 'Skills', num: '04' },
  { id: 'work', href: '#work', label: 'Projects', num: '05' },
  { id: 'contact', href: '#contact', label: 'Contact', num: '06' },
];

export default function Header({ onReplayIntro, onOpenRecruiter }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('about');
  const [progress, setProgress] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [underline, setUnderline] = useState<{ x: number; w: number; visible: boolean }>({
    x: 0,
    w: 0,
    visible: false,
  });

  // Track scroll position for header glass, reading progress & active section
  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const docH =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0);

      // Active section lookup (reverse check against header + breathing offset)
      const marker = y + 180;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= marker) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  // Measure sliding golden underline position inside desktop nav
  useLayoutEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      const activeEl = activeId ? linkRefs.current[activeId] : null;
      if (!nav || !activeEl) {
        setUnderline((prev) => ({ ...prev, visible: false }));
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      setUnderline({
        x: elRect.left - navRect.left,
        w: elRect.width,
        visible: true,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeId]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-inner">
          <a href="#top" className="brand-mark" aria-label="AHV — Back to top">
            <AhvLogo />
          </a>

          <nav ref={navRef} className="header-nav" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  ref={(el) => {
                    linkRefs.current[item.id] = el;
                  }}
                  className={isActive ? 'is-active' : ''}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {item.label}
                </a>
              );
            })}
            <span
              className={`nav-sliding-underline ${underline.visible ? 'is-visible' : ''}`}
              style={{
                transform: `translateX(${underline.x}px)`,
                width: `${underline.w}px`,
              }}
              aria-hidden="true"
            />
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onOpenRecruiter}
            >
              <FileText size={13} aria-hidden="true" />
              <span>Recruiter view</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onReplayIntro}
              title="Replay cinematic intro (shortcut: R)"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        {/* Thin amber reading-progress indicator */}
        <div className="header-progress-track" aria-hidden="true">
          <div
            className="header-progress-fill"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </header>

      <div
        id="mobile-nav-drawer"
        className={`mobile-drawer ${menuOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <nav className="mobile-drawer-nav" aria-label="Mobile links">
          {NAV_ITEMS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              tabIndex={menuOpen ? 0 : -1}
              style={{ transitionDelay: menuOpen ? `${idx * 45}ms` : '0ms' }}
              className={activeId === item.id ? 'is-active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
              <span>{item.num}</span>
            </a>
          ))}
        </nav>

        <div className="mobile-drawer-actions">
          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            className="btn btn-primary"
            onClick={() => {
              setMenuOpen(false);
              onOpenRecruiter();
            }}
          >
            <FileText size={15} aria-hidden="true" />
            <span>Recruiter view</span>
          </button>
          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            className="btn btn-secondary"
            onClick={() => {
              setMenuOpen(false);
              onReplayIntro();
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Replay intro</span>
          </button>
        </div>
      </div>
    </>
  );
}
