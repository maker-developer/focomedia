-- Generado por scripts/generar-seed.mjs — noticias de DEMOSTRACIÓN
DELETE FROM noticias WHERE ejemplo = 1;
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('apagones-oriente-cubano-deficit-generacion', 'Los apagones vuelven a superar las 20 horas diarias en el oriente cubano', 'El déficit de generación eléctrica se dispara con la salida de varias unidades termoeléctricas y obliga a nuevas afectaciones programadas en Holguín, Santiago y Granma.', 'Crisis energética', '2026-11-29T14:15:00.000Z', NULL, 'cuba', 'redaccion', 'Holguín', NULL, 'Ilustración: crisis energética en Cuba', NULL, '["Apagones","Energía","Unión Eléctrica"]', 'noticia', 1, 1, 1, '[{"nombre":"Parte diario de la Unión Eléctrica (ejemplo)"},{"nombre":"Testimonios recogidos por Al Blanco News"}]', 0, 1, 'publicado', 'Las provincias del oriente cubano enfrentan esta semana algunos de los cortes de electricidad más largos del año. En barrios de Holguín y Santiago de Cuba, vecinos reportan apenas tres o cuatro horas de corriente al día, casi siempre en horario de madrugada.

La causa inmediata es la salida simultánea de varias unidades de generación por averías y mantenimientos, que se suma a la falta de combustible para los motores de generación distribuida. El resultado es un déficit que, en horario pico, supera con holgura la mitad de la demanda nacional.

## Una rutina que se repite

Para muchas familias, la jornada se organiza alrededor del horario del corte. Se cocina cuando hay corriente, se cargan teléfonos y lámparas recargables, y se intenta salvar la comida del refrigerador.

> "Ya no planificamos el día, planificamos el apagón. Si llega la luz a las tres de la mañana, a esa hora se cocina."

Los negocios privados también acusan el golpe. Cafeterías y pequeños talleres que no cuentan con plantas eléctricas propias han reducido horarios o cerrado temporalmente.

## ¿Qué se espera en los próximos días?

Las autoridades del sector han anunciado la reincorporación gradual de algunas unidades, aunque sin fechas precisas. Especialistas consultados por Al Blanco News advierten que, sin inversiones de fondo en el sistema electroenergético, los picos de déficit seguirán repitiéndose cada vez que una planta salga de servicio.

- **Holguín y Granma:** afectaciones de más de 20 horas en circuitos residenciales.
- **Santiago de Cuba:** cortes rotativos con horarios cambiantes.
- **La Habana:** bloques de cuatro a seis horas sin servicio.

Al Blanco News seguirá actualizando esta información a medida que se publiquen los partes oficiales.', '<p>Las provincias del oriente cubano enfrentan esta semana algunos de los cortes de electricidad más largos del año. En barrios de Holguín y Santiago de Cuba, vecinos reportan apenas tres o cuatro horas de corriente al día, casi siempre en horario de madrugada.</p>
<p>La causa inmediata es la salida simultánea de varias unidades de generación por averías y mantenimientos, que se suma a la falta de combustible para los motores de generación distribuida. El resultado es un déficit que, en horario pico, supera con holgura la mitad de la demanda nacional.</p>
<h2>Una rutina que se repite</h2>
<p>Para muchas familias, la jornada se organiza alrededor del horario del corte. Se cocina cuando hay corriente, se cargan teléfonos y lámparas recargables, y se intenta salvar la comida del refrigerador.</p>
<blockquote>
<p>&quot;Ya no planificamos el día, planificamos el apagón. Si llega la luz a las tres de la mañana, a esa hora se cocina.&quot;</p>
</blockquote>
<p>Los negocios privados también acusan el golpe. Cafeterías y pequeños talleres que no cuentan con plantas eléctricas propias han reducido horarios o cerrado temporalmente.</p>
<h2>¿Qué se espera en los próximos días?</h2>
<p>Las autoridades del sector han anunciado la reincorporación gradual de algunas unidades, aunque sin fechas precisas. Especialistas consultados por Al Blanco News advierten que, sin inversiones de fondo en el sistema electroenergético, los picos de déficit seguirán repitiéndose cada vez que una planta salga de servicio.</p>
<ul>
<li><strong>Holguín y Granma:</strong> afectaciones de más de 20 horas en circuitos residenciales.</li>
<li><strong>Santiago de Cuba:</strong> cortes rotativos con horarios cambiantes.</li>
<li><strong>La Habana:</strong> bloques de cuatro a seis horas sin servicio.</li>
</ul>
<p>Al Blanco News seguirá actualizando esta información a medida que se publiquen los partes oficiales.</p>
', 272);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'apagones', 'Apagones' FROM noticias WHERE slug = 'apagones-oriente-cubano-deficit-generacion';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'energia', 'Energía' FROM noticias WHERE slug = 'apagones-oriente-cubano-deficit-generacion';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'union-electrica', 'Unión Eléctrica' FROM noticias WHERE slug = 'apagones-oriente-cubano-deficit-generacion';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Apagones Energía Unión Eléctrica' FROM noticias WHERE slug = 'apagones-oriente-cubano-deficit-generacion';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('atletismo-campeonato-mundial', 'Atletas cubanos se preparan para la temporada internacional con nuevas marcas', 'Saltadores y velocistas registran resultados prometedores en las primeras competencias del año.', NULL, '2026-11-25T17:00:00.000Z', NULL, 'deportes', 'redaccion', NULL, NULL, NULL, NULL, '["Atletismo"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'El atletismo sigue siendo una de las disciplinas donde Cuba mantiene presencia internacional. Las pruebas de salto, en particular, continúan dando alegrías a la afición.', '<p>El atletismo sigue siendo una de las disciplinas donde Cuba mantiene presencia internacional. Las pruebas de salto, en particular, continúan dando alegrías a la afición.</p>
', 25);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'atletismo', 'Atletismo' FROM noticias WHERE slug = 'atletismo-campeonato-mundial';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Atletismo' FROM noticias WHERE slug = 'atletismo-campeonato-mundial';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('beisbol-serie-nacional-arranque', 'Arranca la temporada de béisbol con estadios llenos pese a la crisis', 'La afición respondió en la jornada inaugural con gradas repletas en Santa Clara, Pinar del Río y La Habana. Los equipos, sin embargo, acusan la salida de decenas de peloteros.', NULL, '2026-11-29T02:10:00.000Z', NULL, 'deportes', 'redaccion', 'Santa Clara', NULL, NULL, NULL, '["Béisbol","Serie Nacional"]', 'noticia', 0, 0, 1, '[]', 0, 1, 'publicado', 'La pelota volvió a llenar los estadios. En la jornada inaugural de la temporada, miles de aficionados se dieron cita en los principales parques del país para ver a sus equipos, en un ambiente festivo que contrastó con las dificultades del día a día.

La alegría, sin embargo, convive con una preocupación creciente: la salida constante de jugadores hacia ligas extranjeras o hacia la emigración ha dejado nóminas jóvenes y con poca experiencia.

> "Venimos al estadio a olvidarnos un rato de todo. La pelota es lo único que no nos han quitado."

Los equipos favoritos para esta temporada mantienen a sus figuras principales, pero los mánagers reconocen que el nivel de la liga depende cada vez más del desarrollo de talentos menores de 23 años.', '<p>La pelota volvió a llenar los estadios. En la jornada inaugural de la temporada, miles de aficionados se dieron cita en los principales parques del país para ver a sus equipos, en un ambiente festivo que contrastó con las dificultades del día a día.</p>
<p>La alegría, sin embargo, convive con una preocupación creciente: la salida constante de jugadores hacia ligas extranjeras o hacia la emigración ha dejado nóminas jóvenes y con poca experiencia.</p>
<blockquote>
<p>&quot;Venimos al estadio a olvidarnos un rato de todo. La pelota es lo único que no nos han quitado.&quot;</p>
</blockquote>
<p>Los equipos favoritos para esta temporada mantienen a sus figuras principales, pero los mánagers reconocen que el nivel de la liga depende cada vez más del desarrollo de talentos menores de 23 años.</p>
', 125);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'beisbol', 'Béisbol' FROM noticias WHERE slug = 'beisbol-serie-nacional-arranque';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'serie-nacional', 'Serie Nacional' FROM noticias WHERE slug = 'beisbol-serie-nacional-arranque';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Béisbol Serie Nacional' FROM noticias WHERE slug = 'beisbol-serie-nacional-arranque';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('china-economia-aranceles', 'Las tensiones comerciales entre Washington y Pekín sacuden los mercados globales', 'El anuncio de nuevos aranceles provoca caídas en las bolsas asiáticas y reaviva el temor a una desaceleración mundial.', NULL, '2026-11-28T03:15:00.000Z', NULL, 'internacional', 'mesa-internacional', NULL, NULL, NULL, NULL, '["China","Comercio","Mercados"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Las bolsas asiáticas cerraron con fuertes pérdidas tras el anuncio de una nueva ronda de aranceles en la disputa comercial entre Estados Unidos y China.

Analistas temen que la escalada afecte a las cadenas de suministro y encarezca productos de consumo en todo el mundo, incluida América Latina, muy dependiente de las importaciones asiáticas.', '<p>Las bolsas asiáticas cerraron con fuertes pérdidas tras el anuncio de una nueva ronda de aranceles en la disputa comercial entre Estados Unidos y China.</p>
<p>Analistas temen que la escalada afecte a las cadenas de suministro y encarezca productos de consumo en todo el mundo, incluida América Latina, muy dependiente de las importaciones asiáticas.</p>
', 54);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'china', 'China' FROM noticias WHERE slug = 'china-economia-aranceles';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'comercio', 'Comercio' FROM noticias WHERE slug = 'china-economia-aranceles';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'mercados', 'Mercados' FROM noticias WHERE slug = 'china-economia-aranceles';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'China Comercio Mercados' FROM noticias WHERE slug = 'china-economia-aranceles';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('cine-festival-habana', 'El Festival de Cine de La Habana abre con salas llenas y una programación reducida', 'La cita cinematográfica más importante del país mantiene su convocatoria, aunque los apagones obligan a reorganizar proyecciones.', NULL, '2026-11-27T01:30:00.000Z', NULL, 'cultura', 'redaccion', 'La Habana', NULL, NULL, NULL, '["Cine","Festival","La Habana"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Las colas frente a los cines de La Rampa volvieron a ser imagen de diciembre. El festival de cine abrió con una programación más corta que en ediciones anteriores, condicionada por la situación energética.', '<p>Las colas frente a los cines de La Rampa volvieron a ser imagen de diciembre. El festival de cine abrió con una programación más corta que en ediciones anteriores, condicionada por la situación energética.</p>
', 34);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'cine', 'Cine' FROM noticias WHERE slug = 'cine-festival-habana';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'festival', 'Festival' FROM noticias WHERE slug = 'cine-festival-habana';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'la-habana', 'La Habana' FROM noticias WHERE slug = 'cine-festival-habana';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Cine Festival La Habana' FROM noticias WHERE slug = 'cine-festival-habana';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('colombia-paz-territorios', 'Colombia: comunidades rurales denuncian el avance de grupos armados en zonas de frontera', 'Organizaciones sociales piden más presencia del Estado en regiones donde la violencia ha desplazado a cientos de familias este año.', NULL, '2026-11-27T00:40:00.000Z', NULL, 'america-latina', 'mesa-internacional', NULL, NULL, NULL, NULL, '["Colombia","Conflicto"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Líderes comunitarios de varias regiones fronterizas de Colombia alertaron sobre el aumento de la presencia de grupos armados y economías ilegales.

Según organizaciones humanitarias, cientos de familias han tenido que abandonar sus hogares en lo que va de año.', '<p>Líderes comunitarios de varias regiones fronterizas de Colombia alertaron sobre el aumento de la presencia de grupos armados y economías ilegales.</p>
<p>Según organizaciones humanitarias, cientos de familias han tenido que abandonar sus hogares en lo que va de año.</p>
', 39);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'colombia', 'Colombia' FROM noticias WHERE slug = 'colombia-paz-territorios';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'conflicto', 'Conflicto' FROM noticias WHERE slug = 'colombia-paz-territorios';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Colombia Conflicto' FROM noticias WHERE slug = 'colombia-paz-territorios';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('cop-clima-acuerdo-financiacion', 'La cumbre del clima cierra con un acuerdo de financiación que no convence a los países insulares', 'Las naciones del Caribe y el Pacífico consideran insuficientes los fondos comprometidos para adaptación y pérdidas por desastres.', NULL, '2026-11-28T15:00:00.000Z', NULL, 'internacional', 'mesa-internacional', NULL, NULL, NULL, NULL, '["Clima","Caribe","Medio ambiente"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Tras dos semanas de negociaciones, la cumbre climática de Naciones Unidas concluyó con un acuerdo que eleva la financiación para países en desarrollo, aunque lejos de lo que reclamaban los más vulnerables.

Los pequeños estados insulares, incluidos varios del Caribe, advirtieron que el aumento del nivel del mar y la intensidad de los huracanes avanzan más rápido que los fondos disponibles.

Para Cuba y sus vecinos, la adaptación costera y la protección de la agricultura frente a la sequía son prioridades urgentes.', '<p>Tras dos semanas de negociaciones, la cumbre climática de Naciones Unidas concluyó con un acuerdo que eleva la financiación para países en desarrollo, aunque lejos de lo que reclamaban los más vulnerables.</p>
<p>Los pequeños estados insulares, incluidos varios del Caribe, advirtieron que el aumento del nivel del mar y la intensidad de los huracanes avanzan más rápido que los fondos disponibles.</p>
<p>Para Cuba y sus vecinos, la adaptación costera y la protección de la agricultura frente a la sequía son prioridades urgentes.</p>
', 82);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'clima', 'Clima' FROM noticias WHERE slug = 'cop-clima-acuerdo-financiacion';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'caribe', 'Caribe' FROM noticias WHERE slug = 'cop-clima-acuerdo-financiacion';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'medio-ambiente', 'Medio ambiente' FROM noticias WHERE slug = 'cop-clima-acuerdo-financiacion';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Clima Caribe Medio ambiente' FROM noticias WHERE slug = 'cop-clima-acuerdo-financiacion';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('cumbre-celac-migracion-regional', 'Gobiernos de la región buscan una respuesta común ante el aumento de la migración en tránsito', 'Cancilleres de una decena de países latinoamericanos acuerdan crear un mecanismo de coordinación para atender a los migrantes que cruzan Centroamérica y México.', NULL, '2026-11-29T13:30:00.000Z', NULL, 'america-latina', 'mesa-internacional', 'Ciudad de México', NULL, NULL, NULL, '["Migración","Diplomacia","Centroamérica"]', 'noticia', 1, 0, 0, '[]', 0, 1, 'publicado', 'Representantes de una decena de gobiernos latinoamericanos acordaron este fin de semana crear un mecanismo regional de coordinación para atender los flujos migratorios que atraviesan Centroamérica y México rumbo al norte.

El acuerdo contempla compartir datos sobre rutas y llegadas, reforzar la atención humanitaria en los puntos de mayor tránsito y abrir canales de regularización temporal en los países de acogida.

Organizaciones civiles celebraron la iniciativa, aunque advirtieron que los compromisos anteriores rara vez se tradujeron en recursos concretos sobre el terreno.

Entre los migrantes en tránsito figuran ciudadanos de Venezuela, Haití, Ecuador y Cuba, además de un número creciente de personas procedentes de fuera del continente.', '<p>Representantes de una decena de gobiernos latinoamericanos acordaron este fin de semana crear un mecanismo regional de coordinación para atender los flujos migratorios que atraviesan Centroamérica y México rumbo al norte.</p>
<p>El acuerdo contempla compartir datos sobre rutas y llegadas, reforzar la atención humanitaria en los puntos de mayor tránsito y abrir canales de regularización temporal en los países de acogida.</p>
<p>Organizaciones civiles celebraron la iniciativa, aunque advirtieron que los compromisos anteriores rara vez se tradujeron en recursos concretos sobre el terreno.</p>
<p>Entre los migrantes en tránsito figuran ciudadanos de Venezuela, Haití, Ecuador y Cuba, además de un número creciente de personas procedentes de fuera del continente.</p>
', 107);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'migracion', 'Migración' FROM noticias WHERE slug = 'cumbre-celac-migracion-regional';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'diplomacia', 'Diplomacia' FROM noticias WHERE slug = 'cumbre-celac-migracion-regional';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'centroamerica', 'Centroamérica' FROM noticias WHERE slug = 'cumbre-celac-migracion-regional';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Migración Diplomacia Centroamérica' FROM noticias WHERE slug = 'cumbre-celac-migracion-regional';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('elecciones-eeuu-voto-latino-florida', 'El voto latino en Florida, clave en la nueva batalla legislativa', 'Republicanos y demócratas intensifican su campaña entre los electores de origen cubano, venezolano y nicaragüense del sur de Florida.', NULL, '2026-11-28T21:45:00.000Z', NULL, 'estados-unidos', 'mesa-internacional', 'Miami', NULL, NULL, NULL, '["Florida","Elecciones","Comunidad cubana"]', 'analisis', 0, 0, 0, '[]', 0, 1, 'publicado', 'El sur de Florida vuelve a ser terreno de disputa. Tras los resultados de las elecciones de medio término, ambos partidos han redoblado su presencia en medios en español y en organizaciones comunitarias de Miami-Dade.

La comunidad cubanoamericana, históricamente decisiva, comparte ahora protagonismo con electores de origen venezolano, colombiano y nicaragüense, cuyas prioridades no siempre coinciden.

Los temas que más pesan: el costo de la vivienda, el seguro de las propiedades frente a huracanes y la política migratoria, que divide incluso a familias.', '<p>El sur de Florida vuelve a ser terreno de disputa. Tras los resultados de las elecciones de medio término, ambos partidos han redoblado su presencia en medios en español y en organizaciones comunitarias de Miami-Dade.</p>
<p>La comunidad cubanoamericana, históricamente decisiva, comparte ahora protagonismo con electores de origen venezolano, colombiano y nicaragüense, cuyas prioridades no siempre coinciden.</p>
<p>Los temas que más pesan: el costo de la vivienda, el seguro de las propiedades frente a huracanes y la política migratoria, que divide incluso a familias.</p>
', 84);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'florida', 'Florida' FROM noticias WHERE slug = 'elecciones-eeuu-voto-latino-florida';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'elecciones', 'Elecciones' FROM noticias WHERE slug = 'elecciones-eeuu-voto-latino-florida';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'comunidad-cubana', 'Comunidad cubana' FROM noticias WHERE slug = 'elecciones-eeuu-voto-latino-florida';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Florida Elecciones Comunidad cubana' FROM noticias WHERE slug = 'elecciones-eeuu-voto-latino-florida';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('emigrar-espana-nietos-cubanos', 'Miles de cubanos esperan turno para obtener la nacionalidad española por la Ley de Nietos', 'Los consulados en La Habana acumulan retrasos mientras el plazo de solicitud avanza. Te contamos en qué punto está el proceso.', NULL, '2026-11-27T18:10:00.000Z', NULL, 'migracion', 'redaccion', NULL, NULL, NULL, NULL, '["España","Ciudadanía","Migración"]', 'explicador', 0, 0, 0, '[]', 0, 1, 'publicado', 'La llamada Ley de Nietos abrió la puerta a la nacionalidad española a miles de descendientes de españoles en Cuba. Pero el volumen de solicitudes ha desbordado la capacidad de los consulados.

Quienes ya presentaron su documentación esperan meses —a veces más de un año— por una resolución. Las citas para nuevos trámites escasean y se agotan en minutos.', '<p>La llamada Ley de Nietos abrió la puerta a la nacionalidad española a miles de descendientes de españoles en Cuba. Pero el volumen de solicitudes ha desbordado la capacidad de los consulados.</p>
<p>Quienes ya presentaron su documentación esperan meses —a veces más de un año— por una resolución. Las citas para nuevos trámites escasean y se agotan en minutos.</p>
', 59);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'espana', 'España' FROM noticias WHERE slug = 'emigrar-espana-nietos-cubanos';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'ciudadania', 'Ciudadanía' FROM noticias WHERE slug = 'emigrar-espana-nietos-cubanos';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'migracion', 'Migración' FROM noticias WHERE slug = 'emigrar-espana-nietos-cubanos';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'España Ciudadanía Migración' FROM noticias WHERE slug = 'emigrar-espana-nietos-cubanos';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('emprendedores-mipymes-habana', 'Emprender en Cuba: cinco mipymes que se reinventan frente a la crisis', 'Panaderías con paneles solares, talleres de reparación y servicios de mensajería muestran la creatividad del sector privado.', NULL, '2026-11-26T18:00:00.000Z', NULL, 'cuba', 'mesa-economia', NULL, NULL, NULL, NULL, '["Mipymes","Emprendimiento"]', 'reportaje', 0, 0, 0, '[]', 0, 1, 'publicado', 'Pese a la inflación y los apagones, muchos pequeños negocios encuentran fórmulas para seguir abiertos. La energía solar, las ventas en línea y el trabajo en red son algunas de sus estrategias.', '<p>Pese a la inflación y los apagones, muchos pequeños negocios encuentran fórmulas para seguir abiertos. La energía solar, las ventas en línea y el trabajo en red son algunas de sus estrategias.</p>
', 32);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'mipymes', 'Mipymes' FROM noticias WHERE slug = 'emprendedores-mipymes-habana';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'emprendimiento', 'Emprendimiento' FROM noticias WHERE slug = 'emprendedores-mipymes-habana';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Mipymes Emprendimiento' FROM noticias WHERE slug = 'emprendedores-mipymes-habana';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('futbol-cubanos-ligas-extranjeras', 'Futbolistas cubanos brillan en ligas extranjeras y sueñan con la selección', 'Una nueva generación de jugadores formados fuera de la isla podría cambiar el rostro del fútbol cubano en las próximas eliminatorias.', NULL, '2026-11-28T01:00:00.000Z', NULL, 'deportes', 'redaccion', NULL, NULL, NULL, NULL, '["Fútbol","Selección"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Cada vez más futbolistas de origen cubano compiten en ligas de Europa, Estados Unidos y Centroamérica. Algunos ya han sido convocados a la selección nacional, en un cambio de política que podría elevar el nivel del equipo.', '<p>Cada vez más futbolistas de origen cubano compiten en ligas de Europa, Estados Unidos y Centroamérica. Algunos ya han sido convocados a la selección nacional, en un cambio de política que podría elevar el nivel del equipo.</p>
', 37);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'futbol', 'Fútbol' FROM noticias WHERE slug = 'futbol-cubanos-ligas-extranjeras';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'seleccion', 'Selección' FROM noticias WHERE slug = 'futbol-cubanos-ligas-extranjeras';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Fútbol Selección' FROM noticias WHERE slug = 'futbol-cubanos-ligas-extranjeras';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('habana-derrumbes-viviendas-centro', 'Lluvias intensas provocan nuevos derrumbes parciales en Centro Habana', 'Al menos cinco edificaciones sufrieron desprendimientos tras dos días de aguaceros. Vecinos denuncian que llevan años esperando una solución habitacional.', NULL, '2026-11-29T11:20:00.000Z', NULL, 'cuba', 'redaccion', 'La Habana', NULL, NULL, NULL, '["Vivienda","La Habana","Lluvias"]', 'noticia', 0, 1, 0, '[]', 0, 1, 'publicado', 'Las intensas lluvias de los últimos dos días provocaron derrumbes parciales en al menos cinco edificaciones de Centro Habana y La Habana Vieja, según reportes de vecinos y medios locales.

No se reportan víctimas, pero varias familias tuvieron que ser evacuadas hacia casas de familiares o albergues temporales.

El deterioro del fondo habitacional de la capital es un problema de décadas. Muchos de los inmuebles afectados habían sido declarados en peligro de derrumbe hace años, sin que sus ocupantes recibieran una alternativa.

> "Cada vez que llueve dormimos con un ojo abierto. Aquí nadie viene hasta que se cae algo."

Las autoridades municipales anunciaron la inspección de las viviendas más vulnerables en las zonas afectadas.', '<p>Las intensas lluvias de los últimos dos días provocaron derrumbes parciales en al menos cinco edificaciones de Centro Habana y La Habana Vieja, según reportes de vecinos y medios locales.</p>
<p>No se reportan víctimas, pero varias familias tuvieron que ser evacuadas hacia casas de familiares o albergues temporales.</p>
<p>El deterioro del fondo habitacional de la capital es un problema de décadas. Muchos de los inmuebles afectados habían sido declarados en peligro de derrumbe hace años, sin que sus ocupantes recibieran una alternativa.</p>
<blockquote>
<p>&quot;Cada vez que llueve dormimos con un ojo abierto. Aquí nadie viene hasta que se cae algo.&quot;</p>
</blockquote>
<p>Las autoridades municipales anunciaron la inspección de las viviendas más vulnerables en las zonas afectadas.</p>
', 114);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'vivienda', 'Vivienda' FROM noticias WHERE slug = 'habana-derrumbes-viviendas-centro';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'la-habana', 'La Habana' FROM noticias WHERE slug = 'habana-derrumbes-viviendas-centro';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'lluvias', 'Lluvias' FROM noticias WHERE slug = 'habana-derrumbes-viviendas-centro';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Vivienda La Habana Lluvias' FROM noticias WHERE slug = 'habana-derrumbes-viviendas-centro';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('inteligencia-artificial-america-latina', 'América Latina acelera la adopción de inteligencia artificial, pero con brechas profundas', 'Un informe regional muestra que el uso de herramientas de IA crece en empresas y gobiernos, mientras la conectividad sigue siendo desigual.', NULL, '2026-11-27T13:00:00.000Z', NULL, 'tecnologia', 'redaccion-ia', NULL, NULL, NULL, NULL, '["Inteligencia artificial","América Latina"]', 'noticia', 0, 0, 0, '[]', 1, 1, 'publicado', 'La adopción de inteligencia artificial avanza con rapidez en América Latina. Empresas de servicios, bancos y algunas administraciones públicas ya utilizan herramientas de IA para atención al cliente, análisis de datos y automatización.

Sin embargo, la falta de conectividad en zonas rurales y la escasez de profesionales especializados amenazan con ampliar la brecha entre países y dentro de ellos.', '<p>La adopción de inteligencia artificial avanza con rapidez en América Latina. Empresas de servicios, bancos y algunas administraciones públicas ya utilizan herramientas de IA para atención al cliente, análisis de datos y automatización.</p>
<p>Sin embargo, la falta de conectividad en zonas rurales y la escasez de profesionales especializados amenazan con ampliar la brecha entre países y dentro de ellos.</p>
', 59);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'inteligencia-artificial', 'Inteligencia artificial' FROM noticias WHERE slug = 'inteligencia-artificial-america-latina';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'america-latina', 'América Latina' FROM noticias WHERE slug = 'inteligencia-artificial-america-latina';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Inteligencia artificial América Latina' FROM noticias WHERE slug = 'inteligencia-artificial-america-latina';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('internet-datos-moviles-tarifas', 'Usuarios critican los nuevos paquetes de datos móviles: más caros y con menos megas', 'La reestructuración de las tarifas de internet móvil genera una ola de quejas en redes sociales.', NULL, '2026-11-28T14:30:00.000Z', NULL, 'tecnologia', 'redaccion', NULL, NULL, NULL, NULL, '["Internet","ETECSA","Conectividad"]', 'noticia', 0, 0, 1, '[]', 0, 1, 'publicado', 'Los nuevos paquetes de datos móviles han generado una fuerte reacción de los usuarios, que denuncian un encarecimiento del servicio en relación con los salarios.

Para muchos cubanos, internet es la vía para comunicarse con familiares en el exterior, trabajar a distancia o vender en línea.', '<p>Los nuevos paquetes de datos móviles han generado una fuerte reacción de los usuarios, que denuncian un encarecimiento del servicio en relación con los salarios.</p>
<p>Para muchos cubanos, internet es la vía para comunicarse con familiares en el exterior, trabajar a distancia o vender en línea.</p>
', 46);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'internet', 'Internet' FROM noticias WHERE slug = 'internet-datos-moviles-tarifas';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'etecsa', 'ETECSA' FROM noticias WHERE slug = 'internet-datos-moviles-tarifas';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'conectividad', 'Conectividad' FROM noticias WHERE slug = 'internet-datos-moviles-tarifas';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Internet ETECSA Conectividad' FROM noticias WHERE slug = 'internet-datos-moviles-tarifas';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('ley-migratoria-eeuu-cubanos-parole', 'Qué cambia para los cubanos con las nuevas reglas de asilo en la frontera de EE. UU.', 'Explicamos, punto por punto, qué significan las medidas anunciadas para quienes ya están en Estados Unidos, quienes esperan una cita y quienes piensan emigrar.', 'Explicador', '2026-11-28T23:00:00.000Z', NULL, 'migracion', 'redaccion', 'Miami', NULL, NULL, NULL, '["Migración","Asilo","Estados Unidos","Ley de Ajuste Cubano"]', 'explicador', 1, 0, 1, '[]', 0, 1, 'publicado', 'Las nuevas reglas de asilo en la frontera sur de Estados Unidos han generado dudas entre miles de cubanos. Aquí respondemos a las preguntas más frecuentes.

## ¿A quién afectan?

Principalmente a quienes intenten entrar por la frontera sin una cita previa o sin un permiso de viaje. Quienes ya se encuentran en EE. UU. con un proceso abierto no ven alterada su situación de forma inmediata.

## ¿Sigue vigente la Ley de Ajuste Cubano?

Sí. La ley permite solicitar la residencia permanente tras un año y un día en el país, siempre que la persona haya sido "admitida o recibida bajo palabra" (parole). La clave, como siempre, está en el documento con el que se entró.

## ¿Qué hacer si tengo un caso pendiente?

1. Revisa la fecha de tu próxima audiencia en el sistema de tribunales de inmigración.
2. Mantén tu dirección actualizada ante las autoridades migratorias.
3. Consulta con un abogado de inmigración acreditado; desconfía de "gestores" que prometen soluciones rápidas.

---

*Este explicador es informativo y no sustituye la asesoría legal profesional.*', '<p>Las nuevas reglas de asilo en la frontera sur de Estados Unidos han generado dudas entre miles de cubanos. Aquí respondemos a las preguntas más frecuentes.</p>
<h2>¿A quién afectan?</h2>
<p>Principalmente a quienes intenten entrar por la frontera sin una cita previa o sin un permiso de viaje. Quienes ya se encuentran en EE. UU. con un proceso abierto no ven alterada su situación de forma inmediata.</p>
<h2>¿Sigue vigente la Ley de Ajuste Cubano?</h2>
<p>Sí. La ley permite solicitar la residencia permanente tras un año y un día en el país, siempre que la persona haya sido &quot;admitida o recibida bajo palabra&quot; (parole). La clave, como siempre, está en el documento con el que se entró.</p>
<h2>¿Qué hacer si tengo un caso pendiente?</h2>
<ol>
<li>Revisa la fecha de tu próxima audiencia en el sistema de tribunales de inmigración.</li>
<li>Mantén tu dirección actualizada ante las autoridades migratorias.</li>
<li>Consulta con un abogado de inmigración acreditado; desconfía de &quot;gestores&quot; que prometen soluciones rápidas.</li>
</ol>
<hr>
<p><em>Este explicador es informativo y no sustituye la asesoría legal profesional.</em></p>
', 173);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'migracion', 'Migración' FROM noticias WHERE slug = 'ley-migratoria-eeuu-cubanos-parole';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'asilo', 'Asilo' FROM noticias WHERE slug = 'ley-migratoria-eeuu-cubanos-parole';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'estados-unidos', 'Estados Unidos' FROM noticias WHERE slug = 'ley-migratoria-eeuu-cubanos-parole';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'ley-de-ajuste-cubano', 'Ley de Ajuste Cubano' FROM noticias WHERE slug = 'ley-migratoria-eeuu-cubanos-parole';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Migración Asilo Estados Unidos Ley de Ajuste Cubano' FROM noticias WHERE slug = 'ley-migratoria-eeuu-cubanos-parole';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('libros-feria-autores-diaspora', 'Escritores de la diáspora presentan una antología que reúne tres generaciones de narrativa cubana', 'El volumen reúne cuentos escritos en Madrid, Miami, Ciudad de México y La Habana.', NULL, '2026-11-24T23:00:00.000Z', NULL, 'cultura', 'redaccion', NULL, NULL, NULL, NULL, '["Literatura","Diáspora"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Una nueva antología reúne a autores cubanos de dentro y fuera de la isla, con relatos que exploran el exilio, la memoria y la vida cotidiana.', '<p>Una nueva antología reúne a autores cubanos de dentro y fuera de la isla, con relatos que exploran el exilio, la memoria y la vida cotidiana.</p>
', 26);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'literatura', 'Literatura' FROM noticias WHERE slug = 'libros-feria-autores-diaspora';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'diaspora', 'Diáspora' FROM noticias WHERE slug = 'libros-feria-autores-diaspora';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Literatura Diáspora' FROM noticias WHERE slug = 'libros-feria-autores-diaspora';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('mexico-economia-nearshoring', 'México se consolida como destino de inversión manufacturera en la región', 'La relocalización de fábricas desde Asia impulsa el empleo industrial en el norte del país, pero también presiona el agua y la energía.', NULL, '2026-11-27T16:00:00.000Z', NULL, 'america-latina', 'mesa-internacional', NULL, NULL, NULL, NULL, '["México","Inversión","Industria"]', 'reportaje', 0, 0, 0, '[]', 0, 1, 'publicado', 'Estados como Nuevo León, Coahuila y Chihuahua concentran buena parte de las nuevas inversiones industriales en México, atraídas por la cercanía con el mercado estadounidense.

El auge genera empleo, pero también tensiones: la disponibilidad de agua y de electricidad se ha convertido en el principal cuello de botella para nuevos proyectos.', '<p>Estados como Nuevo León, Coahuila y Chihuahua concentran buena parte de las nuevas inversiones industriales en México, atraídas por la cercanía con el mercado estadounidense.</p>
<p>El auge genera empleo, pero también tensiones: la disponibilidad de agua y de electricidad se ha convertido en el principal cuello de botella para nuevos proyectos.</p>
', 51);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'mexico', 'México' FROM noticias WHERE slug = 'mexico-economia-nearshoring';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'inversion', 'Inversión' FROM noticias WHERE slug = 'mexico-economia-nearshoring';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'industria', 'Industria' FROM noticias WHERE slug = 'mexico-economia-nearshoring';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'México Inversión Industria' FROM noticias WHERE slug = 'mexico-economia-nearshoring';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('miami-vivienda-alquileres-cubanos', 'Alquilar en Miami: los recién llegados cubanos destinan más de la mitad de su sueldo a la renta', 'El alto costo de la vivienda empuja a muchas familias a compartir apartamentos o mudarse a ciudades del centro de Florida.', NULL, '2026-11-27T20:30:00.000Z', NULL, 'estados-unidos', 'redaccion', 'Hialeah', NULL, NULL, NULL, '["Miami","Vivienda","Comunidad cubana"]', 'reportaje', 0, 0, 1, '[]', 0, 1, 'publicado', 'Para los cubanos que llegan a Miami, encontrar un lugar donde vivir se ha convertido en el primer gran obstáculo. Las rentas de un apartamento de una habitación superan con facilidad los 2 000 dólares mensuales.

Muchos optan por compartir vivienda con familiares o conocidos, mientras que otros miran hacia Tampa, Orlando o incluso fuera de Florida, donde la vida resulta más asequible.', '<p>Para los cubanos que llegan a Miami, encontrar un lugar donde vivir se ha convertido en el primer gran obstáculo. Las rentas de un apartamento de una habitación superan con facilidad los 2 000 dólares mensuales.</p>
<p>Muchos optan por compartir vivienda con familiares o conocidos, mientras que otros miran hacia Tampa, Orlando o incluso fuera de Florida, donde la vida resulta más asequible.</p>
', 63);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'miami', 'Miami' FROM noticias WHERE slug = 'miami-vivienda-alquileres-cubanos';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'vivienda', 'Vivienda' FROM noticias WHERE slug = 'miami-vivienda-alquileres-cubanos';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'comunidad-cubana', 'Comunidad cubana' FROM noticias WHERE slug = 'miami-vivienda-alquileres-cubanos';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Miami Vivienda Comunidad cubana' FROM noticias WHERE slug = 'miami-vivienda-alquileres-cubanos';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('musica-cubana-premios-latinos', 'La música cubana arrasa en las nominaciones de los premios latinos', 'Artistas de la isla y de la diáspora suman nominaciones en géneros que van del son tradicional al reguetón y la música urbana.', NULL, '2026-11-28T16:00:00.000Z', NULL, 'cultura', 'redaccion', NULL, NULL, NULL, NULL, '["Música","Premios"]', 'noticia', 0, 0, 1, '[]', 0, 1, 'publicado', 'La música hecha por cubanos, dentro y fuera de la isla, vuelve a destacar en las nominaciones a los principales premios de la industria latina.

La lista incluye desde orquestas de son y timba hasta exponentes del género urbano, una muestra de la diversidad sonora que exporta la isla.', '<p>La música hecha por cubanos, dentro y fuera de la isla, vuelve a destacar en las nominaciones a los principales premios de la industria latina.</p>
<p>La lista incluye desde orquestas de son y timba hasta exponentes del género urbano, una muestra de la diversidad sonora que exporta la isla.</p>
', 49);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'musica', 'Música' FROM noticias WHERE slug = 'musica-cubana-premios-latinos';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'premios', 'Premios' FROM noticias WHERE slug = 'musica-cubana-premios-latinos';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Música Premios' FROM noticias WHERE slug = 'musica-cubana-premios-latinos';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('opinion-diaspora-puentes', 'La diáspora no es el problema: es parte de la solución', 'Millones de cubanos fuera de la isla sostienen a sus familias. Es hora de reconocer su papel en el futuro del país.', NULL, '2026-11-27T12:00:00.000Z', NULL, 'opinion', 'consejo-editorial', NULL, NULL, NULL, NULL, '["Diáspora","Editorial"]', 'opinion', 0, 0, 0, '[]', 0, 1, 'publicado', 'Las remesas, los paquetes y las inversiones en pequeños negocios convierten a la diáspora en uno de los motores reales de la economía cubana.', '<p>Las remesas, los paquetes y las inversiones en pequeños negocios convierten a la diáspora en uno de los motores reales de la economía cubana.</p>
', 24);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'diaspora', 'Diáspora' FROM noticias WHERE slug = 'opinion-diaspora-puentes';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'editorial', 'Editorial' FROM noticias WHERE slug = 'opinion-diaspora-puentes';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Diáspora Editorial' FROM noticias WHERE slug = 'opinion-diaspora-puentes';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('opinion-economia-reformas', 'Reformas a medias, resultados a medias', 'Abrir la puerta a las mipymes fue un paso. Dejarla entreabierta es condenarlas a sobrevivir.', NULL, '2026-11-25T12:00:00.000Z', NULL, 'opinion', 'consejo-editorial', NULL, NULL, NULL, NULL, '["Economía","Mipymes","Editorial"]', 'opinion', 0, 0, 0, '[]', 0, 1, 'publicado', 'El sector privado ha demostrado su capacidad de abastecer y generar empleo. Pero sin acceso a divisas, a crédito y a reglas estables, su crecimiento tiene techo.', '<p>El sector privado ha demostrado su capacidad de abastecer y generar empleo. Pero sin acceso a divisas, a crédito y a reglas estables, su crecimiento tiene techo.</p>
', 27);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'economia', 'Economía' FROM noticias WHERE slug = 'opinion-economia-reformas';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'mipymes', 'Mipymes' FROM noticias WHERE slug = 'opinion-economia-reformas';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'editorial', 'Editorial' FROM noticias WHERE slug = 'opinion-economia-reformas';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Economía Mipymes Editorial' FROM noticias WHERE slug = 'opinion-economia-reformas';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('opinion-energia-futuro', 'La luz no puede seguir siendo un privilegio', 'Sin electricidad no hay economía, ni salud, ni educación. El país necesita una estrategia energética honesta y con plazos.', NULL, '2026-11-28T12:00:00.000Z', NULL, 'opinion', 'consejo-editorial', NULL, NULL, NULL, NULL, '["Energía","Editorial"]', 'opinion', 0, 0, 0, '[]', 0, 1, 'publicado', 'Cada apagón es una pérdida: de comida, de horas de trabajo, de descanso, de esperanza. Durante años se han prometido soluciones que no llegan.

Cuba necesita una estrategia energética transparente, con metas medibles y con la participación de todos los actores capaces de invertir, incluidos los privados y la diáspora.', '<p>Cada apagón es una pérdida: de comida, de horas de trabajo, de descanso, de esperanza. Durante años se han prometido soluciones que no llegan.</p>
<p>Cuba necesita una estrategia energética transparente, con metas medibles y con la participación de todos los actores capaces de invertir, incluidos los privados y la diáspora.</p>
', 50);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'energia', 'Energía' FROM noticias WHERE slug = 'opinion-energia-futuro';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'editorial', 'Editorial' FROM noticias WHERE slug = 'opinion-energia-futuro';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Energía Editorial' FROM noticias WHERE slug = 'opinion-energia-futuro';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('opinion-periodismo-ia', 'Periodismo con inteligencia artificial: más rápido, nunca menos riguroso', 'Las herramientas de IA pueden ayudar a los medios pequeños a competir. Pero la responsabilidad final siempre es humana.', NULL, '2026-11-26T12:00:00.000Z', NULL, 'opinion', 'consejo-editorial', NULL, NULL, NULL, NULL, '["Periodismo","Inteligencia artificial"]', 'opinion', 0, 0, 0, '[]', 0, 1, 'publicado', 'Usamos inteligencia artificial para leer más fuentes, traducir, resumir y llegar antes. Pero ningún algoritmo decide qué es noticia ni firma por nosotros.', '<p>Usamos inteligencia artificial para leer más fuentes, traducir, resumir y llegar antes. Pero ningún algoritmo decide qué es noticia ni firma por nosotros.</p>
', 23);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'periodismo', 'Periodismo' FROM noticias WHERE slug = 'opinion-periodismo-ia';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'inteligencia-artificial', 'Inteligencia artificial' FROM noticias WHERE slug = 'opinion-periodismo-ia';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Periodismo Inteligencia artificial' FROM noticias WHERE slug = 'opinion-periodismo-ia';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('pensiones-jubilados-inflacion', 'Jubilados ante la inflación: cuando la pensión no alcanza para una semana', 'Con pensiones mínimas que apenas cubren unos pocos productos básicos, miles de adultos mayores dependen de la ayuda familiar o de trabajos informales.', NULL, '2026-11-27T16:45:00.000Z', NULL, 'economia', 'mesa-economia', 'Matanzas', NULL, NULL, NULL, '["Pensiones","Inflación","Adultos mayores"]', 'reportaje', 0, 0, 0, '[]', 0, 1, 'publicado', 'Para muchos jubilados cubanos, la pensión mensual se agota en pocos días. Una compra de huevos, aceite y arroz puede consumir la mayor parte del ingreso.

Algunos venden periódicos, cuidan autos o hacen colas por encargo para completar sus ingresos. Otros sobreviven gracias a la ayuda de hijos y nietos que emigraron.

> "Trabajé cuarenta años. Ahora tengo que esperar a que mi nieta me mande algo desde afuera para comer bien."

El envejecimiento de la población, uno de los más acelerados de América Latina, convierte la protección de los adultos mayores en uno de los grandes retos sociales del país.', '<p>Para muchos jubilados cubanos, la pensión mensual se agota en pocos días. Una compra de huevos, aceite y arroz puede consumir la mayor parte del ingreso.</p>
<p>Algunos venden periódicos, cuidan autos o hacen colas por encargo para completar sus ingresos. Otros sobreviven gracias a la ayuda de hijos y nietos que emigraron.</p>
<blockquote>
<p>&quot;Trabajé cuarenta años. Ahora tengo que esperar a que mi nieta me mande algo desde afuera para comer bien.&quot;</p>
</blockquote>
<p>El envejecimiento de la población, uno de los más acelerados de América Latina, convierte la protección de los adultos mayores en uno de los grandes retos sociales del país.</p>
', 100);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'pensiones', 'Pensiones' FROM noticias WHERE slug = 'pensiones-jubilados-inflacion';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'inflacion', 'Inflación' FROM noticias WHERE slug = 'pensiones-jubilados-inflacion';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'adultos-mayores', 'Adultos mayores' FROM noticias WHERE slug = 'pensiones-jubilados-inflacion';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Pensiones Inflación Adultos mayores' FROM noticias WHERE slug = 'pensiones-jubilados-inflacion';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('precios-combustible-gasolina-dolares', 'Más gasolineras venden combustible solo en dólares: qué implica para los conductores', 'La ampliación de la venta en divisas deja a quienes cobran en pesos con menos opciones y alimenta un mercado paralelo de combustible.', NULL, '2026-11-28T21:10:00.000Z', NULL, 'economia', 'mesa-economia', NULL, NULL, NULL, NULL, '["Combustible","Dolarización","Economía"]', 'explicador', 0, 0, 0, '[]', 0, 1, 'publicado', 'Cada vez más servicentros del país despachan combustible únicamente con tarjetas en divisas. Para taxistas, mensajeros y pequeños transportistas, el cambio obliga a comprar dólares en el mercado informal.

## La dolarización parcial avanza

La venta en divisas se extiende a sectores que antes operaban en pesos: electrodomésticos, materiales de construcción y ahora combustible. Economistas advierten que esta segmentación profundiza la desigualdad entre quienes reciben remesas y quienes viven solo de un salario en pesos.

## Un mercado paralelo

Donde escasea el combustible en pesos, crece la reventa. Los precios en la calle pueden duplicar o triplicar el precio oficial.', '<p>Cada vez más servicentros del país despachan combustible únicamente con tarjetas en divisas. Para taxistas, mensajeros y pequeños transportistas, el cambio obliga a comprar dólares en el mercado informal.</p>
<h2>La dolarización parcial avanza</h2>
<p>La venta en divisas se extiende a sectores que antes operaban en pesos: electrodomésticos, materiales de construcción y ahora combustible. Economistas advierten que esta segmentación profundiza la desigualdad entre quienes reciben remesas y quienes viven solo de un salario en pesos.</p>
<h2>Un mercado paralelo</h2>
<p>Donde escasea el combustible en pesos, crece la reventa. Los precios en la calle pueden duplicar o triplicar el precio oficial.</p>
', 98);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'combustible', 'Combustible' FROM noticias WHERE slug = 'precios-combustible-gasolina-dolares';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'dolarizacion', 'Dolarización' FROM noticias WHERE slug = 'precios-combustible-gasolina-dolares';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'economia', 'Economía' FROM noticias WHERE slug = 'precios-combustible-gasolina-dolares';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Combustible Dolarización Economía' FROM noticias WHERE slug = 'precios-combustible-gasolina-dolares';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('remesas-envios-nuevas-plataformas', 'Nuevas plataformas de envío de remesas compiten por el mercado cubano', 'Aplicaciones con entrega a domicilio en dólares y pagos con criptomonedas ganan terreno frente a los canales tradicionales.', NULL, '2026-11-28T17:30:00.000Z', NULL, 'economia', 'mesa-economia', NULL, NULL, NULL, NULL, '["Remesas","Fintech","Economía"]', 'reportaje', 0, 0, 0, '[]', 0, 1, 'publicado', 'El envío de dinero a Cuba vive una pequeña revolución. A los canales tradicionales —agencias, "mulas" y transferencias a tarjetas— se suman aplicaciones que prometen entrega en efectivo en dólares en menos de 48 horas.

Las comisiones varían mucho entre plataformas, y los usuarios comparan constantemente la tasa ofrecida con la del mercado informal.

## Lo que conviene revisar antes de enviar

- La comisión total, no solo la tasa anunciada.
- El plazo real de entrega y la cobertura por provincias.
- Las opiniones de otros usuarios y la existencia de un servicio de atención.

Expertos recomiendan desconfiar de ofertas con tasas muy por encima del promedio, una señal habitual de estafa.', '<p>El envío de dinero a Cuba vive una pequeña revolución. A los canales tradicionales —agencias, &quot;mulas&quot; y transferencias a tarjetas— se suman aplicaciones que prometen entrega en efectivo en dólares en menos de 48 horas.</p>
<p>Las comisiones varían mucho entre plataformas, y los usuarios comparan constantemente la tasa ofrecida con la del mercado informal.</p>
<h2>Lo que conviene revisar antes de enviar</h2>
<ul>
<li>La comisión total, no solo la tasa anunciada.</li>
<li>El plazo real de entrega y la cobertura por provincias.</li>
<li>Las opiniones de otros usuarios y la existencia de un servicio de atención.</li>
</ul>
<p>Expertos recomiendan desconfiar de ofertas con tasas muy por encima del promedio, una señal habitual de estafa.</p>
', 109);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'remesas', 'Remesas' FROM noticias WHERE slug = 'remesas-envios-nuevas-plataformas';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'fintech', 'Fintech' FROM noticias WHERE slug = 'remesas-envios-nuevas-plataformas';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'economia', 'Economía' FROM noticias WHERE slug = 'remesas-envios-nuevas-plataformas';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Remesas Fintech Economía' FROM noticias WHERE slug = 'remesas-envios-nuevas-plataformas';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('rutas-migratorias-nicaragua', 'Las rutas migratorias se diversifican: de Nicaragua a Serbia y Brasil', 'Ante el cierre de caminos tradicionales, los cubanos buscan nuevos destinos y corredores, muchas veces con altos riesgos y costos.', NULL, '2026-11-25T22:00:00.000Z', NULL, 'migracion', 'redaccion', NULL, NULL, NULL, NULL, '["Rutas migratorias","Migración"]', 'reportaje', 0, 0, 0, '[]', 0, 1, 'publicado', 'Las rutas que usan los cubanos para emigrar cambian al ritmo de las políticas de visado y de control fronterizo. Destinos antes poco habituales, como Brasil, Uruguay o algunos países de Europa del Este, ganan protagonismo.

Detrás de cada ruta hay redes de intermediarios que cobran miles de dólares, y riesgos que van desde la estafa hasta la trata de personas.', '<p>Las rutas que usan los cubanos para emigrar cambian al ritmo de las políticas de visado y de control fronterizo. Destinos antes poco habituales, como Brasil, Uruguay o algunos países de Europa del Este, ganan protagonismo.</p>
<p>Detrás de cada ruta hay redes de intermediarios que cobran miles de dólares, y riesgos que van desde la estafa hasta la trata de personas.</p>
', 61);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'rutas-migratorias', 'Rutas migratorias' FROM noticias WHERE slug = 'rutas-migratorias-nicaragua';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'migracion', 'Migración' FROM noticias WHERE slug = 'rutas-migratorias-nicaragua';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Rutas migratorias Migración' FROM noticias WHERE slug = 'rutas-migratorias-nicaragua';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('salud-medicamentos-escasez', 'Farmacias vacías: la escasez de medicamentos obliga a recurrir al mercado informal', 'Pacientes crónicos dependen de envíos desde el exterior y de grupos de intercambio en redes sociales para conseguir tratamientos básicos.', NULL, '2026-11-28T20:00:00.000Z', NULL, 'cuba', 'redaccion', 'Camagüey', NULL, NULL, NULL, '["Salud","Medicamentos"]', 'reportaje', 0, 0, 0, '[]', 0, 1, 'publicado', 'Antihipertensivos, antibióticos y analgésicos figuran entre los medicamentos más difíciles de encontrar en las farmacias estatales.

Grupos de WhatsApp y Telegram se han convertido en una red informal de intercambio y venta, donde los precios pueden multiplicar varias veces el valor oficial.', '<p>Antihipertensivos, antibióticos y analgésicos figuran entre los medicamentos más difíciles de encontrar en las farmacias estatales.</p>
<p>Grupos de WhatsApp y Telegram se han convertido en una red informal de intercambio y venta, donde los precios pueden multiplicar varias veces el valor oficial.</p>
', 42);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'salud', 'Salud' FROM noticias WHERE slug = 'salud-medicamentos-escasez';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'medicamentos', 'Medicamentos' FROM noticias WHERE slug = 'salud-medicamentos-escasez';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Salud Medicamentos' FROM noticias WHERE slug = 'salud-medicamentos-escasez';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('starlink-satelites-caribe', 'Internet por satélite: qué es y por qué se habla tanto de él en el Caribe', 'Te explicamos cómo funciona la conexión satelital de baja órbita y cuáles son sus límites legales y técnicos.', NULL, '2026-11-24T15:00:00.000Z', NULL, 'tecnologia', 'redaccion', NULL, NULL, NULL, NULL, '["Internet","Satélites"]', 'explicador', 0, 0, 0, '[]', 0, 1, 'publicado', 'La conexión a internet por satélites de baja órbita promete velocidades altas en lugares donde no llegan los cables. Pero su uso depende de autorizaciones nacionales y del acceso a los equipos receptores.', '<p>La conexión a internet por satélites de baja órbita promete velocidades altas en lugares donde no llegan los cables. Pero su uso depende de autorizaciones nacionales y del acceso a los equipos receptores.</p>
', 33);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'internet', 'Internet' FROM noticias WHERE slug = 'starlink-satelites-caribe';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'satelites', 'Satélites' FROM noticias WHERE slug = 'starlink-satelites-caribe';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Internet Satélites' FROM noticias WHERE slug = 'starlink-satelites-caribe';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('tasa-dolar-mercado-informal-record', 'El dólar marca un nuevo máximo en el mercado informal y presiona los precios en Cuba', 'La subida del dólar se traslada en pocos días a los precios de alimentos y productos de aseo en mipymes y mercados, mientras los salarios estatales siguen sin moverse.', 'Bolsillo', '2026-11-29T12:40:00.000Z', NULL, 'economia', 'mesa-economia', 'La Habana', NULL, NULL, NULL, '["Tasa de cambio","Inflación","Mipymes"]', 'analisis', 1, 0, 1, '[]', 0, 1, 'publicado', 'La cotización informal del dólar estadounidense volvió a subir esta semana y alcanzó su nivel más alto en lo que va de año. El euro y el MLC acompañan la tendencia, aunque con menor intensidad.

Para la mayoría de los cubanos, el efecto es inmediato: buena parte de los productos que se venden en mipymes y mercados se importan y se pagan en divisas, por lo que su precio en pesos cubanos se ajusta casi a la par que la tasa.

## Por qué sube

Economistas consultados apuntan a tres factores: la escasez de divisas en el sistema bancario, la demanda sostenida para importar y emigrar, y la desconfianza en el peso cubano como reserva de valor.

## Qué significa para un salario medio

| Producto | Precio hace un año (CUP) | Precio hoy (CUP) |
|---|---|---|
| Cartón de huevos | 2 600 | 3 300 |
| Litro de aceite | 900 | 1 150 |
| Kilo de arroz | 300 | 420 |

*Precios de referencia de ejemplo.*

Con un salario estatal que ronda los 5 000 a 6 000 pesos, una compra básica de alimentos puede consumir la totalidad del ingreso mensual. Las remesas se han convertido, para muchas familias, en la única forma de cubrir la diferencia.', '<p>La cotización informal del dólar estadounidense volvió a subir esta semana y alcanzó su nivel más alto en lo que va de año. El euro y el MLC acompañan la tendencia, aunque con menor intensidad.</p>
<p>Para la mayoría de los cubanos, el efecto es inmediato: buena parte de los productos que se venden en mipymes y mercados se importan y se pagan en divisas, por lo que su precio en pesos cubanos se ajusta casi a la par que la tasa.</p>
<h2>Por qué sube</h2>
<p>Economistas consultados apuntan a tres factores: la escasez de divisas en el sistema bancario, la demanda sostenida para importar y emigrar, y la desconfianza en el peso cubano como reserva de valor.</p>
<h2>Qué significa para un salario medio</h2>
<table>
<thead>
<tr>
<th>Producto</th>
<th>Precio hace un año (CUP)</th>
<th>Precio hoy (CUP)</th>
</tr>
</thead>
<tbody><tr>
<td>Cartón de huevos</td>
<td>2 600</td>
<td>3 300</td>
</tr>
<tr>
<td>Litro de aceite</td>
<td>900</td>
<td>1 150</td>
</tr>
<tr>
<td>Kilo de arroz</td>
<td>300</td>
<td>420</td>
</tr>
</tbody></table>
<p><em>Precios de referencia de ejemplo.</em></p>
<p>Con un salario estatal que ronda los 5 000 a 6 000 pesos, una compra básica de alimentos puede consumir la totalidad del ingreso mensual. Las remesas se han convertido, para muchas familias, en la única forma de cubrir la diferencia.</p>
', 195);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'tasa-de-cambio', 'Tasa de cambio' FROM noticias WHERE slug = 'tasa-dolar-mercado-informal-record';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'inflacion', 'Inflación' FROM noticias WHERE slug = 'tasa-dolar-mercado-informal-record';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'mipymes', 'Mipymes' FROM noticias WHERE slug = 'tasa-dolar-mercado-informal-record';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Tasa de cambio Inflación Mipymes' FROM noticias WHERE slug = 'tasa-dolar-mercado-informal-record';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('texas-frontera-detenciones', 'Las detenciones en la frontera sur caen a su nivel más bajo en años', 'Las autoridades atribuyen el descenso a las nuevas restricciones, mientras organizaciones de derechos humanos alertan sobre rutas más peligrosas.', NULL, '2026-11-26T14:00:00.000Z', NULL, 'estados-unidos', 'mesa-internacional', 'El Paso', NULL, NULL, NULL, '["Frontera","Migración"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Las cifras oficiales muestran un fuerte descenso de las detenciones en la frontera entre México y Estados Unidos en los últimos meses.

Organizaciones humanitarias advierten, sin embargo, que la caída puede esconder un aumento de los cruces por rutas más remotas y peligrosas.', '<p>Las cifras oficiales muestran un fuerte descenso de las detenciones en la frontera entre México y Estados Unidos en los últimos meses.</p>
<p>Organizaciones humanitarias advierten, sin embargo, que la caída puede esconder un aumento de los cruces por rutas más remotas y peligrosas.</p>
', 43);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'frontera', 'Frontera' FROM noticias WHERE slug = 'texas-frontera-detenciones';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'migracion', 'Migración' FROM noticias WHERE slug = 'texas-frontera-detenciones';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Frontera Migración' FROM noticias WHERE slug = 'texas-frontera-detenciones';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('transporte-guaguas-combustible', 'La falta de combustible reduce el transporte público a la mitad en varias provincias', 'Las paradas se llenan desde temprano y los viajes interprovinciales se cancelan con poco aviso.', NULL, '2026-11-27T23:30:00.000Z', NULL, 'cuba', 'redaccion', NULL, NULL, NULL, NULL, '["Transporte","Combustible"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Las dificultades con el suministro de combustible han reducido de forma drástica las rutas de ómnibus urbanos e interprovinciales.

Los trabajadores dependen cada vez más de transportistas privados, cuyos precios resultan inalcanzables para muchos.', '<p>Las dificultades con el suministro de combustible han reducido de forma drástica las rutas de ómnibus urbanos e interprovinciales.</p>
<p>Los trabajadores dependen cada vez más de transportistas privados, cuyos precios resultan inalcanzables para muchos.</p>
', 34);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'transporte', 'Transporte' FROM noticias WHERE slug = 'transporte-guaguas-combustible';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'combustible', 'Combustible' FROM noticias WHERE slug = 'transporte-guaguas-combustible';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Transporte Combustible' FROM noticias WHERE slug = 'transporte-guaguas-combustible';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('turismo-caida-visitantes', 'El turismo internacional sigue sin recuperar los niveles previos a la pandemia', 'La llegada de visitantes extranjeros se mantiene muy por debajo de las metas oficiales, con hoteles a media ocupación.', NULL, '2026-11-25T14:00:00.000Z', NULL, 'economia', 'mesa-economia', NULL, NULL, NULL, NULL, '["Turismo","Economía"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Los datos oficiales confirman que el turismo internacional, una de las principales fuentes de divisas, no logra despegar.

Expertos señalan la competencia de otros destinos del Caribe, las dificultades con los servicios básicos y el impacto de las restricciones de viaje.', '<p>Los datos oficiales confirman que el turismo internacional, una de las principales fuentes de divisas, no logra despegar.</p>
<p>Expertos señalan la competencia de otros destinos del Caribe, las dificultades con los servicios básicos y el impacto de las restricciones de viaje.</p>
', 41);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'turismo', 'Turismo' FROM noticias WHERE slug = 'turismo-caida-visitantes';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'economia', 'Economía' FROM noticias WHERE slug = 'turismo-caida-visitantes';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Turismo Economía' FROM noticias WHERE slug = 'turismo-caida-visitantes';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('ucrania-negociaciones-alto-el-fuego', 'Nueva ronda de contactos diplomáticos para un alto el fuego en Europa del Este', 'Mediadores europeos y de Oriente Medio reactivan conversaciones mientras continúan los ataques sobre infraestructura energética.', NULL, '2026-11-29T10:00:00.000Z', NULL, 'internacional', 'mesa-internacional', 'Ginebra', NULL, NULL, NULL, '["Europa","Guerra","Diplomacia"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Diplomáticos de varios países se reunieron en Ginebra para explorar un posible alto el fuego, en un nuevo intento por frenar un conflicto que ya ha dejado decenas de miles de víctimas.

Las partes mantienen posiciones alejadas sobre las condiciones previas, pero los mediadores destacan que el simple hecho de sentarse a la mesa es un avance.

Mientras tanto, los ataques contra la infraestructura energética se intensifican con la llegada del invierno, lo que eleva la preocupación por la población civil.', '<p>Diplomáticos de varios países se reunieron en Ginebra para explorar un posible alto el fuego, en un nuevo intento por frenar un conflicto que ya ha dejado decenas de miles de víctimas.</p>
<p>Las partes mantienen posiciones alejadas sobre las condiciones previas, pero los mediadores destacan que el simple hecho de sentarse a la mesa es un avance.</p>
<p>Mientras tanto, los ataques contra la infraestructura energética se intensifican con la llegada del invierno, lo que eleva la preocupación por la población civil.</p>
', 81);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'europa', 'Europa' FROM noticias WHERE slug = 'ucrania-negociaciones-alto-el-fuego';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'guerra', 'Guerra' FROM noticias WHERE slug = 'ucrania-negociaciones-alto-el-fuego';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'diplomacia', 'Diplomacia' FROM noticias WHERE slug = 'ucrania-negociaciones-alto-el-fuego';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Europa Guerra Diplomacia' FROM noticias WHERE slug = 'ucrania-negociaciones-alto-el-fuego';
INSERT INTO noticias (slug, titulo, entradilla, antetitulo, fecha, actualizado, seccion, autor, lugar, imagen, imagen_alt, imagen_credito, etiquetas, tipo, destacado, urgente, tendencia, fuentes, asistido_ia, ejemplo, estado, cuerpo_md, cuerpo_html, palabras) VALUES ('venezuela-crisis-politica-dialogo', 'Venezuela: oposición y gobierno exploran un nuevo canal de diálogo con mediación internacional', 'Fuentes diplomáticas confirman contactos preliminares, aunque ambas partes rebajan las expectativas de un acuerdo cercano.', NULL, '2026-11-28T19:20:00.000Z', NULL, 'america-latina', 'mesa-internacional', 'Caracas', NULL, NULL, NULL, '["Venezuela","Política"]', 'noticia', 0, 0, 0, '[]', 0, 1, 'publicado', 'Representantes del gobierno y de la oposición venezolana habrían mantenido contactos preliminares con la mediación de terceros países, según fuentes diplomáticas.

El objetivo sería establecer una hoja de ruta sobre garantías electorales y la liberación de presos políticos. Ambas partes, sin embargo, evitan hablar públicamente de negociación formal.', '<p>Representantes del gobierno y de la oposición venezolana habrían mantenido contactos preliminares con la mediación de terceros países, según fuentes diplomáticas.</p>
<p>El objetivo sería establecer una hoja de ruta sobre garantías electorales y la liberación de presos políticos. Ambas partes, sin embargo, evitan hablar públicamente de negociación formal.</p>
', 48);
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'venezuela', 'Venezuela' FROM noticias WHERE slug = 'venezuela-crisis-politica-dialogo';
INSERT OR IGNORE INTO noticia_etiquetas (noticia_id, slug, nombre) SELECT id, 'politica', 'Política' FROM noticias WHERE slug = 'venezuela-crisis-politica-dialogo';
INSERT INTO noticias_fts (rowid, titulo, entradilla, cuerpo, etiquetas) SELECT id, titulo, entradilla, cuerpo_md, 'Venezuela Política' FROM noticias WHERE slug = 'venezuela-crisis-politica-dialogo';
