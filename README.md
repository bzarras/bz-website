# bz-website

Ben Zarras's personal website, built with React, TypeScript, Tailwind CSS and [Vite](https://vite.dev/), and deployed on [Vercel](https://vercel.com/).

## Requirements

Node 24 (see `.nvmrc`; run `nvm use`).

## Scripts

- `npm run dev` (or `npm start`): run the dev server at http://localhost:3000
- `npm run build`: type-check and build for production into `dist/`
- `npm run preview`: serve the production build locally
- `npm test`: run the tests with Vitest (watch mode locally; `npx vitest run` for a single run)
- `npm run lint`: run ESLint

## Deployment

The site deploys to Vercel. Build settings live in `vercel.json` (Vite framework preset, `npm run build`, output `dist/`), and the Node version comes from `engines` in `package.json`.

To set it up:
1. In Vercel, import the `bzarras/bz-website` GitHub repo. Pushes to `main` deploy to production, and pull requests get preview deployments.
2. If you're using a custom domain, add it under the project's Settings → Domains and update the DNS records at your registrar as Vercel instructs.
3. Once Vercel is serving the domain, delete the old AWS Amplify app so it stops building on every push.

## Ben's notes

### Styles
I am using Tailwind CSS v4 through its Vite plugin. There is no `tailwind.config.js`: configuration (if ever needed) goes in `src/index.css` with `@theme`.

Tailwind resources:
- [Using Tailwind with Vite](https://tailwindcss.com/docs/installation/using-vite)
- [Video about grid layout](https://www.youtube.com/watch?v=_r2qB44o_Fs)
