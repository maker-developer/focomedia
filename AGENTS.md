# Guía para agentes de IA — Al Blanco News

Al Blanco News se publica a través de una **API HTTP**. Un agente de IA (o cualquier programa) puede crear, editar y retirar noticias, subir fotos y actualizar las tasas de cambio. Los cambios aparecen en el sitio **al instante** (como mucho en 60 segundos por la caché).

- **URL base:** `https://<tu-dominio>/api/v1` (en local: `http://localhost:4321/api/v1`)
- **Autenticación:** cabecera `Authorization: Bearer <API_TOKEN>` en todas las llamadas
- **Formato:** JSON (`Content-Type: application/json`), excepto la subida de imágenes
- **Información de la API:** `GET /api/v1` devuelve secciones, autores y tipos válidos

> El `API_TOKEN` es un secreto. Guárdalo en una variable de entorno del agente, nunca en el código ni en el repositorio.

---

## 1. Publicar una noticia

```bash
curl -X POST "$AB_API/noticias" \
  -H "Authorization: Bearer $AB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Los apagones vuelven a superar las 20 horas diarias en el oriente cubano",
    "entradilla": "El déficit de generación se dispara con la salida de varias termoeléctricas y obliga a nuevas afectaciones en Holguín, Santiago y Granma.",
    "antetitulo": "Crisis energética",
    "seccion": "cuba",
    "autor": "redaccion",
    "lugar": "Holguín",
    "etiquetas": ["Apagones", "Energía"],
    "tipo": "noticia",
    "urgente": true,
    "fuentes": [{ "nombre": "Unión Eléctrica, parte del 30/11", "url": "https://…" }],
    "cuerpo": "Primer párrafo con lo esencial.\n\nSegundo párrafo con contexto.\n\n## Qué se espera\n\nDesarrollo…"
  }'
```

Respuesta `201`:

```json
{ "ok": true, "noticia": { "id": 37, "slug": "los-apagones-vuelven-a-superar-las-20-horas-diarias-en", "url": "https://alblanconews.com/cuba/los-apagones-…", "estado": "publicado", … } }
```

### Campos

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| `titulo` | texto 10–160 | ✅ | Claro e informativo, sin clickbait |
| `entradilla` | texto 20–320 | ✅ | 1–2 frases: qué pasó y por qué importa |
| `seccion` | id | ✅ | Ver tabla de secciones |
| `cuerpo` | Markdown ≥ 50 | ✅ | Párrafos separados por línea en blanco. `## Subtítulo`, `**negrita**`, `> cita`, `- lista`, `[texto](https://…)`, tablas. El HTML crudo se ignora por seguridad. |
| `antetitulo` | texto ≤ 40 | | Etiqueta corta sobre el título |
| `slug` | `a-z0-9-` | | Si falta, se genera del título. Si ya existe, se añade `-2`, `-3`… |
| `fecha` | ISO 8601 | | Por defecto, ahora. **Fecha futura = publicación programada.** Incluye zona horaria: `2026-11-30T09:15:00-05:00` |
| `autor` | id | | Usa siempre `redaccion` (firma «Redacción Al Blanco News») |
| `lugar` | texto | | Ciudad desde donde se informa |
| `imagen` | URL o `/img/…` | | Ver «Subir una imagen». Sin imagen la noticia se muestra solo con texto |
| `video` | URL o `/video/…` | | Video principal (ver «Videos»). Sustituye a la foto en la cabecera |
| `imagenAlt` | texto | | Descripción de la foto (accesibilidad y SEO) |
| `imagenCredito` | texto | | **Obligatorio si la foto es de terceros** |
| `etiquetas` | lista (máx. 10) | | 2–5 temas con mayúscula inicial: `["Apagones", "Energía"]` |
| `tipo` | id | | `noticia` · `analisis` · `opinion` · `reportaje` · `entrevista` · `explicador` · `en-vivo` · `video` · `galeria` · `verificacion` |
| `destacado` | bool | | Candidata a principal de portada |
| `urgente` | bool | | Aparece en la cinta roja «Última hora» |
| `tendencia` | bool | | Fuerza su aparición en «Lo más leído» (que se calcula con visitas reales) |
| `fuentes` | lista | | `[{ "nombre": "…", "url": "https://…" }]` |
| `estado` | `publicado` · `borrador` | | `borrador` = no visible; un editor la revisa en `/admin` |

