// scripts/categorias-contenido.mjs
//
// Texto propio y extenso para la primera página de cada categoría. Es contenido
// editorial (no generado a partir del BOE) que explica cómo funcionan los
// procesos de cada sector, para que las páginas de categoría aporten valor por
// sí mismas además del listado de convocatorias.
//
// El HTML se inserta tal cual dentro de <article class="contenido">.
// {BASE} se sustituye por la ruta relativa a la raíz del sitio.
//
// Criterio de redacción: explicar lo que es estable y general (cómo se accede,
// qué fases hay, qué conviene comprobar) y remitir siempre a las bases de cada
// convocatoria para los datos concretos (plazas, requisitos exactos, fechas),
// que cambian de una convocatoria a otra.

export const CATEGORIA_CONTENIDO = {
  "policia-guardia-civil": `
<h2>Cómo se accede a la Policía y a la Guardia Civil</h2>
<p>En esta categoría conviven tres tipos de cuerpos con reglas muy distintas. La <strong>Policía Nacional</strong> y la <strong>Guardia Civil</strong> son cuerpos estatales: convoca el Ministerio del Interior, el proceso es único para toda España y el primer destino puede estar en cualquier provincia. Las <strong>policías locales</strong>, en cambio, las convoca cada ayuntamiento, siguiendo la ley de coordinación de policías locales de su comunidad autónoma, y la plaza es de ese municipio concreto.</p>
<p>Las policías autonómicas (Ertzaintza, Mossos d'Esquadra, Policía Foral de Navarra) publican sus procesos en el boletín de su comunidad y no suelen pasar por el BOE, así que es normal no verlas en este listado.</p>

<h2>Fases habituales del proceso</h2>
<p>Aunque cada convocatoria fija las suyas, casi todos los procesos policiales combinan varias pruebas eliminatorias:</p>
<ul>
  <li><strong>Prueba de conocimientos</strong> sobre el temario (derecho, ciencias sociales, materias técnico-científicas), normalmente tipo test.</li>
  <li><strong>Pruebas físicas</strong> con marcas mínimas que dependen de la edad y el sexo. Son la causa de eliminación más frecuente en quienes han preparado bien el temario pero no el físico.</li>
  <li><strong>Pruebas psicotécnicas</strong> y, en muchos casos, entrevista personal.</li>
  <li><strong>Reconocimiento médico</strong> conforme a un cuadro de exclusiones publicado en las bases.</li>
  <li>Un periodo de <strong>formación en academia</strong> y prácticas antes del nombramiento definitivo.</li>
</ul>

<h2>Qué comprobar antes de empezar a preparar</h2>
<p>Los requisitos de acceso en estos cuerpos son más estrictos que en el resto del empleo público, y conviene revisarlos en las bases antes de invertir meses de estudio: nacionalidad española, titulación mínima, límites de edad (cuando los hay), estatura en algunas convocatorias locales, permisos de conducir exigidos y ausencia de antecedentes penales. El cuadro de exclusiones médicas también merece una lectura atenta, porque algunas condiciones son motivo de exclusión aunque no impidan hacer vida normal.</p>
<p>Un consejo práctico: entrena el físico desde el primer día, en paralelo al temario. Las marcas no se mejoran en las últimas semanas, y llegar justo a las pruebas físicas después de aprobar el examen teórico es una de las situaciones más frustrantes del proceso.</p>
<p>Para entender la terminología de las bases (fase de oposición, nota de corte, lista de aprobados) puedes consultar nuestro <a href="{BASE}glosario.html">glosario</a> y la <a href="{BASE}guia.html">guía general de oposiciones</a>.</p>
<p><strong>Guía detallada:</strong> <a href="{BASE}articulos/oposicion-policia-nacional-escala-basica.html">Policía Nacional, Escala Básica</a>, requisitos, marcas de las pruebas físicas y examen.</p>`,

  "bomberos": `
<h2>Quién convoca las plazas de bombero</h2>
<p>En España no existe un cuerpo estatal de bomberos: el servicio de extinción de incendios depende de ayuntamientos (en las ciudades grandes), diputaciones provinciales, consorcios provinciales o servicios autonómicos de emergencias. Por eso cada convocatoria es independiente, con su propio temario, sus propias pruebas y su propio calendario, y las plazas se convocan de forma irregular: un mismo servicio puede pasar varios años sin sacar oposición y después convocar muchas plazas a la vez.</p>
<p>Las categorías más habituales son <strong>bombero</strong>, <strong>bombero-conductor</strong> y, ya por promoción interna, cabo y sargento. En algunos servicios también se convocan plazas de operador de sala o de técnico de prevención.</p>

<h2>Cómo suelen ser las pruebas</h2>
<p>Las oposiciones de bombero tienen fama de ser de las más exigentes del empleo público porque combinan varios bloques eliminatorios:</p>
<ul>
  <li><strong>Pruebas físicas</strong>: suelen incluir natación, carrera de velocidad y de resistencia, trepa de cuerda, press de banca o dominadas, entre otras. Cada convocatoria fija las suyas y las marcas mínimas.</li>
  <li><strong>Examen teórico</strong> sobre un temario que mezcla legislación (régimen local, protección civil), materias técnicas (física, química, hidráulica, construcción, mecánica) y conocimiento del territorio donde se presta el servicio: callejero, carreteras, polígonos y riesgos de la zona.</li>
  <li><strong>Pruebas prácticas</strong> o de habilidad: conducción de vehículos pesados, maniobras, trabajo en altura o claustrofobia, según la convocatoria.</li>
  <li><strong>Psicotécnico y reconocimiento médico</strong>.</li>
</ul>

<h2>Requisitos que conviene tener resueltos con antelación</h2>
<p>El requisito que más sorprende a quien empieza es el del <strong>permiso de conducir de vehículos pesados</strong> (habitualmente el C, a veces con remolque), que muchas convocatorias exigen tener ya en el momento de presentar la solicitud o antes de una fecha fija. Sacarlo lleva tiempo y dinero, así que conviene no dejarlo para el final. La titulación exigida suele ser la de Bachillerato o Técnico (subgrupo C1), pero varía según la convocatoria.</p>
<p>Como las bases completas se publican en el boletín provincial o autonómico y el BOE solo recoge el anuncio, te recomendamos consultar también el boletín de la comunidad correspondiente: tienes los enlaces en nuestra página de <a href="{BASE}boletines.html">boletines autonómicos</a>.</p>`,

  "sanidad": `
<h2>Cómo funciona el empleo público en sanidad</h2>
<p>La mayor parte del empleo público sanitario depende de los <strong>servicios de salud de las comunidades autónomas</strong> (SAS, SERMAS, Osakidetza, SERGAS, etc.), que son los que convocan las plazas de los hospitales y centros de salud de su territorio. El personal de estos servicios es <strong>personal estatutario</strong>, con un régimen propio regulado por el Estatuto Marco (Ley 55/2003), distinto del de los funcionarios de la Administración General.</p>
<p>A nivel estatal también se convocan plazas del Ministerio de Sanidad, del Instituto Nacional de Gestión Sanitaria (INGESA, que gestiona la sanidad pública de Ceuta y Melilla) y de organismos como la Sanidad de las Fuerzas Armadas o Instituciones Penitenciarias.</p>

<h2>Categorías más convocadas</h2>
<ul>
  <li><strong>Enfermería</strong> y <strong>enfermería especialista</strong> (matrona, salud mental, pediatría, etc.).</li>
  <li><strong>Técnico en Cuidados Auxiliares de Enfermería (TCAE)</strong> y otros técnicos sanitarios: laboratorio, radiodiagnóstico, farmacia...</li>
  <li><strong>Facultativos especialistas</strong>, que exigen haber completado la especialidad (habitualmente por la vía MIR).</li>
  <li>Categorías de gestión y servicios: <strong>celador</strong>, auxiliar administrativo, personal de mantenimiento, cocina o limpieza.</li>
</ul>

<h2>Concurso-oposición y bolsas de trabajo</h2>
<p>El sistema más habitual en sanidad es el <strong>concurso-oposición</strong>: un examen (normalmente tipo test, a veces con supuesto práctico) más una fase de méritos en la que puntúan la experiencia trabajada en servicios de salud, la formación continuada, los cursos acreditados y otros méritos. La experiencia suele pesar mucho, lo que favorece a quien ya trabaja como eventual o interino.</p>
<p>Por eso es muy importante entender las <strong>bolsas de trabajo</strong>: además de las plazas fijas, casi todos los servicios de salud mantienen listas para contratos temporales y sustituciones, y la nota del examen suele servir para ordenarlas. Presentarse a una oposición aunque no se aspire a plaza fija ese año puede ser la puerta de entrada para acumular experiencia. Lo explicamos con más detalle en el artículo sobre <a href="{BASE}articulos/bolsas-de-trabajo-y-interinidad.html">bolsas de trabajo e interinidad</a>.</p>
<p>Ten en cuenta que muchos procesos sanitarios se publican completos solo en el boletín autonómico. Si buscas plazas de un servicio de salud concreto, revisa también su boletín y su web de empleo.</p>
<p><strong>Guía detallada:</strong> <a href="{BASE}articulos/oposicion-enfermeria.html">Oposiciones de Enfermería</a>, comparamos las convocatorias de INGESA e Instituciones Penitenciarias.</p>`,

  "docencia": `
<h2>Dos mundos distintos: enseñanza no universitaria y universidad</h2>
<p>En esta categoría se agrupan procesos que funcionan de forma muy diferente. Por un lado están los <strong>cuerpos docentes no universitarios</strong>: maestros, profesores de enseñanza secundaria, profesores de formación profesional, de escuelas oficiales de idiomas, de música y artes escénicas, entre otros. Por otro, el <strong>profesorado universitario</strong> y el personal investigador.</p>

<h2>Oposiciones a cuerpos docentes</h2>
<p>Aunque los cuerpos docentes son estatales, las oposiciones las convocan las <strong>consejerías de educación de cada comunidad autónoma</strong> (y el Ministerio de Educación para Ceuta y Melilla). Cada comunidad decide qué especialidades convoca cada año, por lo que es habitual que una especialidad salga en unas comunidades y no en otras.</p>
<p>El sistema es de <strong>concurso-oposición</strong> con una estructura bastante estable:</p>
<ul>
  <li><strong>Fase de oposición</strong>, con una prueba de conocimientos de la especialidad (desarrollo de un tema y parte práctica) y una prueba de aptitud pedagógica en la que se defiende una programación didáctica y se expone una unidad didáctica.</li>
  <li><strong>Fase de concurso</strong>, en la que se valoran la experiencia docente previa, la formación académica y otros méritos.</li>
  <li><strong>Fase de prácticas</strong> tras ser seleccionado, antes del nombramiento como funcionario de carrera.</li>
</ul>
<p>Para secundaria, FP y otras enseñanzas, además del título universitario de la especialidad suele exigirse el <strong>máster de formación del profesorado</strong> (o la formación pedagógica equivalente). Para maestros, el grado de Educación Infantil o Primaria con la mención correspondiente.</p>

<h2>Plazas universitarias</h2>
<p>Las universidades públicas convocan sus propias plazas: profesor titular, catedrático y figuras contratadas como profesor ayudante doctor o profesor permanente laboral, conforme a la Ley Orgánica del Sistema Universitario. Para concursar a las plazas de los cuerpos docentes universitarios se exige estar previamente <strong>acreditado</strong> por la ANECA o la agencia autonómica que corresponda. Estas convocatorias suelen indicar el área de conocimiento y el perfil docente e investigador de la plaza, y conviene leerlas con atención porque cada una es muy específica.</p>
<p>Si quieres entender mejor los grupos y subgrupos profesionales en que se clasifican estas plazas, lo explicamos en <a href="{BASE}articulos/grupos-clasificacion-empleo-publico.html">grupos de clasificación del empleo público</a>.</p>`,

  "justicia": `
<h2>Los cuerpos de la Administración de Justicia</h2>
<p>La Administración de Justicia tiene sus propios cuerpos de funcionarios, distintos de los de la Administración General del Estado. Los más convocados son los <strong>cuerpos generales</strong>, que trabajan en juzgados, tribunales, fiscalías y registros civiles:</p>
<ul>
  <li><strong>Auxilio Judicial</strong> (subgrupo C2): actos de comunicación, apoyo a la actividad del juzgado, funciones de policía judicial en sentido amplio.</li>
  <li><strong>Tramitación Procesal y Administrativa</strong> (subgrupo C1): tramitación de los procedimientos y tareas administrativas de la oficina judicial.</li>
  <li><strong>Gestión Procesal y Administrativa</strong> (subgrupo A2): gestión y supervisión de la tramitación, con más responsabilidad.</li>
</ul>
<p>Además se convocan cuerpos especiales como el de <strong>Letrados de la Administración de Justicia</strong> (antes secretarios judiciales), médicos forenses o el Instituto Nacional de Toxicología y Ciencias Forenses. Las carreras judicial y fiscal (jueces y fiscales) tienen un proceso propio y muy exigente que se convoca de forma conjunta.</p>

<h2>Cómo se organizan las oposiciones de Justicia</h2>
<p>Los cuerpos generales se convocan normalmente de forma conjunta para todo el territorio, pero la elección de plaza se hace por <strong>ámbitos territoriales</strong>: las comunidades autónomas con competencias transferidas en Justicia tienen su propio ámbito, y en algunas se valora o exige el conocimiento de la lengua cooficial. Al presentar la solicitud se elige el ámbito por el que se concursa, y esa decisión condiciona el destino final, así que conviene pensarla bien.</p>
<p>Los exámenes suelen ser tipo test sobre derecho procesal, organización judicial y derecho constitucional y administrativo, con supuestos prácticos en los cuerpos de C1 y A2, y en algunos casos una prueba de ofimática o de mecanografía.</p>

<h2>Instituciones Penitenciarias</h2>
<p>Aunque no forman parte de la Administración de Justicia en sentido estricto, en esta categoría también aparecen a menudo convocatorias de <strong>Instituciones Penitenciarias</strong> (por ejemplo, el cuerpo de ayudantes), que dependen del Ministerio del Interior. Tienen su propio temario y suelen incluir un reconocimiento médico.</p>
<p>Como en el resto de convocatorias, el detalle (número de plazas por ámbito, temario, calendario de pruebas) está en las bases completas enlazadas desde cada anuncio del BOE. Si es tu primera oposición, nuestro artículo <a href="{BASE}articulos/como-empezar-a-opositar.html">cómo empezar a opositar desde cero</a> te ayudará a organizarte.</p>
<p><strong>Guía detallada:</strong> <a href="{BASE}articulos/oposicion-auxilio-judicial.html">Auxilio Judicial</a>, cómo se puntúa el examen, temario y plazas por territorio.</p>`,

  "administracion-general": `
<h2>La Administración General del Estado</h2>
<p>La Administración General del Estado (AGE) es el mayor empleador público de España: ministerios, delegaciones y subdelegaciones del Gobierno, la Agencia Tributaria, la Seguridad Social, el SEPE y una larga lista de organismos públicos. Sus plazas se incluyen cada año en la <a href="{BASE}articulos/oferta-de-empleo-publico-que-es.html">oferta de empleo público</a> y se convocan después, normalmente con un calendario bastante previsible.</p>

<h2>Los cuerpos generales, de menor a mayor nivel</h2>
<ul>
  <li><strong>Cuerpo General Auxiliar</strong> (subgrupo C2): es la puerta de entrada más habitual. Exige el título de Graduado en ESO o equivalente y suele ser de los procesos con más plazas y más aspirantes.</li>
  <li><strong>Cuerpo General Administrativo</strong> (subgrupo C1): exige Bachillerato o Técnico. Muchos funcionarios llegan a él por promoción interna desde el cuerpo auxiliar.</li>
  <li><strong>Cuerpo de Gestión de la Administración Civil del Estado</strong> (subgrupo A2): exige titulación universitaria y tiene un temario más extenso y un supuesto práctico.</li>
  <li><strong>Cuerpo Superior de Administradores Civiles del Estado</strong> (subgrupo A1): uno de los procesos más exigentes, con varios ejercicios eliminatorios y curso selectivo.</li>
</ul>
<p>A estos se suman cuerpos especializados muy convocados, como los de la <strong>Agencia Tributaria</strong> (agentes y técnicos de Hacienda, inspectores), la <strong>Seguridad Social</strong> (gestión, inspección, administración), Instituciones Penitenciarias o los cuerpos de estadísticos, informáticos (TIC) y otros técnicos.</p>

<h2>Cómo suele ser el proceso</h2>
<p>La mayoría de cuerpos generales se acceden por <strong>oposición</strong>, sin fase de méritos en el turno libre, lo que permite aprobar sin experiencia previa. El examen suele combinar un cuestionario tipo test sobre el temario (organización del Estado, derecho administrativo, gestión de personal y financiera) con una parte práctica, por ejemplo de ofimática en el cuerpo auxiliar o un supuesto en los cuerpos superiores.</p>
<p>Un rasgo importante de la AGE es la <strong>movilidad geográfica</strong>: las plazas se ofertan en distintas provincias y el destino se elige según el orden de puntuación. Quien queda en los primeros puestos elige antes; quien aprueba justo puede tener que trasladarse. Es un factor a valorar antes de elegir cuerpo.</p>
<p>Para saber cómo se cuentan los plazos de presentación de solicitudes (días hábiles, naturales, a partir de qué día), consulta nuestro artículo sobre <a href="{BASE}articulos/plazos-y-como-se-cuentan.html">plazos y cómo se cuentan</a>.</p>
<p><strong>Guía detallada:</strong> <a href="{BASE}articulos/oposicion-auxiliar-administrativo-estado.html">Auxiliar Administrativo del Estado</a>, plazas, examen y cambios en el temario de la última convocatoria.</p>`,

  "ayuntamientos": `
<h2>Por qué en el BOE solo aparece un resumen</h2>
<p>Los ayuntamientos, diputaciones, cabildos y consejos insulares convocan una cantidad enorme de plazas, pero su forma de publicarlas confunde a mucha gente. El proceso suele ser este:</p>
<ol>
  <li>Las <strong>bases completas</strong> (requisitos, temario, pruebas, baremo de méritos) se publican primero en el <strong>boletín oficial de la provincia</strong> y, a veces, también en el de la comunidad autónoma.</li>
  <li>Después, el <strong>BOE publica un extracto</strong> del anuncio: el ayuntamiento, el número de plazas, la denominación y una referencia al boletín donde están las bases.</li>
  <li>El <strong>plazo para presentar solicitudes</strong> empieza a contar, normalmente, desde el día siguiente a la publicación de ese extracto en el BOE. El plazo más habitual es de 20 días naturales, pero manda lo que digan las bases.</li>
</ol>
<p>Por eso, cuando ves en nuestro listado una convocatoria de un ayuntamiento, el texto del BOE te dirá poco sobre el puesto: para conocer los detalles hay que ir a las bases del boletín provincial. Tienes los enlaces a todos los boletines autonómicos en nuestra página de <a href="{BASE}boletines.html">boletines</a>.</p>

<h2>Qué tipo de plazas convocan las entidades locales</h2>
<p>La variedad es enorme: auxiliares administrativos y administrativos, técnicos de administración general, policía local, bomberos, conserjes y operarios de servicios, arquitectos e ingenieros municipales, trabajadores sociales, educadores, técnicos de deportes o de cultura, entre muchas otras. Algunas plazas son de <strong>funcionario</strong> y otras de <strong>personal laboral</strong>, y las bases lo indican siempre.</p>
<p>Mención aparte merecen los <strong>funcionarios con habilitación de carácter nacional</strong> (secretarios, interventores y tesoreros), que trabajan en ayuntamientos pero se seleccionan mediante un proceso estatal o autonómico específico.</p>

<h2>Ventajas e inconvenientes de opositar a un ayuntamiento</h2>
<p>Las oposiciones locales tienen una ventaja clara: <strong>sabes exactamente dónde vas a trabajar</strong>. No hay riesgo de destino a cientos de kilómetros. También suelen tener temarios más cortos y procesos con menos aspirantes que las grandes convocatorias estatales.</p>
<p>A cambio, cada ayuntamiento convoca pocas plazas y de forma irregular, muchas veces por <strong>concurso-oposición</strong> con méritos que favorecen a quien ya ha trabajado en la administración local, y cada proceso tiene su propio temario. Una estrategia frecuente es preparar un temario común de régimen local y presentarse a varias convocatorias de la zona. Lo explicamos con más detalle en nuestro artículo sobre <a href="{BASE}articulos/oposiciones-administracion-local-ayuntamientos.html">oposiciones en la administración local</a>.</p>`,

  "correos-empresas-publicas": `
<h2>Empleo en empresas públicas: no siempre es una oposición</h2>
<p>Las sociedades mercantiles estatales, las entidades públicas empresariales y otras empresas del sector público también contratan personal mediante procesos públicos, pero con una diferencia importante respecto a ministerios y ayuntamientos: su personal es, casi siempre, <strong>personal laboral</strong>, con contrato de trabajo sujeto al Estatuto de los Trabajadores y al convenio colectivo de la empresa, no funcionario.</p>
<p>Eso no significa que la selección sea libre. Como empresas del sector público, deben respetar los principios de igualdad, mérito, capacidad y publicidad, y por eso convocan procesos de selección abiertos con bases publicadas, pruebas y listas de aprobados.</p>

<h2>Correos</h2>
<p>La convocatoria más conocida de esta categoría es la de <strong>Correos</strong>, que periódicamente convoca procesos de ingreso como personal laboral fijo para puestos como reparto (a pie, en moto o en vehículo), agente de clasificación y atención al cliente. Suelen combinar un examen tipo test sobre los productos, servicios y procedimientos de la empresa con una fase de méritos en la que puntúa, entre otras cosas, la experiencia previa trabajando en Correos y algunos permisos de conducir.</p>
<p>Correos también mantiene <strong>bolsas de empleo temporal</strong> por provincia, a las que es habitual apuntarse para acumular experiencia que después puntúa en los procesos de ingreso fijo. Ten en cuenta que buena parte de la información de estos procesos se publica en la propia web de empleo de la empresa, y no siempre de forma completa en el BOE.</p>

<h2>Otras empresas y entidades públicas</h2>
<p>En el BOE aparecen también procesos de entidades como Adif, Renfe, Puertos del Estado y autoridades portuarias, Aena, Paradores, la Fábrica Nacional de Moneda y Timbre, o fundaciones y consorcios del sector público estatal. Cada una tiene su propio convenio, sus propias categorías profesionales y su propio sistema de selección, muchas veces por concurso-oposición o por concurso de méritos con entrevista.</p>
<p>Antes de presentarte, revisa siempre en las bases el tipo de contrato (fijo o temporal), la categoría y el grupo profesional según el convenio, y si el proceso genera una bolsa de empleo. Para entender la diferencia entre funcionario, personal laboral y personal estatutario, consulta nuestro <a href="{BASE}glosario.html">glosario de términos</a>.</p>`,

  "fuerzas-armadas": `
<h2>Formas de ingresar en las Fuerzas Armadas</h2>
<p>El acceso a las Fuerzas Armadas (Ejército de Tierra, Armada, Ejército del Aire y del Espacio y Cuerpos Comunes) lo convoca el <strong>Ministerio de Defensa</strong>, y hay varias vías según la escala a la que se aspire:</p>
<ul>
  <li><strong>Tropa y marinería</strong>: es la vía de entrada con menos requisitos académicos. Defensa la convoca por ciclos de selección a lo largo del año, con plazas distribuidas por especialidades y unidades. El compromiso inicial es temporal, con posibilidad de renovarlo y de acceder más adelante a una relación de servicios de larga duración.</li>
  <li><strong>Suboficiales</strong>: ingreso en las academias de suboficiales, con acceso directo o por promoción interna desde tropa y marinería.</li>
  <li><strong>Oficiales</strong>: ingreso en las academias militares, por acceso directo con estudios previos o como alumno que cursa allí un grado universitario.</li>
  <li><strong>Cuerpos comunes</strong> (Jurídico, Intervención, Sanidad y Músicas Militares): acceso con titulación universitaria específica.</li>
</ul>

<h2>Cómo suele ser el proceso de selección</h2>
<p>Los procesos militares combinan, en distinta proporción según la escala, una <strong>valoración de méritos</strong> (titulación, idiomas, otros méritos académicos), <strong>pruebas de aptitud</strong> (psicotécnicas, de personalidad y de conocimientos o de lengua inglesa), <strong>pruebas físicas</strong> y un <strong>reconocimiento médico</strong>. Superado el proceso, se ingresa en un centro de formación militar, donde se cursa un periodo de formación antes del nombramiento o la firma del compromiso.</p>

<h2>Qué conviene revisar en las bases</h2>
<p>Los requisitos varían bastante entre convocatorias, así que antes de presentarte comprueba con calma: nacionalidad exigida (en tropa y marinería pueden participar también nacionales de determinados países), límites de edad, titulación mínima, cuadro médico de exclusiones (que incluye, por ejemplo, condiciones de agudeza visual o tatuajes en zonas visibles con el uniforme en algunos casos) y el baremo de méritos.</p>
<p>Ten presente que en muchas de estas convocatorias la solicitud y la elección de especialidad o destino se hacen a través de los canales propios del Ministerio de Defensa, y que el BOE recoge la resolución oficial de la convocatoria. Para entender términos como fase de concurso, baremo o lista de admitidos, puedes consultar nuestro <a href="{BASE}glosario.html">glosario</a>.</p>`,

  "tecnico-ingenieria": `
<h2>Plazas técnicas: titulación específica y temarios especializados</h2>
<p>En esta categoría reunimos las convocatorias de <strong>cuerpos y plazas técnicas</strong>: ingenieros, arquitectos, ingenieros técnicos y arquitectos técnicos, técnicos informáticos, técnicos de medio ambiente, de laboratorio o de investigación, entre otros. Lo que tienen en común es que exigen una <strong>titulación concreta</strong> (no vale cualquier grado universitario) y que su temario combina una parte general de derecho administrativo con una parte técnica muy extensa.</p>

<h2>Dónde están estas plazas</h2>
<ul>
  <li><strong>Administración General del Estado</strong>: cuerpos de ingenieros de caminos, canales y puertos del Estado; ingenieros industriales; ingenieros agrónomos y de montes; arquitectos de la Hacienda Pública; cuerpos de sistemas y tecnologías de la información (TIC); y escalas técnicas de organismos públicos de investigación, entre otros.</li>
  <li><strong>Comunidades autónomas</strong>: cuerpos facultativos y técnicos de sus administraciones, en áreas como obras públicas, medio ambiente, agricultura o industria.</li>
  <li><strong>Administración local</strong>: arquitectos, ingenieros y técnicos municipales, muy demandados en ayuntamientos medianos y grandes para urbanismo, obras, servicios y medio ambiente.</li>
  <li><strong>Universidades y centros de investigación</strong>: técnicos de laboratorio, de apoyo a la investigación y de servicios informáticos.</li>
</ul>

<h2>Cómo suele ser el proceso</h2>
<p>Los cuerpos técnicos superiores (subgrupo A1) suelen tener varios ejercicios eliminatorios: un test o un examen escrito de temas generales, uno o varios ejercicios de desarrollo de temas técnicos y un <strong>supuesto práctico</strong> en el que se resuelve un caso real de la profesión (un proyecto, un informe, un cálculo). En los subgrupos A2 la estructura es similar, con un temario algo más reducido.</p>
<p>Un rasgo característico de estas convocatorias es que, para algunos cuerpos, hay <strong>más plazas que aspirantes preparados</strong>, sobre todo en perfiles TIC e ingenierías muy demandadas por el sector privado. Eso hace que el esfuerzo de preparación tenga, en muchos casos, una probabilidad de éxito mayor que en los cuerpos generales más masificados.</p>
<p>Si trabajas mientras preparas, como es habitual en perfiles técnicos, te puede servir nuestro artículo sobre cómo <a href="{BASE}articulos/compaginar-trabajo-y-oposicion.html">compaginar trabajo y oposición</a>.</p>`,

  "otros": `
<h2>Qué encontrarás en esta categoría</h2>
<p>Nuestra clasificación es automática: se hace a partir del título de cada anuncio del BOE y del organismo que lo publica. Cuando un anuncio no encaja claramente en ninguna de las categorías principales, aparece aquí. Eso incluye procesos muy variados: plazas de organismos públicos poco frecuentes, procesos de órganos constitucionales (como el Congreso, el Senado, el Tribunal de Cuentas o el Consejo de Estado), entidades como el Banco de España o la CNMV, y anuncios cuyo título no indica con claridad el tipo de puesto.</p>
<p>Por eso merece la pena revisar esta categoría de vez en cuando aunque busques algo concreto: es posible que una convocatoria que te interesa esté aquí porque su título no contenía las palabras que usamos para clasificarla.</p>

<h2>No todos los anuncios son convocatorias nuevas</h2>
<p>La sección de oposiciones y concursos del BOE no publica solo convocatorias. También incluye listas de admitidos y excluidos, nombramientos de tribunales, fechas de examen, relaciones de aprobados, correcciones de errores y nombramientos de funcionarios. En cada ficha intentamos indicar de qué tipo de trámite se trata, pero para saber exactamente qué implica un anuncio lo mejor es abrir el texto oficial.</p>
<p>Si un anuncio es una lista de admitidos y no apareces en ella, o apareces como excluido, normalmente hay un plazo breve para subsanar. Te explicamos qué hacer en el artículo <a href="{BASE}articulos/que-hacer-si-te-excluyen-de-una-oposicion.html">qué hacer si te excluyen de una oposición</a>.</p>

<h2>Cómo sacarle partido al listado</h2>
<ul>
  <li>Usa el <a href="{BASE}todas.html">buscador</a> para filtrar por palabras del título o del organismo, en lugar de recorrer las categorías.</li>
  <li>Consulta también el listado por <a href="{BASE}comunidades.html">comunidad autónoma</a> si lo que te importa es dónde está la plaza.</li>
  <li>Recuerda que muchas convocatorias autonómicas y locales se publican completas solo en sus boletines: tienes los enlaces en <a href="{BASE}boletines.html">boletines autonómicos</a>.</li>
</ul>
<p>Si detectas una convocatoria mal clasificada, nos ayuda mucho que nos lo digas desde la página de <a href="{BASE}contacto.html">contacto</a>.</p>`,
};
