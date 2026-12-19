import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

// Static site (contour A). No server runtime, no calls to third parties at run time.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://example.ru',
  output: 'static',
  integrations: [preact()],
  devToolbar: { enabled: false },
});
