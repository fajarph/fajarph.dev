import React, { useEffect, useState } from 'react';
import { FEATURED_PROJECTS, PROFILE } from '../../data/portfolioData.js';

const FILTERS = ['All', 'Full-Stack', 'Backend', 'Frontend'];

export function ProjectsShowcase({ onInspectProject, highlightedProjectId }) {
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    if (highlightedProjectId) {
      setActiveFilter('All');
    }
  }, [highlightedProjectId]);

  const visibleProjects =
    activeFilter === 'All'
      ? FEATURED_PROJECTS
      : FEATURED_PROJECTS.filter((p) => p.category === activeFilter);

  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    e.currentTarget.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <section className="proj-sec" id="projects" aria-labelledby="proj-title">
      <div className="proj-wrap">
        <div className="proj-head">
          <div>
            <p className="mono eyebrow">Selected Builds · 2022 – 2026</p>
            <h2 className="sec-h" id="proj-title">
              Projects engineered for clean data flow
            </h2>
            <p className="sub">
              From full-stack systems and PostgreSQL REST services to interactive browser apps.
              Select any build to inspect its architecture layers.
            </p>
          </div>

          <div className="proj-filters" role="tablist" aria-label="Filter projects by domain">
            {FILTERS.map((filter) => {
              const count =
                filter === 'All'
                  ? FEATURED_PROJECTS.length
                  : FEATURED_PROJECTS.filter((p) => p.category === filter).length;
              const isOn = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isOn}
                  className={isOn ? 'filter-pill on' : 'filter-pill'}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  <span className="mono">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="proj-bento">
          {visibleProjects.map((project) => {
            const isFeatured = project.featured && activeFilter === 'All';
            const isHighlighted = highlightedProjectId === project.id;

            return (
              <article
                key={project.id}
                id={`project-card-${project.id}`}
                onMouseMove={handleCardPointerMove}
                className={[
                  'proj-card',
                  isFeatured ? 'is-featured' : 'is-secondary',
                  isHighlighted ? 'is-pulse' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className="proj-spotlight" aria-hidden="true" />

                {isFeatured ? (
                  <div className="proj-featured-grid">
                    <div className="proj-main">
                      <div className="proj-meta-row mono">
                        <span className="proj-badge-featured">
                          <i />
                          {project.index} · Flagship Build
                        </span>
                        <span className="proj-status">{project.status}</span>
                        <span className="proj-period">{project.period}</span>
                      </div>

                      <div className="proj-title-group">
                        <h3>{project.title}</h3>
                        <p className="proj-role mono">{project.role}</p>
                      </div>

                      <p className="proj-desc">{project.description}</p>

                      <ul className="proj-bullets">
                        {project.highlights.map((item, idx) => (
                          <li key={idx}>
                            <span className="bullet-dot" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="proj-stack mono" aria-label="Tech stack">
                        {project.stack.map((tech) => (
                          <span key={tech} className="stack-chip">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="proj-actions">
                        <button
                          type="button"
                          className="btn proj-btn-primary"
                          onClick={() => onInspectProject(project)}
                        >
                          Inspect Architecture
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path
                              d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>

                        <a
                          className="btn-ghost"
                          href={project.repoUrl || PROFILE.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          GitHub @{PROFILE.githubHandle}
                        </a>
                      </div>
                    </div>

                    <div className="proj-blueprint" aria-label="System architecture diagram">
                      <div className="bp-header mono">
                        <span>SYSTEM TOPOLOGY</span>
                        <span className="bp-live">
                          <i />
                          3-TIER FLOW
                        </span>
                      </div>

                      <div className="bp-nodes">
                        {project.diagramNodes.map((node, nIdx) => (
                          <React.Fragment key={node.label}>
                            <div
                              className="bp-node"
                              onClick={() => onInspectProject(project)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onInspectProject(project);
                                }
                              }}
                            >
                              <span className="bp-step mono">0{nIdx + 1}</span>
                              <strong>{node.label}</strong>
                              <span className="bp-meta mono">{node.meta}</span>
                            </div>
                            {nIdx < project.diagramNodes.length - 1 && (
                              <div className="bp-link" aria-hidden="true">
                                <span className="bp-pulse" />
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>

                      <div className="bp-footer mono">
                        <span>REST / JSON CONTRACT</span>
                        <span>RELATIONAL PERSISTENCE</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="proj-secondary-inner">
                    <div>
                      <div className="proj-meta-row mono">
                        <span className="proj-index">
                          {project.index} · {project.category}
                        </span>
                        <span className="proj-status">{project.status}</span>
                      </div>

                      <div className="proj-mini-schematic" aria-hidden="true">
                        {project.diagramNodes.map((node, nIdx) => (
                          <React.Fragment key={node.label}>
                            <div className="mini-node">
                              <strong>{node.label}</strong>
                              <span className="mono">{node.meta}</span>
                            </div>
                            {nIdx < project.diagramNodes.length - 1 && (
                              <span className="mini-arrow">→</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>

                      <div className="proj-title-group">
                        <h3>{project.title}</h3>
                        <p className="proj-role mono">
                          {project.role} · {project.period}
                        </p>
                      </div>

                      <p className="proj-desc">{project.description}</p>

                      <ul className="proj-bullets compact">
                        {project.highlights.map((item, idx) => (
                          <li key={idx}>
                            <span className="bullet-dot" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="proj-bottom">
                      <div className="proj-stack mono" aria-label="Tech stack">
                        {project.stack.map((tech) => (
                          <span key={tech} className="stack-chip">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="proj-card-foot">
                        <button
                          type="button"
                          className="proj-inspect-link"
                          onClick={() => onInspectProject(project)}
                        >
                          Inspect Architecture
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
                        </button>

                        <a
                          className="proj-gh-link mono"
                          href={project.repoUrl || PROFILE.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          GitHub ↗
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
