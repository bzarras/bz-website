import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blogPosts'>;

export async function getVisiblePosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blogPosts', (post) => import.meta.env.DEV || !post.data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export const postPath = (post: BlogPost) => `/blog/${post.id}/`;

// Dates in frontmatter are parsed as UTC midnight, so format them in UTC to avoid
// showing the previous day in western time zones.
export function formatPostDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
