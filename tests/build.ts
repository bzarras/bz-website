import { build } from 'astro';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cacheDir = join(root, 'node_modules/.cache');

// The tests check the real static output, exactly as Vercel will serve it. Both builds read
// fixture posts instead of src/content/blog/, so the results don't change as real posts are written.
export const outDir = join(cacheDir, 'test-dist');
const emptyPostsDir = join(cacheDir, 'test-blog-posts-empty');
export const withPostsOutDir = join(cacheDir, 'test-dist-with-posts');
const fixturePostsDir = join(cacheDir, 'test-blog-posts');

export const publishedPostCount = 22;

const formattingShowcase = `Opening paragraph with a [link](https://example.com) and some \`inline code\`.

## A section heading

Text under the heading.

### A smaller heading

- First item
- Second item

> A blockquote.

\`\`\`ts
const answer: number = 42;
\`\`\`
`;

function fixturePost(frontmatter: Record<string, string | boolean>, body = 'Body text.') {
  const yaml = Object.entries(frontmatter).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  return `---\n${yaml.join('\n')}\n---\n\n${body}\n`;
}

async function makeEmptyPostsDir() {
  await rm(emptyPostsDir, { recursive: true, force: true });
  await mkdir(emptyPostsDir, { recursive: true });
}

async function writeFixturePosts() {
  await rm(fixturePostsDir, { recursive: true, force: true });
  await mkdir(fixturePostsDir, { recursive: true });

  // post-01 is the oldest; post-22 is the newest and shows off the Markdown formatting.
  for (let n = 1; n <= publishedPostCount; n++) {
    const id = `post-${String(n).padStart(2, '0')}`;
    const isNewest = n === publishedPostCount;
    const pubDate = `2026-01-${String(n).padStart(2, '0')}`;
    await writeFile(
      join(fixturePostsDir, `${id}.md`),
      fixturePost(
        {
          title: `Post ${n}`,
          description: `Description of post ${n}.`,
          pubDate,
          ...(isNewest && { updatedDate: '2026-02-15' }),
        },
        isNewest ? formattingShowcase : undefined,
      ),
    );
  }
  await writeFile(
    join(fixturePostsDir, 'unfinished.md'),
    fixturePost({ title: 'Unfinished draft', description: 'Not ready yet.', pubDate: '2026-03-01', draft: true }),
  );
}

// Vitest sets NODE_ENV=test, which would make Astro treat these builds as development
// builds (and show drafts). Build exactly as `astro build` does in production.
async function buildForProduction(buildOutDir: string, postsDir: string) {
  process.env.NODE_ENV = 'production';
  process.env.BLOG_POSTS_DIR = postsDir;
  try {
    await build({ root, outDir: buildOutDir, mode: 'production', logLevel: 'error' });
  } finally {
    delete process.env.BLOG_POSTS_DIR;
  }
}

export default async function setup() {
  await makeEmptyPostsDir();
  await buildForProduction(outDir, emptyPostsDir);

  await writeFixturePosts();
  await buildForProduction(withPostsOutDir, fixturePostsDir);
}
