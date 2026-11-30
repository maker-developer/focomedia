/**
 * Onboarding del staff: paquete documental que cada persona del equipo lee, acepta y firma.
 * Cambiar el texto de un documento exige subir su `version`: el paquete cambia y el CMS
 * pide de nuevo la firma a todo el equipo (re-consent).
 */
import { sha256 } from './auth';

export interface Documento {
  id: string;
  titulo: string;
  version: string;
  resumen: string;
  texto: string; // Markdown
}

const ED = 'Al Blanco News (en adelante, «la Editorial»)';

export const DOCUMENTOS: Documento[] = [
  {
    id: 'colaboracion',
    titulo: 'Acuerdo de colaboración editorial',
    version: '1.0',
    resumen: 'Objeto, obligaciones, propiedad intelectual de las piezas, firma y terminación.',
    texto: `Este acuerdo regula la colaboración entre ${ED} y la persona firmante (en adelante, «el Colaborador») para la producción de contenidos periodísticos a través del CMS de la Editorial.

## 1. Objeto
El Colaborador elabora, edita o gestiona contenidos (noticias, reportajes, análisis, datos, verificaciones y material audiovisual) según el rol asignado en el CMS. Las condiciones económicas, la dedicación y, en su caso, la naturaleza laboral o mercantil de la relación se fijan en el acuerdo particular entre las partes; este documento no las sustituye.

## 2. Obligaciones del Colaborador
- Cumplir el Código deontológico, el Style guide interno y las instrucciones razonables de la dirección editorial.
- Entregar trabajo original, verificado y con las fuentes documentadas en el CMS.
- No publicar en otros medios, antes que en la Editorial, material encargado o producido para ella, salvo autorización escrita.
- Comunicar de inmediato cualquier error, amenaza, requerimiento legal o incidente de seguridad.

## 3. Propiedad intelectual
- El Colaborador conserva la autoría moral de sus piezas.
- Cede a la Editorial, de forma no exclusiva, por el plazo máximo legal y para todo el mundo, los derechos de reproducción, distribución, comunicación pública y transformación (edición, traducción, adaptación a formatos y redes) de las piezas entregadas, para su explotación en el sitio, aplicaciones, redes sociales, boletines y acuerdos de sindicación.
- Garantiza que el material entregado no infringe derechos de terceros y que las fotos y videos tienen licencia o permiso, con su crédito.

## 4. Firma y edición
La Editorial puede editar títulos y textos por razones de estilo, extensión, exactitud o riesgo legal, sin alterar el sentido de lo informado. Las piezas se firman con el nombre del Colaborador o como «Redacción», según criterio editorial.

## 5. Terminación
Cualquiera de las partes puede terminar la colaboración por escrito. Al terminar, la cuenta del CMS se desactiva, se devuelven o destruyen los materiales confidenciales y siguen vigentes las obligaciones de confidencialidad, protección de fuentes y la cesión de derechos sobre lo ya entregado.

## 6. Ley aplicable
Este acuerdo se interpreta conforme a la legislación aplicable al domicilio de la Editorial y se integra con el acuerdo particular entre las partes, que prevalece en caso de contradicción.`,
  },
  {
    id: 'deontologia',
    titulo: 'Código deontológico',
    version: '1.0',
    resumen: 'Veracidad, verificación, independencia, rectificación, trato a víctimas y menores.',
    texto: `El Colaborador se compromete a ejercer el periodismo conforme a los Principios editoriales públicos de la Editorial y a estas normas:

1. **Veracidad.** Ningún hecho, cifra, nombre o cita sin fuente comprobable. Nunca inventar, fabricar ni alterar información, imágenes o declaraciones.
2. **Verificación.** Dos fuentes independientes para información que pueda dañar a personas o instituciones. Lo no verificado no se publica como hecho.
3. **Atribución y réplica.** Atribuir siempre. Dar derecho de réplica a toda persona acusada antes de publicar.
4. **Independencia.** No aceptar pagos, regalos ni favores de fuentes o partes interesadas. Separar siempre información, opinión y publicidad.
5. **Rectificación.** Corregir con transparencia y sin demora; nunca borrar para ocultar un error.
6. **Dignidad.** Presunción de inocencia; protección de menores, víctimas y personas vulnerables; cobertura responsable del suicidio.
7. **Plagio.** Prohibido copiar contenidos ajenos. Resumir con palabras propias y enlazar la fuente.
8. **Herramientas de IA.** Solo como apoyo; todo resultado se verifica contra la fuente original. Prohibido generar imágenes o videos realistas de hechos noticiosos.

El incumplimiento grave de este código es causa de terminación de la colaboración.`,
  },
  {
    id: 'confidencialidad',
    titulo: 'Acuerdo de confidencialidad y protección de fuentes (NDA)',
    version: '1.0',
    resumen: 'Información confidencial, identidad de fuentes, tips ciudadanos y material no publicado.',
    texto: `## 1. Información confidencial
Es confidencial toda información no pública a la que el Colaborador acceda por su relación con la Editorial: identidad y datos de fuentes, tips ciudadanos y sus archivos, borradores, planes de cobertura, datos de audiencia, credenciales, documentación interna (incluido el Style guide) y datos personales de lectores y del equipo.

## 2. Obligaciones
- Usarla solo para fines editoriales de la Editorial y no divulgarla a terceros, ni siquiera tras terminar la colaboración.
- No copiar información confidencial a dispositivos, cuentas o servicios personales no autorizados (incluidos servicios de IA externos).
- Devolver o destruir el material confidencial al terminar la colaboración.

## 3. Protección de fuentes
- La identidad de una fuente que pidió reserva no se revela a nadie fuera de la dirección editorial, bajo ninguna circunstancia, salvo consentimiento expreso de la fuente.
- No se registran identidades de fuentes protegidas en el CMS, correos ni chats no cifrados. Comunicación sensible: Signal con mensajes temporales.
- Ante cualquier requerimiento de terceros (autoridades incluidas) sobre fuentes o material no publicado, el Colaborador no responde y lo comunica de inmediato a la dirección.

## 4. Tips ciudadanos
Los datos de quien envía un tip son estrictamente confidenciales y nunca se publican. Sus archivos solo se usan tras verificación y con el crédito «cortesía de un lector».

## 5. Vigencia
Estas obligaciones se mantienen indefinidamente tras el fin de la colaboración.`,
  },
  {
    id: 'seguridad',
    titulo: 'Política de seguridad y uso aceptable',
    version: '1.0',
    resumen: 'Cuenta personal, contraseñas, dispositivos, incidentes y uso del CMS.',
    texto: `1. **Cuenta personal e intransferible.** Prohibido compartir credenciales o permitir que otra persona use la sesión. Toda acción queda registrada en el audit log con el nombre del usuario.
2. **Contraseñas.** Mínimo 12 caracteres, única para este servicio, guardada en un gestor de contraseñas. Activar el bloqueo de pantalla y el cifrado en los dispositivos usados.
3. **Sesiones.** Cerrar sesión en equipos compartidos o públicos. No acceder al CMS desde redes o dispositivos de los que no se tenga control.
4. **Mínimo privilegio.** Usar solo los módulos y datos necesarios para el trabajo asignado. No intentar acceder a funciones no autorizadas por el rol.
5. **API keys y secretos.** Nunca en chats, correos, documentos ni repositorios.
6. **Incidentes.** Comunicar de inmediato a la dirección cualquier pérdida o robo de dispositivo, sospecha de acceso indebido, phishing o amenaza. La Editorial podrá desactivar la cuenta y cerrar sus sesiones como medida preventiva.
7. **Monitorización.** El Colaborador conoce y acepta que la actividad en el CMS (accesos, cambios, publicaciones) se registra con fines de seguridad, auditoría y responsabilidad editorial.`,
  },
  {
    id: 'conflictos',
    titulo: 'Política de conflictos de interés',
    version: '1.0',
    resumen: 'Qué es un conflicto, deber de declararlo y abstención.',
    texto: `Existe conflicto de interés cuando una relación personal, familiar, económica, laboral, política o religiosa puede afectar, o parecer que afecta, la imparcialidad del trabajo periodístico.

- El Colaborador declara, al incorporarse y cada vez que surja, cualquier conflicto real o aparente: empleo o asesoría para terceros, participación en empresas, militancia o cargos políticos, vínculos con fuentes habituales, financiación recibida.
- Ante un conflicto, se abstiene de cubrir el asunto y otra persona lleva la pieza.
- No usa información obtenida en el trabajo para beneficio propio o de terceros (por ejemplo, operaciones con divisas o inversiones).
- La declaración de esta incorporación forma parte del expediente y la conoce solo la dirección editorial.`,
  },
  {
    id: 'datos',
    titulo: 'Aviso de privacidad para el equipo',
    version: '1.0',
    resumen: 'Qué datos tuyos tratamos, para qué, cuánto tiempo y tus derechos.',
    texto: `## Responsable
${ED}.

## Datos que tratamos
- **Identificación y contacto:** nombre legal, nombre de firma, correo, teléfono, ciudad y país, contacto de emergencia (opcional).
- **Perfil profesional:** cargo, áreas de cobertura, idiomas, biografía y enlaces profesionales.
- **Expediente:** documentos aceptados, firma manuscrita digitalizada, fecha, dirección IP, país y dispositivo de la firma.
- **Actividad en el CMS:** accesos y cambios registrados en el audit log.

## Finalidades y base
Gestionar la colaboración, la autoría y la responsabilidad editorial, la seguridad del sistema y el cumplimiento de obligaciones legales. La base es la ejecución del acuerdo de colaboración y el interés legítimo en la seguridad y la trazabilidad editorial.

## Conservación
Mientras dure la colaboración y, después, durante los plazos de prescripción de responsabilidades legales (en general, hasta 5 años). El audit log se conserva como registro inalterable.

## Destinatarios
No se ceden datos a terceros salvo obligación legal. Los proveedores de infraestructura (Cloudflare) actúan como encargados del tratamiento.

## Derechos
Puedes pedir acceso, rectificación, supresión (cuando no exista obligación de conservación), oposición y portabilidad escribiendo a la dirección de la Editorial.`,
  },
  {
    id: 'style-guide',
    titulo: 'Conformidad con el Style guide',
    version: '1.0',
    resumen: 'Compromiso de seguir el manual editorial interno vigente.',
    texto: `El Colaborador declara que ha recibido acceso al **Style guide** (manual editorial interno) en el CMS, que lo ha leído y que se compromete a cumplir la versión vigente en cada momento, incluidos:

- el flujo de trabajo y los permisos de su rol;
- los procedimientos de verificación, atribución y protección de fuentes;
- las normas de riesgo legal (difamación, menores, víctimas, suicidio, derechos de imagen);
- la política de correcciones y la checklist previa a la publicación;
- las reglas de datos, encuestas y elecciones.

Las actualizaciones del Style guide se comunican en el CMS y son de aplicación desde su publicación.`,
  },
];

