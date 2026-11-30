import { habanaToIso } from './tiempo';
import { guardarImagen, guardarVideo } from './imagenes';

/** Convierte el formulario del panel en el objeto que esperan NoticiaInput / NoticiaPatchSchema */
export async function formToNoticia(form: FormData, bucket: R2Bucket | undefined) {
  const s = (k: string) => {
    const v = form.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };
  const b = (k: string) => form.get(k) === 'on';

  let imagen = s('imagen');
  const archivo = form.get('archivo');
  if (archivo && typeof archivo !== 'string' && archivo.size > 0) {
    imagen = await guardarImagen(bucket, await archivo.arrayBuffer(), archivo.type, archivo.name);
  }

  let video = s('video');
  const videoArchivo = form.get('video_archivo');
  if (videoArchivo && typeof videoArchivo !== 'string' && videoArchivo.size > 0) {
    video = await guardarVideo(bucket, await videoArchivo.arrayBuffer(), videoArchivo.type, videoArchivo.name);
  }

  const fuentes = s('fuentes')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [nombre, url] = l.split('|').map((x) => x.trim());
      return url ? { nombre, url } : { nombre };
    });

  return {
    slug: s('slug') || undefined,
    titulo: s('titulo'),
    entradilla: s('entradilla'),
    antetitulo: s('antetitulo') || null,
    fecha: habanaToIso(s('fecha')) ?? undefined,
    seccion: s('seccion'),
    autor: s('autor') || 'redaccion',
    lugar: s('lugar') || null,
    imagen: imagen || null,
    imagenAlt: s('imagenAlt') || null,
    imagenCredito: s('imagenCredito') || null,
    video: video || null,
    etiquetas: s('etiquetas')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    tipo: s('tipo') || 'noticia',
    destacado: b('destacado'),
    urgente: b('urgente'),
    tendencia: b('tendencia'),
    asistidoPorIA: b('asistidoPorIA'),
    fuentes,
    estado: s('estado') || 'publicado',
    cuerpo: s('cuerpo'),
  };
}
