import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const homePageSections = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sections' }),
  schema: z.object({
    title: z.string(),
    order: z.number().int(),
    showRecentPosts: z.boolean().default(false),
  }),
});

// Tests point BLOG_POSTS_DIR at fixture posts so the blog pages can be checked
// before any real post exists.
const blogPosts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: process.env.BLOG_POSTS_DIR ?? './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { homePageSections, blogPosts };
