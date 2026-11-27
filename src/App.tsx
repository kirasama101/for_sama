import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Analytics } from '@vercel/analytics/react';
import AmbientSky from './components/AmbientSky';
import GatewayExperience from './components/GatewayExperience';
import BirthdayExperience from './components/BirthdayExperience';
import {
  BIRTHDAY_DESTINATION_URL,
  isInternalRoute,
  normalizeRoutePath,
} from './config/destination';

type AppRoute = 'gateway' | 'birthday';

const BIRTHDAY_NAV_ITEMS = [
  { id: 'hero', label: 'Start' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'letter', label: 'Letter' },
  { id: 'closing', label: '22' },
] as const;

function resolveInitialRoute(birthdayPath: string | null): AppRoute {
  if (typeof window === 'undefined' || !birthdayPath) return 'gateway';
  const current = normalizeRoutePath(window.location.pathname);
  return current === birthdayPath ? 'birthday' : 'gateway';
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function App() {
  const internalBirthdayPath = useMemo(() => {
    return isInternalRoute(BIRTHDAY_DESTINATION_URL)
      ? normalizeRoutePath(BIRTHDAY_DESTINATION_URL)
      : null;
  }, []);

  const [route, setRoute] = useState<AppRoute>(() =>
    resolveInitialRoute(internalBirthdayPath),
  );
  const [motionPaused, setMotionPaused] = useState(false);
  const [routeFading, setRouteFading] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [supportsScrollTargetGroup, setSupportsScrollTargetGroup] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);

  const shouldLoadAnalytics =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.vercel.app') ||
      import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS === 'true');

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveInitialRoute(internalBirthdayPath));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [internalBirthdayPath]);

  // Scrollspy for the 22nd birthday sections: native scroll-target-group for visual :target-current,
  // paired with IntersectionObserver to keep aria-current and non-supporting browsers in sync.
  useEffect(() => {
    if (route !== 'birthday') return;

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
  }, [route]);

  const navigateTo = useCallback(
    (targetPath: string, nextRoute: AppRoute) => {
      if (typeof window === 'undefined') return;
      const normalizedTarget = normalizeRoutePath(targetPath);

      const commitNavigation = () => {
        if (normalizeRoutePath(window.location.pathname) !== normalizedTarget) {
          window.history.pushState({}, '', normalizedTarget);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
        setActiveSectionId('hero');
        setRoute(nextRoute);
        setRouteFading(false);
      };

      if (motionPaused || prefersReducedMotion()) {
        commitNavigation();
        return;
      }

      setRouteFading(true);
      window.setTimeout(commitNavigation, 260);
    },
    [motionPaused],
  );

  const handleReturnToGateway = useCallback(() => {
    navigateTo('/', 'gateway');
  }, [navigateTo]);

  const handleEnterBirthday = useCallback(
    (url: string) => {
      navigateTo(url, 'birthday');
    },
    [navigateTo],
  );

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
    <div
      className={`app-shell ${route === 'birthday' ? 'app-shell--birthday' : 'app-shell--gateway'}`}
      data-route={route}
      data-route-fading={routeFading ? 'true' : 'false'}
    >
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to content
      </a>

      <AmbientSky paused={motionPaused} />

      <header className="top-bar">
        {route === 'birthday' ? (
          <a
            href="/"
            className="brand-link"
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              ) {
                return;
              }
              event.preventDefault();
              handleReturnToGateway();
            }}
          >
            <span aria-hidden="true" className="brand-link__arrow">
              ←
            </span>
            <span>For Sama</span>
          </a>
        ) : (
          <span className="brand-mark" aria-hidden="true">
            For Sama
          </span>
        )}

        {route === 'birthday' && (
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
        )}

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

      <main
        id="main-content"
        className={route === 'birthday' ? 'main-birthday' : 'main-stage'}
      >
        {route === 'birthday' ? (
          <BirthdayExperience
            motionPaused={motionPaused}
            onReturnToGateway={handleReturnToGateway}
          />
        ) : (
          <GatewayExperience
            motionPaused={motionPaused}
            onEnterDestination={handleEnterBirthday}
          />
        )}
      </main>

      {shouldLoadAnalytics ? <Analytics /> : null}
    </div>
  );
}
