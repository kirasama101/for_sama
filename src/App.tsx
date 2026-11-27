import { useState } from 'react';
import Starfield from './components/Starfield';
import GatewayExperience from './components/GatewayExperience';

function App() {
  const [starsPaused, setStarsPaused] = useState(false);

  return (
    <div className="gateway-shell">
      <Starfield paused={starsPaused} />

      <header className="gateway-topbar">
        <button
          type="button"
          className="motion-toggle"
          onClick={() => setStarsPaused((prev) => !prev)}
        >
          <span className="motion-toggle-dot" aria-hidden="true" />
          <span>{starsPaused ? 'Resume sky' : 'Pause sky'}</span>
        </button>
      </header>

      <main className="gateway-main">
        <GatewayExperience />
      </main>
    </div>
  );
}

export default App;
