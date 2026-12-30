import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  // When a custom domain is added: change this and create public/CNAME.
  site: 'https://gabbebytes19.github.io',
  integrations: [mdx()],
});
