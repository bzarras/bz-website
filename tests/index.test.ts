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
    expect(html).toContain('<title>Ben Zarras</title>');
    expect(html).toContain('<meta name="description" content="Hey there, this is the personal site of Ben Zarras">');
    expect(html).toContain('googletagmanager.com/gtag/js?id=G-DZ66RVKZ9P');
  });

  test('ships no client-side JavaScript bundle', () => {
    expect(html).not.toMatch(/<script[^>]+type="module"/);
  });
});
