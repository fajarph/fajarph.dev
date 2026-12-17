import React, { useState } from 'react';
import { PROFILE } from '../../data/portfolioData.js';
import { useLocalClock } from '../../hooks/useLocalClock.js';
import { GitHubIcon, LinkedInIcon, MailIcon } from '../ui/SocialLinks.jsx';

export function Footer({ footRef }) {
  const localClock = useLocalClock();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer className="foot" id="contact" ref={footRef}>
      <div className="foot-cta">
        <p className="mono eyebrow">{PROFILE.location}</p>
        <h2 className="sec-h">Let’s build reliable backend systems.</h2>
        <div className="cta-row">
          <a className="btn" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <button className="btn-ghost" type="button" onClick={handleCopyEmail}>
            {copied ? 'Copied!' : 'Copy email'}
          </button>
        </div>
      </div>

      <p className="word" aria-hidden="true">
        {PROFILE.wordmark}
      </p>

      <div className="legal mono">
        <span>
          © {PROFILE.year} {PROFILE.fullName} · <span className="mono">{localClock}</span>
        </span>
        <nav aria-label="Contact links">
          <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
            <GitHubIcon />
            GitHub
          </a>
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
            <LinkedInIcon />
            LinkedIn
          </a>
          <a href={`mailto:${PROFILE.email}`}>
            <MailIcon />
            Email
          </a>
          <a href={PROFILE.phoneHref}>{PROFILE.phoneDisplay}</a>
        </nav>
      </div>
    </footer>
  );
}