/** Versión del paquete documental: cambia si cambia la versión de cualquier documento */
export const PAQUETE = 'p' + DOCUMENTOS.map((d) => `${d.id}@${d.version}`).join('|');

export const hashDocumento = (d: Documento) => sha256(`${d.id}\n${d.version}\n${d.titulo}\n${d.texto}`);

/* ---------- Perfil profesional ---------- */
export interface Perfil {
  nombreLegal: string;
  firma: string;
  cargo: string;
  telefono: string;
  ciudad: string;
  pais: string;
  idiomas: string;
  secciones: string[];
  bio: string;
  enlaces: string;
  signal?: string;
  emergenciaNombre?: string;
  emergenciaTelefono?: string;
}

export function perfilDesdeForm(f: FormData): { perfil: Perfil; errores: string[] } {
  const t = (k: string, max = 120) => String(f.get(k) ?? '').trim().slice(0, max);
  const perfil: Perfil = {
    nombreLegal: t('nombreLegal'),
    firma: t('firma', 80),
    cargo: t('cargo', 80),
    telefono: t('telefono', 30),
    ciudad: t('ciudad', 60),
    pais: t('pais', 60),
    idiomas: t('idiomas', 120),
    secciones: f.getAll('secciones').map(String).slice(0, 12),
    bio: t('bio', 400),
    enlaces: t('enlaces', 400),
    signal: t('signal', 40) || undefined,
    emergenciaNombre: t('emergenciaNombre', 80) || undefined,
    emergenciaTelefono: t('emergenciaTelefono', 30) || undefined,
  };
  const errores: string[] = [];
  if (perfil.nombreLegal.split(/\s+/).length < 2) errores.push('Nombre legal completo (nombre y apellidos).');
  if (perfil.firma.length < 3) errores.push('Nombre de firma (byline).');
  if (perfil.cargo.length < 3) errores.push('Cargo o función.');
  if (!/^[+\d][\d\s().-]{6,}$/.test(perfil.telefono)) errores.push('Teléfono con prefijo internacional (p. ej. +53 5…).');
  if (perfil.ciudad.length < 2 || perfil.pais.length < 2) errores.push('Ciudad y país de residencia.');
  if (perfil.secciones.length === 0) errores.push('Al menos un área de cobertura.');
  return { perfil, errores };
}

export function leerPerfil(json: string | null | undefined): Perfil | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as Perfil;
  } catch {
    return null;
  }
}
