// @ts-check
import { defineConfig } from 'astro/config';

// Cambia SITE_URL por tu dominio definitivo (p. ej. https://focomedia.com)
const SITE_URL = process.env.SITE_URL || 'https://focomedia.com';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  build: { format: 'file' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  markdown: {
    shikiConfig: { theme: 'github-light' },
  },
});
