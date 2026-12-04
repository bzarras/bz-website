import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { formatPostDate, getVisiblePosts, postPath } from '../lib/blog';
import { person, siteDescription } from '../site';

// A plain Markdown copy of the site for LLMs and agents, following https://llmstxt.org.
export const GET: APIRoute = async ({ site }) => {
  const posts = await getVisiblePosts();
  const postList = posts
    .map((post) => `- [${post.data.title}](${new URL(postPath(post), site)}) (${formatPostDate(post.data.pubDate)}): ${post.data.description}`)
    .join('\n');

  const sections = (await getCollection('homePageSections'))
    .filter((section) => !section.data.showRecentPosts || posts.length > 0)
    .sort((a, b) => a.data.order - b.data.order);
  const body = [
    `# ${person.name}`,
    `> ${siteDescription}`,
    `Website: ${site}`,
    ...sections.map((section) => {
      const sectionText = section.data.showRecentPosts ? postList : (section.body?.trim() ?? '');
      return `## ${section.data.title}\n\n${sectionText}`;
    }),
  ].join('\n\n');

  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
