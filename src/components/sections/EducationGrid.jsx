import React from 'react';
import { EDUCATION_QUADRANTS } from '../../data/portfolioData.js';

export function EducationGrid({ numRef, numOrbRef }) {
  return (
    <section className="num" id="education" ref={numRef} aria-label="Education and Credentials">
      <div className="num-grid">
        <div className="num-orb" ref={numOrbRef} aria-hidden="true" />
        {EDUCATION_QUADRANTS.map((quad) => (
          <div key={quad.position} className={`call ${quad.position}`}>
            <span className="mono">{quad.eyebrow}</span>
            <strong>{quad.title}</strong>
            <p>{quad.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
