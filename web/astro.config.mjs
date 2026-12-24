import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

const apiProxy = {
  '/api/v1': {
    target: process.env.BACKEND_API_PROXY_TARGET ?? 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
};

// Static site (contour A). No server runtime, no calls to third parties at run time.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://example.ru',
  output: 'static',
  integrations: [preact()],
  devToolbar: { enabled: false },
  vite: {
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
  },
});
