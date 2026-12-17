import React from 'react';
import { PROJECTS } from '../../data/portfolioData.js';
import { ProjectShot } from './ProjectShot.jsx';

export function ExperienceOrbit({ howRef, howPinRef, howHeadRef, stepRefs, onSelectProject }) {
  const openProject = (project) => {
    if (onSelectProject) onSelectProject(project);
  };

  return (
    <section className="how" id="experience" ref={howRef} aria-labelledby="how-title">
      <div className="how-pin" ref={howPinRef}>
        <div className="how-head" ref={howHeadRef}>
          <p className="mono eyebrow">Project Experience</p>
          <h2 className="sec-h" id="how-title">
            Three builds. One data-first playbook.
          </h2>
          <p className="how-hint mono">Open any card for the full breakdown</p>
        </div>

        <ol className="steps">
          {PROJECTS.map((project, idx) => (
            <li
              key={project.id}
              ref={(el) => {
                stepRefs.current[idx] = el;
              }}
              className={`step${project.featured ? ' featured' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`Open ${project.title} project details`}
              onClick={() => openProject(project)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  openProject(project);
                }
              }}
            >
              <div className="step-media">
                <ProjectShot project={project} />
              </div>

              <div className="step-top mono">
                <span className="n">
                  {project.index} · {project.category}
                </span>
                <span className="step-status">{project.status}</span>
              </div>

              <h3>{project.title}</h3>
              <p className="role-sub mono">
                {project.role} · {project.period}
              </p>
              <p>{project.description}</p>

              <ul className="step-stack mono" aria-label={`${project.title} stack`}>
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              <span className="step-open mono">
                View details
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
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
