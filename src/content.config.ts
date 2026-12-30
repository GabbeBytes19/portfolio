import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      // featured = large, project = medium, small = one row
      size: z.enum(['featured', 'project', 'small']),
      order: z.number(),
      when: z.string().optional(),
      tools: z.string(),
      role: z.string().optional(),
      repo: z.string().url().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      // false = shown on the home page only, without a page of its own
      page: z.boolean().default(true),
    }),
});

export const collections = { work };
