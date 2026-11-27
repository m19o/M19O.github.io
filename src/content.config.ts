import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { postSlug } from './lib/slug.js';

// Posts keep their Jekyll filenames and front matter, so writing a post works the same as before.
const list = z.union([z.string(), z.array(z.string())]).optional().nullable()
  // Like Jekyll: a plain string is a space-separated list ("Publications SecurityResearch" is two tags).
  .transform((v) => (v == null ? [] : Array.isArray(v) ? v.map(String) : String(v).split(/\s+/).filter(Boolean)));

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/posts',
    generateId: ({ entry }) => postSlug(entry.split('/').pop()),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    categories: list,
    tags: list,
    published: z.boolean().optional().default(true),
    pin: z.boolean().optional(),
    image: z.union([z.string(), z.object({ path: z.string(), alt: z.string().optional() })]).optional()
      .transform((v) => (typeof v === 'string' ? { path: v, alt: '' } : v)),
    media_subpath: z.string().optional(),
    mermaid: z.boolean().optional(),
  }).passthrough(),
});

export const collections = { posts };
