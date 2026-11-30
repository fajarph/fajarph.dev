import assert from 'node:assert/strict';
import test from 'node:test';
import { toWeeks } from '../src/lib/githubWeeks.js';
import { fetchGitHubActivity } from './github-activity.mjs';

test('pads a partial first week into a full Sunday-first column', () => {
  const week = toWeeks([
    { date: '2026-01-01', count: 2, level: 1 },
    { date: '2026-01-02', count: 5, level: 3 },
  ]);

  assert.equal(week.length, 1);
  assert.deepEqual(
    week[0].map((day) => (day ? day.date : null)),
    [null, null, null, null, '2026-01-01', '2026-01-02', null]
  );
});

test('keeps counts and levels aligned across weeks', () => {
  const weeks = toWeeks([
    { date: '2026-01-01', count: 2, level: 1 },
    { date: '2026-01-11', count: 9, level: 4 },
  ]);

  assert.equal(weeks.length, 3);
  assert.equal(weeks[2][0].date, '2026-01-11');
  assert.equal(weeks[2][0].count, 9);
  assert.equal(weeks[2][0].level, 4);
});

test('maps GraphQL contribution years and repositories into the snapshot shape', async () => {
  const currentYear = new Date().getUTCFullYear();
  const previousYear = currentYear - 1;

  const repoNodes = [
    {
      name: 'demo',
      description: null,
      url: 'https://github.com/fajarph/demo',
      stargazerCount: 7,
      isFork: false,
      primaryLanguage: { name: 'JavaScript' },
    },
    {
      name: 'forked',
      description: 'fork',
      url: 'https://github.com/fajarph/forked',
      stargazerCount: 0,
      isFork: true,
      primaryLanguage: null,
    },
  ];

  const realFetch = globalThis.fetch;
  let activityBody = null;

  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);

    if (body.query.includes('PortfolioUser')) {
      return {
        ok: true,
        json: async () => ({
          data: { user: { createdAt: `${previousYear}-06-01T00:00:00Z` } },
        }),
      };
    }

    activityBody = body;
    const aliases = [...body.query.matchAll(/y(\d{4}):/g)].map((match) => match[1]);
    const user = {};

    for (const year of aliases) {
      user[`y${year}`] =
        year === String(currentYear)
          ? {
              contributionCalendar: {
                totalContributions: 42,
                weeks: [
                  {
                    contributionDays: [
                      {
                        date: `${currentYear}-01-01`,
                        contributionCount: 2,
                        contributionLevel: 'FIRST_QUARTILE',
                      },
                    ],
                  },
                ],
              },
            }
          : { contributionCalendar: { totalContributions: 0, weeks: [] } };
    }

    user.repositories = { nodes: repoNodes };

    return { ok: true, json: async () => ({ data: { user } }) };
  };

  try {
    const result = await fetchGitHubActivity({ login: 'fajarph', token: 'ghp_test' });

    assert.equal(result.source, 'github-graphql');
    assert.equal(result.defaultYear, String(currentYear));
    assert.equal(result.years[String(currentYear)].total, 42);

    const days = result.years[String(currentYear)].weeks.flat().filter(Boolean);
    assert.equal(days.length, 1);
    assert.equal(days[0].date, `${currentYear}-01-01`);
    assert.equal(days[0].count, 2);
    assert.equal(days[0].level, 1);

    assert.equal(result.repos.length, 1);
    assert.deepEqual(result.repos[0], {
      name: 'demo',
      description: 'Repository on github.com/fajarph.',
      language: 'JavaScript',
      badge: '★ 7',
      url: 'https://github.com/fajarph/demo',
    });

    assert.equal(activityBody.variables.login, 'fajarph');
    assert.match(activityBody.query, new RegExp(`y${currentYear}:`));
    assert.match(activityBody.query, /contributionCalendar/);
  } finally {
    globalThis.fetch = realFetch;
  }
});
