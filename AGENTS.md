# Guía para agentes de IA — Foco Media

Este documento explica cómo publicar y mantener contenido en **Foco Media**. Está pensado para agentes de IA (y personas) que añaden noticias al sitio.

## Resumen en 30 segundos

1. Cada noticia es **un archivo Markdown** en `src/content/noticias/AAAA/MM/<slug>.md`.
2. El **nombre del archivo es la URL**: `apagones-oriente.md` → `/cuba/apagones-oriente`.
3. El bloque `---` del principio (frontmatter) define título, sección, fecha, etc. Se valida automáticamente: si un campo es incorrecto, el build falla y dice qué campo.
4. Antes de publicar, ejecuta `npm run check` (valida) y `npm run build:fast` (construye).
5. Haz commit y push. El sitio se reconstruye y la noticia aparece sola en portada, sección, RSS, sitemap y buscador.

Atajo para crear una noticia con la plantilla correcta:

```bash
npm run nueva -- --seccion cuba --titulo "Título de la noticia" --entradilla "Resumen en una o dos frases." --ia
```

## Plantilla completa

```markdown
---
titulo: "Los apagones vuelven a superar las 20 horas diarias en el oriente cubano"
entradilla: "Una o dos frases que resumen la noticia y dan ganas de leerla (20–320 caracteres)."
antetitulo: "Crisis energética"          # opcional, máx. 40 caracteres
fecha: 2026-11-30T09:15:00-05:00        # SIEMPRE con zona horaria (La Habana = -05:00 / -04:00 en verano)
actualizado: 2026-11-30T12:00:00-05:00  # opcional, si se corrige o amplía
seccion: cuba                           # ver lista de secciones
autor: foco-ia                          # id de un archivo en src/content/autores/
lugar: "Holguín"                        # opcional
imagen: "https://…/foto.jpg"            # opcional (URL o /imagenes/… en /public). Sin imagen se genera una ilustración.
imagenAlt: "Descripción de la foto"     # recomendado si hay imagen (accesibilidad y SEO)
imagenCredito: "Foto: Agencia X"        # obligatorio si la foto es de terceros
etiquetas: ["Apagones", "Energía"]      # 2–5 etiquetas, en mayúscula inicial
tipo: noticia                           # noticia | analisis | opinion | reportaje | entrevista | explicador | en-vivo
destacado: false                        # true = candidata a noticia principal de portada
urgente: false                          # true = aparece en la cinta "Última hora"
tendencia: false                        # true = aparece en "Lo más leído"
asistidoPorIA: true                     # true si la redactó/asistió una IA (muestra aviso de transparencia)
fuentes:
  - nombre: "Unión Eléctrica (parte oficial)"
    url: "https://…"
borrador: false                         # true = no se publica
---

Cuerpo en Markdown…
```

### Secciones válidas (`seccion`)

| id | Nombre |
|---|---|
| `cuba` | Cuba |
| `internacional` | Internacional |
| `america-latina` | América Latina |
| `estados-unidos` | Estados Unidos |
| `economia` | Economía |
| `migracion` | Migración |
| `deportes` | Deportes |
| `cultura` | Cultura |
| `tecnologia` | Tecnología |
| `opinion` | Opinión |

Las secciones se definen en `src/config/site.ts`.

### Autores (`autor`)

Ids disponibles en `src/content/autores/`: `redaccion`, `mesa-internacional`, `foco-economia`, `consejo-editorial`, `foco-ia`.
Para añadir un autor, crea `src/content/autores/<id>.json` con `nombre`, `cargo`, `bio` (y opcionalmente `avatar`, `x`, `email`).

## Reglas editoriales (obligatorias)

1. **Nunca inventes hechos, cifras ni citas.** Cada dato debe venir de una fuente que se pueda nombrar en `fuentes`.
2. **Atribuye** las afirmaciones: "según el parte de la Unión Eléctrica…", "de acuerdo con datos de…".
3. **Marca `asistidoPorIA: true`** en toda pieza redactada o asistida por IA. Usa `autor: foco-ia` salvo que firme un editor.
4. **Opinión separada de información**: las noticias se escriben en tono neutral; la opinión va en `seccion: opinion` y `tipo: opinion`.
5. **Imágenes**: usa solo fotos con licencia o derechos (agencias contratadas, fotos propias, Creative Commons con crédito). Si no tienes una, omite `imagen`: el sitio genera una ilustración automática.
6. **No copies** textos de otros medios. Resume con tus palabras y enlaza la fuente.
7. **Correcciones**: si cambias un dato publicado, añade `actualizado:` y, si es relevante, una nota al final del texto.
8. Elimina `ejemplo: true` en contenido real (solo se usa en las noticias de demostración).

## Estilo de redacción

- **Título**: claro, informativo, 60–100 caracteres. Sin clickbait ni mayúsculas sostenidas.
- **Entradilla**: responde qué, quién, dónde y por qué importa.
- **Primer párrafo**: lo esencial. Los siguientes, contexto y datos.
- Párrafos cortos (2–4 frases). Usa `##` para subtítulos en textos de más de 400 palabras.
- Recursos útiles: listas, tablas (para precios, tasas), `> citas` destacadas.
- Español neutro con vocabulario cubano cuando corresponda (guagua, MLC, mipyme…), explicando siglas la primera vez.

## Datos de portada que puedes actualizar

- `src/data/indicadores.json` — tasas de cambio del widget "Tasas en Cuba". Actualiza `actualizado`, `fuente`, los valores y pon `"ejemplo": false`.

## Cómo decide la portada qué mostrar

- **Principal**: la noticia más reciente con `destacado: true`.
- **Secundarias**: siguientes `destacado: true` (excepto opinión).
- **Lo último**: las 7 más recientes.
- **En foco**: reportajes, análisis, explicadores y entrevistas recientes.
- **Bloques de sección**: las más recientes de cada sección que no aparezcan ya arriba.
- **Lo más leído**: noticias con `tendencia: true` (si no hay suficientes, las más recientes).
- **Última hora (cinta)**: noticias con `urgente: true`. Quita `urgente` cuando deje de ser última hora.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local en http://localhost:4321 |
| `npm run check` | Valida frontmatter y tipos |
| `npm run build` | Valida + genera el sitio en `dist/` |
| `npm run nueva -- …` | Crea una noticia nueva desde plantilla |
