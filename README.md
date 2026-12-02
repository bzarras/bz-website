# bz-website

Ben Zarras's personal website, built with [Astro](https://astro.build/) and Tailwind CSS, and deployed on [Vercel](https://vercel.com/). Every page is rendered to static HTML at build time, so the site ships no JavaScript of its own (only the Google Analytics tag).

## Requirements

Node 26 (see `.nvmrc`; run `nvm use`).

## Scripts

- `npm run dev`: run the dev server at http://localhost:4321
- `npm run build`: type-check (`astro check`) and build the static site into `dist/`
- `npm run preview`: serve the production build locally
- `npm test`: build the site and test the generated HTML with Vitest (watch mode locally; `npx vitest run` for a single run)
- `npm run lint`: run ESLint

## Editing content

Each section of the home page is a Markdown file in `src/content/sections/`. The frontmatter sets the section's `title` and its `order` on the page:

```md
---
title: Interests
order: 3
---

Outside of engineering and technology, I enjoy...
```

To add a section, add a new file with the next `order` number.

## Deployment

The site is hosted on Vercel, connected to this GitHub repo. Pushes to `main` deploy to production, and pull requests get preview deployments.

Build settings live in `vercel.json` (Astro framework preset, `npm run build`, output `dist/`), and the Node version comes from `engines` in `package.json`. The custom domain is configured under the Vercel project's Settings → Domains, with its DNS records managed at Porkbun.

## Ben's notes

### Styles
I am using Tailwind CSS v4 through its Vite plugin (configured in `astro.config.mjs`). There is no `tailwind.config.js`: customization goes in `src/styles/global.css` with `@theme`.

Resources:
- [Astro docs](https://docs.astro.build/)
- [Using Tailwind with Astro](https://tailwindcss.com/docs/installation/framework-guides/astro)
- [Video about grid layout](https://www.youtube.com/watch?v=_r2qB44o_Fs)
