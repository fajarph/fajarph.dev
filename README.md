# Fajar Putra Herianto — Portfolio (React + Vite + WebGL)

Interactive developer portfolio built with **React 18**, **Vite**, and a custom **WebGL 1 8,000-particle physics engine**, styled in an Obsidian Black & Cobalt Blue palette.

## Stack

- React 18 + Vite 6
- Custom WebGL particle engine (no animation library)
- GitHub contribution data via GraphQL (server-side token) or a bundled snapshot
- Plain CSS tokens + layout (`src/styles/`)

## Project Structure

```text
fajarph-portfolio/
├── index.html
├── package.json
├── vite.config.js              # React plugin + GitHub activity middleware
├── .env.example                # GITHUB_TOKEN template (server-side only)
├── public/
│   ├── CV-Fajar-Putra-Herianto.pdf
│   ├── profile.jpg             # ← drop your portrait here (4:5)
│   └── projects/               # ← project covers/screenshots (16:10)
├── scripts/
│   ├── github-activity.mjs     # GitHub GraphQL + public fallback fetcher
│   ├── github-plugin.mjs       # dev/preview proxy for /api/github/activity
│   ├── sync-github.mjs         # writes src/data/github-snapshot.json
│   └── generate-project-previews.py
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── lib/
    │   └── githubWeeks.js      # Sunday-aligned 7-row contribution weeks
    ├── styles/
    │   ├── tokens.css          # Color tokens, typography & base resets
    │   └── layout.css          # Section layouts, animations & responsive breakpoints
    ├── data/
    │   ├── portfolioData.js    # Profile, projects, stack & education
    │   └── github-snapshot.json
    ├── hooks/
    │   ├── useParticleEngine.js
    │   ├── useGitHubActivity.js
    │   └── useLocalClock.js    # WIB clock for Navbar & Footer
    └── components/
        ├── canvas/             # ParticleStage
        ├── layout/             # Navbar, Footer
        ├── sections/
        │   ├── HeroSection.jsx      # copy + portrait + Download CV
        │   ├── StatementSection.jsx
        │   ├── ExperienceOrbit.jsx  # clickable project cards
        │   ├── ProjectModal.jsx     # project detail popup
        │   ├── MoreBuilds.jsx       # screenshot gallery
        │   ├── StackConsole.jsx
        │   ├── GitHubHeatmap.jsx
        │   └── EducationGrid.jsx
        └── ui/
            └── SocialLinks.jsx      # inline GitHub / Email / LinkedIn icons
```

## Quick Start

```bash
npm install
npm run dev
npm test
```

To build for production:

```bash
npm run build
npm run preview
```

## GitHub Contribution Heatmap

The heatmap must match the real GitHub contribution calendar. The repo already
contains a snapshot, so the site works out of the box. To make it authoritative
for your account:

1. Create a **classic personal access token** at <https://github.com/settings/tokens>.
   Scope: **`read:user`** only (no `repo`, no write scope).
2. Open `.env.local` (already created and git-ignored) and paste the token:

   ```env
   GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
   GITHUB_LOGIN=fajarph
   ```

3. Restart `npm run dev`. The heatmap now reads GitHub's own GraphQL calendar
   through `/api/github/activity`.

The snapshot stores one calendar per year since the account was created. The
year pills above the graph switch between them and the big total updates to
`N contributions in YYYY`, matching GitHub's year view. The default year is the
current calendar year.

The GraphQL total includes private contributions that the token can see, so it
can be higher than the public calendar shown to logged-out visitors. Set
`GITHUB_LOGIN` if the account name ever changes.

The token is **server-side only**. `vite.config.js` passes it to the dev/preview
middleware, and `scripts/sync-github.mjs` uses it during prebuild. It is never
bundled into the client — never rename it to `VITE_GITHUB_TOKEN`, because every
`VITE_*` value is shipped to the browser.

### Build / deploy

```bash
npm run sync:github    # refresh src/data/github-snapshot.json (needs token)
npm run build          # prebuild runs sync:github automatically
```

Static hosting cannot run the dev proxy, so the heatmap reads the snapshot that
was written at build time. Refresh it before each deploy (or whenever your
contributions change) with `npm run sync:github`. On hosts such as Vercel or
Netlify, set `GITHUB_TOKEN` as a build-time environment variable instead of
committing `.env.local`; `prebuild` reads it and bakes the snapshot. Without a
token, the prebuild step warns and keeps the existing snapshot instead of
failing the build.

Tokenless fallback: `npm run sync:github:public` seeds the snapshot from the
public GitHub calendar mirror. At runtime, if no snapshot and no token are
available, the hook falls back to that public calendar; it never invents random
contribution data.

## Portrait & Project Images

| Asset | Path | Ratio |
| --- | --- | --- |
| Portrait | `public/profile.jpg` | 4:5 |
| Project cover | `public/projects/<id>.jpg` | 16:10 (1200×750) |

The hero renders a monogram frame until `profile.jpg` exists, then swaps the
image in automatically. Project previews use the generated cover art in
`public/projects/`; replace any file with a real screenshot at the same path.
Regenerate the placeholder covers with:

```bash
python scripts/generate-project-previews.py
```

Project copy, stack, and repo links live in `PROJECTS` (orbit cards) and
`MORE_PROJECTS` (gallery) inside `src/data/portfolioData.js`.

## Loading screen

`index.html` contains a static boot screen (logo mark, wordmark, progress line,
and a mono status label) so it paints immediately — before the React bundle and
before the fonts are ready. It stays for at least 800 ms, waits for
`window.load` plus `document.fonts.ready` (with a 6 s safety cap), then fades
out over 600 ms.

While `html.is-booting` is set, the page is scroll-locked and the hero entrance
animation is paused, so the reveal plays as the overlay disappears. The loader
is removed from the DOM afterwards and respects `prefers-reduced-motion`. It
runs on every full page load, including refresh; internal anchor navigation does
not trigger it.

## UI Notes

- Colors, type, radii, and motion are defined in `src/styles/tokens.css` and the
  existing section rules in `src/styles/layout.css`. Keep new UI inside the same
  token vocabulary (Cobalt `--volt-hi`, 1px `--line` borders, mono labels).
- The Experience section is a sticky/scroll-driven orbit; its cards are measured
  by `useParticleEngine.js`, so large layout changes there should be re-checked
  on phone and desktop.
- The Navbar status line and the Footer legal line show the time in **WIB**
  (Asia/Jakarta, UTC+7), not UTC and not the visitor's timezone. It comes from
  `src/hooks/useLocalClock.js`, which formats with `Intl.DateTimeFormat` and an
  explicit `timeZone: 'Asia/Jakarta'`, then ticks every second.
- Contact links are not hardcoded in the components. They come from `PROFILE` in
  `src/data/portfolioData.js` (`githubUrl`, `linkedinUrl`, `email`).
  `src/components/ui/SocialLinks.jsx` renders them as inline SVG icons — GitHub,
  Email (`mailto:`) and LinkedIn — with no icon dependency. The hero uses the
  icon row; the footer uses the same icons with text labels.
