// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Used for canonical URLs and anything else that needs absolute links.
  site: 'https://fraglukas.com',
  trailingSlash: 'never',
  integrations: [
    // Writes sitemap-index.xml and sitemap-0.xml; referenced from public/robots.txt.
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page),
    }),
  ],
  build: {
    // about.html instead of about/index.html, so Cloudflare serves /about without a trailing slash
    format: 'file',
    // Keep in step with public/_headers.
    assets: '_static',
  },
  // Downloaded at build time and served from our own domain, so visitors never contact a font CDN.
  fonts: [
    {
      name: 'JetBrains Mono',
      cssVariable: '--font-site',
      provider: fontProviders.fontsource(),
      // Variable font: one file covers every weight in this range.
      weights: ['100 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'Consolas', 'monospace'],
    },
  ],
});
