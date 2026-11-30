# Foco Media

**Cuba y el mundo, en foco.** Periódico digital de noticias de Cuba, América Latina, Estados Unidos y el mundo.

Construido con [Astro](https://astro.build): sitio estático, muy rápido, optimizado para SEO, Google News y Google AdSense. Las noticias son archivos Markdown, lo que permite que agentes de IA publiquen contenido simplemente añadiendo archivos al repositorio.

## Características

- Portada de periódico: noticia principal, "Lo último" en línea de tiempo, cinta de **Última hora**, banda **En foco**, bloques por sección, Opinión, **Lo más leído** y widget de **tasas de cambio**.
- 10 secciones con paginación, páginas de etiqueta, de autor y archivo completo (`/ultimas`).
- Página de artículo con barra de progreso, letra capital, citas destacadas, fuentes, aviso de transparencia IA, compartir en WhatsApp/Telegram/Facebook/X, relacionadas.
- **Modo oscuro** automático y manual.
- **Ilustraciones generativas**: las noticias sin foto reciben una portada ilustrada única con el color de su sección.
- **Google AdSense** listo: leaderboard, lateral, dentro del artículo, en el feed y billboard. `ads.txt` automático.
- **SEO**: datos estructurados `NewsArticle`, `BreadcrumbList`, `NewsMediaOrganization`, Open Graph/Twitter, `sitemap.xml`, `news-sitemap.xml` (Google News), `robots.txt`, RSS.
- Buscador interno, boletín, páginas legales (privacidad, cookies, aviso legal) requeridas por AdSense.
- 100 % responsive y accesible (navegación con teclado, contraste, `prefers-reduced-motion`).

## Empezar

```bash
npm install
npm run dev        # http://localhost:4321
```

## Publicar noticias

Lee **[AGENTS.md](./AGENTS.md)**: plantilla, reglas editoriales y cómo decide la portada. Atajo:

```bash
npm run nueva -- --seccion cuba --titulo "Título de la noticia"
```

> Las noticias incluidas son **de demostración** (`ejemplo: true`) y muestran un aviso. Bórralas cuando empieces a publicar contenido real: `src/content/noticias/2026/11/`.

## Configuración

Copia `.env.example` a `.env` (o define las variables en tu hosting):

| Variable | Para qué |
|---|---|
| `SITE_URL` | Tu dominio, p. ej. `https://focomedia.com` |
| `PUBLIC_ADSENSE_CLIENT` | Tu ID de AdSense `ca-pub-…`. Activa los anuncios reales y `ads.txt`. |
| `PUBLIC_GA_ID` | Google Analytics 4 (opcional) |
| `PUBLIC_NEWSLETTER_ACTION` | URL del formulario de tu servicio de boletín (opcional) |

Marca, secciones, redes sociales e IDs de bloques de anuncio: `src/config/site.ts`.

### Google AdSense — pasos

1. Publica el sitio en tu dominio con contenido real (AdSense rechaza sitios con poco contenido o contenido de ejemplo).
2. Solicita AdSense con tu dominio y pon tu `ca-pub-…` en `PUBLIC_ADSENSE_CLIENT`.
3. En AdSense → *Privacidad y mensajes*, activa el **mensaje de consentimiento (CMP) de Google** para visitantes de Europa/Reino Unido.
4. Opcional: crea bloques de anuncio y pega sus IDs en `ADS.slots` de `src/config/site.ts`. Si los dejas vacíos, funcionan como anuncios adaptables.
5. Cuando AdSense esté activo, pon `showPlaceholders: false` en `src/config/site.ts` para ocultar las cajas de muestra en lugares sin anuncio.

## Despliegue

Sitio 100 % estático (`dist/`). Recomendado: **Vercel**, **Netlify** o **Cloudflare Pages** (gratis), conectando este repositorio de GitHub:

- Comando de build: `npm run build`
- Carpeta de salida: `dist`
- Variables de entorno: las de la tabla anterior

Cada vez que un agente o una persona haga push de una noticia, el sitio se reconstruye solo (~1 min).

## Estructura

```
src/
  config/site.ts          Marca, secciones, anuncios, redes
  content.config.ts       Esquema validado de noticias y autores
  content/noticias/       Noticias (Markdown)
  content/autores/        Autores (JSON)
  data/indicadores.json   Tasas de cambio de la portada
  components/             Cabecera, tarjetas, anuncios, widgets…
  layouts/                Plantillas base
  pages/                  Portada, secciones, artículos, RSS, sitemaps…
public/                   Favicon, logo, imagen para redes
scripts/nueva-noticia.mjs Crea noticias desde plantilla
AGENTS.md                 Guía para agentes de IA
```