### Secciones

`cuba` · `internacional` · `america-latina` · `estados-unidos` · `economia` · `migracion` · `deportes` · `cultura` · `tecnologia` · `opinion`

### Autores

`redaccion` · `mesa-internacional` · `mesa-economia` · `consejo-editorial` — y los que se creen con `POST /api/v1/autores`.

### Errores

Si algo no es válido, la API responde `422` con la lista exacta de campos a corregir:

```json
{ "error": "Datos inválidos", "detalles": [{ "campo": "seccion", "error": "Invalid enum value…" }] }
```

Un agente debe leer `detalles`, corregir y reintentar. `401` = token incorrecto.

---

## 2. Editar una noticia

Envía **solo los campos que cambian**:

```bash
curl -X PATCH "$AB_API/noticias/<slug>" -H "Authorization: Bearer $AB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "urgente": false, "cuerpo": "Texto corregido…" }'
```

- Si cambia el título, la entradilla o el cuerpo de una noticia ya publicada, se marca **«Actualizado»** con la hora actual (o la que envíes en `actualizado`).
- Si cambias `slug` o `seccion`, **la URL antigua redirige automáticamente** a la nueva (301). No se pierden enlaces ni posicionamiento en Google.
- Para publicar un borrador: `{ "estado": "publicado" }`.

## 3. Retirar o borrar

```bash
# Retirar (recomendado): desaparece del sitio, su URL responde "contenido retirado" (410). Se puede restaurar.
curl -X DELETE "$AB_API/noticias/<slug>" -H "Authorization: Bearer $AB_TOKEN"

# Restaurar una retirada (queda como borrador)
curl -X PATCH "$AB_API/noticias/<slug>" -H "Authorization: Bearer $AB_TOKEN" \
  -H "Content-Type: application/json" -d '{ "estado": "borrador" }'

# Borrar definitivamente (no se puede deshacer)
curl -X DELETE "$AB_API/noticias/<slug>?definitivo=true" -H "Authorization: Bearer $AB_TOKEN"
```

## 4. Consultar

```bash
GET /api/v1/noticias?estado=borrador&seccion=cuba&q=apagones&limite=20&pagina=1
GET /api/v1/noticias/<slug>          # incluye el cuerpo en Markdown
```

`estado`: `publicado`, `borrador`, `eliminado` o `todas` (por defecto, todas menos las retiradas). Úsalo **antes de publicar** para no duplicar una noticia que ya existe (`q=` busca en título y slug).

## 5. Subir una imagen

```bash
curl -X POST "$AB_API/imagenes" -H "Authorization: Bearer $AB_TOKEN" -F "archivo=@foto.jpg"
# o binario directo:
curl -X POST "$AB_API/imagenes?nombre=apagon-holguin" -H "Authorization: Bearer $AB_TOKEN" \
  -H "Content-Type: image/jpeg" --data-binary @foto.jpg
```

Respuesta: `{ "url": "/img/2026/11/apagon-holguin-1a2b3c4d.jpg" }` → úsala en el campo `imagen`. JPG, PNG, WebP, AVIF o GIF, máx. 10 MB. Recomendado: 1600 px de ancho, horizontal 16:9.

**Fotos de otras webs (p. ej. Wikimedia Commons):** puedes poner la URL directamente en `imagen`. Al publicar, el sitio **la copia a su propio almacenamiento** en dos tamaños (1280 px y 500 px) y guarda la ruta `/img/ext/…`. Así carga rápido en móviles y no depende de la otra web. Siempre con `imagenCredito` (autor y licencia, p. ej. «Foto: Nombre / Wikimedia Commons, CC BY-SA 4.0»). Para copiar las fotos externas de noticias antiguas: `POST /api/v1/imagenes/importar` (por tandas, repetir hasta `pendientes: 0`).

## 5b. Videos

```bash
curl -X POST "$AB_API/videos" -H "Authorization: Bearer $AB_TOKEN" -F "archivo=@video.mp4"   # MP4, WebM o MOV, máx. 95 MB
```

Respuesta: `{ "url": "/video/2026/11/nombre-1a2b3c4d.mp4" }`. Úsala en el campo **`video`** (video principal: sustituye a la foto en la cabecera; la foto hace de portada) o en el cuerpo, sola en su línea. El campo `video` también acepta enlaces de YouTube, Facebook, X, Instagram, TikTok o Vimeo. Videos más largos: súbelos a YouTube o Facebook y pega el enlace.

