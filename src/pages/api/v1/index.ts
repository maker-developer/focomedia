import type { APIRoute } from 'astro';
import { json } from '../../../lib/api';
import { SECTIONS } from '../../../config/site';
import { getDB, listAutores } from '../../../lib/news';

/** GET /api/v1 — información de la API (útil para que un agente se oriente) */
export const GET: APIRoute = async ({ locals }) => {
  const autores = await listAutores(getDB(locals));
  return json(200, {
    nombre: 'API de Al Blanco News',
    autenticadoComo: locals.agente ?? null,
    version: 1,
    documentacion: 'Ver AGENTS.md en el repositorio',
    endpoints: {
      'GET /api/v1/noticias': 'Listar (filtros: estado, seccion, q, limite, pagina)',
      'POST /api/v1/noticias': 'Crear noticia',
      'GET /api/v1/noticias/:slug': 'Ver noticia (incluye cuerpo)',
      'PATCH /api/v1/noticias/:slug': 'Editar campos',
      'DELETE /api/v1/noticias/:slug': 'Retirar (410). ?definitivo=true la borra',
      'POST /api/v1/imagenes': 'Subir imagen (cuerpo binario o multipart "archivo")',
      'GET|PUT /api/v1/indicadores': 'Tasas de cambio de la portada',
      'GET|POST /api/v1/autores': 'Listar / crear autores',
      'GET /api/v1/denuncias': 'Denuncias ciudadanas (filtro: estado)',
      'GET|PATCH /api/v1/denuncias/:id': 'Ver / cambiar estado (?archivo=N descarga un archivo)',
    },
    secciones: SECTIONS.map((s) => ({ id: s.id, nombre: s.name })),
    autores: autores.map((a) => a.id),
    tipos: ['noticia', 'analisis', 'opinion', 'reportaje', 'entrevista', 'explicador', 'en-vivo'],
  });
};
