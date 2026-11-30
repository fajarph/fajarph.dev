import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { githubActivityPlugin } from './scripts/github-plugin.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const login = env.GITHUB_LOGIN || 'fajarph';
  const token = env.GITHUB_TOKEN || process.env.GITHUB_TOKEN;

  return {
    plugins: [
      react(),
      // Serves /api/github/activity in `npm run dev` and `npm run preview`.
      // The token stays on the server; the client only receives public numbers.
      githubActivityPlugin({ token, login }),
    ],
    server: {
      port: 5173,
      open: true,
    },
  };
});
