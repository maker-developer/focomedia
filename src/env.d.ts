/// <reference types="astro/client" />

declare const __BUILD_ID__: string;

interface Env {
  DB: D1Database;
  IMAGENES: R2Bucket;
  ASSETS: Fetcher;
  /** Generador de imágenes para compartir (Worker abn-og) */
  OG?: Fetcher;
  /** Clave secreta para la API de agentes (Authorization: Bearer <API_TOKEN>) */
  API_TOKEN?: string;
  /** Contraseña del panel /admin */
  ADMIN_PASSWORD?: string;
}

declare namespace App {
  interface Locals {
    /** Acceso a los servicios de Cloudflare (lo rellena el middleware) */
    cf: { env: Env; ctx: ExecutionContext };
    admin?: boolean;
    usuario?: import('./lib/permisos').Usuario;
    /** Nombre del agente autenticado en la API */
    agente?: string;
  }
}

interface ImportMetaEnv {
  readonly PUBLIC_ADSENSE_CLIENT?: string;
  readonly PUBLIC_GA_ID?: string;
  readonly PUBLIC_CF_BEACON?: string;
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION?: string;
  readonly PUBLIC_BING_SITE_VERIFICATION?: string;
  readonly PUBLIC_NEWSLETTER_ACTION?: string;
}
