/**
 * Manual editorial interno (solo panel). Versión base; el editor jefe lo edita en /admin/style-guide
 * y la versión editada se guarda en `ajustes` (clave 'manual').
 */
export const MANUAL_VERSION_BASE = '1.0 · 30/11/2026';

export const MANUAL_BASE = `Documento interno y confidencial de la redacción. No se publica ni se comparte fuera del equipo. Los principios públicos están en /principios-editoriales; este manual los desarrolla en procedimientos.

:::claves
- Ningún dato sin fuente. Ninguna cita sin grabación, documento o testigo identificable por la redacción.
- Dos fuentes independientes para todo lo que pueda dañar a una persona o institución.
- Ante la duda: borrador y consulta al editor. Llegar segundos es mejor que rectificar.
- Las correcciones se hacen a la vista, nunca en silencio.
:::

## 1. Flujo de trabajo y roles

| Rol | Puede | No puede |
|---|---|---|
| Redactor | Crear y editar sus borradores, subir fotos y videos, usar la vista previa | Publicar, retirar, borrar, editar piezas ajenas, gestionar temas/datos/tasas/denuncias |
| Editor | Todo lo del redactor + publicar, editar cualquier pieza, retirar, gestionar temas, datos, tasas y denuncias | Borrar definitivamente, editar este manual |
| Editor jefe | Todo lo editorial, borrado definitivo, edición del manual | Gestionar cuentas y claves de API |
| Propietario | Todo, incluidas cuentas y claves de API | — |

**Circuito estándar:** redactor → borrador → «Copiar enlace de revisión» → editor revisa (hechos, fuentes, titular, foto, etiquetas) → publica.

- Nadie publica una pieza propia de riesgo alto (acusaciones, menores, víctimas, salud, cifras oficiales en disputa) sin una segunda lectura.
- Toda acción queda en **Registro** con nombre, hora y versión anterior. Las cuentas son personales e intransferibles.
- Los agentes automáticos publican por la API con su propia clave y quedan registrados igual que una persona; un editor revisa su producción diaria.

## 2. Verificación

1. **Origen:** ¿quién lo dice primero y cómo lo sabe? Documento original > declaración directa > medio de referencia > redes.
2. **Confirmación:** dos fuentes independientes (que no se citen entre sí) para hechos sensibles. Una sola fuente oficial basta para el dato oficial, atribuido como tal.
3. **Material visual:** búsqueda inversa de imagen (Google Lens, Yandex, TinEye), fecha y lugar (sombras, carteles, clima, metadatos). Video: fotogramas clave por búsqueda inversa.
4. **Cifras:** fuente primaria, unidad, fecha y periodo. Comparar con la serie anterior; un salto anómalo se confirma antes de publicar.
5. **Redes sociales:** captura con fecha y URL antes de citar (las publicaciones se borran). Comprobar que la cuenta es auténtica.
6. **Lo que no se puede verificar no se publica como hecho.** Si es noticia que circule, se publica como «circula / no verificado» y se explica qué se sabe y qué no, o se hace una pieza \`verificacion\` con \`:::veredicto\`.

## 3. Fuentes y protección de fuentes

- Atribución en el texto: «según…», «de acuerdo con…». Todas las fuentes documentales, en el campo **Fuentes** con enlace.
- **Anonimato:** solo si la persona corre riesgo real (represalias laborales, policiales, migratorias) y la información es de interés público y no se obtiene de otro modo. El editor debe conocer la identidad; en el texto se explica por qué se protege («pidió no ser identificado por temor a represalias»).
- Nunca se publican datos que permitan identificar a una fuente protegida: cargo exacto, barrio, detalles físicos, metadatos de fotos (el sitio los elimina al subir, pero revisa el contenido visible).
- Los datos de quien envía una **denuncia** nunca se publican. Las denuncias no están verificadas: son pistas, no fuentes.
- Comunicaciones sensibles con fuentes: Signal con mensajes temporales. No guardar identidades de fuentes protegidas en el panel, en notas ni en correos.

## 4. Riesgo legal

### Difamación
- Toda acusación contra una persona identificable necesita prueba documental o dos fuentes, y **derecho de réplica**: se contacta al aludido antes de publicar y se recoge su respuesta o que no respondió («no respondió a la solicitud de comentarios de Al Blanco News»).
- Presunción de inocencia: «acusado», «detenido», «investigado»; nunca «culpable» sin sentencia.
- Las opiniones van en sección Opinión; los hechos en que se basan deben ser ciertos.

### Menores
- No se identifica a menores implicados en delitos, abusos, accidentes o salud, ni por nombre ni por imagen, escuela o familia. Rostros pixelados salvo consentimiento de los tutores y beneficio claro para el menor.

### Víctimas y tragedias
- Sin imágenes de cadáveres identificables ni de heridos en primer plano. Nombres de víctimas solo si las autoridades o la familia los han hecho públicos.
- Violencia de género y sexual: nunca identificar a la víctima; evitar detalles morbosos.

### Suicidio
- No detallar el método ni el lugar exacto, no simplificar causas, no usar «suicidio» en el titular salvo interés público claro. Incluir recursos de ayuda cuando proceda.

### Derechos de imagen y autor
- Solo fotos propias, cedidas con permiso o con licencia libre, siempre con **crédito** (\`imagenCredito\`). Agencias y otros medios: no, salvo licencia.
- Wikimedia Commons: verificar licencia y autor en la ficha del archivo. Redes sociales: se **incrustan** con el enlace, no se descargan.
- Textos de otros medios: se resume con palabras propias y se enlaza. Citas literales cortas y entrecomilladas.

## 5. Estilo

- **Titular:** 60–100 caracteres, verbo en presente, sujeto claro, sin clickbait ni preguntas retóricas. El titular debe poder sostenerse solo con lo que dice la entradilla.
- **Entradilla:** qué, quién, dónde, cuándo y por qué importa, en 1–2 frases.
- **Cuerpo:** pirámide invertida, párrafos de 2–4 frases, subtítulos \`##\` desde 400 palabras. Extensión: 300–800 (noticia), 800–1500 (reportaje, explicador).
- Siglas desarrolladas la primera vez: Unión Eléctrica (UNE), moneda libremente convertible (MLC).
- Vocabulario cubano cuando corresponde (guagua, mipyme, bodega, libreta), sin caricaturizar.
- Cifras: separador de miles con espacio fino o punto; porcentajes con coma decimal (12,5 %). Horas: 14:30. Fechas: 30 de noviembre de 2026.
- **Etiquetas:** 2–5, reutilizando temas existentes (\`/admin/taxonomy\`). Nunca la sección como etiqueta.
- **Tipos:** usar el correcto (noticia, análisis, opinión, reportaje, entrevista, explicador, en vivo, verificación). Afecta a la portada y a cómo lo entiende el lector.
- **Urgente:** solo para última hora real; se desmarca a las 6–12 h. **Destacado:** máximo 1–2 al día.

## 6. Correcciones

- Errores menores (tipográficos, una coma): se corrigen sin nota.
- Errores de hecho (cifra, nombre, fecha, atribución): se corrigen con PATCH y nota al final: «*Corrección (30/11/2026, 14:20): una versión anterior indicaba… El dato correcto es…*». El sitio marca «Actualizado» automáticamente.
- Errores graves (acusación infundada, pieza falsa): se retira, el editor jefe decide si se publica una rectificación aparte y se informa al propietario.
- **Nunca** borrar y volver a crear para ocultar un error. Nunca cambiar el sentido de un titular sin nota.
- Solicitudes de réplica o rectificación de terceros: se responden en 72 h como máximo; se registran en la nota interna.

## 7. Redes sociales

- Las cuentas personales del equipo no publican exclusivas antes que el sitio ni opinan de forma partidista sobre temas que cubren.
- En las cuentas del medio: el mismo estándar que en el sitio. Sin titulares distintos más alarmistas que el original.
- No se responde a provocaciones. Los errores señalados por lectores se comprueban y, si procede, se corrigen y se agradece.

## 8. Conflictos de interés y conducta

- Declarar al editor cualquier relación personal, económica o política con personas o empresas sobre las que se informa. En caso de conflicto, otra persona lleva la pieza.
- No aceptar pagos, regalos (más allá de lo simbólico), viajes pagados ni contenido patrocinado encubierto.
- Contenido patrocinado y publicidad: siempre identificados y separados de la información. La redacción no negocia con anunciantes.
- No grabar ni obtener información con engaño, salvo autorización expresa del editor jefe en casos de interés público grave sin otra vía.

## 9. Uso interno de herramientas de IA

- Permitido como apoyo: transcribir, traducir, resumir documentos, ordenar datos, proponer titulares, revisar ortografía, redactar borradores.
- **Todo lo que produce una herramienta de IA se verifica** contra la fuente original antes de publicar: cifras, nombres, fechas, citas. Las herramientas inventan.
- Nunca: generar fotos o videos realistas de hechos noticiosos, inventar citas, ni introducir documentos confidenciales o identidades de fuentes protegidas en servicios externos.
- La responsabilidad editorial es siempre de la persona que publica y del editor. Las piezas firman como Redacción.
- Los agentes automáticos del sitio siguen las reglas de \`AGENTS.md\` (sin datos inventados, fuentes obligatorias, borrador ante la duda).

## 10. Datos, encuestas y elecciones

- Solo datos de fuentes verificables, con fecha. **Nunca** inventar, estimar ni interpolar puntos para rellenar huecos.
- Encuestas: ficha técnica obligatoria en la nota (encargante, ejecutor, fechas, muestra, método, margen de error). No se publican encuestas sin ficha ni sondeos en línea como representativos.
- Elecciones: se publican resultados oficiales por corte con su hora. **El ganador solo se declara cuando lo hace la autoridad electoral** o, si no hay autoridad fiable, cuando el resultado es matemáticamente irreversible según los datos oficiales, con decisión del editor jefe.
- Tasas de cambio: valores de la fuente con su hora real; la fuente no se muestra en público.

## 11. Seguridad

- Contraseña personal de al menos 12 caracteres, no reutilizada. Gestor de contraseñas recomendado. Nunca compartir la cuenta.
- Cerrar sesión en equipos ajenos. Avisar de inmediato si se pierde un dispositivo: el propietario desactiva la cuenta y cierra sus sesiones.
- Claves de API: solo en variables de entorno, nunca en chats, correos ni repositorios.
- Archivos de denuncias: privados. Solo se publica material verificado y subido de nuevo como imagen con «Foto: cortesía de un lector».
- Ante amenazas, intentos de soborno o presiones: informar al editor jefe y al propietario por escrito.

## 12. Lista de comprobación antes de publicar

- [ ] Titular exacto, sin exagerar, 60–100 caracteres.
- [ ] Entradilla con lo esencial.
- [ ] Cada dato atribuido; campo **Fuentes** completo.
- [ ] Réplica pedida si hay acusaciones.
- [ ] Sin menores ni víctimas identificables; sin datos de fuentes protegidas.
- [ ] Foto con derechos, \`imagenAlt\` descriptivo y crédito.
- [ ] 2–5 etiquetas reutilizadas; sección y tipo correctos.
- [ ] Sin duplicado (buscar en el panel antes de crear).
- [ ] Vista previa revisada en móvil.
- [ ] Urgente/destacado solo si procede.
`;
