import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  UNIVERSE_MEMORIES,
  type MemoryImage,
  type UniverseMemory,
} from '../config/universeMemories';
import './UniverseConstellation.css';

export interface UniverseConstellationProps {
  memories?: readonly UniverseMemory[];
  id?: string;
  motionPaused?: boolean;
}

interface StarCoordinate {
  x: number;
  y: number;
}

type StarArchetype = 'flare' | 'radiant' | 'pinpoint';

interface StarStyleProfile {
  archetype: StarArchetype;
  glyphSize: number;
  haloSize: number;
  glow: number;
  twinkleDuration: number;
  twinkleDelay: number;
}

const DESKTOP_VIEWBOX = { width: 1000, height: 620 } as const;
const MOBILE_VIEWBOX = { width: 420, height: 720 } as const;

/**
 * Hand-tuned organic sky coordinates for 22 stars in 4 constellation clusters.
 * Desktop (1000x620) and mobile (420x720) use dedicated layouts so every star
 * preserves generous spacing (>= 44x44 CSS px touch targets) with zero line crossings.
 */
const DESKTOP_COORDS: readonly StarCoordinate[] = [
  // Cluster 1 — Upper-left crescent (0..4)
  { x: 118, y: 178 },
  { x: 192, y: 114 },
  { x: 286, y: 148 },
  { x: 244, y: 246 },
  { x: 134, y: 294 },
  // Cluster 2 — Heartward lantern (5..10)
  { x: 210, y: 412 },
  { x: 312, y: 356 },
  { x: 428, y: 304 },
  { x: 492, y: 410 },
  { x: 398, y: 502 },
  { x: 282, y: 518 },
  // Cluster 3 — Upper-right crown (11..15)
  { x: 448, y: 132 },
  { x: 566, y: 98 },
  { x: 662, y: 176 },
  { x: 768, y: 112 },
  { x: 872, y: 172 },
  // Cluster 4 — Lower-right river (16..21)
  { x: 608, y: 326 },
  { x: 718, y: 286 },
  { x: 834, y: 318 },
  { x: 892, y: 434 },
  { x: 764, y: 488 },
  { x: 642, y: 456 },
];

const MOBILE_COORDS: readonly StarCoordinate[] = [
  // Cluster 1 — Top drift (0..4)
  { x: 78, y: 108 },
  { x: 168, y: 66 },
  { x: 268, y: 92 },
  { x: 224, y: 168 },
  { x: 116, y: 184 },
  // Cluster 2 — Upper-mid lantern (5..10)
  { x: 72, y: 276 },
  { x: 164, y: 248 },
  { x: 254, y: 278 },
  { x: 282, y: 366 },
  { x: 186, y: 392 },
  { x: 96, y: 358 },
  // Cluster 3 — Right descending arc (11..15)
  { x: 352, y: 134 },
  { x: 358, y: 224 },
  { x: 354, y: 324 },
  { x: 348, y: 434 },
  { x: 254, y: 466 },
  // Cluster 4 — Lower river (16..21)
  { x: 148, y: 474 },
  { x: 64, y: 536 },
  { x: 134, y: 628 },
  { x: 242, y: 654 },
  { x: 336, y: 616 },
  { x: 272, y: 548 },
];

interface ConstellationEdge {
  from: number;
  to: number;
  bridge?: boolean;
}

const CONSTELLATION_EDGES: readonly ConstellationEdge[] = [
  // Cluster 1
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 3, to: 4 },
  { from: 4, to: 0 },
  // Cluster 2
  { from: 5, to: 6 },
  { from: 6, to: 7 },
  { from: 7, to: 8 },
  { from: 8, to: 9 },
  { from: 9, to: 10 },
  { from: 10, to: 5 },
  { from: 7, to: 9 },
  // Cluster 3
  { from: 11, to: 12 },
  { from: 12, to: 13 },
  { from: 13, to: 14 },
  { from: 14, to: 15 },
  // Cluster 4
  { from: 16, to: 17 },
  { from: 17, to: 18 },
  { from: 18, to: 19 },
  { from: 19, to: 20 },
  { from: 20, to: 21 },
  { from: 21, to: 16 },
  // Subtle celestial bridges linking clusters
  { from: 2, to: 11, bridge: true },
  { from: 7, to: 13, bridge: true },
  { from: 8, to: 16, bridge: true },
];

