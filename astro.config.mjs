// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Static HTML output: every page is rendered at build time and served from Vercel's CDN.
  output: 'static',
  // The production URL, used for canonical links, Open Graph tags, the sitemap and robots.txt.
  site: 'https://www.benzarras.com',
  integrations: [sitemap()],
  markdown: {
    // Sätteri is Astro's default Markdown processor. Keep straight quotes and
    // apostrophes exactly as written instead of converting them to curly ones.
    processor: satteri({ features: { smartPunctuation: false } }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
