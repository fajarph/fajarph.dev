import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECT_LINEAGE, STACK_SOURCES } from '../../data/portfolioData.js';
import { GitHubHeatmap } from './GitHubHeatmap.jsx';

export function StackConsole() {
  const [activeRow, setActiveRow] = useState(0);
  const [touched, setTouched] = useState(false);
  const [svgViewBox, setSvgViewBox] = useState('0 0 100 100');
  const [paths, setPaths] = useState([]);

  const linRef = useRef(null);
  const srcRefs = useRef([]);
  const rowRefs = useRef([]);

  const drawLineage = useCallback(() => {
    const lin = linRef.current;
    if (!lin) return;
    const lr = lin.getBoundingClientRect();
    if (lr.width === 0 || lr.height === 0) return;

    setSvgViewBox(`0 0 ${lr.width} ${lr.height}`);
    const nextPaths = [];

    PROJECT_LINEAGE.forEach((spec, rIdx) => {
      const rowEl = rowRefs.current[rIdx];
      if (!rowEl) return;
      const rr = rowEl.getBoundingClientRect();
      const x2 = rr.left - lr.left;
      const y2 = rr.top + rr.height / 2 - lr.top;

      spec.weights.forEach((w) => {
        const srcEl = srcRefs.current[w.idx];
        if (!srcEl) return;
        const sr = srcEl.getBoundingClientRect();
        const x1 = sr.right - lr.left;
        const y1 = sr.top + sr.height / 2 - lr.top;
        const mx = (x1 + x2) / 2;

        nextPaths.push({
          key: `${spec.id}-${w.idx}`,
          row: rIdx,
          d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        });
      });
    });

    setPaths(nextPaths);
  }, []);

  useEffect(() => {
    drawLineage();
    window.addEventListener('resize', drawLineage);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawLineage);
    }
    return () => window.removeEventListener('resize', drawLineage);
  }, [drawLineage]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lin = linRef.current;
    if (!lin || reduce || touched || !('IntersectionObserver' in window)) return undefined;

    let timer = null;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          timer = setInterval(() => {
            setActiveRow((prev) => (prev + 1) % PROJECT_LINEAGE.length);
          }, 2400);
        }
      },
      { threshold: 0.3 }
    );
    io.observe(lin);

    return () => {
      io.disconnect();
      if (timer) clearInterval(timer);
    };
  }, [touched]);

  const handleEngage = (idx) => {
    if (!touched) setTouched(true);
    setActiveRow(idx);
  };

  const currentSpec = PROJECT_LINEAGE[activeRow] || PROJECT_LINEAGE[0];
  const activeSrcIndices = new Set(currentSpec.weights.map((w) => w.idx));
  const breakdownText = currentSpec.weights
    .map((w) => `${STACK_SOURCES[w.idx]?.name} ${w.pct}%`)
    .join(' · ');

  return (
    <section className="con" id="projects" aria-labelledby="con-title">
      <div className="con-wrap">
        <div className="sec-head">
          <p className="mono eyebrow">Architecture &amp; GitHub Activity</p>
          <h2 className="sec-h" id="con-title">
            Every build mapped to its stack
          </h2>
          <p className="sub">
            Inspect how each project connects to my backend, database, and frontend tools,
            alongside live GitHub activity for @fajarph.
          </p>
        </div>

        <div className="lin" ref={linRef}>
          <svg viewBox={svgViewBox} aria-hidden="true">
            {paths.map((p) => (
              <path key={p.key} d={p.d} className={p.row === activeRow ? 'on' : undefined} />
            ))}
          </svg>

          <ul className="srcs mono" aria-label="Technical Pillars">
            {STACK_SOURCES.map((src, idx) => (
              <li
                key={src.id}
                ref={(el) => {
                  srcRefs.current[idx] = el;
                }}
                className={activeSrcIndices.has(idx) ? 'on' : undefined}
                style={{ '--c': src.colorVar }}
              >
                <b />
                <strong>{src.name}</strong>
                <span>{src.code}</span>
              </li>
            ))}
          </ul>

          <ul className="rows" aria-label="Projects">
            {PROJECT_LINEAGE.map((row, idx) => (
              <li
                key={row.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                className={idx === activeRow ? 'on' : undefined}
                tabIndex={0}
                onMouseEnter={() => handleEngage(idx)}
                onFocus={() => handleEngage(idx)}
              >
                <span>{row.label}</span>
                <strong>{row.badge}</strong>
              </li>
            ))}
          </ul>
        </div>

        <p className="detail mono" aria-live={touched ? 'polite' : undefined}>
          {currentSpec.label} · <b>{currentSpec.badge}</b> = {breakdownText} · {currentSpec.period}
        </p>

        <GitHubHeatmap />
      </div>
    </section>
  );
}