const ANCHOR_STAR_INDICES = new Set([1, 7, 13, 19]);

function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 9301 + 49297) * 233280;
  return raw - Math.floor(raw);
}

function formatMemoryNumber(num: number): string {
  return String(num).padStart(2, '0');
}

function normalizeImage(image: UniverseMemory['image']): MemoryImage | null {
  if (!image) return null;
  if (typeof image === 'string') {
    return { src: image, alt: 'Memory photograph' };
  }
  return image;
}

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) {
    return cachedDisplayTransitionSupport;
  }
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).getPropertyValue('display');
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.CSS?.supports?.('overlay', 'auto')) &&
    canTransitionDisplay()
  );
}

interface StarButtonProps {
  index: number;
  totalCount: number;
  memory: UniverseMemory;
  coord: StarCoordinate;
  viewBoxWidth: number;
  viewBoxHeight: number;
  profile: StarStyleProfile;
  isSelected: boolean;
  isDimmed: boolean;
  isVisited: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
}

const ConstellationStarButton = memo(function ConstellationStarButton({
  index,
  totalCount,
  memory,
  coord,
  viewBoxWidth,
  viewBoxHeight,
  profile,
  isSelected,
  isDimmed,
  isVisited,
  onSelect,
  onHover,
}: StarButtonProps) {
  const leftPercent = (coord.x / viewBoxWidth) * 100;
  const topPercent = (coord.y / viewBoxHeight) * 100;

  const previewPlacement = topPercent < 22 ? 'below' : 'above';
  const previewAlign =
    leftPercent < 18 ? 'left' : leftPercent > 82 ? 'right' : 'center';

  const formattedNum = formatMemoryNumber(memory.number);
  const formattedTotal = formatMemoryNumber(totalCount);

  const starStyle = {
    '--glyph-size': `${profile.glyphSize}px`,
    '--halo-size': `${profile.haloSize}px`,
    '--star-glow': profile.glow,
    '--twinkle-duration': `${profile.twinkleDuration}s`,
    '--twinkle-delay': `${profile.twinkleDelay}s`,
  } as CSSProperties;

  return (
    <li
      className="universe-star-item"
      style={{
        left: `${leftPercent.toFixed(3)}%`,
        top: `${topPercent.toFixed(3)}%`,
      }}
    >
      <button
        type="button"
        className="constellation-star"
        style={starStyle}
        data-selected={isSelected ? 'true' : 'false'}
        data-dimmed={isDimmed ? 'true' : 'false'}
        data-visited={isVisited ? 'true' : 'false'}
        aria-haspopup="dialog"
        aria-label={`Memory ${formattedNum} of ${formattedTotal}: ${memory.title}${
          isVisited ? ' (discovered)' : ''
        }`}
        onClick={() => onSelect(index)}
        onMouseEnter={() => onHover(index)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(index)}
        onBlur={() => onHover(null)}
      >
        <span className="constellation-star__halo" aria-hidden="true" />
        {isVisited && (
          <span className="constellation-star__visited-ring" aria-hidden="true" />
        )}

        <svg
          className="constellation-star__glyph"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          {profile.archetype === 'flare' && (
            <>
              <path
                d="M16 3.5L17.9 14.1L28.5 16L17.9 17.9L16 28.5L14.1 17.9L3.5 16L14.1 14.1L16 3.5Z"
                fill="#FFF8EB"
                fillOpacity="0.94"
              />
              <circle cx="16" cy="16" r="3.1" fill="#FFFFFF" />
            </>
          )}
          {profile.archetype === 'radiant' && (
            <>
              <path
                d="M16 6.5L17.2 14.8L25.5 16L17.2 17.2L16 25.5L14.8 17.2L6.5 16L14.8 14.8L16 6.5Z"
                fill="#EDD296"
                fillOpacity="0.78"
              />
              <circle cx="16" cy="16" r="3.4" fill="#FFF8EB" />
            </>
          )}
          {profile.archetype === 'pinpoint' && (
            <>
              <circle cx="16" cy="16" r="5.6" fill="#EDD296" fillOpacity="0.28" />
              <circle cx="16" cy="16" r="3.1" fill="#FFF8EB" />
            </>
          )}
        </svg>

        <span
          className="constellation-star__preview"
          data-placement={previewPlacement}
          data-align={previewAlign}
          aria-hidden="true"
        >
          <span className="constellation-star__preview-num">{formattedNum}</span>
          <span className="constellation-star__preview-title">{memory.title}</span>
        </span>
      </button>
    </li>
  );
});

