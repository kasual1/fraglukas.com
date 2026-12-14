// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Used for canonical URLs and anything else that needs absolute links.
  site: 'https://lukasmuehlenbeck.dev',
  trailingSlash: 'never',
  build: {
    // about.html instead of about/index.html, so Cloudflare serves /about without a trailing slash
    format: 'file',
  },
});
