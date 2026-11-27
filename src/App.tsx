import { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import AmbientSky from './components/AmbientSky';
import GatewayExperience from './components/GatewayExperience';

export default function App() {
  const [motionPaused, setMotionPaused] = useState(false);
  const shouldLoadAnalytics =
    typeof window !== 'undefined' &&
    (window.location.hostname.endsWith('.vercel.app') ||
      import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS === 'true');

  return (
    <div className="app-shell">
      <AmbientSky paused={motionPaused} />

      <header className="top-bar">
        <span className="brand-mark" aria-hidden="true">
          For Sama
        </span>

        <button
          type="button"
          className="motion-toggle"
          onClick={() => setMotionPaused((prev) => !prev)}
        >
          <span className="motion-toggle__dot" data-paused={motionPaused ? 'true' : 'false'} aria-hidden="true" />
          <span>{motionPaused ? 'Resume sky motion' : 'Pause sky motion'}</span>
        </button>
      </header>

      <main className="main-stage">
        <GatewayExperience motionPaused={motionPaused} />
      </main>

      {shouldLoadAnalytics ? <Analytics /> : null}
    </div>
  );
}
