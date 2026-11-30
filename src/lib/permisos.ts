/**
 * Roles del equipo y lo que puede hacer cada uno.
 *  - Propietario: todo (entra con la contraseña maestra).
 *  - Editor jefe: todo lo editorial, incluido borrar definitivamente y editar el manual.
 *  - Editor: publica, edita cualquier noticia, retira, gestiona temas, datos, tasas y denuncias.
 *  - Redactor: escribe y edita SUS borradores; no publica, no retira, no borra.
 */
export type Rol = 'propietario' | 'editor_jefe' | 'editor' | 'redactor';
export const ROLES: Record<Rol, string> = { propietario: 'Propietario', editor_jefe: 'Editor jefe', editor: 'Editor', redactor: 'Redactor' };
const NIVEL: Record<Rol, number> = { redactor: 1, editor: 2, editor_jefe: 3, propietario: 4 };

export interface Usuario {
  id: number; // 0 = propietario
  nombre: string;
  email?: string;
  rol: Rol;
  cambiarClave?: boolean;
}

export type Accion = 'publicar' | 'retirar' | 'borrar' | 'editar_ajenas' | 'gestionar' | 'manual' | 'usuarios' | 'claves';
const MINIMO: Record<Accion, Rol> = {
  publicar: 'editor',
  retirar: 'editor',
  editar_ajenas: 'editor',
  gestionar: 'editor',
  borrar: 'editor_jefe',
  manual: 'editor_jefe',
  usuarios: 'propietario',
  claves: 'propietario',
};
export const puede = (u: Usuario | null | undefined, a: Accion) => !!u && NIVEL[u.rol] >= NIVEL[MINIMO[a]];

/** Permiso necesario para entrar en cada página del panel */
const RUTAS: [string, Accion][] = [
  ['/admin/usuarios', 'usuarios'],
  ['/admin/claves', 'claves'],
  ['/admin/registro', 'gestionar'],
  ['/admin/algoritmo', 'gestionar'],
  ['/admin/busquedas', 'gestionar'],
  ['/admin/temas', 'gestionar'],
  ['/admin/datos', 'gestionar'],
  ['/admin/indicadores', 'gestionar'],
  ['/admin/denuncias', 'gestionar'],
  ['/admin/archivo/denuncias', 'gestionar'],
];
export function rutaPermitida(u: Usuario, pathname: string) {
  const r = RUTAS.find(([p]) => pathname === p || pathname.startsWith(p + '/'));
  return !r || puede(u, r[1]);
}

/** Nombre que queda en el registro y en «creado por» */
export const actor = (u: Usuario | null | undefined) => (u ? (u.id === 0 ? 'propietario' : `${u.nombre} <${u.email}>`) : 'panel');

/** ¿Puede este usuario editar esta noticia? (los redactores, solo sus borradores) */
export function puedeEditarNoticia(u: Usuario, n: { data: { estado: string; creadoPor?: string } }) {
  if (puede(u, 'editar_ajenas')) return true;
  return n.data.creadoPor === actor(u) && n.data.estado === 'borrador';
}
