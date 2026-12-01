# AGENTS.md

This file provides guidance to AI coding agents working with code in this repository.

## Overview

Ben Zarras's personal website: a single-page React 19 + TypeScript app built with Vite and styled with Tailwind CSS v4. It is deployed on Vercel (settings in `vercel.json`; Node version from `engines` in `package.json` and `.nvmrc`).

## Commands

- `npm run dev` (alias `npm start`): Vite dev server at http://localhost:3000
- `npm run build`: type-check (`tsc -b`) and production build to `dist/`
- `npm run preview`: serve the production build locally
- `npm test`: Vitest in watch mode. For a single run: `npx vitest run`. To run one file: `npx vitest run src/App.test.tsx`.
- `npm run lint`: ESLint (flat config in `eslint.config.js`)

Tests run in jsdom with Testing Library; `src/test/setup.ts` registers the jest-dom matchers, and Vitest globals (`test`, `expect`) are enabled.

## Architecture

The site is data-driven. Page content lives in TypeScript modules, not in JSX:

- `src/content/*.ts`: each file exports a `Content` object (`{ title, body }`, defined in `src/content/Content.ts`). `body` is a **Markdown** template string.
- `src/contentData.ts`: an ordered array of those content objects. The order of this array is the order of sections on the page.
- `src/Layout.tsx` maps over the array and renders one `ContentRow` per section.
- `src/ContentRow.tsx` renders the title in a left column and the body through `react-markdown`. The two columns stack on mobile and sit side by side at `md:` and up.

To edit site copy, change the Markdown in `src/content/`. To add a section, create a new content module and add it to `contentData.ts`.

Styling: Tailwind v4 is wired in through `@tailwindcss/vite`; there is no `tailwind.config.js` or PostCSS config. `src/index.css` starts with `@import "tailwindcss" source(".")`, which limits class scanning to `src/` (otherwise v4 scans every file in the repo, docs included), and any theme customization belongs there in an `@theme` block. Tailwind utility classes go in components. Global element styles for the Markdown output (`h2`, `ul`, `a`) are set with `@apply` in the `@layer base` block of `src/index.css`, because `react-markdown` emits plain elements without classes.

`index.html` (at the project root, as Vite requires) contains the page `<title>`, the Google Analytics (gtag) snippet, and the `<script type="module">` entry pointing at `src/index.tsx`. Static files in `public/` are copied to the build output as-is.
