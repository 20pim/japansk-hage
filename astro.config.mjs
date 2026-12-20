// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: https://20pim.github.io/japansk-hage/
// Får siden eget domene senere: sett SITE_URL til domenet og BASE_PATH til '/'.
export default defineConfig({
  site: process.env.SITE_URL || 'https://20pim.github.io',
  base: process.env.BASE_PATH ?? '/japansk-hage',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
