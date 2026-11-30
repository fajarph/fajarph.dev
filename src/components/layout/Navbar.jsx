import React from 'react';
import { PROFILE } from '../../data/portfolioData.js';
import { useUtcClock } from '../../hooks/useUtcClock.js';

export function Navbar() {
  const utcClock = useUtcClock();

  return (
    <header className="bar">
      <a className="logo" href="#" aria-label={`${PROFILE.fullName} home`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="0 4.712"
          />
          <circle cx="12" cy="12" r="2.8" fill="#3B82F6" />
        </svg>
        {PROFILE.brand}
      </a>

      <p className="status mono">
        <i />
        {PROFILE.availability} · <time>{utcClock}</time>
      </p>

      <a className="pill" href="#contact">
        Get in touch
      </a>
    </header>
  );
}
