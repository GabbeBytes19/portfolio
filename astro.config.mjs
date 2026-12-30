import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// Vercel sets this at build time: the custom domain if there is one, otherwise the .vercel.app address.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: host ? `https://${host}` : 'http://localhost:4321',
  integrations: [mdx()],
});
