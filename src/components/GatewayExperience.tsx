import { useEffect, useRef, useState } from 'react';
import { BIRTHDAY_SURPRISE_URL } from '../config/destination';

type Stage = 'opening' | 'letter';

function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

async function waitForExitAnimations(element: HTMLElement | null): Promise<void> {
  if (!element) return;
  const animations = element.getAnimations();
  if (animations.length === 0) return;
  await Promise.race([
    Promise.allSettled(animations.map((animation) => animation.finished)),
    new Promise((resolve) => setTimeout(resolve, 900)),
  ]);
}

export default function GatewayExperience() {
  const [stage, setStage] = useState<Stage>('opening');
  const [closingStage, setClosingStage] = useState<Stage | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const openingRef = useRef<HTMLElement | null>(null);
  const letterRef = useRef<HTMLElement | null>(null);
  const openingHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const letterHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    document.title =
      stage === 'opening'
        ? 'One year later… | For Sama'
        : 'A note for 22 | For Sama';
  }, [stage]);

  const switchStage = async (nextStage: Stage) => {
    if (isTransitioning || stage === nextStage) return;

    const currentEl = stage === 'opening' ? openingRef.current : letterRef.current;
    setIsTransitioning(true);
    setClosingStage(stage);

    await nextPaint();
    await waitForExitAnimations(currentEl);

    setClosingStage(null);
    setStage(nextStage);
    setIsTransitioning(false);

    requestAnimationFrame(() => {
      const targetHeading =
        nextStage === 'letter'
          ? letterHeadingRef.current
          : openingHeadingRef.current;
      targetHeading?.focus({ preventScroll: true });
    });
  };

  const isOpeningVisible = stage === 'opening';
  const isLetterVisible = stage === 'letter';

  return (
    <div className="gateway-stage">
      {/* Chapter 1: Initial Screen */}
      <section
        ref={openingRef}
        className="chapter chapter--opening"
        hidden={!isOpeningVisible && closingStage !== 'opening'}
        data-closing={closingStage === 'opening' ? '' : undefined}
        aria-labelledby="opening-heading"
      >
        <div className="chapter-eyebrow" aria-hidden="true">
          <span className="eyebrow-line" />
          <span className="eyebrow-label">21 · 22</span>
          <span className="eyebrow-line" />
        </div>

        <h1
          id="opening-heading"
          ref={openingHeadingRef}
          tabIndex={-1}
          className="opening-title"
        >
          <span className="opening-line opening-line--lead">
            One year later...
          </span>
          <span className="opening-line opening-line--sub">
            And somehow, you&rsquo;re <span className="age-accent">22</span> now.
          </span>
        </h1>

        <p className="opening-secondary">
          Some things are worth celebrating more than once.
        </p>

        <div className="opening-action">
          <button
            type="button"
            className="gateway-button gateway-button--reveal"
            onClick={() => void switchStage('letter')}
            disabled={isTransitioning}
          >
            There&rsquo;s something waiting for you.
          </button>
        </div>
      </section>

      {/* Chapter 2: The Personal Letter */}
      <section
        ref={letterRef}
        className="chapter chapter--letter"
        hidden={!isLetterVisible && closingStage !== 'letter'}
        data-closing={closingStage === 'letter' ? '' : undefined}
        aria-labelledby="letter-heading"
      >
        <article className="letter-card">
          <header className="letter-header">
            <svg
              className="letter-star"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2.5L13.9 9.1L20.5 11L13.9 12.9L12 19.5L10.1 12.9L3.5 11L10.1 9.1L12 2.5Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
            <h1
              id="letter-heading"
              ref={letterHeadingRef}
              tabIndex={-1}
              className="letter-title"
            >
              For Sama
            </h1>
            <div className="letter-rule" aria-hidden="true" />
          </header>

          <div className="letter-body">
            <p className="letter-paragraph">
              Last year, I made you something for 21. I couldn&rsquo;t let 22
              pass without making another one. So, here&rsquo;s a little
              something for you.
            </p>
          </div>

          <footer className="letter-footer">
            <a
              href={BIRTHDAY_SURPRISE_URL}
              className="gateway-button gateway-button--primary"
            >
              <span>Take me to my birthday surprise</span>
              <span className="button-arrow" aria-hidden="true">
                →
              </span>
            </a>
          </footer>
        </article>

        <button
          type="button"
          className="back-link"
          onClick={() => void switchStage('opening')}
          disabled={isTransitioning}
        >
          ← Return to the beginning
        </button>
      </section>
    </div>
  );
}
