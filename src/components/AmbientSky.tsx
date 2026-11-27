import { useMemo, type CSSProperties } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
  duration: number;
  delay: number;
  tone: 'ivory' | 'lavender' | 'gold';
  sparkle: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  driftX: number;
  duration: number;
  delay: number;
  tone: 'lavender' | 'gold' | 'ivory';
}

interface AmbientSkyProps {
  paused: boolean;
}

/** Deterministic PRNG so celestial coordinates stay identical across renders. */
function seededUnit(seed: number): number {
  const raw = Math.sin(seed * 9301 + 49297) * 233280;
  return raw - Math.floor(raw);
}

export default function AmbientSky({ paused }: AmbientSkyProps) {
  const stars = useMemo<Star[]>(() => {
    const tones: Star['tone'][] = ['ivory', 'ivory', 'lavender', 'ivory', 'gold', 'lavender'];
    return Array.from({ length: 68 }, (_, index) => {
      const r1 = seededUnit(index + 11);
      const r2 = seededUnit(index + 107);
      const r3 = seededUnit(index + 223);
      const r4 = seededUnit(index + 349);
      const r5 = seededUnit(index + 467);

      const isBright = r3 > 0.86;
      return {
        id: index,
        x: Math.round(r1 * 960) / 10 + 2,
        y: Math.round(r2 * 960) / 10 + 2,
        size: isBright ? 2.6 : r3 > 0.45 ? 1.8 : 1.2,
        baseOpacity: isBright ? 0.72 : 0.25 + r4 * 0.48,
        duration: 5 + r5 * 6.5,
        delay: -(r3 * 7),
        tone: tones[index % tones.length],
        sparkle: index % 17 === 0,
      };
    });
  }, []);

  const particles = useMemo<Particle[]>(() => {
    const tones: Particle['tone'][] = ['lavender', 'gold', 'ivory'];
    return Array.from({ length: 12 }, (_, index) => {
      const r1 = seededUnit(index + 701);
      const r2 = seededUnit(index + 811);
      const r3 = seededUnit(index + 929);
      const r4 = seededUnit(index + 1031);

      return {
        id: index,
        x: 6 + r1 * 88,
        y: 10 + r2 * 82,
        size: 2.5 + r3 * 3.5,
        driftX: (r4 - 0.5) * 34,
        duration: 15 + r2 * 11,
        delay: -(r1 * 12),
        tone: tones[index % tones.length],
      };
    });
  }, []);

  return (
    <div
      className="ambient-sky"
      data-paused={paused ? 'true' : 'false'}
      aria-hidden="true"
    >
      <div className="sky-wash sky-wash--lavender" />
      <div className="sky-wash sky-wash--gold" />
      <div className="sky-wash sky-wash--horizon" />
      <div className="sky-vignette" />

      <svg
        className="constellation-arcs"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M110 640 C 310 470, 520 520, 740 310 C 890 170, 1020 150, 1140 90"
          stroke="url(#constellationGold)"
          strokeWidth="0.75"
          strokeDasharray="3 7"
        />
        <path
          d="M60 210 C 260 280, 440 160, 650 220 C 850 280, 990 480, 1150 560"
          stroke="url(#constellationLavender)"
          strokeWidth="0.75"
        />
        <defs>
          <linearGradient id="constellationGold" x1="110" y1="640" x2="1140" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#dfc07a" stopOpacity="0" />
            <stop offset="0.5" stopColor="#dfc07a" stopOpacity="0.28" />
            <stop offset="1" stopColor="#dfc07a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="constellationLavender" x1="60" y1="210" x2="1150" y2="560" gradientUnits="userSpaceOnUse">
            <stop stopColor="#c4b8e8" stopOpacity="0" />
            <stop offset="0.45" stopColor="#c4b8e8" stopOpacity="0.22" />
            <stop offset="1" stopColor="#c4b8e8" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {stars.map((star) => (
        <span
          key={star.id}
          className={`sky-star sky-star--${star.tone}${star.sparkle ? ' sky-star--glint' : ''}`}
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              '--star-size': `${star.size}px`,
              '--star-opacity': star.baseOpacity,
              '--star-duration': `${star.duration}s`,
              '--star-delay': `${star.delay}s`,
            } as CSSProperties
          }
        />
      ))}

      {particles.map((particle) => (
        <span
          key={particle.id}
          className={`sky-particle sky-particle--${particle.tone}`}
          style={
            {
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              '--particle-size': `${particle.size}px`,
              '--particle-drift-x': `${particle.driftX}px`,
              '--particle-duration': `${particle.duration}s`,
              '--particle-delay': `${particle.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
