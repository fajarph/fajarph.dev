import React, { useEffect, useRef } from 'react';
import { PROFILE } from '../../data/portfolioData.js';
import { ProjectShot } from './ProjectShot.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectModal({ project, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;

    const panel = panelRef.current;
    const previousFocus = document.activeElement;
    const bodyStyle = document.body.style;
    const previousOverflow = bodyStyle.overflow;
    const previousPadding = bodyStyle.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;

    bodyStyle.overflow = 'hidden';
    if (scrollbar > 0) bodyStyle.paddingRight = `${scrollbar}px`;

    panel?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;

      const items = Array.from(panel.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || active === panel)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      bodyStyle.overflow = previousOverflow;
      bodyStyle.paddingRight = previousPadding;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="project-modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="modal-head">
          <div className="modal-tagrow mono">
            <span className="modal-badge">
              <i aria-hidden="true" />
              {project.index} · {project.category}
            </span>
            <span className="modal-status">{project.status}</span>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close project details"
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
        </header>

        <div className="modal-body">
          <div className="modal-media">
            <div className="shot-frame">
              <div className="shot-chrome mono">
                <span className="shot-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>{project.previewLabel || project.title}</span>
              </div>
              <ProjectShot project={project} eager />
            </div>
          </div>

          <div className="modal-info">
            <h2 id="project-modal-title">{project.title}</h2>
            <p className="modal-sub">{project.subtitle}</p>
            <p className="modal-role mono">
              {project.role} · {project.period}
            </p>
            <p className="modal-desc">{project.description}</p>

            <h3 className="mono modal-label">Engineering highlights</h3>
            <ul className="modal-list">
              {project.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h3 className="mono modal-label">Stack</h3>
            <ul className="modal-stack mono">
              {project.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>

            <div className="modal-actions">
              {project.repoUrl ? (
                <a
                  className="btn"
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View repository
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
              ) : (
                <a
                  className="btn"
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
                    `Walkthrough request: ${project.title}`
                  )}`}
                >
                  Ask about this build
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
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
