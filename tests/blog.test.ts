import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { outDir, publishedPostCount, withPostsOutDir } from './build';

const read = (dir: string, path: string) => readFile(join(dir, path), 'utf8');
const exists = (dir: string, path: string) =>
  access(join(dir, path)).then(
    () => true,
    () => false,
  );

describe('blog with no posts yet', () => {
  test('has no blog pages and no Blog section on the home page', async () => {
    expect(await exists(outDir, 'blog')).toBe(false);
    expect(await read(outDir, 'index.html')).not.toContain('>Blog</h2>');
  });

  test('still serves a valid, empty RSS feed', async () => {
    const rss = await read(outDir, 'rss.xml');
    expect(rss).toContain('<title>Ben Zarras: Blog</title>');
    expect(rss).not.toContain('<item>');
  });
});

describe('blog with posts', () => {
  const readBuilt = (path: string) => read(withPostsOutDir, path);

  test('the home page lists the five newest posts in a Blog section right after About', async () => {
    const html = await readBuilt('index.html');
    const sectionTitles = [...html.matchAll(/<section[^>]*><h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1].trim());
    expect(sectionTitles).toEqual(['About', 'Blog', 'Projects', 'Interests', 'Links']);

    const blogSection = html.slice(html.indexOf('>Blog</h2>'), html.indexOf('>Projects</h2>'));
    const linkedTitles = [...blogSection.matchAll(/<a href="\/blog\/post-\d+\/">([^<]+)<\/a>/g)].map((m) => m[1]);
    expect(linkedTitles).toEqual(['Post 22', 'Post 21', 'Post 20', 'Post 19', 'Post 18']);
    expect(blogSection).toContain('<a href="/blog/">All posts →</a>');
  });

  test('the blog index lists posts newest first, 20 per page', async () => {
    const firstPage = await readBuilt('blog/index.html');
    const firstPageTitles = [...firstPage.matchAll(/<h2[^>]*><a href="[^"]+">([^<]+)<\/a><\/h2>/g)].map((m) => m[1]);
    expect(firstPageTitles).toHaveLength(20);
    expect(firstPageTitles[0]).toBe('Post 22');
    expect(firstPage).toContain('Older posts →');

    const secondPage = await readBuilt('blog/2/index.html');
    expect([...secondPage.matchAll(/<h2[^>]*><a href="[^"]+">([^<]+)<\/a><\/h2>/g)].map((m) => m[1])).toEqual([
      'Post 2',
      'Post 1',
    ]);
    expect(secondPage).toContain('← Newer posts');
  });

  test('each post has its own page with the date and rendered Markdown', async () => {
    const html = await readBuilt('blog/post-22/index.html');
    expect(html).toContain('<title>Post 22 | Ben Zarras</title>');
    expect(html).toMatch(/<h1[^>]*>Post 22<\/h1>/);
    expect(html).toContain('<time datetime="2026-01-22T00:00:00.000Z">Jan 22, 2026</time>');
    expect(html).toContain('<time datetime="2026-02-15T00:00:00.000Z">Feb 15, 2026</time>');
    expect(html).toMatch(/<h2[^>]*>A section heading<\/h2>/);
    expect(html).toContain('<blockquote>');
    expect(html).toMatch(/<pre[^>]*><code/);
  });

  test('post pages describe themselves as articles for search and social previews', async () => {
    const html = await readBuilt('blog/post-22/index.html');
    expect(html).toContain('<link rel="canonical" href="https://www.benzarras.com/blog/post-22/">');
    expect(html).toContain('<meta property="og:type" content="article">');
    expect(html).toContain('<meta property="article:published_time" content="2026-01-22T00:00:00.000Z">');
    expect(html).not.toContain('profile:first_name');

    const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1];
    expect(JSON.parse(json ?? '{}')).toMatchObject({
      '@type': 'BlogPosting',
      headline: 'Post 22',
      datePublished: '2026-01-22T00:00:00.000Z',
      dateModified: '2026-02-15T00:00:00.000Z',
      author: { '@type': 'Person', name: 'Ben Zarras' },
    });
  });

  test('drafts are left out of every production page and feed', async () => {
    expect(await exists(withPostsOutDir, 'blog/unfinished')).toBe(false);
    for (const path of ['index.html', 'blog/index.html', 'rss.xml', 'llms.txt', 'sitemap-0.xml']) {
      expect(await readBuilt(path)).not.toContain('nfinished');
    }
  });

  test('the RSS feed has every published post with absolute links', async () => {
    const rss = await readBuilt('rss.xml');
    expect(rss.match(/<item>/g)).toHaveLength(publishedPostCount);
    expect(rss).toContain('<link>https://www.benzarras.com/blog/post-22/</link>');
  });

  test('the sitemap and llms.txt include the posts', async () => {
    const sitemap = await readBuilt('sitemap-0.xml');
    expect(sitemap).toContain('<loc>https://www.benzarras.com/blog/</loc>');
    expect(sitemap).toContain('<loc>https://www.benzarras.com/blog/post-22/</loc>');

    const llms = await readBuilt('llms.txt');
    expect(llms).toContain(
      '## Blog\n\n- [Post 22](https://www.benzarras.com/blog/post-22/) (Jan 22, 2026): Description of post 22.',
    );
  });

  test('blog pages start with a benzarras.com / blog breadcrumb', async () => {
    for (const path of ['blog/index.html', 'blog/2/index.html', 'blog/post-22/index.html']) {
      expect(await readBuilt(path)).toMatch(/<a href="\/"[^>]*>benzarras\.com<\/a>/);
    }
    expect(await readBuilt('blog/index.html')).toContain('<span aria-current="page">blog</span>');
    for (const path of ['blog/2/index.html', 'blog/post-22/index.html']) {
      expect(await readBuilt(path)).toContain('<a href="/blog/">blog</a>');
    }
  });

  test('every page links to the RSS feed', async () => {
    for (const path of ['index.html', 'blog/index.html', 'blog/post-22/index.html']) {
      expect(await readBuilt(path)).toContain('<link rel="alternate" type="application/rss+xml" href="/rss.xml"');
    }
  });
});