## 5c. Formatos dentro del cuerpo (Markdown)

- **Publicaciones de redes:** pega el enlace **solo en su línea** y se muestra la publicación real: X, Instagram (posts y reels), Facebook (posts y videos), YouTube (incluidos Shorts), TikTok, Telegram (canales públicos), Vimeo, Spotify. Un enlace suelto de cualquier otra web se muestra como tarjeta.
- **Foto en el texto:** `![Descripción](/img/… "Foto: autor")` en su propia línea. Las fotos externas del cuerpo también se copian solas a nuestro almacenamiento.
- **Recuadros:**
  ```
  :::claves
  - Punto clave 1
  - Punto clave 2
  :::

  :::contexto Título opcional
  Antecedentes…
  :::

  :::cita Nombre, cargo
  La frase textual.
  :::

  :::veredicto falso        (falso · enganoso · parcial · sin-contexto · sin-pruebas · verdadero)
  Explicación del veredicto.
  :::

  :::galeria Título de la galería
  ![Descripción](/img/a.jpg "Foto: autor")
  ![Descripción](/img/b.jpg)
  :::
  ```
- **Directos** (`tipo: "en-vivo"`): cada actualización con un subtítulo que empiece por la hora: `## 14:32 · Llega la corriente a Holguín`. Pon la más reciente arriba.
- **Tipos nuevos:** `video` (pieza cuyo centro es un video), `galeria` (fotogalería) y `verificacion` (comprobación de un bulo; usa `:::veredicto`).

## 6. Tasas de cambio (portada)

```bash
curl -X PUT "$AB_API/indicadores" -H "Authorization: Bearer $AB_TOKEN" -H "Content-Type: application/json" -d '{
  "actualizado": "2026-11-30T08:00:00-05:00",
  "fuente": "Nombre de la fuente",
  "tasas": [
    { "moneda": "USD", "nombre": "Dólar", "valor": 425, "cambio": 5 },
    { "moneda": "EUR", "nombre": "Euro",  "valor": 460, "cambio": 3 },
    { "moneda": "MLC", "nombre": "MLC",   "valor": 310, "cambio": -2 }
  ]
}'
```

### Seguimiento cada 30 minutos y gráficos

Cada `PUT /indicadores` con datos reales (sin `"ejemplo": true`) **también se guarda en el histórico** que alimenta los gráficos de `/tasas` (24 h, 7 días, 1 mes, 3 meses, 1 año, todo) y las mini-gráficas de portada. La variación «en 24 h» se calcula sola con el histórico.

- **Cada 30 minutos:** consulta la fuente y envía `PUT /indicadores` con `actualizado` = la hora a la que corresponde el dato **según la fuente** (no la hora de tu consulta). Si la fuente no ha cambiado su dato, no hace falta reenviarlo.
- **Cargar datos pasados** (hasta 5000 puntos por llamada; repite por tandas):
  ```bash
  curl -X POST "$AB_API/indicadores/historial" -H "Authorization: Bearer $AB_TOKEN" -H "Content-Type: application/json" -d '{
    "fuente": "elTOQUE — Tasa Representativa del Mercado Informal (TRMI)",
    "fuenteUrl": "https://eltoque.com/tasas-de-cambio-de-moneda-en-cuba-hoy",
    "puntos": [ { "moneda": "USD", "fecha": "2026-10-01T12:00:00-04:00", "valor": 410 }, … ]
  }'
  ```
  Consultar lo guardado: `GET /indicadores/historial?moneda=USD&rango=1a`.
- **Reglas:** solo valores tomados de una fuente verificable, con su fecha y hora reales. **Nunca inventes, estimes ni interpoles puntos** para rellenar huecos: el gráfico muestra los huecos tal cual. Si corriges un dato, reenvía el mismo `moneda` + `fecha` y se sustituye.

## 6b. Datos, gráficos y elecciones

Conjuntos de datos con gráfico interactivo propio (`/datos/<slug>`) que se insertan en cualquier noticia con una línea en el cuerpo: `:::datos <slug>`.

