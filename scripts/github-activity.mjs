/**
 * GitHub activity fetcher — used by the Vite middleware and the build sync script.
 *
 * The token never reaches the browser: this module only runs in Node
 * (dev server / preview server / prebuild script).
 */
import { toWeeks } from '../src/lib/githubWeeks.js';

const GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';
const REST_ENDPOINT = 'https://api.github.com';
const PUBLIC_CALENDAR_ENDPOINT = 'https://github-contributions-api.jogruber.de/v4';

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const USER_META_QUERY = `
  query PortfolioUser($login: String!) {
    user(login: $login) {
      createdAt
    }
  }
`;

function mapRepos(nodes, login) {
  return (nodes || [])
    .filter((repo) => repo && !repo.isFork)
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name,
      description: repo.description || `Repository on github.com/${login}.`,
      language: repo.primaryLanguage?.name || repo.language || 'Code',
      badge: `★ ${repo.stargazerCount ?? repo.stargazers_count ?? 0}`,
      url: repo.html_url || repo.url,
    }));
}

async function fetchRepos(login) {
  const res = await fetch(
    `${REST_ENDPOINT}/users/${encodeURIComponent(login)}/repos?sort=pushed&per_page=10`,
    { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'fajarph-portfolio' } }
  );
  if (!res.ok) throw new Error(`GitHub REST ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('Unexpected repository payload');
  return mapRepos(data, login);
}

function buildPayload({ login, years, defaultYear, repos, source }) {
  return {
    login,
    source,
    generatedAt: new Date().toISOString(),
    defaultYear,
    years,
    repos: repos || [],
  };
}

function buildYear(calendar, year) {
  const days = [];
  for (const week of calendar.weeks || []) {
    for (const day of week.contributionDays || []) {
      if (!day.date || !day.date.startsWith(`${year}-`)) continue;
      days.push({
        date: day.date,
        count: day.contributionCount || 0,
        level: LEVELS[day.contributionLevel] ?? 0,
      });
    }
  }
  return {
    total: calendar.totalContributions || 0,
    weeks: toWeeks(days),
  };
}

/** One aliased contributionsCollection per year, plus the public repositories. */
function buildActivityQuery(years) {
  const calendars = years
    .map(
      (year) => `
        y${year}: contributionsCollection(
          from: "${year}-01-01T00:00:00Z"
          to: "${year}-12-31T23:59:59Z"
        ) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      `
    )
    .join('\n');

  return `
    query PortfolioYears($login: String!) {
      user(login: $login) {
        ${calendars}
        repositories(
          first: 8
          privacy: PUBLIC
          ownerAffiliations: OWNER
          orderBy: { field: PUSHED_AT, direction: DESC }
        ) {
          nodes {
            name
            description
            url
            stargazerCount
            isFork
            primaryLanguage {
              name
            }
          }
        }
      }
    }
  `;
}

async function graphqlRequest(token, query, variables) {
  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'fajarph-portfolio',
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const reason = json?.message || `HTTP ${res.status}`;
    throw new Error(`GitHub GraphQL failed: ${reason}`);
  }
  if (json?.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  if (!json?.data?.user) {
    throw new Error(`GitHub user "${variables.login}" not found`);
  }
  return json.data;
}

function yearRange(startYear, endYear) {
  const years = [];
  for (let year = startYear; year <= endYear; year++) years.push(year);
  return years;
}

/**
 * Authoritative path: GitHub GraphQL with a classic PAT (read:user scope).
 * One request returns a calendar per year from the account creation year
 * through the current year, including private contributions the token sees.
 */
export async function fetchGitHubActivity({ login, token }) {
  if (!token) throw new Error('Missing GitHub token');

  const meta = await graphqlRequest(token, USER_META_QUERY, { login });
  const createdAt = meta.user.createdAt;
  const currentYear = new Date().getUTCFullYear();
  const startYear = createdAt ? new Date(createdAt).getUTCFullYear() : currentYear;
  const years = yearRange(startYear, currentYear);

  const data = await graphqlRequest(token, buildActivityQuery(years), { login });
  const user = data.user;

  const yearsMap = {};
  for (const year of years) {
    const calendar = user[`y${year}`]?.contributionCalendar;
    if (!calendar) continue;
    yearsMap[String(year)] = buildYear(calendar, year);
  }

  const availableYears = Object.keys(yearsMap).sort();
  if (availableYears.length === 0) {
    throw new Error('GitHub returned no contribution calendars');
  }

  return buildPayload({
    login,
    years: yearsMap,
    defaultYear: String(currentYear in yearsMap ? currentYear : availableYears.at(-1)),
    repos: mapRepos(user.repositories?.nodes, login),
    source: 'github-graphql',
  });
}

async function fetchCreatedYear(login) {
  const res = await fetch(`${REST_ENDPOINT}/users/${encodeURIComponent(login)}`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'fajarph-portfolio' },
  });
  if (!res.ok) throw new Error(`GitHub REST ${res.status}`);
  const data = await res.json();
  if (!data?.created_at) throw new Error('Missing created_at');
  return new Date(data.created_at).getUTCFullYear();
}

async function fetchPublicYear(login, year) {
  const res = await fetch(
    `${PUBLIC_CALENDAR_ENDPOINT}/${encodeURIComponent(login)}?y=${year}`,
    { headers: { Accept: 'application/json', 'User-Agent': 'fajarph-portfolio' } }
  );
  if (!res.ok) throw new Error(`Public calendar ${year}: ${res.status}`);
  const data = await res.json();
  const days = (Array.isArray(data.contributions) ? data.contributions : []).map((day) => ({
    date: day.date,
    count: day.count || 0,
    level: typeof day.level === 'number' ? day.level : 0,
  }));
  if (days.length === 0) throw new Error(`Public calendar ${year} returned no days`);
  const total =
    Number(data.total?.[year] ?? data.total?.[String(year)]) ||
    days.reduce((sum, day) => sum + day.count, 0);
  return { total, weeks: toWeeks(days) };
}

/**
 * Tokenless path used only for the initial snapshot: public GitHub calendar
 * mirror + public REST repos. Good enough to seed the heatmap before a token
 * is configured; the token path above replaces it with GitHub's own numbers.
 */
export async function fetchPublicActivity(login) {
  const currentYear = new Date().getUTCFullYear();
  const createdYear = await fetchCreatedYear(login).catch(() => currentYear - 4);
  const years = yearRange(createdYear, currentYear);

  const results = await Promise.allSettled(
    years.map(async (year) => [String(year), await fetchPublicYear(login, year)])
  );

  const yearsMap = {};
  for (const result of results) {
    if (result.status === 'fulfilled') {
      const [year, calendar] = result.value;
      if (calendar.weeks.length > 0) yearsMap[year] = calendar;
    }
  }

  const availableYears = Object.keys(yearsMap).sort();
  if (availableYears.length === 0) {
    throw new Error('Public calendar returned no years');
  }

  const repos = await fetchRepos(login).catch(() => []);

  return buildPayload({
    login,
    years: yearsMap,
    defaultYear: String(currentYear in yearsMap ? currentYear : availableYears.at(-1)),
    repos,
    source: 'public-calendar',
  });
}
