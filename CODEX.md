# Encargo para Codex: agente que alimenta Al Blanco News

> Copia este archivo completo como instrucción para Codex (o cualquier agente de programación).

## Objetivo

Construir **«Agente Al Blanco»**: un servicio automático que, cada 30 minutos, revisa fuentes de noticias, detecta temas nuevos relevantes para Al Blanco News y **crea noticias originales como borradores** en el sitio usando su API. Un editor humano las revisa y publica desde `/admin`.

## Restricciones importantes

- Trabaja **solo dentro de la carpeta `agente/`** de este repositorio. **No modifiques nada fuera de ella** (el sitio lo mantiene otro equipo).
- Lee primero **`AGENTS.md`**: documenta la API, los campos y las **reglas editoriales obligatorias**.
- Ningún secreto en el código: usa variables de entorno / secretos de Cloudflare.

## Tecnología

- **Cloudflare Worker** independiente (`agente/wrangler.jsonc`, nombre `alblanco-agente`) con **Cron Trigger** `*/30 * * * *`.
- TypeScript, sin frameworks pesados.
- Modelo de lenguaje: **API de Anthropic (Claude)** con el SDK oficial `@anthropic-ai/sdk`, modelo `claude-sonnet-5-5` (configurable con la variable `MODEL`).
- Estado (qué enlaces ya se procesaron): **Cloudflare KV** (binding `ESTADO`), con caducidad de 7 días por enlace.

Secretos: `ANTHROPIC_API_KEY`, `AB_TOKEN`. Variables: `AB_API` (p. ej. `https://alblanconews.com/api/v1`), `MODO` (`borrador` por defecto; `publicado` solo si se configura explícitamente), `MAX_POR_EJECUCION` (por defecto 5).

## Flujo de cada ejecución

1. **Leer fuentes** desde `agente/fuentes.json` (RSS/Atom de medios y organismos; incluye ejemplos y deja la lista fácil de editar). Cada fuente tiene `nombre`, `url`, `seccion_sugerida`.
2. **Filtrar** entradas de las últimas 24 h no procesadas (KV).
3. **Agrupar** entradas que tratan el mismo tema (varias fuentes = más fiable).
4. Para cada tema (hasta `MAX_POR_EJECUCION`):
   1. Comprobar duplicados en el sitio: `GET {AB_API}/noticias?q=<palabras clave>&estado=todas`.
   2. Pedir a Claude una noticia **original** en español (no copiar frases), usando **solo** los datos presentes en las fuentes, con salida JSON que cumpla el esquema de `POST /noticias` de `AGENTS.md`: `titulo`, `entradilla`, `seccion`, `etiquetas`, `tipo`, `lugar`, `cuerpo` (Markdown), `fuentes` (con URL de cada fuente usada).
   3. Forzar siempre: `autor: "redaccion"`, `estado: MODO`, sin `imagen` salvo que sea propia o con licencia. No incluir menciones a la IA en el texto.
   4. Validar el JSON localmente; si la API responde `422`, enviar los `detalles` a Claude para corregir **una vez** y reintentar.
   5. Marcar los enlaces como procesados en KV.
5. Registrar un resumen (creadas / omitidas / errores) con `console.log` (visible en Cloudflare Observability).

## Prompt editorial para Claude (incluirlo en el código)

- Eres redactor de Al Blanco News, medio independiente sobre Cuba y el mundo.
- Prohibido inventar hechos, cifras, nombres o citas. Si las fuentes no lo dicen, no lo escribas.
- Atribuye los datos («según…», «de acuerdo con…»).
- Tono neutral e informativo; nada de opinión salvo que se pida.
- Primer párrafo con lo esencial; 300–700 palabras; subtítulos `##` si supera 400.
- Prioriza temas que afecten a cubanos en la isla y en la diáspora; descarta temas sin relación clara con la audiencia.
- Si la información es insuficiente o contradictoria, responde `{"omitir": true, "motivo": "…"}`.

## Entregables

- `agente/` con: `src/index.ts`, `src/fuentes.ts`, `src/redactor.ts`, `src/api.ts` (cliente de la API), `fuentes.json`, `wrangler.jsonc`, `package.json`, `tsconfig.json`.
- **Pruebas** (vitest) para: parseo de RSS, deduplicación, construcción del payload y manejo de `422`, sin llamar a servicios reales (mocks).
- `agente/README.md` en español con: cómo configurar secretos, desplegar (`npx wrangler deploy`), ejecutar una vez a mano (`curl` al endpoint `/__ejecutar` protegido con `AB_TOKEN`) y cómo añadir fuentes.
- Un endpoint `GET /__estado` (protegido) que devuelva la última ejecución.