export default function UniverseConstellation({
  memories = UNIVERSE_MEMORIES,
  id = 'universe',
  motionPaused = false,
}: UniverseConstellationProps) {
  const [isMobileLayout, setIsMobileLayout] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 680px)').matches;
  });
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set());

  const skyRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closingRef = useRef(false);
  const parallaxFrameRef = useRef<number | null>(null);

  const headingId = useId();
  const dialogTitleId = useId();
  const dialogBodyId = useId();

  // Sync mobile/desktop coordinate layout with CSS breakpoint (680px)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(max-width: 680px)');
    setIsMobileLayout(mql.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobileLayout(event.matches);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const displayMemories = useMemo(() => memories.slice(0, 22), [memories]);

  const starProfiles = useMemo<StarStyleProfile[]>(() => {
    return displayMemories.map((_, index) => {
      const r1 = seededUnit(index * 17 + 31);
      const r2 = seededUnit(index * 29 + 73);
      const r3 = seededUnit(index * 43 + 113);

      const isAnchor = ANCHOR_STAR_INDICES.has(index);
      const archetype: StarArchetype = isAnchor
        ? 'flare'
        : r1 > 0.45
          ? 'radiant'
          : 'pinpoint';

      return {
        archetype,
        glyphSize: isAnchor ? 23 : archetype === 'radiant' ? 18 + r2 * 3 : 14 + r2 * 2,
        haloSize: isAnchor ? 34 : archetype === 'radiant' ? 25 + r2 * 5 : 20 + r2 * 4,
        glow: isAnchor ? 0.96 : 0.68 + r2 * 0.24,
        twinkleDuration: 4.8 + r3 * 3.8,
        twinkleDelay: -(r1 * 7.5),
      };
    });
  }, [displayMemories]);

  const backgroundDust = useMemo(() => {
    const viewBox = isMobileLayout ? MOBILE_VIEWBOX : DESKTOP_VIEWBOX;
    const dustStars = Array.from({ length: 40 }, (_, index) => {
      const rx = seededUnit(index * 19 + 401);
      const ry = seededUnit(index * 37 + 503);
      const rr = seededUnit(index * 53 + 607);
      return {
        id: index,
        cx: 18 + rx * (viewBox.width - 36),
        cy: 18 + ry * (viewBox.height - 36),
        r: 0.6 + rr * 0.85,
        opacity: 0.14 + rr * 0.26,
        ivory: index % 3 === 0,
      };
    });

    const motes = Array.from({ length: 7 }, (_, index) => {
      const rx = seededUnit(index * 23 + 809);
      const ry = seededUnit(index * 41 + 907);
      const rd = seededUnit(index * 61 + 1013);
      return {
        id: index,
        cx: 40 + rx * (viewBox.width - 80),
        cy: 40 + ry * (viewBox.height - 80),
        r: 1.4 + rd * 1.1,
        dx: (rx - 0.5) * 14,
        dy: -8 - rd * 10,
        duration: 13 + rd * 8,
        delay: -(rx * 9),
      };
    });

    return { dustStars, motes };
  }, [isMobileLayout]);

  const activeCoords = isMobileLayout ? MOBILE_COORDS : DESKTOP_COORDS;
  const viewBox = isMobileLayout ? MOBILE_VIEWBOX : DESKTOP_VIEWBOX;
  const focusIndex = selectedIndex ?? hoveredIndex;

  const closeTopLayer = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;

    closingRef.current = true;
    try {
      if (!supportsTopLayerExit()) {
        dialog.setAttribute('data-closing', '');
        const animations = dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
          await Promise.race([
            Promise.allSettled(animations.map((animation) => animation.finished)),
            new Promise((resolve) => setTimeout(resolve, 650)),
          ]);
        }
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
      }
      if (dialog.open) {
        dialog.close();
      }
    } finally {
      closingRef.current = false;
    }
  }, []);

  // Open native modal dialog when a star is selected
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedIndex !== null && !dialog.open) {
      dialog.removeAttribute('data-closing');
      dialog.showModal();
    }
  }, [selectedIndex]);

  // Wire dialog native close/cancel and Safari closedby light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.removeAttribute('data-closing');
      dialog.returnValue = '';
      closingRef.current = false;
      setSelectedIndex(null);
    };

    const handleCancel = (event: Event) => {
      event.preventDefault();
      void closeTopLayer();
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    let cleanupOutsideListeners: (() => void) | undefined;

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutsideDialog = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = isOutsideDialog(event);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pressedOutside && isOutsideDialog(event)) {
          void closeTopLayer();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupOutsideListeners = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      cleanupOutsideListeners?.();
    };
  }, [closeTopLayer]);

  useEffect(() => {
    return () => {
      if (parallaxFrameRef.current !== null) {
        cancelAnimationFrame(parallaxFrameRef.current);
      }
    };
  }, []);

  const handleSelectStar = useCallback((index: number) => {
    setSelectedIndex(index);
    setVisitedIndices((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  }, []);

  const handleHoverStar = useCallback((index: number | null) => {
    setHoveredIndex(index);
  }, []);

  const handleSkyPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      motionPaused ||
      event.pointerType !== 'mouse' ||
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const skyEl = skyRef.current;
    if (!skyEl) return;

    const rect = skyEl.getBoundingClientRect();
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;

    if (parallaxFrameRef.current !== null) {
      cancelAnimationFrame(parallaxFrameRef.current);
    }

    parallaxFrameRef.current = requestAnimationFrame(() => {
      skyEl.style.setProperty('--parallax-x', `${(-normX * 10).toFixed(2)}px`);
      skyEl.style.setProperty('--parallax-y', `${(-normY * 8).toFixed(2)}px`);
    });
  };

  const handleSkyPointerLeave = () => {
    const skyEl = skyRef.current;
    if (!skyEl) return;
    skyEl.style.setProperty('--parallax-x', '0px');
    skyEl.style.setProperty('--parallax-y', '0px');
  };

  const selectedMemory =
    selectedIndex !== null ? displayMemories[selectedIndex] ?? null : null;
  const selectedImage = selectedMemory ? normalizeImage(selectedMemory.image) : null;

  return (
    <section
      id={id}
      tabIndex={-1}
      className="bday-section universe-section"
      aria-labelledby={headingId}
      data-motion-paused={motionPaused ? 'true' : 'false'}
    >
      <header className="universe-header">
        <p className="section-eyebrow">Twenty-Two Stars</p>
        <h2 id={headingId} className="section-title">
          A universe of little things
        </h2>
        <p className="universe-subtitle">22 little pieces of us.</p>
        <p className="universe-instruction">
          Every star has a story. Tap one to discover it.
        </p>
      </header>

      <div className="universe-stage-wrap">
        <div
          ref={skyRef}
          className="universe-sky"
          onPointerMove={handleSkyPointerMove}
          onPointerLeave={handleSkyPointerLeave}
        >
          <div className="universe-sky__vignette" aria-hidden="true" />

          <svg
            className="universe-svg"
            viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
            preserveAspectRatio="xMidYMid meet"
            fill="none"
            aria-hidden="true"
          >
            {/* Distant dust & subtle drifting motes with fine-pointer parallax */}
            <g className="universe-parallax-layer">
              {backgroundDust.dustStars.map((dust) => (
                <circle
                  key={`dust-${dust.id}`}
                  className={`universe-dust-star${
                    dust.ivory ? ' universe-dust-star--ivory' : ''
                  }`}
                  cx={dust.cx}
                  cy={dust.cy}
                  r={dust.r}
                  opacity={dust.opacity}
                />
              ))}

              {backgroundDust.motes.map((mote) => (
                <circle
                  key={`mote-${mote.id}`}
                  className="universe-dust-mote"
                  cx={mote.cx}
                  cy={mote.cy}
                  r={mote.r}
                  opacity="0.22"
                  style={
                    {
                      '--mote-dx': `${mote.dx.toFixed(1)}px`,
                      '--mote-dy': `${mote.dy.toFixed(1)}px`,
                      '--mote-duration': `${mote.duration.toFixed(1)}s`,
                      '--mote-delay': `${mote.delay.toFixed(1)}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </g>

            {/* Constellation connecting lines */}
            <g>
              {CONSTELLATION_EDGES.map((edge) => {
                const start = activeCoords[edge.from];
                const end = activeCoords[edge.to];
                if (!start || !end) return null;

                const isHighlighted =
                  focusIndex !== null &&
                  (edge.from === focusIndex || edge.to === focusIndex);
                const isDimmed = focusIndex !== null && !isHighlighted;

                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    className={`constellation-line${
                      edge.bridge ? ' constellation-line--bridge' : ''
                    }`}
                    data-highlighted={isHighlighted ? 'true' : 'false'}
                    data-dimmed={isDimmed ? 'true' : 'false'}
                  />
                );
              })}
            </g>
          </svg>

          {/* 22 Interactive Memory Stars */}
          <ul
            className="universe-stars"
            role="list"
            aria-label="22 interactive memory stars"
          >
            {displayMemories.map((memory, index) => {
              const coord = activeCoords[index];
              if (!coord) return null;

              const isSelected = selectedIndex === index;
              const isDimmed = selectedIndex !== null && !isSelected;

              return (
                <ConstellationStarButton
                  key={memory.id}
                  index={index}
                  totalCount={displayMemories.length}
                  memory={memory}
                  coord={coord}
                  viewBoxWidth={viewBox.width}
                  viewBoxHeight={viewBox.height}
                  profile={starProfiles[index]}
                  isSelected={isSelected}
                  isDimmed={isDimmed}
                  isVisited={visitedIndices.has(index)}
                  onSelect={handleSelectStar}
                  onHover={handleHoverStar}
                />
              );
            })}
          </ul>
        </div>

        <p className="universe-whisper">
          {visitedIndices.size === 0
            ? 'Explore the sky in any order.'
            : `${visitedIndices.size} of ${displayMemories.length} stars discovered`}
        </p>
      </div>

      {/* Native top-layer memory card dialog */}
      <dialog
        ref={dialogRef}
        className="memory-dialog"
        aria-labelledby={dialogTitleId}
        aria-describedby={dialogBodyId}
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        {selectedMemory && (
          <div className="memory-dialog__surface">
            <button
              type="button"
              className="memory-dialog__close"
              onClick={() => void closeTopLayer()}
              aria-label="Close memory"
              autoFocus
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <p className="memory-dialog__eyebrow">
              <svg
                viewBox="0 0 24 24"
                className="memory-dialog__star-icon"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 2.5L13.85 9.15L20.5 11L13.85 12.85L12 19.5L10.15 12.85L3.5 11L10.15 9.15L12 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinejoin="round"
                />
              </svg>
              <span>
                {formatMemoryNumber(selectedMemory.number)} /{' '}
                {formatMemoryNumber(displayMemories.length)}
              </span>
            </p>

            <h1 id={dialogTitleId} className="memory-dialog__title">
              {selectedMemory.title}
            </h1>

            <div className="memory-dialog__rule" aria-hidden="true" />

            {selectedImage && (
              <figure className="memory-dialog__figure">
                <img
                  src={selectedImage.src}
                  alt={selectedImage.alt}
                  className="memory-dialog__image"
                  loading="lazy"
                />
                {selectedImage.caption && (
                  <figcaption className="memory-dialog__caption">
                    {selectedImage.caption}
                  </figcaption>
                )}
              </figure>
            )}

            <p id={dialogBodyId} className="memory-dialog__message">
              {selectedMemory.message}
            </p>

            <div className="memory-dialog__footer">
              <button
                type="button"
                className="memory-dialog__return"
                onClick={() => void closeTopLayer()}
              >
                Return to the sky
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
