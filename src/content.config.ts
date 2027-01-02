import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // short = name in the project index, line = the one sentence on the home page
      short: z.string(),
      line: z.string(),
      summary: z.string(),
      // kind = the small label on the project card
      kind: z.string().optional(),
      // main = full project on the home page, small = one line under "Smaller things"
      size: z.enum(['main', 'small']),
      // order on the home page: the quant projects first, then the newest first
      order: z.number(),
      when: z.string().optional(),
      tools: z.string(),
      role: z.string().optional(),
      repo: z.string().url().optional(),
      site: z.string().url().optional(), // live site, linked instead of the repo in the short list
      image: image().optional(),
      imageAlt: z.string().optional(),
      // false = shown on the home page only, without a page of its own
      page: z.boolean().default(true),
    }),
});

export const collections = { work };
