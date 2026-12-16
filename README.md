# fraglukas.com

Source for [fraglukas.com](https://fraglukas.com), the website of Lukas Mühlenbeck, a freelance senior web developer. It is built with [Astro](https://astro.build).

The site is fully static. The only client-side JavaScript is a small amount that opens the services menu and animates the logo (eyes that follow the cursor, glare on the glasses) and the home page's laptop, which opens and runs a terminal while scrolling. Pages use one self-hosted font (JetBrains Mono), and the CSS is small enough to be inlined into the HTML.

## Requirements

- Node.js `>=22.23.4` (see `.nvmrc`)
- npm

## Commands

All commands are run from the root of the project:

| Command           | Action                                                |
| :---------------- | :---------------------------------------------------- |
| `npm install`     | Install dependencies                                  |
| `npm run dev`     | Start the dev server at `http://localhost:4321`       |
| `npm run check`   | Type-check `.astro` and TypeScript files              |
| `npm run build`   | Type-check, then build the production site to `dist/` |
| `npm run preview` | Preview the production build locally                  |

## Project structure

```text
/
├── public/              # Static files served as-is (favicon, images, ...)
│   ├── _headers         # Cloudflare response headers (caching)
│   ├── apple-touch-icon.png  # Home screen icon on iPhone and iPad
│   ├── favicon.ico      # Browser tabs: 16, 32 and 48 pixels
│   ├── favicon.png      # Larger version, for example for search results
│   └── robots.txt       # Lets all crawlers index the whole site
├── src/
│   ├── layouts/         # Page shells: <html>, <head>, metadata
│   │   └── BaseLayout.astro
│   ├── pages/           # File-based routing: each file is a route
│   │   └── index.astro
│   └── styles/          # Global CSS, imported once by the layout
│       └── global.css
├── astro.config.mjs     # Astro configuration (site URL, integrations)
├── package.json
└── tsconfig.json        # Strict TypeScript, extends Astro's preset
```

Reusable UI goes in `src/components/` once it is needed. Styles that belong to a single page or component live in that file's `<style>` block, which Astro scopes automatically.

## Contact form

The form on `/kontakt` sends messages to [Formspree](https://formspree.io), which emails them on.
The form address is `contactFormEndpoint` in `src/site.ts`; recipients, spam filtering and
submission history are managed in the Formspree dashboard. A small script sends the form in the
background; without JavaScript the browser posts it and Formspree shows its own confirmation page.

## Deploy

Cloudflare, connected to this GitHub repository: build command `npm run build`, output
directory `dist`. Every push to `main` deploys to production; other branches get preview URLs.

- `public/_headers` is copied into the build. It lets browsers cache everything in `/_static/`
  (file names contain a content hash) for a year.
- Pages are built as `about.html` rather than `about/index.html`, with `trailingSlash: 'never'`,
  so Cloudflare serves them at `/about` without a trailing slash.
- The Node.js version for the build comes from `.nvmrc`.
