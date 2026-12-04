import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { person, siteDescription } from '../site';

// A plain Markdown copy of the site for LLMs and agents, following https://llmstxt.org.
export const GET: APIRoute = async ({ site }) => {
  const sections = (await getCollection('homePageSections')).sort((a, b) => a.data.order - b.data.order);
  const body = [
    `# ${person.name}`,
    `> ${siteDescription}`,
    `Website: ${site}`,
    ...sections.map((section) => `## ${section.data.title}\n\n${section.body?.trim() ?? ''}`),
  ].join('\n\n');

  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
