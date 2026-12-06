# AGENTS.md

This file provides guidance to AI coding agents working with code in this repository.

## Overview

Ben Zarras's personal website: an [Astro](https://astro.build/) 7 static site styled with Tailwind CSS v4. Pages are rendered to HTML at build time (`output: 'static'`), and no client-side JavaScript is shipped apart from analytics: the Google Analytics tag and Vercel Web Analytics. It is deployed on Vercel (settings in `vercel.json`; Node version from `engines` in `package.json` and `.nvmrc`). It has a blog at `/blog/`.

## Commands

- `npm run dev`: Astro dev server at http://localhost:4321
- `npm run build`: type-check (`astro check`) and build to `dist/`
- `npm run preview`: serve the production build locally
- `npm test`: Vitest in watch mode. For a single run: `npx vitest run`.
- `npm run lint`: ESLint (flat config in `eslint.config.js`, with `eslint-plugin-astro`)

Tests live in `tests/`. `tests/build.ts` is a Vitest global setup that runs real production Astro builds, and the tests assert on the generated files. That way they check exactly what gets deployed, without depending on Astro's experimental Container API. There are two builds:

- `node_modules/.cache/test-dist/`: the site with `BLOG_POSTS_DIR` pointed at an empty directory, so it has no blog pages or Blog section.
- `node_modules/.cache/test-dist-with-posts/`: the same site with `BLOG_POSTS_DIR` pointed at generated fixture posts (22 published and one draft).

Neither build reads the real posts in `src/content/blog/`, so writing a post never changes what the tests see.

The setup forces `NODE_ENV=production`: Vitest sets it to `test`, which would make Astro build in development mode and include drafts.

## Architecture

- `src/content.config.ts` defines two content collections, both checked by Zod schemas:
  - `homePageSections`: Markdown files in `src/content/sections/`, with frontmatter `{ title, order, showRecentPosts? }`.
  - `blogPosts`: Markdown files in `src/content/blog/` (or `BLOG_POSTS_DIR`, used only by tests), with frontmatter `{ title, description, pubDate, updatedDate?, draft? }`. The file name is the post's URL slug.
- `src/pages/index.astro` loads the sections, sorts them by `order`, and renders each inside a `Section`. The section with `showRecentPosts: true` (`02-blog.md`, titled "Blog") also lists the five newest posts through `src/components/RecentPosts.astro`, and is left out entirely while there are no posts.
- `src/components/Section.astro` is one row: the title (an `<h2>`) in a left column and the rendered Markdown beside it. The columns stack below the `md` breakpoint (768px) and sit side by side at `md` and up, with a fixed 256px title column, a 768px max-width body, and an emerald divider (top border when stacked, right border side by side).
- `src/layouts/BaseLayout.astro` is the HTML shell: `<head>` metadata (title, description, canonical URL, Open Graph/Twitter tags, schema.org `Person` JSON-LD), favicon/manifest links, the Google Analytics snippet (kept `is:inline` so Astro doesn't bundle it), Vercel Web Analytics (the `<Analytics />` component from `@vercel/analytics`, at the end of `<body>`; Astro bundles its small script) and the global stylesheet. New pages should use it.

- The blog:
  - `src/lib/blog.ts` has the shared post helpers. `getVisiblePosts()` returns posts newest first, with drafts included only in `astro dev`. Every page, feed and listing must use it so drafts never reach production.
  - `src/layouts/BlogLayout.astro` is the single centered column (`max-w-2xl`), wrapping `BaseLayout`. Instead of a large page heading, it starts with a small URL-style breadcrumb, `benzarras.com / blog` (the domain comes from `site`). Each part links to its page, except `blog` on the first page of the post list, where it is the current page. The post list's own `<h1>` is visually hidden, and post titles in the list are regular weight, to match the rest of the site's plain, unbolded style.
  - `src/pages/blog/[...page].astro` is the paginated post list (20 per page: `/blog/`, `/blog/2/`, ...). It returns no paths when there are no posts, so no empty blog page is built.
  - `src/pages/blog/[slug].astro` is a post page. It sets `og:type` to `article`, `article:*` meta and `BlogPosting` JSON-LD through `BaseLayout`'s `ogType`, `article` and `structuredData` props. Its body uses the Tailwind Typography `prose` classes, with the plugin's added backticks around inline code and quotes around blockquotes turned off.
  - `src/pages/rss.xml.ts` is the RSS feed (`@astrojs/rss`). `BaseLayout` links it from every page.
- `src/site.ts` holds the facts shared by the metadata, the JSON-LD and `llms.txt` (title, description, job, profile links). Update it when the About section changes.
- SEO and agent discovery: `site` in `astro.config.mjs` (https://www.benzarras.com) drives absolute URLs. `@astrojs/sitemap` generates `sitemap-index.xml`; `src/pages/robots.txt.ts` allows all crawlers and links the sitemap; `src/pages/llms.txt.ts` serves the whole home page as Markdown (per llmstxt.org), built from the same content collection, with the Blog section as a list of post links. The page has a visually hidden `<h1>`.

To edit site copy, change the Markdown in `src/content/sections/`. Subheadings inside a section use `###` (an `<h3>`, rendered italic), because the section title is the `<h2>`.

Markdown is rendered by Sätteri, Astro's default processor, configured in `astro.config.mjs` with smart punctuation turned off, so quotes and apostrophes stay exactly as written.

Styling: Tailwind v4 is wired in through `@tailwindcss/vite` in `astro.config.mjs`; there is no `tailwind.config.js` or PostCSS config. `src/styles/global.css` starts with `@import "tailwindcss" source("..")`, which limits class scanning to `src/` (otherwise v4 scans every file in the repo, docs included). The same file loads `@tailwindcss/typography` with `@plugin`. Theme customization belongs there in an `@theme` block. Utility classes go in components. Rendered Markdown has no classes, so its styles are set by element. Links (`a`: emerald and underlined) are styled site-wide in the `@layer base` block. The home page's italic `h3` and inside-bulleted `ul` are scoped to `Section.astro` with arbitrary variants (`[&_h3]:italic`, ...) so they don't leak into blog posts, which use `prose`.

Static files in `public/` (favicon, icons, `manifest.json`) are copied to the build output as-is.

## Code conventions

- Prefer descriptive names over comments. Don't add comments that restate what the code already says; save them for the non-obvious *why*.
