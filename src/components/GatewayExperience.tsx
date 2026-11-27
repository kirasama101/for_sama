import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { BIRTHDAY_DESTINATION_URL, isInternalRoute } from '../config/destination';

export type ExperienceStage = 'intro' | 'letter' | 'destination';

interface GatewayExperienceProps {
  motionPaused: boolean;
  onEnterDestination?: (url: string) => void;
}

const STAGE_TITLES: Record<ExperienceStage, string> = {
  intro: 'One year later... | For Sama',
  letter: 'A letter for 22 | For Sama',
  destination: 'Your birthday surprise | For Sama',
};

const STAGE_NUMERAL: Record<ExperienceStage, string> = {
  intro: 'I · III',
  letter: 'II · III',
  destination: 'III · III',
};

const LETTER_REVEAL_DELAY_MS = 1650;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

async function waitForExitAnimations(element: HTMLElement | null): Promise<void> {
  if (!element) return;
  const animations = element.getAnimations();
  if (animations.length === 0) return;

  await Promise.race([
    Promise.allSettled(animations.map((animation) => animation.finished)),
    new Promise((resolve) => window.setTimeout(resolve, 750)),
  ]);
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

export default function GatewayExperience({
  motionPaused,
  onEnterDestination,
}: GatewayExperienceProps) {
  const [stage, setStage] = useState<ExperienceStage>('intro');
  const [exitingIntro, setExitingIntro] = useState(false);
  const [exitingLetter, setExitingLetter] = useState(false);
  const [enteringBirthday, setEnteringBirthday] = useState(false);

  const introSectionRef = useRef<HTMLElement | null>(null);
  const letterSectionRef = useRef<HTMLElement | null>(null);
  const introHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const letterHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    document.title = STAGE_TITLES[stage];
  }, [stage]);

  // Advance smoothly from Stage 2 (letter reveal) into Stage 3 (destination button).
  useEffect(() => {
    if (stage !== 'letter') return;

    if (motionPaused || prefersReducedMotion()) {
      setStage('destination');
      return;
    }

    const timer = window.setTimeout(() => {
      setStage('destination');
    }, LETTER_REVEAL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [stage, motionPaused]);

  const handleOpenLetter = async () => {
    if (exitingIntro || stage !== 'intro') return;

    setExitingIntro(true);
    await nextFrame();
    await waitForExitAnimations(introSectionRef.current);

    setExitingIntro(false);
    setStage(motionPaused || prefersReducedMotion() ? 'destination' : 'letter');

    window.requestAnimationFrame(() => {
      letterHeadingRef.current?.focus();
    });
  };

  const handleReturnToIntro = async () => {
    if (exitingLetter || enteringBirthday || stage === 'intro') return;

    setExitingLetter(true);
    await nextFrame();
    await waitForExitAnimations(letterSectionRef.current);

    setExitingLetter(false);
    setStage('intro');

    window.requestAnimationFrame(() => {
      introHeadingRef.current?.focus();
    });
  };

  const handleDestinationClick = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onEnterDestination || !isInternalRoute(BIRTHDAY_DESTINATION_URL)) {
      return;
    }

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
    if (enteringBirthday || exitingLetter) return;

    setEnteringBirthday(true);
    setExitingLetter(true);
    await nextFrame();
    await waitForExitAnimations(letterSectionRef.current);

    onEnterDestination(BIRTHDAY_DESTINATION_URL);
  };

  const isIntroMounted = stage === 'intro';
  const isLetterOrDestination = stage === 'letter' || stage === 'destination';
  const isDestinationReady = stage === 'destination';

  return (
    <div
      className="gateway-frame"
      data-stage={stage}
      data-motion-paused={motionPaused ? 'true' : 'false'}
    >
      <div className="stage-indicator" aria-hidden="true">
        <span className="stage-indicator__line" />
        <span className="stage-indicator__label">{STAGE_NUMERAL[stage]}</span>
        <span className="stage-indicator__line" />
      </div>

      {/* Stage 1 — The introduction */}
      {isIntroMounted && (
        <section
          ref={introSectionRef}
          className="stage-panel stage-panel--intro"
          data-exiting={exitingIntro ? 'true' : 'false'}
          aria-labelledby="intro-heading"
        >
          <p className="chapter-kicker">21 &nbsp;·&nbsp; 22</p>

          <h1
            id="intro-heading"
            ref={introHeadingRef}
            tabIndex={-1}
            className="intro-heading"
          >
            <span className="intro-heading__lead">One year later...</span>
            <span className="intro-heading__main">
              And somehow, you&rsquo;re <span className="age-numeral">22</span> now.
            </span>
          </h1>

          <p className="intro-subtitle">
            Some things are worth celebrating more than once.
          </p>

          <div className="intro-cta">
            <button
              type="button"
              className="btn-celestial btn-celestial--intro"
              onClick={() => void handleOpenLetter()}
              disabled={exitingIntro}
            >
              <span>There&rsquo;s something waiting for you.</span>
              <span className="btn-celestial__glint" aria-hidden="true">
                ✦
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Stage 2 — The letter & Stage 3 — The destination */}
      {isLetterOrDestination && (
        <section
          ref={letterSectionRef}
          className="stage-panel stage-panel--letter"
          data-exiting={exitingLetter ? 'true' : 'false'}
          aria-labelledby="letter-heading"
        >
          <article className="letter-card">
            <div className="letter-card__ornament" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="letter-card__star" fill="none">
                <path
                  d="M12 2.5L13.85 9.15L20.5 11L13.85 12.85L12 19.5L10.15 12.85L3.5 11L10.15 9.15L12 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h1
              id="letter-heading"
              ref={letterHeadingRef}
              tabIndex={-1}
              className="letter-card__heading"
            >
              For Sama
            </h1>

            <div className="letter-card__rule" aria-hidden="true" />

            <p className="letter-card__body">
              <span className="letter-beat letter-beat--1">
                Last year, I made you something for 21.{' '}
              </span>
              <span className="letter-beat letter-beat--2">
                I couldn&rsquo;t let 22 pass without making another one.{' '}
              </span>
              <span className="letter-beat letter-beat--3">
                So, here&rsquo;s a little something for you.
              </span>
            </p>

            {/* Stage 3 — The destination */}
            <div
              className="destination-reveal"
              data-revealed={isDestinationReady ? 'true' : 'false'}
              hidden={!isDestinationReady}
            >
              <div className="destination-reveal__divider" aria-hidden="true">
                <span className="destination-reveal__dot" />
              </div>

              <a
                href={BIRTHDAY_DESTINATION_URL}
                className="btn-celestial btn-celestial--destination"
                onClick={(event) => void handleDestinationClick(event)}
              >
                <span>Take me to my birthday surprise</span>
                <span className="btn-celestial__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </article>

          <button
            type="button"
            className="return-trigger"
            onClick={() => void handleReturnToIntro()}
            disabled={exitingLetter || enteringBirthday}
          >
            ← Back to the beginning
          </button>
        </section>
      )}

      <p className="visually-hidden" aria-live="polite">
        {isDestinationReady ? 'Your birthday surprise link is ready.' : ''}
      </p>
    </div>
  );
}
