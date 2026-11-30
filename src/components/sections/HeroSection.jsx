import React, { useState } from 'react';
import { PROFILE } from '../../data/portfolioData.js';

function PortraitMedia() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(PROFILE.photoUrl) && !failed;

  return (
    <div className={`portrait-media${ready ? ' has-photo' : ''}`}>
      {showPhoto ? (
        <img
          src={PROFILE.photoUrl}
          alt={`${PROFILE.fullName} portrait`}
          decoding="async"
          onLoad={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      ) : null}

      <div className="portrait-fallback" aria-hidden="true">
        <strong>{PROFILE.initials}</strong>
        <span className="mono">Profile photo</span>
      </div>
    </div>
  );
}

export function HeroSection({ heroOrbRef, fieldOutRef, heldOutRef }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-inner">
        <div className="lead">
          <p className="mono eyebrow">{PROFILE.role}</p>
          <h1 id="hero-title">
            {PROFILE.firstName}
            <br />
            <em>{PROFILE.lastName}</em>
          </h1>
          <p className="sub">{PROFILE.summary}</p>
          <a
            className="btn"
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub @{PROFILE.githubHandle}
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
          <p className="meter mono">
            <span className="meter-gl" aria-hidden="true">
              Field <b ref={fieldOutRef}>0.12 T</b>
            </span>
            <span className="meter-gl" aria-hidden="true">
              Held <b ref={heldOutRef}>0 pts</b>
            </span>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          </p>
        </div>

        <div className="hero-profile">
          <figure className="portrait">
            <PortraitMedia />
          </figure>

          <a
            className="btn cv-btn"
            href={PROFILE.cvUrl}
            download={PROFILE.cvFileName}
            type="application/pdf"
          >
            Download CV
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M8 2.5v7M4.8 6.6 8 9.8l3.2-3.2M3 12.5h10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
      <div className="hero-orb" ref={heroOrbRef} aria-hidden="true" />
    </section>
  );
}
