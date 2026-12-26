// scripts/guias-oposiciones.mjs
//
// Guías de oposiciones concretas. Mismo formato que los artículos: se publican en /articulos/.
// Todos los datos salen de convocatorias publicadas en el BOE, citadas al final de cada guía.
// Cuando salga una convocatoria nueva hay que revisar plazas, plazos, tasas y ejercicios.

const boe = (id, texto) =>
  `<a href="https://www.boe.es/diario_boe/txt.php?id=${id}" target="_blank" rel="noopener">${texto}</a>`;

const tabla = (cabecera, filas) => `<div class="tabla-scroll"><table>
<thead><tr>${cabecera.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead>
<tbody>
${filas.map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("\n")}
</tbody></table></div>`;

export const GUIAS_OPOSICIONES = [
  {
    slug: "oposicion-auxiliar-administrativo-estado",
    titulo: "Auxiliar Administrativo del Estado: plazas, examen y temario de la convocatoria de 2026",
    descripcion:
      "1.450 plazas libres con el título de la ESO: cómo es el examen, qué cambia respecto al año anterior, temario, tasas y reparto por comunidades.",
    fecha: "2026-12-26",
    cuerpo: `
<p>El Cuerpo General Auxiliar de la Administración del Estado (subgrupo C2) es una de las puertas de entrada más conocidas al empleo público: pide el título de la ESO y se decide con un solo día de examen. La última convocatoria se publicó en el BOE el 26 de noviembre de 2026. Esto es lo que dicen sus bases, comparado con las del año anterior.</p>

<h2>Lo esencial</h2>
${tabla(["", "Convocatoria de 2026"], [
  ["Plazas de ingreso libre", "1.450 (141 reservadas a personas con discapacidad)"],
  ["Titulación", "Graduado en ESO o equivalente"],
  ["Sistema", "Oposición, con un ejercicio único de dos partes"],
  ["Tasa", "11,66 € (5,83 € para familia numerosa general)"],
  ["Plazo de solicitud", "20 días hábiles desde el día siguiente a la publicación"],
])}
<p><strong>Atención al plazo.</strong> Se empezó a contar el 27 de noviembre. Descontando fines de semana y los festivos nacionales del 8 y el 25 de diciembre, según nuestro cálculo termina el lunes 28 de diciembre de 2026. Es un cálculo nuestro, no una fecha que figure en las bases: compruébala en el servicio de inscripción del Punto de Acceso General y no esperes al último día. Si llegas tarde, esta guía te sirve para preparar la siguiente.</p>

<h2>Cómo es el examen</h2>
<p>Las dos partes se hacen seguidas, el mismo día, y hay que aprobar las dos:</p>
<ul>
  <li><strong>Primera parte:</strong> hasta 60 preguntas. 30 son del bloque I del temario (organización pública) y otras 30 son psicotécnicas, de aptitudes administrativas, numéricas o verbales.</li>
  <li><strong>Segunda parte:</strong> hasta 50 preguntas del bloque II (actividad administrativa y ofimática), referidas a Windows 11 y a la versión de escritorio de Microsoft 365.</li>
</ul>
<p>Cada parte vale 50 puntos y se aprueba con 25. Esos 25 puntos no equivalen a acertar la mitad: la Comisión Permanente de Selección decide después cuántos aciertos netos hacen falta, con un mínimo del 30 % de la puntuación posible. Por eso la nota de corte cambia cada año.</p>
<p>Cada error resta un tercio de un acierto y las respuestas en blanco no restan. Con 30 aciertos y 9 errores, por ejemplo, tu puntuación directa es 27.</p>

<h2>Qué cambia respecto a la convocatoria anterior</h2>
<p>Hemos comparado el anexo de esta convocatoria con el de la publicada el 22 de diciembre de 2025. Si estudias con material del año pasado, fíjate en esto:</p>
${tabla(["", "Anterior", "2026"], [
  ["Plazas libres", "1.700", "1.450"],
  ["Tiempo de examen", "90 minutos", "110 minutos"],
  ["Tema de Internet", "Origen, protocolos, servicios y navegadores", "Navegadores y asistentes de inteligencia artificial: uso responsable y riesgos"],
  ["Tema de correo", "Outlook", "Outlook, y además Teams y OneDrive"],
  ["Tema de Windows", "Citaba Copilot", "Ya no lo cita"],
  ["Tema de Access", "Incluía importar, vincular y exportar datos", "Ese apartado desaparece"],
])}
<p>El número de preguntas no varía, así que hay 20 minutos más para lo mismo: de unos 49 segundos por pregunta se pasa a una media de 60.</p>

<h2>El temario</h2>
<p>Son 28 temas. El bloque I tiene 16: Constitución, Cortes, Poder Judicial, Gobierno, organización territorial, Unión Europea, procedimiento administrativo, protección de datos, función pública, presupuesto e igualdad. El bloque II tiene 12: cuatro de atención al público, registro, archivo y administración electrónica, y ocho de informática (conceptos básicos, Windows, explorador de archivos, Word, Excel, Access, Outlook e Internet).</p>
<p>Al repartir el tiempo conviene mirar el peso de cada parte y no solo el número de temas. Los psicotécnicos no aparecen en el temario, pero son 30 de las 110 preguntas, tantas como los 16 temas del bloque I. Y en caso de empate se mira primero la nota de la segunda parte, la de ofimática.</p>

<h2>Dónde están las plazas</h2>
<p>Las bases incluyen una previsión orientativa, que puede cambiar cuando se ofrezcan los destinos:</p>
${tabla(["Territorio", "Plazas"], [
  ["Comunidad de Madrid", "716"], ["Cataluña", "154"], ["Andalucía", "136"], ["Castilla y León", "66"],
  ["Comunitat Valenciana", "62"], ["Canarias", "44"], ["Castilla-La Mancha", "40"], ["Galicia", "33"],
  ["Aragón", "31"], ["País Vasco", "30"], ["Illes Balears", "26"], ["Región de Murcia", "26"],
  ["Extremadura", "22"], ["Principado de Asturias", "15"], ["Cantabria", "12"], ["Navarra", "12"],
  ["Ceuta", "10"], ["Melilla", "9"], ["La Rioja", "8"],
])}
<p>Las cifras son las del cuadro del BOE, que sumadas dan 1.452 aunque su total indique 1.450.</p>
<p>Casi la mitad de las plazas previstas están en Madrid. Los puestos se adjudican por orden de nota, así que quien quiera quedarse en una provincia con pocas vacantes necesita una puntuación alta, no solo aprobar.</p>

<h2>Una alternativa que cuesta más encontrar: los ayuntamientos</h2>
<p>Los ayuntamientos también convocan plazas de auxiliar administrativo, pero buscarlas en el BOE por el nombre del puesto casi no funciona. De los 5.820 anuncios que habíamos recogido entre el 1 de junio y el 26 de diciembre de 2026, 3.647 eran de administración local, y sus títulos suelen decir solo «convocatoria para proveer una plaza», sin aclarar de qué. Hay que abrir el anuncio y seguir hasta el boletín provincial, como explicamos en <a href="../articulos/oposiciones-administracion-local-ayuntamientos.html">oposiciones en ayuntamientos</a>.</p>

<h2>Fuentes oficiales</h2>
<ul>
  <li>${boe("BOE-A-2026-24839", "BOE-A-2026-24839")}: convocatoria de 24 de noviembre de 2026 (normas comunes y anexo I).</li>
  <li>${boe("BOE-A-2025-26262", "BOE-A-2025-26262")}: convocatoria de 18 de diciembre de 2025, usada en la comparación.</li>
</ul>
<p class="aviso-contenido">Resumen elaborado a partir de las bases publicadas en el BOE y revisado el 26 de diciembre de 2026. No sustituye a la convocatoria: antes de inscribirte, comprueba el texto oficial y sus posibles correcciones.</p>`,
  },

  {
    slug: "oposicion-policia-nacional-escala-basica",
    titulo: "Policía Nacional (Escala Básica): requisitos, pruebas físicas y examen",
    descripcion:
      "Requisitos, prueba de conocimientos, marcas de las físicas, entrevista y psicotécnicos de la convocatoria de 2.704 plazas de julio de 2026.",
    fecha: "2026-12-26",
    cuerpo: `
<p>La oposición a policía de la Escala Básica combina temario, pruebas físicas, reconocimiento médico, entrevista y psicotécnicos, y todas las pruebas son eliminatorias. Esta guía resume las bases publicadas en el BOE el 10 de julio de 2026. Su plazo de inscripción ya se cerró, pero son la mejor referencia para preparar la próxima, a falta de lo que digan las nuevas bases.</p>

<h2>Plazas y requisitos</h2>
<p>Se convocaron 2.704 plazas: 2.163 de oposición libre y 541 reservadas a militares profesionales de tropa y marinería con al menos cinco años de servicio. Las reservadas que queden sin cubrir pasan al turno libre. Los requisitos principales, que deben cumplirse al terminar el plazo de solicitud, son:</p>
<ul>
  <li>Nacionalidad española y 18 años cumplidos, sin superar la edad máxima de jubilación en la Policía Nacional.</li>
  <li>Título de <strong>Bachiller</strong> o equivalente.</li>
  <li>Permiso de conducir de la clase <strong>B</strong>.</li>
  <li><strong>Nivel A2 de inglés o francés</strong>, acreditado con uno de los certificados que enumeran las bases. Sin él quedas fuera del proceso.</li>
  <li>No tener condenas por delito doloso grave o menos grave, ni estar separado del servicio o inhabilitado.</li>
  <li>No estar incluido en el cuadro médico de exclusiones, no consumir drogas y comprometerse a portar armas.</li>
</ul>
<p>El plazo de solicitud fue de solo <strong>15 días hábiles</strong> y la tasa, de 15,57 €. El idioma y el carné no se consiguen en tres semanas, así que conviene tenerlos resueltos antes de que salga la convocatoria.</p>

<h2>Primera prueba: conocimientos</h2>
<p>Son 100 preguntas con tres respuestas posibles, en 50 minutos: 30 segundos por pregunta. El temario tiene 45 temas, repartidos en ciencias jurídicas (26), ciencias sociales (11) y materias técnico-científicas (8).</p>
<p>Cada error resta medio acierto. Con 70 aciertos, 20 errores y 10 en blanco, la cuenta es 70 − 10 = 60, es decir, un 6 sobre 10.</p>
<p>El mínimo es un 3, pero ese número engaña: en el turno libre solo pasan las mejores notas, hasta 1,75 aspirantes por plaza. Con 2.163 plazas eran unas 3.785 personas, más quienes empataran con la última. El corte real lo pone el nivel de los demás, no el 3.</p>

<h2>Segunda prueba: aptitud física</h2>
<p>Hay tres ejercicios, puntuados de 0 a 10. Un 0 en cualquiera elimina y la media de los tres debe llegar a 5. Estas son las marcas de referencia del baremo:</p>
${tabla(["Ejercicio", "Para no ser eliminado (1 punto)", "Para un 5", "Para un 10"], [
  ["Circuito de agilidad, hombres", "11,6 s", "10,5 s", "8,2 s"],
  ["Circuito de agilidad, mujeres", "12,7 s", "11,6 s", "9,3 s"],
  ["Dominadas, hombres", "5", "10", "17"],
  ["Suspensión en barra, mujeres", "36 s", "57 s", "95 s"],
  ["Carrera de 1.000 m, hombres", "3 min 48 s", "3 min 24 s", "2 min 54 s"],
  ["Carrera de 1.000 m, mujeres", "4 min 45 s", "4 min 9 s", "3 min 24 s"],
])}
<p>Como cuenta la media, un ejercicio flojo se puede compensar: un 3 en dominadas (7 repeticiones) con un 6 en cada uno de los otros dos da exactamente un 5. Lo que no se compensa es un 0. Además, la nota física se suma a la de conocimientos en la calificación final de la oposición, así que mejorar marcas también sirve para subir puestos. A quienes aprueban se les suman después los puntos por idiomas y por los méritos que recogen las bases, como el tiempo servido en las Fuerzas Armadas.</p>
<p>Ese día hay que llevar un <strong>certificado médico</strong> que indique que puedes hacer esas pruebas. Sin él te excluyen.</p>

<h2>Tercera prueba: médico, entrevista y psicotécnicos</h2>
<ul>
  <li><strong>Reconocimiento médico.</strong> Se aplica el cuadro de exclusiones del Real Decreto 326/2021. Las bases recuerdan que el Tribunal Supremo anuló dos de sus causas, relativas a la cirugía intraocular y a la corrección refractiva, y que ya no se aplican.</li>
  <li><strong>Entrevista.</strong> Valora seis criterios: socialización, comunicación, orientación hacia las metas, personalidad, observaciones clínicas y competencias profesionales. Se empieza con seis puntos y hay que conservarlos todos: una valoración negativa en un solo criterio supone el «no apto». Hay que llevar currículum y vida laboral.</li>
  <li><strong>Psicotécnicos.</strong> Uno o varios test de aptitudes, con un máximo de 60 minutos. El tribunal fija la nota mínima y el resultado es apto o no apto.</li>
</ul>

<h2>Después de aprobar</h2>
<p>Superar la oposición no es el final: quedan un curso de formación y un módulo de prácticas en un puesto de trabajo. Los requisitos hay que mantenerlos durante todo ese tiempo.</p>

<h2>Cómo ordenar la preparación</h2>
<ol>
  <li><strong>Resuelve primero lo que te puede dejar fuera sin examinarte:</strong> Bachiller, carné B, A2 y cuadro médico, que figura en el anexo IV de las bases.</li>
  <li><strong>Mide tus marcas físicas desde el principio.</strong> Si estás cerca del 0 en alguna, esa es tu prioridad.</li>
  <li><strong>Haz test cronometrados con la penalización real.</strong> Con tres opciones y un error que resta medio acierto, contestar totalmente al azar no aporta nada de media. Si puedes descartar una opción, sí compensa.</li>
</ol>
<p>Si tienes un grado universitario, mira también la Escala Ejecutiva: el mismo día se convocaron 150 plazas de inspector, con nivel B1 de inglés o francés.</p>

<h2>Fuentes oficiales</h2>
<ul>
  <li>${boe("BOE-A-2026-15055", "BOE-A-2026-15055")}: convocatoria de la Escala Básica, con temario (anexo I), pruebas físicas (anexo II) y cuadro médico (anexo IV).</li>
  <li>${boe("BOE-A-2026-19277", "BOE-A-2026-19277")}: lista definitiva de admitidos. Las fechas de las pruebas se consultan en el portal del aspirante de la Policía Nacional.</li>
  <li>${boe("BOE-A-2026-15054", "BOE-A-2026-15054")}: convocatoria de la Escala Ejecutiva.</li>
</ul>
<p class="aviso-contenido">Resumen elaborado a partir de las bases publicadas en el BOE y revisado el 26 de diciembre de 2026. Las marcas, los requisitos y el temario pueden cambiar en la próxima convocatoria: consulta siempre el texto oficial.</p>`,
  },

  {
    slug: "oposicion-auxilio-judicial",
    titulo: "Auxilio Judicial: requisitos, examen, temario y plazas por territorio",
    descripcion:
      "Con el título de la ESO y dos ejercicios tipo test el mismo día: cómo se puntúa, qué temas entran y cuántas plazas hubo en cada territorio.",
    fecha: "2026-12-26",
    cuerpo: `
<p>Auxilio Judicial es el cuerpo general de la Administración de Justicia al que se accede con el título de la ESO. En la última convocatoria de turno libre, publicada en el BOE el 30 de diciembre de 2025, todo el examen fue tipo test y no hubo que redactar temas. Sus bases sirven de referencia para preparar la siguiente.</p>

<h2>Lo esencial</h2>
${tabla(["", "Convocatoria publicada en diciembre de 2025"], [
  ["Plazas de turno libre", "425 (43 reservadas a personas con discapacidad)"],
  ["Titulación", "Graduado en ESO o equivalente"],
  ["Edad", "16 años cumplidos y no haber llegado a la jubilación forzosa"],
  ["Sistema", "Oposición, sin fase de méritos"],
  ["Tasa", "11,66 € (5,83 € para familia numerosa general)"],
  ["Plazo de solicitud", "20 días hábiles"],
  ["Fecha fijada para el examen", "3 de octubre de 2026"],
])}
<p>Entre la convocatoria y el examen pasaron unos nueve meses. Es una buena referencia para planificarse, aunque nada garantiza que se repita.</p>

<h2>Los dos ejercicios</h2>
${tabla(["", "Primer ejercicio", "Segundo ejercicio"], [
  ["Contenido", "Test sobre el temario", "Test sobre 2 casos prácticos de diligencia judicial"],
  ["Preguntas", "100, con 4 opciones", "40, con 4 opciones"],
  ["Tiempo", "100 minutos", "60 minutos"],
  ["Acierto", "+0,60", "+1"],
  ["Error", "−0,15", "−0,25"],
  ["Puntuación máxima", "60", "40"],
  ["Mínimo para aprobar", "30", "20"],
])}
<p>Se hacen el mismo día, uno a continuación del otro, y los dos son eliminatorios. La nota final es la suma. En el caso práctico cada acierto vale más que en el teórico, así que dejarlo para las últimas semanas sale caro.</p>
<p>Un ejemplo del primer ejercicio: con 60 aciertos, 28 errores y 12 en blanco, la nota es 36 − 4,2 = 31,8 puntos, aprobado por poco. Un error resta la cuarta parte de un acierto. Con cuatro opciones, eso significa que contestar no perjudica de media ni siquiera al azar, y que compensa claramente si descartas alguna respuesta.</p>
<p>Aprobar los dos ejercicios <strong>no asegura la plaza</strong>: el número de aprobados finales no puede superar el de plazas de cada territorio.</p>

<h2>Elegir territorio: una decisión importante</h2>
<p>En la solicitud se elige <strong>un solo ámbito territorial</strong>. Compites con quienes eligieron el mismo y, si apruebas, tu destino estará allí. Las plazas que quedan desiertas en un territorio no se suman a otro. Este fue el reparto:</p>
${tabla(["Ámbito territorial", "Plazas"], [
  ["Madrid", "98"], ["Ámbito del Ministerio de Justicia", "90"], ["Andalucía", "52"], ["Aragón", "31"],
  ["Comunidad Valenciana", "30"], ["Canarias", "29"], ["Galicia", "26"], ["Navarra", "25"],
  ["País Vasco", "14"], ["Cataluña", "12"], ["Asturias", "9"], ["La Rioja", "8"], ["Cantabria", "1"],
])}
<p>Más plazas no equivale a más fácil, porque también suelen atraer a más gente. Para comparar territorios, busca en el BOE y en la web del Ministerio las notas de los aprobados de procesos anteriores. En las comunidades con lengua oficial propia, acreditarla puntúa aparte y solo influye en el orden para elegir destino dentro de esa comunidad.</p>

<h2>El temario</h2>
<p>Son 26 temas, que se pueden agrupar así:</p>
<ul>
  <li><strong>Constitución y organización del Estado (temas 1 a 5):</strong> Constitución, igualdad, Gobierno y Administración, organización territorial y Unión Europea.</li>
  <li><strong>Organización judicial y personal (6 a 15):</strong> Poder Judicial, tribunales, derechos de los ciudadanos ante la Justicia, oficina judicial, letrados, cuerpos de funcionarios y libertad sindical.</li>
  <li><strong>Procedimientos (16 a 20):</strong> civil, ejecución, penal, contencioso-administrativo y laboral.</li>
  <li><strong>Trabajo diario del juzgado (21 a 26):</strong> actos procesales, resoluciones, actos de comunicación, Registro Civil y archivo judicial.</li>
</ul>
<p>El segundo ejercicio trata de diligencias judiciales, por lo que los temas de procedimientos y de actos de comunicación merecen más de una vuelta. Y cuidado con los manuales antiguos: el temario ya habla de los Tribunales de Instancia, la nueva organización que sustituye a los juzgados tradicionales.</p>

<h2>¿Auxilio o Tramitación?</h2>
<p>La misma orden convocó 1.155 plazas de Tramitación Procesal, que pide Bachillerato y tiene tres ejercicios. Los exámenes de los dos cuerpos se fijaron para el mismo día y a la misma hora, así que hay que elegir uno. Parte de la materia coincide. Si tienes Bachillerato, compara los dos temarios antes de decidirte: Tramitación añade informática y más temas, pero ofrecía casi el triple de plazas.</p>

<h2>Fuentes oficiales</h2>
<ul>
  <li>${boe("BOE-A-2025-27053", "BOE-A-2025-27053")}: Orden PJC/1549/2025, con las plazas (anexo II), los ejercicios (anexo V) y los temarios (anexo VI).</li>
  <li>${boe("BOE-A-2026-18721", "BOE-A-2026-18721")}: lista definitiva de admitidos, sedes y fecha del examen.</li>
</ul>
<p class="aviso-contenido">Resumen elaborado a partir de las bases publicadas en el BOE y revisado el 26 de diciembre de 2026. La próxima convocatoria puede cambiar plazas, temario o ejercicios: consulta siempre el texto oficial.</p>`,
  },

  {
    slug: "oposicion-enfermeria",
    titulo: "Oposiciones de Enfermería: INGESA, Instituciones Penitenciarias y servicios de salud",
    descripcion:
      "Dos convocatorias estatales de 2026 comparadas: plazas, exámenes, penalización y méritos, y dónde buscar las de cada comunidad autónoma.",
    fecha: "2026-12-26",
    cuerpo: `
<p>No existe una única oposición de Enfermería. Cada servicio de salud autonómico convoca la suya, y el Estado tiene otras propias. En otoño de 2026 coincidieron en el BOE dos convocatorias estatales muy distintas, que sirven para ver hasta qué punto cambia la preparación según a cuál te presentes.</p>

<h2>Dos convocatorias, dos exámenes</h2>
${tabla(["", "INGESA (Ceuta y Melilla)", "Instituciones Penitenciarias"], [
  ["Publicación en el BOE", "5 de octubre de 2026", "27 de octubre de 2026"],
  ["Plazas de acceso libre", "93 (10 para discapacidad)", "35"],
  ["Vínculo", "Personal estatutario fijo", "Funcionario de carrera (A2)"],
  ["Sistema", "Concurso-oposición", "Oposición y periodo de prácticas"],
  ["Examen", "Un ejercicio tipo test", "Tres ejercicios: test, temas escritos y supuestos prácticos"],
  ["Cada error del test resta", "1/4 de un acierto", "1/3 de un acierto"],
  ["Méritos", "Hasta 100 puntos", "No hay fase de méritos"],
])}
<p>En los dos casos se pide el Grado o la Diplomatura en Enfermería y el plazo de solicitud fue de 20 días hábiles, ya terminado. En INGESA hubo además 5 plazas de promoción interna.</p>

<h2>INGESA: test y méritos</h2>
<p>El Instituto Nacional de Gestión Sanitaria gestiona la sanidad pública de Ceuta y Melilla, y el examen se hace en esas dos ciudades. El turno libre tiene un ejercicio de 180 minutos con 100 preguntas de temario y dos supuestos prácticos de 10 preguntas cada uno. Son 120 preguntas con el mismo valor, a minuto y medio por pregunta.</p>
<p>La oposición vale 100 puntos y se aprueba con 50. Si no aprueban al menos tres personas por plaza, el corte baja hasta completar ese número, pero nunca por debajo del 35 % de la puntuación máxima.</p>
<p>Los méritos valen otros 100 puntos, tanto como el examen: hasta 60 por experiencia profesional y hasta 30 por formación, entre otros apartados. Solo se valoran a quienes han aprobado y no sirven para llegar al aprobado. En la práctica, dos personas con la misma nota de examen pueden quedar muy lejos en la lista si una lleva años trabajando en la sanidad pública.</p>

<h2>Instituciones Penitenciarias: tres ejercicios y sin méritos</h2>
<ol>
  <li><strong>Test</strong> de 100 preguntas en 1 hora y 45 minutos. Vale 10 puntos y se aprueba con 5.</li>
  <li><strong>Desarrollo por escrito de tres temas</strong> sacados al azar, en tres horas. Después se leen en sesión pública ante el tribunal. Vale 20 puntos, se aprueba con 10 y ningún tema puede tener un cero.</li>
  <li><strong>Tres supuestos prácticos</strong>, a elegir entre cuatro, en hora y media, también con lectura. Vale 10 puntos y se aprueba con 5.</li>
</ol>
<p>Luego hay un periodo de prácticas de hasta nueve meses, con una fase de formación y otra en centros penitenciarios, y hay que asistir al menos al 80 % de cada una. La tasa fue de 23,33 €. El primer ejercicio está convocado para el <strong>17 de enero de 2027</strong> a las 9:00 en Madrid.</p>
<p>El segundo ejercicio vale tanto como los otros dos juntos. Quien solo haya practicado test necesita entrenar la redacción y la lectura en voz alta. A cambio, la experiencia previa no puntúa, algo que interesa a quien acaba de terminar la carrera.</p>

<h2>¿Cuál encaja mejor contigo?</h2>
<ul>
  <li><strong>Si tienes años de experiencia en la sanidad pública,</strong> el concurso-oposición te favorece. Pide cuanto antes los certificados de servicios prestados, porque en INGESA los méritos se presentan en 15 días hábiles desde que salen las notas.</li>
  <li><strong>Si acabas de graduarte,</strong> una oposición sin méritos te pone en la misma línea de salida que los demás.</li>
  <li><strong>Si buscas trabajar pronto,</strong> infórmate también de las <a href="../articulos/bolsas-de-trabajo-y-interinidad.html">bolsas de trabajo</a> de los servicios de salud.</li>
</ul>

<h2>Dónde buscar las convocatorias autonómicas</h2>
<p>La mayoría de las plazas de enfermería dependen de los servicios de salud de las comunidades, y sus convocatorias se publican en el boletín autonómico. Mirar solo el BOE no basta: entre el 1 de junio y el 26 de diciembre de 2026 recogimos 17 anuncios del BOE que mencionan la enfermería en el título, y ninguno era de un servicio de salud autonómico. Trece eran del Ministerio de Sanidad y muchos no convocaban nada nuevo, sino que publicaban listas, correcciones o tribunales.</p>
<p>Lo práctico es vigilar el boletín de tu comunidad (los tienes reunidos en <a href="../boletines.html">boletines autonómicos</a>) y la página de empleo de su servicio de salud.</p>

<h2>No lo confundas con el EIR</h2>
<p>El EIR da acceso a una plaza de formación para obtener el título de enfermera o enfermero especialista. No es una oposición a un puesto fijo. Se convoca aparte, junto con el resto de la formación sanitaria especializada.</p>

<h2>Fuentes oficiales</h2>
<ul>
  <li>${boe("BOE-A-2026-20625", "BOE-A-2026-20625")}: convocatoria de Enfermero/a de INGESA, con el baremo de méritos (anexo IV).</li>
  <li>${boe("BOE-A-2026-22468", "BOE-A-2026-22468")}: convocatoria del Cuerpo de Enfermeros de Instituciones Penitenciarias.</li>
  <li>${boe("BOE-A-2026-25949", "BOE-A-2026-25949")}: lista provisional de admitidos de Penitenciarias, con fecha y lugar del primer ejercicio.</li>
  <li>${boe("BOE-A-2026-17429", "BOE-A-2026-17429")}: convocatoria de formación sanitaria especializada, que incluye el EIR.</li>
</ul>
<p class="aviso-contenido">Resumen elaborado a partir de las bases publicadas en el BOE y revisado el 26 de diciembre de 2026. No sustituye a las convocatorias: consulta siempre el texto oficial y sus correcciones.</p>`,
  },
];
