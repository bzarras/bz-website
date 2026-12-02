import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The sections of the home page, one Markdown file each in src/content/sections/.
const sections = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sections' }),
  schema: z.object({
    title: z.string(),
    // Sections render in ascending order.
    order: z.number().int(),
  }),
});

export const collections = { sections };
