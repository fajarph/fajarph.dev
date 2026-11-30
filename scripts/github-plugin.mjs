import { fetchGitHubActivity } from './github-activity.mjs';

const CACHE_TTL = 10 * 60 * 1000;

/**
 * Dev/preview-only endpoint that talks to GitHub with the server-side token.
 * Nothing here is bundled into the client build.
 */
export function githubActivityPlugin({ token, login = 'fajarph' }) {
  let cache = { at: 0, payload: null };
  let inflight = null;

  const serve = async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    if (!token) {
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          configured: false,
          message: 'GITHUB_TOKEN is not set in .env.local — using bundled snapshot.',
        })
      );
      return;
    }

    try {
      if (!cache.payload || Date.now() - cache.at > CACHE_TTL) {
        if (!inflight) {
          inflight = fetchGitHubActivity({ login, token })
            .then((payload) => {
              cache = { at: Date.now(), payload };
              return payload;
            })
            .finally(() => {
              inflight = null;
            });
        }
        await inflight;
      }
      res.statusCode = 200;
      res.end(JSON.stringify({ configured: true, ...cache.payload }));
    } catch (error) {
      res.statusCode = 502;
      res.end(JSON.stringify({ configured: true, error: String(error.message || error) }));
    }
  };

  return {
    name: 'fajarph-github-activity',
    configureServer(server) {
      server.middlewares.use('/api/github/activity', serve);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/github/activity', serve);
    },
  };
}
