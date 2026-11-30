import React from 'react';
import { PROFILE } from '../../data/portfolioData.js';

export function StatementSection({ stRef, wordRefs, wordData }) {
  return (
    <section className="st" ref={stRef} aria-label={`About ${PROFILE.fullName}`}>
      <div className="st-pin">
        <p className="st-text">
          {wordData.map((w, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && ' '}
              <span
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                className={w.highlight ? 'w hl' : 'w'}
              >
                {w.word}
              </span>
            </React.Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
