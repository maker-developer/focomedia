// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Cambia SITE_URL por tu dominio definitivo (p. ej. https://alblanconews.com)
const SITE_URL = process.env.SITE_URL || 'https://alblanconews.com';

export default defineConfig({
  site: SITE_URL,
  output: 'server',
  adapter: cloudflare({
    platformProxy: { enabled: true },
    imageService: 'passthrough',
  }),
  trailingSlash: 'never',
  build: { format: 'file' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  // La protección CSRF del panel se hace en src/middleware.ts (la API usa claves)
  security: { checkOrigin: false },
});
