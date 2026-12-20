// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Settes til det endelige domenet når siden får egen adresse.
  site: process.env.SITE_URL || 'https://japansk-hage.pages.dev',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
