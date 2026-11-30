import React, { useState } from 'react';
import { PROFILE } from '../../data/portfolioData.js';
import { useGitHubActivity } from '../../hooks/useGitHubActivity.js';

const formatDay = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export function GitHubHeatmap() {
  const {
    years,
    selectedYear,
    selectYear,
    weeks,
    total,
    repos,
    source,
    generatedAt,
  } = useGitHubActivity(PROFILE.githubHandle);
  const [hoveredDay, setHoveredDay] = useState(null);

  const dayCount = weeks.reduce((sum, week) => sum + week.filter(Boolean).length, 0);
  const syncedLabel = generatedAt
    ? new Date(generatedAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      })
    : null;
  const metaTitle = [
    source === 'github-graphql'
      ? 'GitHub GraphQL calendar (includes private contributions the token can see)'
      : source === 'public-calendar'
        ? 'Public GitHub contribution calendar'
        : null,
    syncedLabel ? `synced ${syncedLabel}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleYear = (year) => {
    setHoveredDay(null);
    selectYear(year);
  };

  return (
    <div className="gh-block" aria-label={`GitHub Activity for ${PROFILE.githubHandle}`}>
      <div className="gh-top">
        <h3>GitHub Contribution Heatmap</h3>
        <div className="gh-meta mono">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={metaTitle}
          >
            @{PROFILE.githubHandle} ↗
          </a>
        </div>
      </div>

      {years.length > 0 ? (
        <div className="gh-summary">
          <p
            className="gh-total"
            aria-live="polite"
            aria-label={`${total} contributions in ${selectedYear}`}
          >
            <strong>{total.toLocaleString('en-US')}</strong>
            <span className="mono">contributions in {selectedYear}</span>
          </p>

          <div className="gh-years" role="group" aria-label="Select contribution year">
            {years.map((year) => (
              <button
                key={year}
                type="button"
                className={`gh-year mono${year === selectedYear ? ' on' : ''}`}
                aria-pressed={year === selectedYear}
                aria-label={`Show contributions in ${year}`}
                onClick={() => handleYear(year)}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {weeks.length === 0 ? (
        <p className="hm-empty mono">
          Contribution data is unavailable right now — open{' '}
          <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
            github.com/{PROFILE.githubHandle}
          </a>{' '}
          for the live calendar.
        </p>
      ) : (
        <div className="hm-scroll">
          <div
            className="hm-grid"
            role="img"
            aria-label={`${dayCount}-day GitHub contribution heatmap for ${PROFILE.githubHandle} in ${selectedYear}`}
            onMouseLeave={() => setHoveredDay(null)}
          >
            {weeks.map((week, weekIndex) =>
              week.map((day, dayIndex) =>
                day ? (
                  <div
                    key={day.date}
                    className="hm-cell"
                    data-lvl={String(day.level)}
                    title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDay(day.date)}`}
                    onMouseEnter={() => setHoveredDay(day)}
                  />
                ) : (
                  <div
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className="hm-cell is-empty"
                    aria-hidden="true"
                  />
                )
              )
            )}
          </div>
        </div>
      )}

      <div className="hm-foot mono">
        <span>
          {hoveredDay
            ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} · ${formatDay(hoveredDay.date)}`
            : 'Hover any cell to inspect daily contributions'}
        </span>
        <span className="hm-legend">
          Less
          <i style={{ background: '#0F172A' }} />
          <i style={{ background: '#1E3A8A' }} />
          <i style={{ background: '#1D4ED8' }} />
          <i style={{ background: '#2563EB' }} />
          <i style={{ background: '#60A5FA' }} />
          More
        </span>
      </div>

      <div className="repo-grid">
        {repos.map((repo) => (
          <a
            key={repo.name}
            className="repo-card"
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div>
              <strong>{repo.name}</strong>
              <p>{repo.description}</p>
            </div>
            <span className="repo-tags mono">
              <span>{repo.language}</span>
              <span>{repo.badge}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
