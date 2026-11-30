/**
 * Pull real GitHub contribution data into src/data/github-snapshot.json.
 *
 *   GITHUB_TOKEN=ghp_... node scripts/sync-github.mjs   (authoritative GraphQL)
 *   node scripts/sync-github.mjs --public               (tokenless seed)
 *
 * Runs automatically before `npm run build` through the `prebuild` script.
 * Without a token the existing snapshot is kept and the build continues.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchGitHubActivity, fetchPublicActivity } from './github-activity.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SNAPSHOT = resolve(ROOT, 'src/data/github-snapshot.json');

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  const text = readFileSync(file, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

for (const file of ['.env.local', '.env', '.env.production.local', '.env.production']) {
  loadEnvFile(resolve(ROOT, file));
}

const login = process.env.GITHUB_LOGIN || 'fajarph';
const token = (process.env.GITHUB_TOKEN || '').trim();
const allowPublic = process.argv.includes('--public');

if (!token && !allowPublic) {
  const hasSnapshot = existsSync(SNAPSHOT);
  console.warn(
    `[github] GITHUB_TOKEN is not set — ${hasSnapshot ? 'keeping the existing' : 'no'} snapshot. ` +
      'Add GITHUB_TOKEN to .env.local (classic PAT, read:user) for live GitHub numbers.'
  );
  process.exit(0);
}

try {
  const payload = token
    ? await fetchGitHubActivity({ login, token })
    : await fetchPublicActivity(login);

  const yearKeys = Object.keys(payload.years || {}).sort();
  if (yearKeys.length === 0) throw new Error('No contribution years returned');

  const days = yearKeys.reduce(
    (total, year) =>
      total +
      payload.years[year].weeks.reduce(
        (acc, week) => acc + week.filter(Boolean).length,
        0
      ),
    0
  );

  const summary = yearKeys.map((year) => `${year}: ${payload.years[year].total}`).join(', ');

  writeFileSync(SNAPSHOT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `[github] Synced ${yearKeys.length} years (${summary}) across ${days} days ` +
      `(source: ${payload.source}) → src/data/github-snapshot.json`
  );
} catch (error) {
  console.warn(`[github] Sync failed: ${error.message}`);
  if (allowPublic) process.exit(1);
  const hasSnapshot = existsSync(SNAPSHOT);
  console.warn(
    hasSnapshot
      ? '[github] Keeping the existing snapshot; build continues.'
      : '[github] No snapshot available; the site will fall back to the public calendar API at runtime.'
  );
  process.exit(0);
}
