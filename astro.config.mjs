// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://priyanshuverma.dev',

  // SSR so admin-published posts, projects and files go live instantly —
  // no rebuild step between hitting "Save" and the page updating.
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),

  // The site is stateless, so opt out of Astro sessions. Without this the
  // adapter demands a Cloudflare KV namespace binding at deploy time.
  session: false,

  vite: {
    plugins: [tailwindcss()],
  },

  build: {
    inlineStylesheets: 'auto',
  },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
});
