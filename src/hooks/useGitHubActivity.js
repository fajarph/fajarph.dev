import { useCallback, useEffect, useState } from 'react';
import { FALLBACK_REPOS } from '../data/portfolioData.js';
import { toWeeks } from '../lib/githubWeeks.js';
import SNAPSHOT from '../data/github-snapshot.json';

const PUBLIC_CALENDAR = (login, year) =>
  `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(login)}?y=${year}`;

/**
 * Accepts the current multi-year payload and the older flat snapshot shape.
 */
function normalizeYears(payload) {
  if (!payload) return null;

  if (payload.years && typeof payload.years === 'object') {
    const years = {};
    for (const [year, data] of Object.entries(payload.years)) {
      if (data && Array.isArray(data.weeks) && data.weeks.length > 0) {
        years[year] = { total: Number(data.total) || 0, weeks: data.weeks };
      }
    }
    return Object.keys(years).length > 0 ? years : null;
  }

  if (Array.isArray(payload.weeks) && payload.weeks.length > 0) {
    const year = String(
      payload.defaultYear ||
        new Date(payload.generatedAt || Date.now()).getUTCFullYear()
    );
    return { [year]: { total: Number(payload.total) || 0, weeks: payload.weeks } };
  }

  return null;
}

const SNAPSHOT_YEARS = normalizeYears(SNAPSHOT);
const SNAPSHOT_AUTHORITATIVE = Boolean(SNAPSHOT_YEARS) && SNAPSHOT.source === 'github-graphql';

function buildInitialState() {
  if (SNAPSHOT_YEARS) {
    const yearKeys = Object.keys(SNAPSHOT_YEARS).sort();
    return {
      years: SNAPSHOT_YEARS,
      defaultYear: String(SNAPSHOT.defaultYear || yearKeys.at(-1)),
      repos:
        Array.isArray(SNAPSHOT.repos) && SNAPSHOT.repos.length > 0
          ? SNAPSHOT.repos
          : FALLBACK_REPOS,
      source: SNAPSHOT.source || 'snapshot',
      generatedAt: SNAPSHOT.generatedAt || null,
      status: 'snapshot',
    };
  }
  return {
    years: {},
    defaultYear: null,
    repos: FALLBACK_REPOS,
    source: 'none',
    generatedAt: null,
    status: 'loading',
  };
}

function publicYearFromData(data, year) {
  const days = (Array.isArray(data.contributions) ? data.contributions : []).map((day) => ({
    date: day.date,
    count: day.count || 0,
    level: typeof day.level === 'number' ? day.level : 0,
  }));
  const weeks = toWeeks(days);
  if (weeks.length === 0) throw new Error(`Empty calendar ${year}`);
  const total =
    Number(data.total?.[year] ?? data.total?.[String(year)]) ||
    days.reduce((sum, day) => sum + day.count, 0);
  return { total, weeks };
}

async function fetchPublicYears(username) {
  const currentYear = new Date().getUTCFullYear();
  const years = [0, 1, 2, 3, 4].map((offset) => currentYear - offset);

  const results = await Promise.allSettled(
    years.map(async (year) => {
      const res = await fetch(PUBLIC_CALENDAR(username, year));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return [String(year), publicYearFromData(data, year)];
    })
  );

  const map = {};
  for (const result of results) {
    if (result.status === 'fulfilled') map[result.value[0]] = result.value[1];
  }
  return map;
}

export function useGitHubActivity(username = 'fajarph') {
  const [activity, setActivity] = useState(buildInitialState);
  const [selectedYear, setSelectedYear] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setActivity((prev) => ({
      ...prev,
      status: Object.keys(prev.years).length > 0 ? prev.status : 'loading',
    }));

    (async () => {
      /* 1 — Dev/preview proxy: GitHub GraphQL with the server-side token. */
      try {
        const res = await fetch('/api/github/activity', {
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const payload = await res.json();
          const years = normalizeYears(payload);
          if (payload?.configured === true && years) {
            if (cancelled) return;
            const yearKeys = Object.keys(years).sort();
            setActivity({
              years,
              defaultYear:
                payload.defaultYear && years[payload.defaultYear]
                  ? String(payload.defaultYear)
                  : yearKeys.at(-1),
              repos:
                Array.isArray(payload.repos) && payload.repos.length > 0
                  ? payload.repos
                  : buildInitialState().repos,
              source: payload.source || 'github-graphql',
              generatedAt: payload.generatedAt || null,
              status: 'live',
            });
            return;
          }
        }
      } catch {
        /* proxy unavailable on static hosting — fall through */
      }

      if (cancelled) return;

      /* 2 — A GitHub-baked snapshot is already authoritative; never downgrade it. */
      if (SNAPSHOT_AUTHORITATIVE) {
        setActivity((prev) => ({ ...prev, status: 'snapshot' }));
        return;
      }

      /* 3 — Public GitHub calendar mirror, live (no token shipped to the client). */
      try {
        const years = await fetchPublicYears(username);
        const yearKeys = Object.keys(years).sort();
        if (yearKeys.length === 0) throw new Error('No public years');
        if (cancelled) return;
        setActivity((prev) => ({
          ...prev,
          years,
          defaultYear: yearKeys.at(-1),
          source: 'public-calendar',
          generatedAt: new Date().toISOString(),
          status: 'live',
        }));
        return;
      } catch {
        /* keep snapshot / offline state */
      }

      if (cancelled) return;
      setActivity((prev) => ({
        ...prev,
        status: Object.keys(prev.years).length > 0 ? 'snapshot' : 'offline',
      }));
    })();

    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    if (activity.repos !== FALLBACK_REPOS) return undefined;
    let cancelled = false;

    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=6`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data) => {
        if (cancelled || !Array.isArray(data)) return;
        const publicRepos = data.filter((repo) => !repo.fork).slice(0, 6);
        if (publicRepos.length === 0) return;
        setActivity((prev) => ({
          ...prev,
          repos: publicRepos.map((repo) => ({
            name: repo.name,
            description: repo.description || `Repository on github.com/${username}.`,
            language: repo.language || 'Code',
            badge: `★ ${repo.stargazers_count || 0}`,
            url: repo.html_url,
          })),
        }));
      })
      .catch(() => {
        /* Keep FALLBACK_REPOS */
      });

    return () => {
      cancelled = true;
    };
  }, [activity.repos, username]);

  const yearKeys = Object.keys(activity.years).sort((a, b) => Number(b) - Number(a));
  const activeYear =
    selectedYear && activity.years[selectedYear] ? selectedYear : activity.defaultYear;
  const active = activeYear ? activity.years[activeYear] : null;
  const weeks = active?.weeks || [];
  const total = active?.total || 0;

  const selectYear = useCallback(
    (year) => {
      if (activity.years[year]) setSelectedYear(year);
    },
    [activity.years]
  );

  return {
    years: yearKeys,
    selectedYear: activeYear,
    selectYear,
    weeks,
    total,
    repos: activity.repos,
    status: activity.status,
    source: activity.source,
    generatedAt: activity.generatedAt,
  };
}
