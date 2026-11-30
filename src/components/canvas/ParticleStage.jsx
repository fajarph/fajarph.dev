import React from 'react';
import { PARTICLE_PILLARS } from '../../data/portfolioData.js';

export function ParticleStage({ canvasRef, tagRefs }) {
  return (
    <>
      <div className="glow" aria-hidden="true" />
      <canvas className="field" ref={canvasRef} aria-hidden="true" />
      <div className="tags" aria-hidden="true">
        {PARTICLE_PILLARS.map((pillar, idx) => (
          <p
            key={pillar.label}
            ref={(el) => {
              tagRefs.current[idx] = el;
            }}
            className="tag mono"
            style={{ '--c': pillar.colorVar }}
          >
            <b />
            {pillar.label} <span>{pillar.tag}</span>
          </p>
        ))}
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
