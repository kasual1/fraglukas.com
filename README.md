# lukasmuehlenbeck.dev

Source for [lukasmuehlenbeck.dev](https://lukasmuehlenbeck.dev), a website about web development. It is built with [Astro](https://astro.build).

The site is fully static. Pages ship no client-side JavaScript by default, use system fonts, and the CSS is small enough to be inlined into the HTML.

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
│   └── favicon.svg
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
