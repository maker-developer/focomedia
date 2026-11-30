/**
 * Roles del equipo y lo que puede hacer cada uno.
 *  - Owner (propietario): todo, incluido el sistema (ranking, audit log, usuarios, API keys).
 *  - Managing Editor (editor_jefe): mesa de edición + borrado definitivo, search insights, style guide.
 *  - Editor: publica, edita cualquier pieza, retira; tips, taxonomía, data desk, FX.
 *  - Staff Writer (redactor): crea y edita SUS drafts; no publica, no retira, no borra.
 */
export type Rol = 'propietario' | 'editor_jefe' | 'editor' | 'redactor';
export const ROLES: Record<Rol, string> = { propietario: 'Owner', editor_jefe: 'Managing Editor', editor: 'Editor', redactor: 'Staff Writer' };
/** Descripción corta del alcance de cada rol (RBAC) */
export const ALCANCE: Record<Rol, string> = {
  propietario: 'Acceso total: sistema, usuarios, API keys, ranking y audit log.',
  editor_jefe: 'Mesa de edición completa + borrado definitivo, search insights y style guide.',
  editor: 'Publica y edita cualquier pieza; gestiona tips, taxonomía, data desk y FX.',
  redactor: 'Crea y edita sus propios drafts; la publicación pasa por un editor.',
};
const NIVEL: Record<Rol, number> = { redactor: 1, editor: 2, editor_jefe: 3, propietario: 4 };

export interface Usuario {
  id: number; // 0 = propietario
  nombre: string;
  email?: string;
  rol: Rol;
  cambiarClave?: boolean;
  /** true si falta completar el onboarding o firmar una versión nueva de los documentos */
  onboarding?: boolean;
}

export type Accion = 'publicar' | 'retirar' | 'borrar' | 'editar_ajenas' | 'gestionar' | 'analitica' | 'manual' | 'sistema' | 'usuarios' | 'claves';
const MINIMO: Record<Accion, Rol> = {
  publicar: 'editor',
  retirar: 'editor',
  editar_ajenas: 'editor',
  gestionar: 'editor',
  borrar: 'editor_jefe',
  manual: 'editor_jefe',
  analitica: 'editor_jefe',
  sistema: 'propietario',
  usuarios: 'propietario',
  claves: 'propietario',
};
export const puede = (u: Usuario | null | undefined, a: Accion) => !!u && NIVEL[u.rol] >= NIVEL[MINIMO[a]];

/** Permiso necesario para entrar en cada página del panel */
const RUTAS: [string, Accion][] = [
  ['/admin/users', 'usuarios'],
  ['/admin/api-keys', 'claves'],
  ['/admin/audit-log', 'sistema'],
  ['/admin/ranking', 'sistema'],
  ['/admin/search-insights', 'analitica'],
  ['/admin/taxonomy', 'gestionar'],
  ['/admin/data', 'gestionar'],
  ['/admin/fx', 'gestionar'],
  ['/admin/tips', 'gestionar'],
  ['/admin/files/denuncias', 'gestionar'],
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
