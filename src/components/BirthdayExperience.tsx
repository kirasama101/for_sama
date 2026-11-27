import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

interface BirthdayExperienceProps {
  motionPaused: boolean;
  onReturnToGateway: () => void;
}

interface Milestone {
  year: string;
  shortYear: string;
  text: string;
}

const MILESTONES: Milestone[] = [
  {
    year: '2021',
    shortYear: '21',
    text: "The year we met — when I still didn't realize how much you would mean to me.",
  },
  {
    year: '2022',
    shortYear: '22',
    text: 'We were just getting to know each other, discovering little things that made me smile.',
  },
  {
    year: '2023',
    shortYear: '23',
    text: 'We grew up a little, but never apart.',
  },
  {
    year: '2024',
    shortYear: '24',
    text: 'We made it through everything. Closer. Together.',
  },
  {
    year: '2025',
    shortYear: '25',
    text: 'You became my calm, my chaos, and my favorite notification.',
  },
  {
    year: '2026',
    shortYear: '26',
    text: "One year later — you're 22 now, and still my favorite part of every year.",
  },
];

const LETTER_PARAGRAPHS = [
  'I could write pages, but none would match how I feel when I look at you.',
  "You're the brightest star in my sky, and no matter how cloudy the sky gets, you'll always shine through.",
  'Thank you for being there for me when I needed you.',
];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function BirthdayExperience({
  motionPaused,
  onReturnToGateway,
}: BirthdayExperienceProps) {
  const [revealedCards, setRevealedCards] = useState<Set<number>>(() => new Set());
  const [letterRevealed, setLetterRevealed] = useState(false);
  const [closingRevealed, setClosingRevealed] = useState(false);
  const [supportsViewTimeline, setSupportsViewTimeline] = useState(false);

  const heroHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const timelineSectionRef = useRef<HTMLElement | null>(null);
  const letterSectionRef = useRef<HTMLElement | null>(null);
  const closingSectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    document.title = 'Happy 22nd Birthday, Sama | For Sama';
    heroHeadingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const viewTimelineSupported =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    setSupportsViewTimeline(viewTimelineSupported);

    if (viewTimelineSupported || motionPaused || prefersReducedMotion()) {
      setRevealedCards(new Set(MILESTONES.map((_, index) => index)));
      setLetterRevealed(true);
      setClosingRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const cardIndexAttr = entry.target.getAttribute('data-milestone-index');
          if (cardIndexAttr !== null) {
            const idx = Number(cardIndexAttr);
            setRevealedCards((prev) => {
              if (prev.has(idx)) return prev;
              const next = new Set(prev);
              next.add(idx);
              return next;
            });
            observer.unobserve(entry.target);
            return;
          }

          if (entry.target === letterSectionRef.current) {
            setLetterRevealed(true);
            observer.unobserve(entry.target);
            return;
          }

          if (entry.target === closingSectionRef.current) {
            setClosingRevealed(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.18,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    cardRefs.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    if (letterSectionRef.current) observer.observe(letterSectionRef.current);
    if (closingSectionRef.current) observer.observe(closingSectionRef.current);

    return () => observer.disconnect();
  }, [motionPaused]);

  const scrollToSection = (section: HTMLElement | null) => {
    if (!section) return;
    const instant = motionPaused || prefersReducedMotion();
    section.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
    section.focus({ preventScroll: true });
  };

  const handleReplay = () => {
    const instant = motionPaused || prefersReducedMotion();
    window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
    heroHeadingRef.current?.focus({ preventScroll: true });
  };

  const handleReturnClick = (event: MouseEvent<HTMLAnchorElement>) => {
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
    onReturnToGateway();
  };

  return (
    <div
      className="bday-shell"
      data-motion-paused={motionPaused ? 'true' : 'false'}
      data-view-timeline={supportsViewTimeline ? 'true' : 'false'}
    >
      {/* Section 1 — Hero */}
      <section
        id="hero"
        tabIndex={-1}
        className="bday-section bday-hero"
        aria-labelledby="hero-heading"
      >
        <div className="bday-hero__inner">
          <div className="bday-ornament bday-enter" style={{ '--enter-delay': '40ms' } as CSSProperties} aria-hidden="true">
            <span className="bday-ornament__line" />
            <svg viewBox="0 0 24 24" className="bday-ornament__star" fill="none">
              <path
                d="M12 2.5L13.85 9.15L20.5 11L13.85 12.85L12 19.5L10.15 12.85L3.5 11L10.15 9.15L12 2.5Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
            <span className="bday-ornament__line" />
          </div>

          <p
            className="chapter-kicker bday-enter"
            style={{ '--enter-delay': '120ms' } as CSSProperties}
          >
            Twenty-Two &nbsp;·&nbsp; For Sama
          </p>

          <h1
            id="hero-heading"
            ref={heroHeadingRef}
            tabIndex={-1}
            className="bday-hero__name bday-enter"
            style={{ '--enter-delay': '220ms' } as CSSProperties}
          >
            Sama
          </h1>

          <p
            className="bday-hero__headline bday-enter"
            style={{ '--enter-delay': '340ms' } as CSSProperties}
          >
            Happy <span className="age-numeral">22nd</span> Birthday, my love
          </p>

          <p
            className="bday-hero__lead bday-enter"
            style={{ '--enter-delay': '460ms' } as CSSProperties}
          >
            Six years of laughter, chaos, and love — and I&rsquo;d still choose you every single day.
          </p>

          <div
            className="bday-hero__actions bday-enter"
            style={{ '--enter-delay': '580ms' } as CSSProperties}
          >
            <button
              type="button"
              className="btn-celestial btn-celestial--intro"
              onClick={() => scrollToSection(timelineSectionRef.current)}
            >
              <span>Scroll to relive us</span>
              <span className="btn-celestial__glint" aria-hidden="true">
                ✦
              </span>
            </button>
          </div>
        </div>

        <button
          type="button"
          className="scroll-cue"
          onClick={() => scrollToSection(timelineSectionRef.current)}
          aria-label="Scroll to our timeline"
        >
          <span className="scroll-cue__stem" aria-hidden="true" />
          <svg
            viewBox="0 0 24 24"
            className="scroll-cue__chevron"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 9.5L12 15.5L18 9.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </section>

      {/* Section 2 — Timeline */}
      <section
        id="timeline"
        ref={timelineSectionRef}
        tabIndex={-1}
        className="bday-section bday-timeline"
        aria-labelledby="timeline-heading"
      >
        <div className="bday-container">
          <header className="section-header">
            <p className="section-eyebrow">2021 — 2026</p>
            <h2 id="timeline-heading" className="section-title">
              Our Years Together
            </h2>
            <div className="letter-card__rule" aria-hidden="true" />
          </header>

          <ol className="timeline-list">
            {MILESTONES.map((milestone, index) => {
              const isRevealed = revealedCards.has(index);
              return (
                <li
                  key={milestone.year}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  data-milestone-index={index}
                  data-revealed={isRevealed ? 'true' : 'false'}
                  className="timeline-item"
                >
                  <div className="timeline-marker" aria-hidden="true">
                    <span className="timeline-marker__num">&rsquo;{milestone.shortYear}</span>
                  </div>

                  <article className="timeline-card">
                    <h3 className="timeline-card__year">{milestone.year}</h3>
                    <p className="timeline-card__text">{milestone.text}</p>
                  </article>
                </li>
              );
            })}
          </ol>

          <p className="timeline-coda">and to much more years together</p>
        </div>
      </section>

      {/* Section 3 — Personal Letter */}
      <section
        id="letter"
        ref={letterSectionRef}
        tabIndex={-1}
        className="bday-section bday-letter"
        aria-labelledby="bday-letter-heading"
      >
        <div className="bday-container bday-container--narrow">
          <article
            className="letter-card letter-card--bday"
            data-revealed={letterRevealed ? 'true' : 'false'}
          >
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

            <p className="section-eyebrow section-eyebrow--center">A letter for you</p>

            <h2 id="bday-letter-heading" className="letter-card__heading">
              For Sama
            </h2>

            <div className="letter-card__rule" aria-hidden="true" />

            <div className="bday-letter__prose">
              {LETTER_PARAGRAPHS.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <p className="bday-letter__signoff">Love you endlessly.</p>
          </article>
        </div>
      </section>

      {/* Section 4 — Closing */}
      <section
        id="closing"
        ref={closingSectionRef}
        tabIndex={-1}
        className="bday-section bday-closing"
        aria-labelledby="closing-heading"
      >
        <div
          className="bday-closing__inner"
          data-revealed={closingRevealed ? 'true' : 'false'}
        >
          <div className="closing-numeral-wrap" aria-hidden="true">
            <span className="closing-halo" />
            <span className="closing-numeral">22</span>
          </div>

          <h2 id="closing-heading" className="visually-hidden">
            Twenty-two
          </h2>

          <p className="closing-wish">
            To more adventures, more laughter, and a lifetime of &lsquo;us&rsquo;.
          </p>

          <p className="closing-signature">Happy 22nd, my forever person</p>

          <div className="closing-actions">
            <button
              type="button"
              onClick={handleReplay}
              className="btn-celestial btn-celestial--destination"
            >
              <span>Replay from the top</span>
              <span className="btn-celestial__glint" aria-hidden="true">
                ✦
              </span>
            </button>

            <a href="/" onClick={handleReturnClick} className="return-trigger">
              ← Back to the gateway
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
