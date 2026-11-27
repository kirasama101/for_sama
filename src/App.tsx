import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Analytics } from '@vercel/analytics/react';
import AmbientSky from './components/AmbientSky';
import BirthdayExperience from './components/BirthdayExperience';

const BIRTHDAY_NAV_ITEMS = [
  { id: 'hero', label: 'Start' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'letter', label: 'Letter' },
  { id: 'closing', label: '22' },
] as const;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function App() {
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [supportsScrollTargetGroup, setSupportsScrollTargetGroup] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);

  const shouldLoadAnalytics =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.vercel.app') ||
      import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS === 'true');

  // Scrollspy: native scroll-target-group for visual :target-current, paired with
  // IntersectionObserver to keep aria-current and non-supporting browsers in sync.
  useEffect(() => {
    const nativeSupported =
      typeof CSS !== 'undefined' && CSS.supports('scroll-target-group: auto');
    setSupportsScrollTargetGroup(nativeSupported);

    const sectionElements = BIRTHDAY_NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-42% 0px -48% 0px',
        threshold: 0,
      },
    );

    sectionElements.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleNavSectionClick = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    const target = document.getElementById(sectionId);
    if (!target) return;

    event.preventDefault();
    const instant = motionPaused || prefersReducedMotion();
    target.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
    target.focus({ preventScroll: true });
    setActiveSectionId(sectionId);
  };

  return (
    <div className="app-shell app-shell--birthday">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to content
      </a>

      <AmbientSky paused={motionPaused} />

      <header className="top-bar">
        <span className="brand-mark" aria-hidden="true">
          For Sama
        </span>

        <nav
          ref={navRef}
          className="section-nav"
          aria-label="Birthday sections"
        >
          {BIRTHDAY_NAV_ITEMS.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`section-nav__link ${
                  !supportsScrollTargetGroup && isActive ? 'target-current' : ''
                }`}
                aria-current={isActive ? 'true' : undefined}
                onClick={(event) => handleNavSectionClick(event, item.id)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          className="motion-toggle"
          onClick={() => setMotionPaused((prev) => !prev)}
        >
          <span
            className="motion-toggle__dot"
            data-paused={motionPaused ? 'true' : 'false'}
            aria-hidden="true"
          />
          <span className="motion-toggle__label">
            {motionPaused ? 'Resume sky motion' : 'Pause sky motion'}
          </span>
        </button>
      </header>

      <main id="main-content" className="main-birthday">
        <BirthdayExperience motionPaused={motionPaused} />
      </main>

      {shouldLoadAnalytics ? <Analytics /> : null}
    </div>
  );
}
