import React from 'react';
import { MORE_PROJECTS } from '../../data/portfolioData.js';
import { ProjectShot } from './ProjectShot.jsx';

export function MoreBuilds({ onSelectProject }) {
  return (
    <section className="builds" id="builds" aria-labelledby="builds-title">
      <div className="builds-wrap">
        <div className="sec-head builds-head">
          <p className="mono eyebrow">More Builds · Public Repositories</p>
          <h2 className="sec-h" id="builds-title">
            Other projects, same data-first mindset
          </h2>
          <p className="sub">
            Open any build for the stack, deliverables, and the repository behind it.
          </p>
        </div>

        <div className="builds-grid">
          {MORE_PROJECTS.map((project) => (
            <article className="build-card" key={project.id}>
              <button
                type="button"
                className="build-shot"
                onClick={() => onSelectProject(project)}
                aria-label={`Open ${project.title} details`}
              >
                <span className="shot-chrome mono">
                  <span className="shot-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>{project.previewLabel || project.title}</span>
                </span>
                <ProjectShot project={project} />
              </button>

              <div className="build-copy">
                <div className="build-tags mono">
                  <span>{project.category}</span>
                  <span>{project.period}</span>
                </div>
                <h3>{project.title}</h3>
                <p>{project.subtitle}</p>
                <div className="build-foot mono">
                  <span>{project.stack.slice(0, 3).join(' · ')}</span>
                  <span className="build-open">Details ↗</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
