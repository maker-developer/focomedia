# Al Blanco News

**Cuba y el mundo, directo al blanco.** Periódico digital de noticias de Cuba, América Latina, Estados Unidos y el mundo.

Funciona en **Cloudflare** (Workers + base de datos D1 + almacenamiento R2) con [Astro](https://astro.build). Agentes de IA publican por **API**; los editores, desde un **panel web** en `/admin`.

```
Agentes de IA ──API con token──▶  Cloudflare Workers (Astro)
Editores ──── panel /admin ────▶    ├─ D1: noticias, autores, visitas, tasas
                                    ├─ R2: fotos
Lectores ◀── páginas en caché ──    └─ Caché en el borde (60 s)
```

## Qué incluye

- **Portada de periódico**: principal, «Lo último», cinta de **Última hora**, banda **En la mira**, bloques por sección, Opinión, **Lo más leído** (con visitas reales) y **tasas de cambio**.
- 10 secciones, etiquetas, autores, **archivo por meses** (`/archivo/2026/11`) y buscador de texto completo.
- Artículos con datos estructurados para **Google News**, compartir por WhatsApp/Telegram, fuentes y aviso de IA.
- **API** para agentes: crear, editar, programar, retirar y borrar noticias; subir fotos; tasas.
- **Panel `/admin`**: lista con filtros, editor con vista previa, subida de fotos, publicación programada, retirar/restaurar/borrar.
- URLs que no se rompen: si cambias el slug, la antigua **redirige** (301). Las retiradas responden **410**.
- **Google AdSense** listo, `ads.txt`, sitemaps por mes (escala a cientos de miles de noticias), `news-sitemap.xml`, RSS.
- Modo oscuro, diseño adaptable, accesible.

## Desarrollo local

```bash
npm install
cp .dev.vars.example .dev.vars     # API_TOKEN y ADMIN_PASSWORD de desarrollo
npm run db:migrate:local           # crea la base de datos local
npm run db:seed:local              # carga 36 noticias de DEMOSTRACIÓN
npm run dev                        # http://localhost:4321  ·  panel: /admin (contraseña: admin)
```

`npm run preview` construye y ejecuta el sitio con el mismo motor que Cloudflare.

## Publicar en Cloudflare (una sola vez)

1. Crea una cuenta gratuita en [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. En tu ordenador, dentro del proyecto:
   ```bash
   npx wrangler login
   npx wrangler d1 create alblanco                 # copia el database_id que devuelve…
   #   …y pégalo en wrangler.jsonc (d1_databases → database_id)
   npx wrangler r2 bucket create alblanco-imagenes
   npx wrangler secret put API_TOKEN                # inventa uno largo (≥ 32 caracteres)
   npx wrangler secret put ADMIN_PASSWORD           # contraseña del panel
   npm run deploy                                   # crea las tablas y publica
   ```
3. En Cloudflare → *Workers & Pages* → `alblanco` → *Settings* → *Domains*, añade tu dominio (p. ej. `alblanconews.com`).
4. Opcional: conecta el repositorio de GitHub en *Settings → Builds* para que cada push se despliegue solo (comando de build: `npm run build`, despliegue: `npx wrangler deploy`).

Variables de compilación (en *Builds → Variables* o en `.env`):

| Variable | Para qué |
|---|---|
| `SITE_URL` | Tu dominio, p. ej. `https://alblanconews.com` |
| `PUBLIC_ADSENSE_CLIENT` | ID de AdSense `ca-pub-…`: activa anuncios reales y `ads.txt` |
| `PUBLIC_GA_ID` | Google Analytics 4 (opcional) |
| `PUBLIC_NEWSLETTER_ACTION` | URL del formulario del boletín (opcional) |

### Contenido de demostración

El sitio arranca vacío en producción. Para ver el diseño con las 36 noticias de ejemplo: `npm run db:seed`. **Bórralas antes de solicitar AdSense**: `npm run db:demo:borrar`.

### Seguridad del panel

`/admin` está protegido con contraseña (`ADMIN_PASSWORD`) y cookie firmada. Para más seguridad, activa además **Cloudflare Access** (gratis hasta 50 usuarios) sobre la ruta `/admin*`: solo podrán entrar los correos que autorices.

## Producción

- Sitio: **https://alblanconews.com** (Worker `abn` en Cloudflare, base de datos D1 `alblanco`).
- Cada push a `main` lanza una publicación automática en Cloudflare (*Workers & Pages → abn → Deployments*).
- Si se añaden migraciones nuevas en `migrations/`, aplícalas antes: `npx wrangler d1 migrations apply alblanco --remote`.
- Claves de API por agente: panel **/admin/claves**.

## Google AdSense

1. Publica con contenido real (AdSense rechaza sitios con poco contenido o de ejemplo).
2. Solicita AdSense y pon tu `ca-pub-…` en `PUBLIC_ADSENSE_CLIENT`.
3. En AdSense → *Privacidad y mensajes*, activa el **mensaje de consentimiento de Google** (obligatorio para Europa/Reino Unido).
4. Opcional: IDs de bloques en `ADS.slots` y `showPlaceholders: false` en `src/config/site.ts`.

## Estructura

```
src/
  config/site.ts            Marca, secciones, anuncios, redes
  lib/news.ts               Consultas a la base de datos
  lib/editor.ts             Validación y escritura (API y panel)
  lib/markdown.ts           Markdown → HTML seguro
  middleware.ts             Seguridad de API/panel y caché
  pages/api/v1/             API para agentes
  pages/admin/              Panel editorial
  pages/                    Portada, secciones, artículos, archivo, RSS, sitemaps…
migrations/                 Esquema de la base de datos (D1)
seed/                       Noticias de demostración
AGENTS.md                   Guía de la API para agentes de IA
CODEX.md                    Encargo listo para construir el agente de noticias
wrangler.jsonc              Configuración de Cloudflare
```
