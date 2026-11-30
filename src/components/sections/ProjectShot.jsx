import React, { useState } from 'react';

/**
 * Project preview image with a graceful fallback.
 * Drop a real screenshot at the `preview` path and it is used automatically.
 */
export function ProjectShot({ project, eager = false }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="shot-media">
      <span className="shot-fallback" aria-hidden="true">
        <strong>{project.title}</strong>
        <small className="mono">Build preview</small>
      </span>
      {project.preview && !failed ? (
        <img
          src={project.preview}
          alt={`${project.title} — ${project.subtitle || 'project preview'}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}
