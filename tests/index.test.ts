import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import { outDir } from './build';

describe('home page', () => {
  let html: string;

  beforeAll(async () => {
    html = await readFile(join(outDir, 'index.html'), 'utf8');
  });

  test('renders every section, in order', () => {
    const titles = [...html.matchAll(/<section[^>]*><h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1].trim());
    expect(titles).toEqual(['About', 'Projects', 'Interests', 'Links']);
  });

  test('renders the Markdown bodies as HTML', () => {
    expect(html).toContain('<a href="https://github.com/bzarras">GitHub</a>');
    expect(html).toMatch(/<h3[^>]*>SeatGeek<\/h3>/);
  });

  test('keeps straight apostrophes as written', () => {
    expect(html).toContain("Hey! I'm Ben Zarras");
  });

  test('keeps the page metadata and analytics tag', () => {
    expect(html).toContain('<title>Ben Zarras: Software Engineer and Entrepreneur in Brooklyn</title>');
    expect(html).toMatch(/<meta name="description" content="Ben Zarras is a Brooklyn-based software engineer[^"]*">/);
    expect(html).toContain('googletagmanager.com/gtag/js?id=G-DZ66RVKZ9P');
  });

  test('has a single h1 naming the site owner', () => {
    expect([...html.matchAll(/<h1[^>]*>([^<]+)<\/h1>/g)].map((m) => m[1])).toEqual(['Ben Zarras']);
  });

  test('has a canonical URL and social preview tags', () => {
    expect(html).toContain('<link rel="canonical" href="https://www.benzarras.com/">');
    expect(html).toContain('<meta property="og:url" content="https://www.benzarras.com/">');
    expect(html).toContain('<meta property="og:image" content="https://www.benzarras.com/logo512.png">');
    expect(html).toContain('<meta name="twitter:card" content="summary">');
  });

  test('describes Ben as a schema.org Person', () => {
    const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1];
    const person = JSON.parse(json ?? '{}');
    expect(person).toMatchObject({ '@type': 'Person', name: 'Ben Zarras', url: 'https://www.benzarras.com/' });
    expect(person.sameAs).toContain('https://github.com/bzarras');
  });

  test('links agents to the Markdown version', () => {
    expect(html).toContain('<link rel="alternate" type="text/markdown" href="/llms.txt"');
  });

  test('loads Vercel Web Analytics', () => {
    expect(html).toContain('<vercel-analytics');
  });

  test('ships no client-side JavaScript beyond the analytics script', () => {
    const moduleScripts = [...html.matchAll(/<script[^>]+type="module"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(moduleScripts).toHaveLength(1);
    expect(moduleScripts[0]).toContain('vercel-analytics');
  });
});

describe('files for crawlers and agents', () => {
  const read = (path: string) => readFile(join(outDir, path), 'utf8');

  test('robots.txt allows everything and points to the sitemap', async () => {
    const robots = await read('robots.txt');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://www.benzarras.com/sitemap-index.xml');
  });

  test('the sitemap lists the home page', async () => {
    expect(await read('sitemap-0.xml')).toContain('<loc>https://www.benzarras.com/</loc>');
  });

  test('llms.txt has a summary and every section as Markdown', async () => {
    const llms = await read('llms.txt');
    expect(llms).toMatch(/^# Ben Zarras\n\n> Ben Zarras is/);
    const headings = [...llms.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(headings).toEqual(['About', 'Projects', 'Interests', 'Links']);
    expect(llms).toContain('[GitHub](https://github.com/bzarras)');
  });
});
