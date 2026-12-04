import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getVisiblePosts, postPath } from '../lib/blog';
import { person } from '../site';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getVisiblePosts();
  return rss({
    title: `${person.name}: Writing`,
    description: `Posts by ${person.name} on software engineering, startups and more.`,
    site: site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: postPath(post),
    })),
  });
};