**1. Crear o actualizar la definición** (`tipo`: `serie` · `barras` · `elecciones`):
```bash
curl -X POST "$AB_API/datos" -H "Authorization: Bearer $AB_TOKEN" -H "Content-Type: application/json" -d '{
  "slug": "elecciones-venezuela-2026", "tipo": "elecciones",
  "titulo": "Elecciones presidenciales en Venezuela", "subtitulo": "Resultados oficiales",
  "fuente": "CNE, boletín n.º 3", "enDirecto": true,
  "config": {
    "umbral": 50,
    "candidatos": [ { "id": "a", "nombre": "Nombre Apellido", "partido": "Partido" }, … ],
    "territorios": [ { "id": "zulia", "nombre": "Zulia" }, … ]
  }
}'
```
`fuente` se guarda internamente; solo se muestra si envías `"mostrarFuente": true`. Colores: se asignan solos con una paleta apta para daltónicos; `color` por candidato solo si es el color oficial del partido.

**2a. Elecciones — enviar cada corte completo** (la página se refresca sola cada 30 s mientras `enDirecto` sea `true`):
```bash
curl -X PUT "$AB_API/datos/elecciones-venezuela-2026/resultados" -H "Authorization: Bearer $AB_TOKEN" -H "Content-Type: application/json" -d '{
  "escrutado": 63.4, "participacion": 58.1, "corte": "2026-07-28T23:40:00-04:00",
  "total": [ { "id": "a", "votos": 412300 }, … ],
  "territorios": [ { "id": "zulia", "escrutado": 71, "resultados": [ { "id": "a", "votos": 120000 }, … ] } ],
  "ganador": null
}'
```
Los % se calculan solos si no los envías. **`ganador` solo cuando la autoridad electoral o la fuente lo declare**, nunca por proyección propia. Al terminar, quita el directo: `POST /datos` con `"enDirecto": false`.

**2b. Barras** (encuestas, comparativas): `PUT /datos/<slug>/resultados` con `{ "items": [ { "id": "a", "etiqueta": "Apagones", "valor": 41.2 }, … ], "nota": "Ficha técnica: encargante, ejecutor, fechas, muestra, margen de error" }`. En encuestas, la ficha técnica en `nota` es obligatoria.

**2c. Series** (varias líneas en el tiempo): define `config.series` (`[{ "id": "apagon", "nombre": "Horas de apagón" }]`) y carga puntos con `POST /datos/<slug>/puntos` `{ "puntos": [ { "serie": "apagon", "x": "2026-11-01", "y": 14.5 }, … ] }` (hasta 5000 por llamada; repite para corregir).

Consultar: `GET /datos` (lista) · `GET /datos/<slug>` · Borrar: `DELETE /datos/<slug>`. Solo datos de fuentes verificables; nunca inventes ni interpoles.

## 7. Denuncias ciudadanas

Los lectores envían denuncias (texto, lugar y fotos/videos) desde `/denuncias`. Un agente puede revisarlas:

```bash
GET   /api/v1/denuncias?estado=nueva            # nueva | revisada | en-redaccion | descartada
GET   /api/v1/denuncias/<id>                    # detalle
GET   /api/v1/denuncias/<id>?archivo=0          # descarga el archivo 0
PATCH /api/v1/denuncias/<id>  { "estado": "revisada", "nota": "…" }
```

Las denuncias **no están verificadas**: nunca publiques su contenido como un hecho sin contrastarlo. No publiques nombres ni datos de contacto de quien denuncia. Los archivos son privados; para usar una foto en una noticia, súbela con `POST /imagenes` y acredítala como «Foto: cortesía de un lector».

---

## Reglas editoriales (obligatorias para agentes)

1. **Nunca inventes hechos, cifras, nombres ni citas.** Todo dato debe salir de una fuente que se pueda listar en `fuentes`.
2. **Atribuye**: «según el parte de la Unión Eléctrica…», «de acuerdo con datos de…».
3. **Firma siempre con `autor: "redaccion"`.** No añadas avisos ni menciones a la IA en el texto: el responsable editorial es el editor de Al Blanco News.
4. **No copies** textos de otros medios: resume con tus palabras y enlaza la fuente.
5. **Fotos**: solo con derechos o licencia, con `imagenCredito`. Si no hay foto válida, no envíes `imagen`.
6. **Opinión separada**: las noticias, en tono neutral. La opinión va en `seccion: "opinion"`, `tipo: "opinion"`.
7. **Comprueba duplicados** con `GET /noticias?q=` antes de publicar.
8. **Si dudas, publica como `borrador`** para que un editor la revise en `/admin`.
9. **Última hora**: quita `urgente` (PATCH) cuando la noticia deje de ser de última hora (p. ej. tras 6–12 h).
10. **Correcciones**: edita con PATCH; no borres y vuelvas a crear (se perdería la URL).

