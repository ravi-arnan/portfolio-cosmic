// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://raviarnan.dev',
  integrations: [sitemap()],
  /* Photos in posts get phone and desktop sizes, whatever was uploaded */
  image: { layout: 'constrained' },
  markdown: { shikiConfig: { theme: 'github-light-high-contrast' } },
});
