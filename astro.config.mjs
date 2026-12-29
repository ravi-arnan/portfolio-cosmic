// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/* An empty blog stays out of the sitemap until the first post is published */
const blog = 'src/content/blog';
const hasPosts = readdirSync(blog, { recursive: true, encoding: 'utf8' }).some(
  (file) => file.endsWith('.md') && !/^draft:\s*true/m.test(readFileSync(`${blog}/${file}`, 'utf8'))
);

// https://astro.build/config
export default defineConfig({
  site: 'https://raviarnan.dev',
  integrations: [sitemap({ filter: (page) => hasPosts || !page.endsWith('/blog/') })],
  /* Photos in posts get phone and desktop sizes, whatever was uploaded */
  image: { layout: 'constrained' },
  markdown: { shikiConfig: { theme: 'github-light-high-contrast' } },
});
