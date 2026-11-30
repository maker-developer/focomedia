// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Cambia SITE_URL por tu dominio definitivo (p. ej. https://focomedia.com)
const SITE_URL = process.env.SITE_URL || 'https://focomedia.com';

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
  security: { checkOrigin: true },
});
