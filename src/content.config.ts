import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/* A post is `my-post.md`, or `my-post/index.md` with its photos beside it */
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: ['*.md', '*/index.md'] }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        summary: z.string().min(1),
        date: z.coerce.date(),
        cover: image().optional(),
        coverAlt: z.string().min(1).optional(),
        lang: z.enum(['en', 'id']).default('en'),
        draft: z.boolean().default(false),
      })
      .refine((post) => !post.cover || post.coverAlt, {
        message: 'A cover needs coverAlt, a short description of the photo',
        path: ['coverAlt'],
      }),
});

export const collections = { blog };
