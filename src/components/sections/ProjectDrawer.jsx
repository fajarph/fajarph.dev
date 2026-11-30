import React, { useEffect } from 'react';
import { PROFILE } from '../../data/portfolioData.js';
import { smoothScrollTo } from '../../hooks/useSmoothScroll.js';

export function ProjectDrawer({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const handleDiscuss = () => {
    onClose();
    requestAnimationFrame(() => {
      smoothScrollTo('#contact', { offset: -40, duration: 920 });
    });
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel" data-native-scroll>
        <div className="drawer-top">
          <div className="drawer-badges mono">
            <span className="proj-badge-featured">
              <i />
              {project.index} · {project.category}
            </span>
            <span className="proj-status">{project.status}</span>
          </div>

          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close architecture view"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-head">
          <h2 id="drawer-project-title">{project.title}</h2>
          <p className="drawer-subtitle">{project.subtitle}</p>
          <p className="drawer-role mono">
            {project.role} · {project.period}
          </p>
        </div>

        <div className="drawer-section">
          <h3 className="mono">Overview</h3>
          <p>{project.description}</p>
        </div>

        <div className="drawer-section">
          <h3 className="mono">System Architecture Layers</h3>
          <div className="drawer-arch-list">
            {project.architecture.map((tier) => (
              <div key={tier.layer} className="drawer-arch-card">
                <div className="drawer-arch-top mono">
                  <span>{tier.layer}</span>
                  <b>{tier.tech}</b>
                </div>
                <p>{tier.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="drawer-section">
          <h3 className="mono">Engineering Deliverables</h3>
          <ul className="proj-bullets">
            {project.highlights.map((item, idx) => (
              <li key={idx}>
                <span className="bullet-dot" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="drawer-section">
          <h3 className="mono">Stack &amp; Tooling</h3>
          <div className="proj-stack mono">
            {project.stack.map((tech) => (
              <span key={tech} className="stack-chip">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="drawer-actions">
          <a
            className="btn"
            href={project.repoUrl || PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub @{PROFILE.githubHandle}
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
          </a>
          <button type="button" className="btn-ghost" onClick={handleDiscuss}>
            Discuss This Build
          </button>
        </div>
      </div>
    </div>
  );
}