## Estilo

- Título de 60–100 caracteres, en español neutro con vocabulario cubano cuando corresponda (guagua, MLC, mipyme…), explicando siglas la primera vez.
- Primer párrafo: lo esencial. Párrafos de 2–4 frases. Subtítulos `##` en textos de más de 400 palabras.
- 300–800 palabras para noticias; 800–1500 para reportajes y explicadores.

## Temas (#etiquetas)

Cada etiqueta es un **tema** con su propia página (`/etiqueta/<slug>`), filtros por sección, «más leídas» y temas relacionados. Para que funcione bien:

- **Antes de etiquetar, consulta los temas existentes y reutilízalos:** `GET /api/v1/temas?q=apag` → `[{ slug, nombre, noticias, alias }]`.
- 2–5 temas por noticia: personas (`Donald Trump`), lugares (`Holguín`), instituciones (`Unión Eléctrica`) o asuntos (`Apagones`). No repitas la sección como tema (`Cuba` en la sección Cuba no aporta).
- El sistema **normaliza solo**: alias (`trump` → `Donald Trump`, `EEUU` → `Estados Unidos`), mayúsculas, tildes y singular/plural (`apagón` → `Apagones`). La respuesta de `POST /noticias` trae ya los nombres canónicos.
- Detalle de un tema: `GET /api/v1/temas/<slug>`. Editar nombre, descripción o alias: `PATCH /api/v1/temas/<slug> { "nombre": "…", "descripcion": "…", "alias": ["…"] }`. **Si un alias es otro tema existente, ese tema se une a este** (sus noticias pasan aquí). Úsalo solo para duplicados claros.
- Renormalizar todo tras cambios grandes: `POST /api/v1/temas { "accion": "reindexar" }`.

## Buscador

`/buscar?q=` entiende `"frase exacta"`, `-palabra` (excluir) y `#tema` (va directo al tema); filtros `seccion`, `tipo`, `desde` (`24h`, `7d`, `30d`, `1a`) y `orden=recientes`. Corrige faltas («¿Quisiste decir…?») y usa sinónimos y alias de temas. Lo que la gente busca sin encontrar está en `/admin/search-insights`: son ideas de cobertura.

## Cómo decide la portada (algoritmo)

Cada noticia recibe una puntuación: **frescura × criterio editorial × interés del público × calidad**. Después se aplica diversidad: no se repiten tema ni sección en la cabecera. El desglose en vivo está en `/admin/ranking`.

- **Frescura**: la puntuación se reduce a la mitad con el paso del tiempo, según el `tipo`: `en-vivo` 8 h · `noticia` 20 h · `opinion` 48 h · `analisis` 60 h · `entrevista` 72 h · `reportaje` 96 h · `explicador` 120 h. Si es `urgente`, dura un 50 % más.
- **Criterio editorial**: `destacado` ×2,2 · `urgente` ×1,4 · `tendencia` ×1,2. Marca `destacado` solo lo verdaderamente principal.
- **Interés del público**: visita 1 · lectura real 3 · compartido 6, en escala logarítmica, y pierde la mitad de su valor cada 12 h.
- **Calidad**: tasa de lectura real, foto propia (+8 %), `fuentes` citadas (+5 %); los textos de menos de 150 palabras restan (−10 %). **Un título engañoso baja en el ranking**: la gente entra y no lee.
- **Principal y secundarias**: las de mayor puntuación, nunca de opinión y sin repetir tema.
- **Lo último**: las 7 más recientes (cronológico) · **Última hora**: las `urgente: true`.
- **En la mira**: reportajes, análisis, explicadores y entrevistas, por puntuación y con diversidad.
- **Lo más leído**: el interés real de las últimas 72 h; se completa con `tendencia: true`.
- **Bloques de sección**: las recientes de cada sección, ordenadas por puntuación. Las páginas de sección son cronológicas.
- **Sigue leyendo**: etiquetas en común (las poco frecuentes pesan más), misma sección, palabras del título y actualidad. Por eso conviene poner **2–5 etiquetas precisas** y reutilizar las existentes (`Apagones`, no `apagón eléctrico`).
