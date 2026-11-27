import { useMemo } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  tone: 'ivory' | 'lavender' | 'gold';
}

interface Mote {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

interface StarfieldProps {
  paused: boolean;
}

/** Deterministic pseudo-random generator so star coordinates stay stable across renders. */
function seededValue(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export default function Starfield({ paused }: StarfieldProps) {
  const stars = useMemo<Star[]>(() => {
    const tones: Star['tone'][] = ['ivory', 'ivory', 'ivory', 'lavender', 'gold'];
    return Array.from({ length: 54 }, (_, index) => {
      const r1 = seededValue(index + 1);
      const r2 = seededValue(index + 101);
      const r3 = seededValue(index + 211);
      const r4 = seededValue(index + 317);
      const r5 = seededValue(index + 419);

      return {
        id: index,
        x: Math.round(r1 * 980) / 10 + 1,
        y: Math.round(r2 * 980) / 10 + 1,
        size: r3 > 0.84 ? 2.5 : r3 > 0.45 ? 1.75 : 1.25,
        opacity: 0.28 + r4 * 0.52,
        duration: 5.5 + r5 * 6,
        delay: -(r3 * 6),
        tone: tones[index % tones.length],
      };
    });
  }, []);

  const motes = useMemo<Mote[]>(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const r1 = seededValue(index + 701);
      const r2 = seededValue(index + 809);
      const r3 = seededValue(index + 907);

      return {
        id: index,
        x: 10 + r1 * 80,
        y: 12 + r2 * 76,
        size: 3 + r3 * 2.5,
        duration: 14 + r2 * 10,
        delay: -(r1 * 8),
      };
    });
  }, []);

  return (
    <div
      className="starfield"
      data-paused={paused ? 'true' : 'false'}
      aria-hidden="true"
    >
      <div className="nebula nebula--lavender" />
      <div className="nebula nebula--gold" />
      <div className="horizon-vignette" />

      {stars.map((star) => (
        <span
          key={star.id}
          className={`star star--${star.tone}`}
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--star-base-opacity': star.opacity,
              '--star-duration': `${star.duration}s`,
              '--star-delay': `${star.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      {motes.map((mote) => (
        <span
          key={mote.id}
          className="ambient-mote"
          style={
            {
              left: `${mote.x}%`,
              top: `${mote.y}%`,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              '--mote-duration': `${mote.duration}s`,
              '--mote-delay': `${mote.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
