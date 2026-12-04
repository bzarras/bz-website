# AGENTS.md

This file provides guidance to AI coding agents working with code in this repository.

## Overview

Ben Zarras's personal website: an [Astro](https://astro.build/) 7 static site styled with Tailwind CSS v4. Pages are rendered to HTML at build time (`output: 'static'`), and no client-side JavaScript is shipped apart from the Google Analytics tag. It is deployed on Vercel (settings in `vercel.json`; Node version from `engines` in `package.json` and `.nvmrc`). A blog is planned, so new content should follow the content-collection pattern below.

## Commands

- `npm run dev`: Astro dev server at http://localhost:4321
- `npm run build`: type-check (`astro check`) and build to `dist/`
- `npm run preview`: serve the production build locally
- `npm test`: Vitest in watch mode. For a single run: `npx vitest run`.
- `npm run lint`: ESLint (flat config in `eslint.config.js`, with `eslint-plugin-astro`)

Tests live in `tests/`. `tests/build.ts` is a Vitest global setup that runs a real Astro build into `node_modules/.cache/test-dist/`, and the tests assert on that generated HTML. That way they check exactly what gets deployed, without depending on Astro's experimental Container API.

## Architecture

- `src/content.config.ts` defines the `homePageSections` content collection: Markdown files in `src/content/sections/`, with frontmatter `{ title: string, order: number }` checked by a Zod schema.
- `src/pages/index.astro` loads the collection, sorts it by `order`, and renders each entry inside a `Section`.
- `src/components/Section.astro` is one row: the title (an `<h2>`) in a left column and the rendered Markdown beside it. The columns stack below the `md` breakpoint (768px) and sit side by side at `md` and up, with a fixed 256px title column, a 768px max-width body, and an emerald divider (top border when stacked, right border side by side).
- `src/layouts/BaseLayout.astro` is the HTML shell: `<head>` metadata (title, description, canonical URL, Open Graph/Twitter tags, schema.org `Person` JSON-LD), favicon/manifest links, the Google Analytics snippet (kept `is:inline` so Astro doesn't bundle it) and the global stylesheet. New pages should use it.

- `src/site.ts` holds the facts shared by the metadata, the JSON-LD and `llms.txt` (title, description, job, profile links). Update it when the About section changes.
- SEO and agent discovery: `site` in `astro.config.mjs` (https://www.benzarras.com) drives absolute URLs. `@astrojs/sitemap` generates `sitemap-index.xml`; `src/pages/robots.txt.ts` allows all crawlers and links the sitemap; `src/pages/llms.txt.ts` serves the whole home page as Markdown (per llmstxt.org), built from the same content collection. The page has a visually hidden `<h1>`.

To edit site copy, change the Markdown in `src/content/sections/`. Subheadings inside a section use `###` (an `<h3>`, rendered italic), because the section title is the `<h2>`.

Markdown is rendered by Sätteri, Astro's default processor, configured in `astro.config.mjs` with smart punctuation turned off, so quotes and apostrophes stay exactly as written.

Styling: Tailwind v4 is wired in through `@tailwindcss/vite` in `astro.config.mjs`; there is no `tailwind.config.js` or PostCSS config. `src/styles/global.css` starts with `@import "tailwindcss" source("..")`, which limits class scanning to `src/` (otherwise v4 scans every file in the repo, docs included). Theme customization belongs there in an `@theme` block. Utility classes go in components. Global element styles for the rendered Markdown (`h3`, `ul`, `a`) are set with `@apply` in the `@layer base` block of that file, because Markdown output has no classes.

Static files in `public/` (favicon, icons, `manifest.json`) are copied to the build output as-is.

## Code conventions

- Prefer descriptive names over comments. Don't add comments that restate what the code already says; save them for the non-obvious *why*.
