// scripts/build-site.mjs
//
// Genera el sitio estático en /docs a partir de data/oposiciones.json.
// No usa frameworks: HTML plano + un poco de CSS/JS, para que cargue rápido
// (bueno para SEO y para Core Web Vitals).

import { readFile, writeFile, mkdir, rm, cp, readdir } from "node:fs/promises";
import path from "node:path";
import { ARTICULOS } from "./articulos.mjs";
import { CATEGORIA_CONTENIDO } from "./categorias-contenido.mjs";
import { COMUNIDAD_LABELS, COMUNIDAD_BOLETIN } from "./comunidades.mjs";

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, "data", "oposiciones.json");
const DOCS_DIR = path.join(ROOT, "docs");

// Ficheros estáticos que NO se generan (hoja de estilos, scripts del navegador,
// iconos, imagen para redes). Viven en assets/, que sí se versiona, y se copian
// a docs/ en cada compilación.
//
// Antes estaban sueltos dentro de docs/. Como docs/ es una carpeta generada y
// está en .gitignore, al dejar de versionarse se perdieron todos y el sitio
// quedó publicado sin diseño ni iconos durante días. Teniéndolos en assets/ y
// copiándolos aquí, docs/ pasa a ser enteramente reproducible: aunque se borre
// por completo, una compilación lo deja igual que estaba.
const ASSETS_DIR = path.join(ROOT, "assets");

const SITE_NAME = "Oposiciones BOE Hoy";
const SITE_DESC = "Convocatorias de oposiciones y empleo público publicadas en el BOE, actualizadas automáticamente cada día a partir de la fuente oficial.";
const SITE_URL = "https://boeoposiciones.es"; // dominio propio

// Script de verificación / Auto ads de Google AdSense.
// Se inserta en el <head> de TODAS las páginas (lo exige Google para verificar el sitio).
// Cuando cambies de cuenta o Google te dé un snippet distinto, solo hay que tocar esta línea.
// ID de editor de AdSense. Se usa en DOS sitios (el script del <head> y el
// fichero ads.txt), y ambos DEBEN coincidir con la cuenta desde la que se
// solicita la aprobación: si no coinciden, Google lo considera información
// imprecisa sobre el sitio. Por eso está centralizado aquí: cambiar esta línea
// actualiza los dos.
const ADSENSE_PUB_ID = "pub-8860906281161147";
// La meta de verificación va en TODAS las páginas; el script de anuncios solo
// en las páginas indexables (ver INDEXAR_FICHAS más abajo).
const ADSENSE_META = `<meta name="google-adsense-account" content="ca-${ADSENSE_PUB_ID}">`;
const ADSENSE_SCRIPT = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${ADSENSE_PUB_ID}" crossorigin="anonymous"></script>`;

// Las fichas individuales (/oposicion/*) y el archivo mensual se generan
// automáticamente a partir del BOE y casi todo su texto es plantilla común.
// Para Google eso es "contenido de poco valor generado a escala", el motivo
// habitual de rechazo en AdSense. Por eso esas páginas se publican con
// <meta robots="noindex, follow">, no entran en el sitemap y no cargan el
// script de anuncios. Siguen siendo navegables y útiles para el usuario.
// Si algún día las fichas tienen contenido propio de verdad, pon esto a true.
const INDEXAR_FICHAS = false;

// Correo de contacto público. Recomendado: una dirección exclusiva para la web.
const CONTACTO_EMAIL = "fertorreenciso@gmail.com";

// Google tag (gtag.js / Analytics). Incluye el "Consent Mode" en modo denegado por
// defecto: hasta que la persona acepte el banner de cookies, no se activa el
// almacenamiento de analítica ni de anuncios. cookies.js actualiza este estado
// cuando la persona acepta o rechaza.
const GA_MEASUREMENT_ID = "G-VGPF23MR97";
const GA_SNIPPET = `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied'
  });
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"></script>
<script>
  gtag('js', new Date());
  gtag('config', '${GA_MEASUREMENT_ID}');
</script>`;

const CATEGORIA_LABELS = {
  "policia-guardia-civil": "Policía y Guardia Civil",
  "bomberos": "Bomberos",
  "sanidad": "Sanidad",
  "docencia": "Docencia y Universidades",
  "justicia": "Justicia",
  "administracion-general": "Administración General (AGE)",
  "ayuntamientos": "Administración Local (Ayuntamientos)",
  "correos-empresas-publicas": "Correos y Empresas Públicas",
  "fuerzas-armadas": "Fuerzas Armadas",
  "tecnico-ingenieria": "Técnico e Ingeniería",
  "otros": "Otras convocatorias",
};

function escapeHtml(s = "") {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatearFecha(iso) {
  const [y, m, d] = iso.split("-");
  const meses = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  return `${parseInt(d, 10)} de ${meses[parseInt(m, 10) - 1]} de ${y}`;
}

function layout({ title, description, canonical, activeNav, bodyHtml, base = "", jsonLd = [], indexable = true }) {
  const ldScripts = jsonLd
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/<\//g, "<\\/")}</script>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
${indexable ? "" : `<meta name="robots" content="noindex, follow">\n`}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}estilo.css">
<link rel="icon" href="${base}favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="${base}logo.svg">
<link rel="icon" type="image/png" sizes="32x32" href="${base}icon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="${base}icon-16.png">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="manifest" href="${base}site.webmanifest">
<meta name="theme-color" content="#1B2440">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE_URL}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Oposiciones BOE Hoy: convocatorias de empleo público actualizadas cada día">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${SITE_URL}/og-image.png">
${GA_SNIPPET}
${indexable ? ADSENSE_SCRIPT + "\n" : ""}${ADSENSE_META}
${ldScripts}
</head>
<body>
<header class="cabecera">
  <div class="contenedor cabecera-inner">
    <a href="${base}index.html" class="logo">${SITE_NAME}</a>
    <button class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="nav-principal">☰ Menú</button>
    <nav class="nav" id="nav-principal">
      <a href="${base}index.html" class="${activeNav === "inicio" ? "activo" : ""}">Inicio</a>
      <a href="${base}todas.html" class="${activeNav === "todas" ? "activo" : ""}">Todas las convocatorias</a>
      <a href="${base}categorias.html" class="${activeNav === "categorias" ? "activo" : ""}">Categorías</a>
      <a href="${base}comunidades.html" class="${activeNav === "comunidades" ? "activo" : ""}">Comunidades</a>
      <a href="${base}recursos.html" class="${activeNav === "recursos" ? "activo" : ""}">Recursos</a>
    </nav>
  </div>
</header>
<main class="contenedor">
${bodyHtml}
</main>
<footer class="pie">
  <div class="contenedor">
    <p>Datos obtenidos automáticamente del <a href="https://www.boe.es/datosabiertos/api/api.php" target="_blank" rel="noopener">API de datos abiertos del BOE</a> (Agencia Estatal Boletín Oficial del Estado). Este sitio no es un canal oficial; consulta siempre el <a href="https://www.boe.es" target="_blank" rel="noopener">BOE</a> para el texto legal completo antes de tomar decisiones.</p>
    <p class="pie-links"><a href="${base}sobre-nosotros.html">Sobre nosotros</a> · <a href="${base}contacto.html">Contacto</a> · <a href="${base}aviso-legal.html">Aviso legal</a> · <a href="${base}privacidad.html">Política de privacidad</a> · <button type="button" class="enlace-cookies" onclick="window.consentimientoCookies && window.consentimientoCookies.mostrarBanner()">Gestionar cookies</button> · <a href="${base}recursos.html">Recursos</a> · <a href="${base}articulos/index.html">Artículos</a> · <a href="${base}guia.html">Guía</a> · <a href="${base}faq.html">FAQ</a> · <a href="${base}glosario.html">Glosario</a> · <a href="${base}boletines.html">Boletines autonómicos</a></p>
  </div>
</footer>
<script src="${base}menu.js"></script>
<script src="${base}cookies.js" data-base="${base}"></script>
</body>
</html>`;
}

function tarjeta(item, base = "") {
  const cat = CATEGORIA_LABELS[item.categoria] ?? "Otras convocatorias";
  return `<article class="tarjeta" data-categoria="${item.categoria}" data-comunidad="${item.comunidad ?? "sin-determinar"}" data-ambito="${escapeHtml(item.ambito)}">
  <div class="tarjeta-meta">
    <span class="etiqueta">${escapeHtml(cat)}</span>
    <span class="fecha">${item.id} · ${formatearFecha(item.fecha_publicacion)}</span>
  </div>
  <h3 class="tarjeta-titulo" title="${escapeHtml(item.titulo)}"><a href="${base}oposicion/${item.id}.html">${escapeHtml(item.titulo)}</a></h3>
  <p class="tarjeta-organismo">${escapeHtml(item.departamento)}${item.ambito ? " · " + escapeHtml(item.ambito) : ""}</p>
  <div class="tarjeta-acciones">
    <a href="${base}oposicion/${item.id}.html">Ver ficha</a>
    <a href="${item.url_html}" target="_blank" rel="noopener">Texto oficial</a>
    <a href="${item.url_pdf}" target="_blank" rel="noopener">PDF oficial</a>
  </div>
</article>`;
}

// ---------- contenido propio (guía, FAQ, legal) ----------
// Este contenido es el que aporta valor real más allá de reproducir el BOE,
// y es también lo que Google exige (privacidad/aviso legal) para aprobar AdSense.

function paginaGuia() {
  return `
<section class="hero">
  <h1>Guía general para preparar una oposición</h1>
  <p>Una introducción práctica al proceso de acceso al empleo público en España, útil tanto si es tu primera convocatoria como si ya llevas tiempo opositando.</p>
</section>
<article class="contenido">
  <h2>¿Qué es una oposición?</h2>
  <p>Es un proceso selectivo que utilizan las administraciones públicas españolas (estatal, autonómica o local) para cubrir plazas de personal funcionario o laboral. A diferencia de un proceso de selección privado, se rige por el principio de igualdad, mérito y capacidad: todas las personas que cumplan los requisitos pueden presentarse, y la plaza se adjudica según el resultado de unas pruebas objetivas.</p>

  <h2>Tipos de proceso selectivo</h2>
  <ul>
    <li><strong>Oposición:</strong> se basa únicamente en superar uno o varios exámenes (temario, supuestos prácticos, pruebas físicas o psicotécnicas según el cuerpo). Es el sistema más habitual en policía, bomberos o cuerpos generales del Estado.</li>
    <li><strong>Concurso:</strong> se valoran méritos (experiencia, formación, idiomas...) sin examen. Es poco frecuente como único sistema salvo en procesos de estabilización de empleo temporal.</li>
    <li><strong>Concurso-oposición:</strong> combina examen y valoración de méritos. Muy habitual en sanidad y docencia.</li>
  </ul>

  <h2>Turno libre, promoción interna y cupo de reserva</h2>
  <p>La mayoría de convocatorias reparten las plazas en distintos turnos de acceso, y es importante fijarse por cuál te presentas:</p>
  <ul>
    <li><strong>Turno libre:</strong> abierto a cualquier persona que cumpla los requisitos generales. Es el turno mayoritario y el que suele tener más plazas.</li>
    <li><strong>Promoción interna:</strong> reservado a quienes ya son personal de la misma administración y quieren ascender de grupo o cuerpo. Suele exigir una antigüedad mínima y, a veces, tiene un temario o número de ejercicios reducido.</li>
    <li><strong>Cupo de reserva para personas con discapacidad:</strong> un porcentaje de las plazas (normalmente en torno al 7%, aunque varía) se reserva a personas que acrediten un grado de discapacidad igual o superior al mínimo exigido, con posibilidad de adaptaciones en las pruebas.</li>
  </ul>

  <h2>Requisitos generales de acceso</h2>
  <p>Aunque cada convocatoria fija los suyos propios, la mayoría de procesos comparten una base común:</p>
  <ul>
    <li>Tener la nacionalidad española, de un Estado miembro de la Unión Europea, o cumplir alguno de los supuestos legales que permiten el acceso a personas de otras nacionalidades.</li>
    <li>Tener cumplida la edad mínima legal y no haber alcanzado la edad de jubilación forzosa.</li>
    <li>Estar en posesión de la titulación académica exigida para el grupo o subgrupo de clasificación de la plaza (por ejemplo, ESO para el subgrupo C2, Bachillerato o FP de grado medio para C1, grado universitario para A1/A2).</li>
    <li>No haber sido separado del servicio de ninguna administración pública mediante expediente disciplinario, ni estar inhabilitado.</li>
    <li>Poseer la capacidad funcional para el desempeño de las tareas del puesto (en cuerpos como policía o bomberos, esto se concreta en un cuadro médico de exclusiones específico).</li>
  </ul>

  <h2>Fases habituales de una convocatoria</h2>
  <ol>
    <li><strong>Publicación de las bases</strong> en el BOE o boletín autonómico correspondiente, donde se detallan requisitos, plazas, temario y calendario orientativo.</li>
    <li><strong>Plazo de presentación de solicitudes</strong>, normalmente de 20 días hábiles desde la publicación.</li>
    <li><strong>Publicación de listas provisionales y definitivas de admitidos</strong>, con posibilidad de subsanar errores en un plazo determinado.</li>
    <li><strong>Realización de las pruebas</strong> (uno o varios ejercicios, según el cuerpo).</li>
    <li><strong>Publicación de resultados y, en su caso, fase de concurso</strong> (valoración de méritos).</li>
    <li><strong>Presentación de documentación y nombramiento</strong> de quienes superan el proceso.</li>
  </ol>

  <h2>Cómo se suele calificar una oposición</h2>
  <p>Cada ejercicio suele tener carácter eliminatorio: si no se alcanza la puntuación mínima (habitualmente 5 sobre 10, o un porcentaje del total), no se puede continuar al siguiente. La nota final combina normalmente la puntuación de los ejercicios de la fase de oposición con la puntuación de méritos de la fase de concurso, si la hay, aunque el peso de cada fase varía mucho de una convocatoria a otra. En caso de empate en la nota final, las bases suelen fijar criterios de desempate (por ejemplo, mejor nota en el primer ejercicio, mayor tiempo de servicio previo, o incluso sorteo público).</p>

  <h2>Bolsas de trabajo y listas de espera</h2>
  <p>Muchas convocatorias de sanidad, educación o administración local generan, además de las plazas fijas, una bolsa de trabajo o lista de espera con las personas que han superado el proceso o parte de él sin obtener plaza. Esa bolsa se utiliza después para cubrir sustituciones o vacantes temporales por orden de puntuación, sin necesidad de un proceso selectivo nuevo cada vez.</p>

  <h2>Cómo hacer seguimiento de una convocatoria</h2>
  <p>Las fechas límite se cuentan siempre desde la fecha de publicación en el boletín oficial, no desde que te enteras de la noticia. Anota en un calendario el día exacto de publicación y cuenta los días hábiles (excluyendo sábados, domingos y festivos) para no perder el plazo de solicitud. Ten en cuenta también que, en procesos con muchas fases, pueden pasar varios meses o incluso más de un año entre la convocatoria inicial y el nombramiento definitivo.</p>

  <h2>Consejos generales de planificación</h2>
  <ul>
    <li>Consigue el temario oficial completo antes de empezar a estudiar; suele figurar como anexo en las propias bases de la convocatoria.</li>
    <li>Divide el temario en bloques y establece un calendario de repaso, no solo de primera lectura: repasar espaciado en el tiempo ayuda más a retener que leer una sola vez con atención.</li>
    <li>Practica con exámenes de convocatorias anteriores del mismo cuerpo cuando estén disponibles públicamente; el formato de pregunta se suele repetir de una edición a otra.</li>
    <li>Revisa los requisitos de titulación, edad o condición física con antelación: algunos trámites (como certificados médicos o de delitos de naturaleza sexual) llevan tiempo en tramitarse.</li>
    <li>Si vas a compaginar la preparación con un trabajo, prioriza la constancia diaria sobre las sesiones maratonianas puntuales.</li>
    <li>Únete a foros o comunidades de personas que se presentan al mismo cuerpo: suelen compartir dudas sobre la interpretación de las bases que no siempre están claras a la primera lectura.</li>
  </ul>

  <p class="aviso-contenido">Esta guía es orientativa y de carácter general. Cada convocatoria tiene sus propias bases específicas, que prevalecen siempre sobre cualquier información general como esta. Consulta el texto íntegro de la convocatoria que te interese antes de tomar decisiones.</p>
</article>`;
}

function paginaFaq() {
  const preguntas = [
    {
      q: "¿Qué significa que una convocatoria se publique en el BOE?",
      a: "El BOE (Boletín Oficial del Estado) es el diario oficial donde se publican las normas y actos con validez legal en España, incluidas las convocatorias de oposiciones de ámbito estatal. La fecha de publicación en el BOE es la que marca el inicio de los plazos oficiales (por ejemplo, para presentar la solicitud), no la fecha en que te enteras de la noticia.",
    },
    {
      q: "¿Las oposiciones autonómicas o locales también salen en el BOE?",
      a: "No siempre. Muchas comunidades autónomas y ayuntamientos publican sus propias convocatorias en su boletín oficial autonómico o provincial (BOJA, BOCM, DOGC, BOP, etc.). El BOE recoge principalmente las convocatorias de ámbito estatal, aunque en ocasiones también se publican extractos de convocatorias autonómicas o locales.",
    },
    {
      q: "¿Es gratis presentarse a una oposición?",
      a: "No siempre. La mayoría de convocatorias exigen el pago de una tasa de inscripción, cuyo importe y forma de pago se especifica en las propias bases. Existen exenciones o reducciones habituales para personas en situación de desempleo, familia numerosa o discapacidad, según cada convocatoria.",
    },
    {
      q: "¿Qué diferencia hay entre lista provisional y lista definitiva de admitidos?",
      a: "La lista provisional es un primer listado que permite comprobar si has sido admitido o excluido, normalmente indicando el motivo de exclusión. Durante un plazo determinado puedes presentar alegaciones o subsanar errores. Tras resolver esas alegaciones se publica la lista definitiva, ya sin posibilidad de subsanación posterior.",
    },
    {
      q: "¿Puedo presentarme a una oposición si no soy español?",
      a: "Depende del cuerpo y de la convocatoria. Con carácter general, los nacionales de la Unión Europea pueden acceder a la mayoría de puestos de la administración pública española, salvo a aquellos que impliquen ejercicio de autoridad pública (por ejemplo, ciertos puestos de las fuerzas y cuerpos de seguridad), donde puede exigirse la nacionalidad española. Revisa siempre el apartado de requisitos de cada convocatoria concreta.",
    },
    {
      q: "¿Qué pasa si encuentro un error en mi solicitud después de enviarla?",
      a: "Las propias bases de la convocatoria establecen un plazo de subsanación, habitualmente asociado a la publicación de la lista provisional de admitidos, en el que puedes corregir errores u omisiones. Fuera de ese plazo, generalmente ya no es posible modificar la solicitud.",
    },
    {
      q: "¿Qué diferencia hay entre oposición, concurso y concurso-oposición?",
      a: "En la oposición solo cuentan los exámenes. En el concurso solo se valoran méritos (experiencia, formación...) sin examen. El concurso-oposición combina ambas cosas, y las bases de cada convocatoria indican qué peso tiene cada fase sobre la nota final.",
    },
    {
      q: "¿Qué es el turno de promoción interna?",
      a: "Es un turno de acceso reservado a personas que ya trabajan en la misma administración y quieren ascender a un grupo o cuerpo superior. Suele exigir una antigüedad mínima en el puesto de origen y, en ocasiones, tiene un proceso selectivo simplificado respecto al turno libre.",
    },
    {
      q: "¿Qué es el cupo de reserva para personas con discapacidad?",
      a: "Es el porcentaje de plazas de cada convocatoria reservado a personas que acrediten un grado de discapacidad igual o superior al mínimo exigido en las bases. Quienes se presentan por este cupo pueden solicitar adaptaciones de tiempo o medios en las pruebas si las necesitan.",
    },
    {
      q: "¿Cuánto tiempo suele durar un proceso selectivo completo?",
      a: "Varía mucho según el cuerpo y el volumen de solicitudes, pero no es raro que pasen entre varios meses y más de un año desde la publicación de la convocatoria hasta el nombramiento definitivo, especialmente si hay varios ejercicios, fase de concurso y periodo de prácticas.",
    },
    {
      q: "¿Qué es una bolsa de trabajo o lista de espera?",
      a: "Es un listado, generado a partir de un proceso selectivo, con las personas que lo han superado (o parte de él) sin llegar a obtener plaza fija. Se usa para cubrir sustituciones o vacantes temporales por orden de puntuación, sin necesidad de convocar un proceso nuevo cada vez que surge una necesidad.",
    },
    {
      q: "¿Puedo presentarme a la vez a varias oposiciones distintas?",
      a: "Sí, no existe ninguna limitación general para presentarse a procesos selectivos de distintos cuerpos o administraciones al mismo tiempo, siempre que cumplas los requisitos de cada uno y no coincidan las fechas de examen.",
    },
    {
      q: "¿Qué pasa si ya soy funcionario y apruebo otra oposición?",
      a: "Puedes optar por tomar posesión de la nueva plaza (pasando a una situación administrativa distinta en tu puesto anterior, como la excedencia o el servicio en otras administraciones) o renunciar a ella y mantener tu puesto actual. Las opciones exactas dependen del régimen jurídico de cada administración.",
    },
    {
      q: "¿Es lo mismo un empleado público que un funcionario?",
      a: "No exactamente. \"Empleado público\" es un término más amplio que incluye tanto a los funcionarios de carrera como al personal laboral e interino de las administraciones. El funcionario de carrera tiene un vínculo estatutario permanente tras superar la oposición correspondiente; el personal laboral se rige por el Estatuto de los Trabajadores y un convenio propio, y el interino cubre plazas de forma temporal.",
    },
    {
      q: "¿Dónde puedo consultar el temario oficial de una oposición?",
      a: "El temario íntegro suele publicarse como anexo de las propias bases de la convocatoria, en el boletín oficial correspondiente o en la web del organismo convocante. Es importante usar siempre la versión vigente en el momento de la convocatoria, ya que puede actualizarse de una edición a otra.",
    },
    {
      q: "¿Qué es la Oferta de Empleo Público (OEP)?",
      a: "Es el documento anual en el que cada administración aprueba cuántas plazas nuevas va a convocar y de qué cuerpos o categorías, antes de que se publiquen las convocatorias concretas de cada una. Una OEP aprobada no implica que la convocatoria se publique de inmediato: puede tardar meses en materializarse.",
    },
    {
      q: "¿De dónde saca este sitio la información?",
      a: "Directamente de la API oficial de datos abiertos del Boletín Oficial del Estado, consultando cada día la sección de oposiciones y concursos. No se modifica el contenido oficial: solo se organiza y clasifica para facilitar su consulta. El texto legal completo siempre está disponible en el enlace al BOE original de cada convocatoria.",
    },
    {
      q: "La categoría o el ámbito de una convocatoria parecen incorrectos, ¿qué ha pasado?",
      a: "La clasificación por categoría y ámbito se genera de forma automática analizando el título y el organismo de cada convocatoria, por lo que en casos puntuales puede no ser exacta. El texto oficial y determinante siempre es el que aparece en el enlace al BOE de cada convocatoria, no la etiqueta que le hemos asignado.",
    },
  ];

  const items = preguntas
    .map(
      (p, i) => `<details class="faq-item"${i === 0 ? " open" : ""}>
  <summary>${escapeHtml(p.q)}</summary>
  <p>${escapeHtml(p.a)}</p>
</details>`
    )
    .join("\n");

  return `
<section class="hero">
  <h1>Preguntas frecuentes</h1>
  <p>Dudas habituales sobre el proceso de oposiciones y sobre cómo funciona este sitio.</p>
</section>
<section class="faq-lista">
  ${items}
</section>`;
}

function paginaGlosario() {
  const terminos = [
    ["Turno libre", "Vía de acceso abierta a cualquier persona que cumpla los requisitos generales de la convocatoria, sin necesidad de pertenecer ya a la administración."],
    ["Promoción interna", "Vía de acceso reservada a quienes ya son personal de la misma administración y optan a un grupo o cuerpo superior."],
    ["Cupo de reserva por discapacidad", "Porcentaje de plazas reservado a personas con un grado de discapacidad igual o superior al mínimo exigido, con posibilidad de adaptaciones en las pruebas."],
    ["Temario oficial", "Listado cerrado de materias sobre las que versarán los exámenes, publicado como anexo de las bases de la convocatoria."],
    ["Tribunal calificador / órgano de selección", "Comisión de personas designadas para diseñar, corregir y calificar las pruebas, así como resolver incidencias durante el proceso."],
    ["Autobaremo", "Formulario en el que la persona candidata puntúa sus propios méritos (experiencia, formación...) siguiendo el baremo oficial, antes de que el tribunal lo revise."],
    ["Fase de oposición", "Parte del proceso selectivo basada en la superación de uno o varios exámenes."],
    ["Fase de concurso", "Parte del proceso selectivo basada en la valoración de méritos acreditados documentalmente, sin examen."],
    ["Ejercicio eliminatorio", "Prueba que hay que superar con una puntuación mínima para poder continuar al siguiente ejercicio del proceso."],
    ["Lista provisional de admitidos", "Primer listado publicado tras el cierre de solicitudes, que indica quién ha sido admitido o excluido y por qué motivo, con plazo para subsanar errores."],
    ["Lista definitiva de admitidos", "Listado que se publica tras resolver las alegaciones a la lista provisional; ya no admite subsanación posterior."],
    ["Bolsa de trabajo / lista de espera", "Relación de personas, ordenada por puntuación, que se usa para cubrir sustituciones o vacantes temporales sin convocar un proceso nuevo cada vez."],
    ["Oferta de Empleo Público (OEP)", "Documento anual en el que una administración aprueba cuántas plazas va a convocar y de qué cuerpos, antes de publicar las convocatorias concretas."],
    ["Grupo o subgrupo de clasificación", "Nivel (A1, A2, B, C1, C2) que determina, entre otras cosas, la titulación mínima exigida y el nivel retributivo de la plaza."],
    ["Plazas convocadas / plazas vacantes", "Número total de puestos que se ofertan en una convocatoria concreta, que puede ser inferior al número total de vacantes existentes en ese cuerpo."],
    ["Recurso de alzada", "Recurso administrativo que se puede presentar contra una resolución que no pone fin a la vía administrativa, ante el órgano superior al que la dictó."],
    ["Recurso de reposición", "Recurso administrativo que se presenta ante el mismo órgano que dictó la resolución que se quiere impugnar, como paso previo a la vía judicial."],
  ];

  const filas = terminos
    .map(([t, d]) => `<div class="glosario-item"><dt>${escapeHtml(t)}</dt><dd>${escapeHtml(d)}</dd></div>`)
    .join("\n");

  return `
<section class="hero">
  <h1>Glosario de términos de las oposiciones</h1>
  <p>Vocabulario habitual en las bases de las convocatorias, explicado en lenguaje sencillo.</p>
</section>
<dl class="glosario">
  ${filas}
</dl>`;
}

function paginaBoletines() {
  const boletines = [
    ["Andalucía", "BOJA", "https://www.juntadeandalucia.es/eboja.html"],
    ["Aragón", "BOA", "https://www.boa.aragon.es/"],
    ["Asturias", "BOPA", "https://sede.asturias.es/bopa"],
    ["Illes Balears", "BOIB", "https://www.caib.es/eboibfront/"],
    ["Canarias", "BOC", "http://www.gobiernodecanarias.org/boc/"],
    ["Cantabria", "BOC", "https://boc.cantabria.es/"],
    ["Castilla-La Mancha", "DOCM", "https://docm.jccm.es/"],
    ["Castilla y León", "BOCyL", "https://bocyl.jcyl.es/"],
    ["Cataluña", "DOGC", "https://dogc.gencat.cat/"],
    ["Comunitat Valenciana", "DOGV", "https://dogv.gva.es/"],
    ["Extremadura", "DOE", "https://doe.juntaex.es/"],
    ["Galicia", "DOG", "https://www.xunta.gal/diario-oficial-galicia"],
    ["Madrid", "BOCM", "https://www.bocm.es/"],
    ["Región de Murcia", "BORM", "https://www.borm.es/"],
    ["Navarra", "BON", "https://bon.navarra.es/"],
    ["País Vasco", "BOPV", "https://www.euskadi.eus/bopv2/"],
    ["La Rioja", "BOR", "https://web.larioja.org/bor-portada"],
    ["Ceuta", "BOCCE", ""],
    ["Melilla", "BOME", ""],
  ];

  const filas = boletines
    .map(
      ([nombre, sigla, url]) => `<div class="boletin-item">
  <span class="boletin-nombre">${escapeHtml(nombre)}</span>
  <span class="boletin-sigla">${escapeHtml(sigla)}</span>
  ${url ? `<a href="${url}" target="_blank" rel="noopener">Abrir portal</a>` : `<span class="boletin-sin-enlace">Consultar sede electrónica</span>`}
</div>`
    )
    .join("\n");

  return `
<section class="hero">
  <h1>Boletines oficiales autonómicos</h1>
  <p>Muchas oposiciones de comunidades autónomas y ayuntamientos no se publican en el BOE, sino en el boletín oficial de su propia comunidad. Aquí tienes el acceso directo a cada uno.</p>
</section>
<div class="boletines-lista">
  ${filas}
</div>
<p class="aviso-contenido">Los portales de las administraciones públicas cambian de dirección de vez en cuando. Si algún enlace no funciona, busca en Google el nombre completo del boletín (por ejemplo, "Boletín Oficial de Aragón sede electrónica") para encontrar la ubicación actual.</p>`;
}

function paginaRecursos() {
  const recursos = [
    { href: "articulos/index.html", titulo: "Artículos y guías en profundidad", desc: "Cómo empezar a opositar, grupos de clasificación, plazos y dónde se publican las convocatorias." },
    { href: "guia.html", titulo: "Guía general de oposiciones", desc: "Tipos de proceso selectivo, requisitos, fases y consejos de planificación." },
    { href: "faq.html", titulo: "Preguntas frecuentes", desc: "Dudas habituales sobre plazos, requisitos y funcionamiento del proceso." },
    { href: "glosario.html", titulo: "Glosario de términos", desc: "Qué significa cada palabra que aparece en las bases de una convocatoria." },
    { href: "boletines.html", titulo: "Boletines oficiales autonómicos", desc: "Enlaces a los boletines de cada comunidad autónoma, para convocatorias que no pasan por el BOE." },
  ];

  return `
<section class="hero">
  <h1>Recursos para opositores</h1>
  <p>Contenido de apoyo, además del listado diario de convocatorias.</p>
</section>
<div class="lista-categorias">
  ${recursos
    .map(
      (r) => `<a class="categoria-card" href="${r.href}">
        <span class="categoria-nombre">${escapeHtml(r.titulo)}</span>
      </a>`
    )
    .join("\n")}
</div>
<article class="contenido">
  <h2>Qué encontrarás en cada recurso</h2>
  <ul>
    ${recursos.map((r) => `<li><a href="${r.href}"><strong>${escapeHtml(r.titulo)}</strong></a>: ${escapeHtml(r.desc)}</li>`).join("\n    ")}
  </ul>

  <h2>Por dónde empezar</h2>
  <p>Si es la primera vez que te planteas opositar, empieza por el artículo <a href="articulos/como-empezar-a-opositar.html">cómo empezar a opositar desde cero</a> y por la <a href="guia.html">guía general</a>: explican qué decidir antes de comprar un temario, cómo elegir cuerpo según tu titulación y qué tipo de proceso selectivo te vas a encontrar.</p>
  <p>Si ya sabes a qué te quieres presentar, lo más útil suele ser revisar la página de su <a href="categorias.html">categoría</a>, donde explicamos cómo funcionan las oposiciones de ese sector y listamos las convocatorias publicadas en el BOE, y tener a mano el <a href="glosario.html">glosario</a> para leer las bases sin perderte en la terminología.</p>
  <p>Y si buscas plazas de tu comunidad autónoma, recuerda que muchas convocatorias autonómicas solo se publican completas en su propio boletín: los tienes todos enlazados en <a href="boletines.html">boletines oficiales autonómicos</a>.</p>
</article>`;
}

// ---------- helpers de SEO estructural ----------

function paginar(array, tam) {
  const paginas = [];
  for (let i = 0; i < array.length; i += tam) paginas.push(array.slice(i, i + tam));
  return paginas.length ? paginas : [[]];
}

function nombreArchivo(base, indice) {
  return indice === 0 ? `${base}.html` : `${base}-${indice + 1}.html`;
}

function migas(items, base) {
  // items: [{ nombre, href }]; el último no lleva enlace (página actual)
  const partes = items.map((it, i) => {
    if (i === items.length - 1) return `<span aria-current="page">${escapeHtml(it.nombre)}</span>`;
    return `<a href="${it.href}">${escapeHtml(it.nombre)}</a><span aria-hidden="true">›</span>`;
  });
  return `<nav class="migas" aria-label="Migas de pan">${partes.join("")}</nav>`;
}

function migasJsonLd(items, base) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.nombre,
      item: it.hrefAbs,
    })),
  };
}

function tituloCorto(item) {
  const cat = CATEGORIA_LABELS[item.categoria] ?? "Empleo público";
  return `${cat} — ${item.departamento}`;
}

// Extrae el municipio del título cuando el BOE lo incluye, p. ej.
// "del Ayuntamiento de Bueu (Pontevedra)" -> "Bueu". Devuelve null si no hay.
function extraerMunicipio(titulo) {
  const m = (titulo || "").match(/(?:Ayuntamiento|Concello|Ajuntament|Ayuntamiento de la Villa) de ([^(,]+?)\s*\(/i);
  if (!m) return null;
  // Algunos municipios vienen en forma bilingüe "Xàbia/Jávea": nos quedamos con la primera.
  return m[1].split("/")[0].trim();
}

// Número de días tras la publicación a partir del cual consideramos que una
// convocatoria probablemente ya ha cerrado su plazo de solicitudes. La mayoría
// fijan 20 días hábiles (unas 4 semanas naturales); dejamos margen amplio.
const DIAS_VIGENCIA_JOBPOSTING = 45;

// Google solo admite JobPosting en páginas que describen UNA oferta de empleo
// ABIERTA. Marcar como oferta una lista de admitidos, un tribunal o una
// convocatoria ya cerrada infringe sus directrices y puede acarrear una acción
// manual. Por eso solo lo emitimos para convocatorias nuevas y recientes.
function debeEmitirJobPosting(item, hoyIso) {
  if (detectarTipoTramite(item.titulo) !== "convocatoria") return false;
  const dias = (new Date(hoyIso) - new Date(item.fecha_publicacion)) / 86400000;
  return dias >= 0 && dias <= DIAS_VIGENCIA_JOBPOSTING;
}

function sumarDias(iso, dias) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function jobPostingJsonLd(item, urlAbs, hoyIso) {
  const region =
    item.comunidad && !["estatal", "sin-determinar"].includes(item.comunidad)
      ? COMUNIDAD_LABELS[item.comunidad]
      : null;
  const municipio = extraerMunicipio(item.titulo);

  const ld = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: tituloCorto(item),
    description: item.titulo + ` Convocatoria publicada por ${item.departamento}. Consulta el texto oficial completo en el enlace del BOE incluido en esta página.`,
    datePosted: item.fecha_publicacion,
    // Fecha de caducidad orientativa: debeEmitirJobPosting ya deja de marcar
    // la oferta pasado ese margen, así que nunca queda una oferta "abierta"
    // indefinidamente en los datos estructurados.
    validThrough: sumarDias(item.fecha_publicacion, DIAS_VIGENCIA_JOBPOSTING),
    hiringOrganization: {
      "@type": "Organization",
      name: item.departamento,
    },
    employmentType: "OTHER",
    identifier: {
      "@type": "PropertyValue",
      name: "BOE",
      value: item.id,
    },
    url: urlAbs,
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressCountry: "ES",
        ...(region ? { addressRegion: region } : {}),
        ...(municipio ? { addressLocality: municipio } : {}),
      },
    },
  };
  // Omitimos deliberadamente baseSalary y streetAddress: no los
  // conocemos con certeza a partir del sumario del BOE, y Google considera
  // peor un dato estructurado inexacto que uno ausente. Son campos
  // recomendados, no obligatorios.
  return ld;
}

function itemListJsonLd(items, urlBase) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${urlBase}/oposicion/${item.id}.html`,
    })),
  };
}

const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

function claveMes(fechaIso) {
  return fechaIso.slice(0, 7); // "YYYY-MM"
}

function nombreMes(clave) {
  const [y, m] = clave.split("-");
  return `${MESES[parseInt(m, 10) - 1]} de ${y}`;
}

// Un par de frases propias por categoría, para que cada página de categoría
// tenga contenido único (no solo un listado) y no lea como "thin content".
const CATEGORIA_INTRO = {
  "policia-guardia-civil": "Convocatorias de acceso a la Policía Nacional, Policía Local y Guardia Civil publicadas en el BOE. La mayoría de estos procesos incluyen pruebas físicas y psicotécnicas además del examen de temario, y algunos exigen la nacionalidad española.",
  "bomberos": "Convocatorias de bombero y bombero-conductor de ayuntamientos, diputaciones y consorcios de extinción de incendios. Suelen combinar pruebas físicas específicas con un examen de conocimientos técnicos.",
  "sanidad": "Convocatorias de personal sanitario: enfermería, medicina y técnicos de cuidados auxiliares en servicios de salud autonómicos y hospitales públicos. Muchas generan bolsa de trabajo además de plazas fijas.",
  "docencia": "Convocatorias de cuerpos docentes y de universidades públicas: profesorado, catedráticos y personal docente e investigador.",
  "justicia": "Convocatorias de la Administración de Justicia: tramitación procesal, auxilio judicial, letrados de la Administración de Justicia e instituciones penitenciarias.",
  "administracion-general": "Convocatorias de cuerpos generales de la Administración del Estado: auxiliar administrativo, administrativo, gestión y cuerpos superiores, incluida la Agencia Tributaria y la Seguridad Social.",
  "ayuntamientos": "Convocatorias de ayuntamientos, diputaciones provinciales, cabildos y consejos insulares. La mayoría de administraciones locales publican en el BOE aunque el proceso lo gestionen ellas directamente; el tipo exacto de plaza (administrativo, operario, técnico...) figura en el texto completo de cada convocatoria.",
  "correos-empresas-publicas": "Convocatorias de Correos y Telégrafos y otras empresas públicas estatales.",
  "fuerzas-armadas": "Convocatorias de acceso a las Fuerzas Armadas: Ejército de Tierra, Armada y Ejército del Aire.",
  "tecnico-ingenieria": "Convocatorias de cuerpos técnicos y de ingeniería de las distintas administraciones públicas.",
  "otros": "Convocatorias de empleo público que no encajan claramente en el resto de categorías, según el título publicado en el BOE.",
};

function paginaAvisoLegal() {
  return `
<section class="hero"><h1>Aviso legal</h1></section>
<article class="contenido">
  <h2>Titularidad del sitio</h2>
  <p>Titular del sitio: Fernando Torre-Enciso Pérez, NIF 55399935L. Correo de contacto: ${CONTACTO_EMAIL}.</p>

  <h2>Naturaleza del sitio</h2>
  <p>Este sitio web no es un canal oficial de la Agencia Estatal Boletín Oficial del Estado ni de ninguna otra administración pública. Su único objetivo es facilitar la consulta de convocatorias de empleo público que ya son de acceso libre y gratuito en el BOE, organizándolas y clasificándolas para mayor comodidad del usuario.</p>

  <h2>Exención de responsabilidad</h2>
  <p>La información se genera de forma automática a partir de la API oficial del BOE y puede contener errores de clasificación (categoría o ámbito) derivados de un proceso automatizado. En caso de cualquier discrepancia, prevalece siempre el texto publicado en el BOE, al que se enlaza en cada convocatoria. Este sitio no presta asesoramiento legal ni garantiza la vigencia, exactitud o el resultado de ningún proceso selectivo.</p>

  <h2>Propiedad intelectual</h2>
  <p>Los textos y datos de las convocatorias son información pública procedente del BOE. El diseño, estructura y clasificación propios de este sitio son responsabilidad de su titular.</p>
</article>`;
}

function paginaPrivacidad() {
  return `
<section class="hero"><h1>Política de privacidad y cookies</h1></section>
<article class="contenido">
  <h2>Datos que recogemos</h2>
  <p>Este sitio no requiere registro ni recoge datos personales para su uso básico (consulta de convocatorias). No se almacenan formularios ni cuentas de usuario.</p>

  <h2>Cookies y publicidad</h2>
  <p>Este sitio puede mostrar anuncios a través de Google AdSense u otros proveedores publicitarios. Estos proveedores pueden utilizar cookies propias o de terceros para personalizar los anuncios en función de tus visitas a este y otros sitios web. Puedes consultar y gestionar tus preferencias de anuncios personalizados de Google en <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a>, y obtener más información sobre el uso de cookies de Google en <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">policies.google.com/technologies/partner-sites</a>.</p>
  <p>También podemos utilizar herramientas de analítica web (por ejemplo, Google Analytics) para conocer de forma agregada y anónima cómo se usa el sitio y mejorar su contenido.</p>

  <h2>Banner de consentimiento</h2>
  <p>Al entrar por primera vez verás un aviso para aceptar o rechazar las cookies no esenciales. Tu elección se guarda en tu propio navegador (no en nuestros servidores) y puedes cambiarla en cualquier momento pulsando en "Gestionar cookies", al final de esta página o del pie de cualquier página del sitio.</p>
  <p><button type="button" onclick="window.consentimientoCookies && window.consentimientoCookies.mostrarBanner()" style="font: inherit; font-weight: 600; color: var(--oro); background: none; border: 1px solid currentColor; border-radius: 3px; padding: 8px 16px; cursor: pointer;">Gestionar cookies</button></p>

  <h2>Tus derechos</h2>
  <p>Puedes ejercer tus derechos de acceso, rectificación, supresión y oposición escribiendo a ${CONTACTO_EMAIL}.</p>

  <h2>Contacto</h2>
  <p>Correo de contacto: ${CONTACTO_EMAIL}.</p>
</article>`;
}

function paginaSobreNosotros() {
  return `
<section class="hero"><h1>Sobre nosotros</h1></section>
<article class="contenido">
  <h2>Qué es ${SITE_NAME}</h2>
  <p>${SITE_NAME} es un proyecto independiente y gratuito que reúne cada día las convocatorias de oposiciones y empleo público que publica el Boletín Oficial del Estado. Nació de una necesidad muy concreta: el BOE publica decenas de anuncios diarios en su sección "II.B. Oposiciones y concursos", mezclados con nombramientos, listas de admitidos y correcciones, y encontrar los que le interesan a cada persona lleva tiempo.</p>
  <p>Aquí esos anuncios se ordenan por <a href="categorias.html">categoría profesional</a> (sanidad, docencia, justicia, policía, administración local…) y por <a href="comunidades.html">comunidad autónoma</a>, para que puedas ver de un vistazo qué se ha publicado en tu ámbito.</p>

  <h2>De dónde salen los datos</h2>
  <p>Los datos se obtienen directamente de la <a href="https://www.boe.es/datosabiertos/api/api.php" target="_blank" rel="noopener">API oficial de datos abiertos del BOE</a>, de lunes a sábado, poco después de que se publique cada sumario. No se copian textos completos: cada anuncio enlaza siempre a su versión oficial en HTML y PDF, que es la única con validez legal.</p>
  <p>La clasificación por categoría, ámbito y tipo de trámite se hace de forma automática a partir del título y del organismo convocante. Es orientativa y puede contener errores; si detectas alguno, nos ayuda mucho que nos lo comuniques desde la página de <a href="contacto.html">contacto</a>.</p>

  <h2>Contenido propio</h2>
  <p>Además del listado diario, publicamos <a href="articulos/index.html">artículos</a>, una <a href="guia.html">guía para preparar una oposición</a>, <a href="faq.html">preguntas frecuentes</a> y un <a href="glosario.html">glosario de términos</a> escritos para explicar, en lenguaje claro, cómo funcionan los procesos selectivos: plazos, requisitos, grupos de clasificación, bolsas de empleo o qué hacer si te excluyen.</p>

  <h2>Independencia</h2>
  <p>Este sitio no es un canal oficial de la Agencia Estatal Boletín Oficial del Estado ni de ninguna administración pública, y no tiene relación con academias ni preparadores. Su mantenimiento se financia, en su caso, con publicidad, lo que permite que la consulta sea siempre gratuita y sin registro.</p>

  <h2>Quién está detrás</h2>
  <p>El sitio lo mantiene su titular, identificado en el <a href="aviso-legal.html">aviso legal</a>. Puedes escribirnos para cualquier duda, error o sugerencia desde la página de <a href="contacto.html">contacto</a>.</p>
</article>`;
}

function paginaContacto() {
  return `
<section class="hero"><h1>Contacto</h1></section>
<article class="contenido">
  <p>Puedes escribirnos a <a href="mailto:${CONTACTO_EMAIL}">${CONTACTO_EMAIL}</a>. Leemos todos los mensajes y respondemos en cuanto podemos, normalmente en pocos días.</p>

  <h2>Para qué puedes escribirnos</h2>
  <ul>
    <li><strong>Errores de clasificación:</strong> una convocatoria que aparece en una categoría o comunidad que no le corresponde. Indícanos el identificador del BOE (por ejemplo, BOE-A-2026-12345).</li>
    <li><strong>Sugerencias:</strong> categorías, filtros o artículos que te gustaría ver en el sitio.</li>
    <li><strong>Privacidad:</strong> ejercicio de tus derechos sobre datos personales, según se explica en la <a href="privacidad.html">política de privacidad</a>.</li>
  </ul>

  <h2>Lo que no podemos hacer</h2>
  <p>No somos una administración pública ni una academia: no podemos tramitar solicitudes, resolver dudas sobre un expediente concreto ni asesorar legalmente. Para eso debes dirigirte al organismo convocante, cuyos datos de contacto figuran en las bases publicadas en el <a href="https://www.boe.es" target="_blank" rel="noopener">BOE</a>.</p>
</article>`;
}

// Detecta de qué TIPO de trámite se trata a partir del título, para poder explicar
// a la persona qué significa exactamente ese anuncio (no todos son convocatorias nuevas).
function detectarTipoTramite(titulo) {
  const t = (titulo || "").toLowerCase();
  if (t.includes("relación provisional") || t.includes("lista provisional") || t.includes("admitidas y excluidas") || t.includes("admitidos y excluidos")) return "admitidos";
  if (t.includes("relación definitiva") || t.includes("lista definitiva")) return "definitiva";
  if (t.includes("tribunal") || t.includes("órgano de selección") || t.includes("composición")) return "tribunal";
  if (t.includes("corrigen errores") || t.includes("corrección de errores")) return "correccion";
  if (t.includes("nombra") || t.includes("nombramiento") || t.includes("adjudica")) return "nombramiento";
  if (t.includes("fecha") || t.includes("lugar de celebración") || t.includes("se convoca a los aspirantes")) return "llamamiento";
  if (t.includes("concurso de traslados") || t.includes("proveer puestos de trabajo por el sistema de concurso")) return "traslados";
  if (t.includes("amplía") || t.includes("plazo")) return "plazo";
  return "convocatoria";
}

const TRAMITE_TEXTO = {
  convocatoria: {
    etiqueta: "Convocatoria de proceso selectivo",
    parrafo: "Este anuncio es una convocatoria: abre oficialmente un proceso selectivo y marca el inicio del plazo para presentar solicitudes. En el texto completo encontrarás el número de plazas, los requisitos de acceso, la titulación exigida, el temario, el sistema de selección y la forma de presentar la instancia.",
    siguiente: "Si te interesa, lo primero es comprobar la fecha exacta de publicación y contar desde ahí el plazo de presentación (normalmente 20 días hábiles, aunque cada convocatoria fija el suyo). Revisa también si cumples los requisitos de titulación y si hay que abonar tasa de inscripción.",
  },
  admitidos: {
    etiqueta: "Lista provisional de admitidos y excluidos",
    parrafo: "Este anuncio no abre un proceso nuevo: publica la relación provisional de personas admitidas y excluidas de un proceso selectivo que ya estaba en marcha. Si te presentaste, aquí es donde puedes comprobar si tu solicitud ha sido aceptada y, en caso de exclusión, cuál es el motivo.",
    siguiente: "Si apareces como excluido o no apareces en la lista, tienes un plazo limitado para subsanar el error o presentar alegaciones. Ese plazo se indica en el propio texto y suele ser corto, así que conviene revisarlo cuanto antes.",
  },
  definitiva: {
    etiqueta: "Lista definitiva de admitidos",
    parrafo: "Este anuncio publica la relación definitiva de personas admitidas a un proceso selectivo, después de haberse resuelto las alegaciones a la lista provisional. A partir de aquí ya no suele ser posible subsanar errores en la solicitud.",
    siguiente: "Comprueba que figuras en la lista y localiza en el texto la fecha, hora y lugar del primer ejercicio, que a menudo se anuncia en la misma resolución o en una posterior.",
  },
  tribunal: {
    etiqueta: "Composición del tribunal calificador",
    parrafo: "Este anuncio designa a las personas que formarán el tribunal u órgano de selección encargado de diseñar, corregir y calificar las pruebas de un proceso selectivo.",
    siguiente: "Como aspirante, esta información es relevante sobre todo si concurre alguna causa de abstención o recusación (por ejemplo, relación personal o profesional con algún miembro del tribunal), que puede alegarse en el plazo que indique la resolución.",
  },
  correccion: {
    etiqueta: "Corrección de errores",
    parrafo: "Este anuncio corrige errores detectados en una resolución publicada anteriormente. Puede afectar a datos tan relevantes como el número de plazas, los requisitos, el temario o los plazos del proceso.",
    siguiente: "Es importante leer tanto esta corrección como la resolución original a la que se refiere, ya que solo la combinación de ambas refleja las condiciones vigentes del proceso.",
  },
  nombramiento: {
    etiqueta: "Nombramiento o adjudicación de destinos",
    parrafo: "Este anuncio corresponde a la fase final de un proceso selectivo: el nombramiento de las personas que lo han superado o la adjudicación de los destinos correspondientes.",
    siguiente: "Si has superado el proceso, aquí se detallan los plazos y la documentación necesaria para la toma de posesión. Si no participaste, este anuncio indica que ese proceso concreto ya está cerrado.",
  },
  llamamiento: {
    etiqueta: "Fecha y lugar de celebración de las pruebas",
    parrafo: "Este anuncio comunica cuándo y dónde se celebrarán uno o varios ejercicios de un proceso selectivo ya convocado.",
    siguiente: "Anota la fecha y comprueba qué documentación de identificación debes llevar el día del examen, así como si hay indicaciones específicas sobre material permitido.",
  },
  traslados: {
    etiqueta: "Concurso de provisión de puestos de trabajo",
    parrafo: "Este anuncio no es una oposición de acceso libre: convoca un concurso para cubrir puestos de trabajo entre personal que ya pertenece a la administración, valorando méritos como la antigüedad, el grado personal o la formación.",
    siguiente: "Si ya eres personal de esa administración y cumples los requisitos de participación, revisa el baremo de méritos y la relación de puestos ofertados en el texto completo.",
  },
  plazo: {
    etiqueta: "Modificación de plazos",
    parrafo: "Este anuncio modifica, amplía o aclara los plazos de un proceso selectivo previamente convocado.",
    siguiente: "Si estabas siguiendo ese proceso, comprueba las fechas nuevas: prevalecen sobre las publicadas originalmente.",
  },
};

// Contexto útil por categoría, para que cada ficha aporte algo más que el dato en crudo.
const CATEGORIA_CONTEXTO = {
  "policia-guardia-civil": "Los procesos de acceso a cuerpos policiales suelen incluir, además del examen de conocimientos, pruebas físicas con marcas mínimas, pruebas psicotécnicas y de personalidad, un reconocimiento médico según un cuadro de exclusiones específico y, en algunos casos, una entrevista personal. Conviene revisar con antelación los requisitos de estatura, edad y permisos de conducir exigidos.",
  "bomberos": "Las convocatorias de bomberos combinan habitualmente un examen teórico sobre materias técnicas (construcción, hidráulica, emergencias, normativa) con pruebas físicas exigentes y un reconocimiento médico. Muchas exigen permisos de conducir de categoría superior, que conviene tener tramitados antes de que se cierre el plazo.",
  "sanidad": "Los procesos de personal sanitario suelen articularse como concurso-oposición: una parte de examen y otra de valoración de méritos (experiencia previa en el sistema público, formación especializada, publicaciones). Además de plazas fijas, muchas convocatorias generan bolsas de trabajo para cubrir sustituciones.",
  "docencia": "Los procesos de cuerpos docentes y de universidad suelen valorar tanto la prueba de conocimientos como la experiencia docente previa y la formación académica. En el ámbito universitario, los concursos de acceso tienen requisitos específicos de acreditación previa por parte de la agencia evaluadora correspondiente.",
  "justicia": "Los cuerpos de la Administración de Justicia (tramitación procesal, auxilio judicial, gestión procesal) se convocan habitualmente con un temario extenso de derecho procesal y organización judicial, y con pruebas tipo test y casos prácticos.",
  "administracion-general": "Los cuerpos generales de la Administración del Estado se estructuran por subgrupos (A1, A2, C1, C2), cada uno con su titulación mínima y su nivel retributivo. El temario suele combinar organización del Estado, derecho administrativo y, en los subgrupos administrativos, ofimática y pruebas prácticas.",
  "ayuntamientos": "En las convocatorias de administración local, el BOE publica normalmente solo un extracto: el organismo, el número de plazas y una referencia genérica. El detalle del puesto concreto, el temario y las bases completas suelen estar en el boletín provincial o autonómico correspondiente y en la web del propio ayuntamiento o diputación.",
  "correos-empresas-publicas": "Los procesos de Correos y otras empresas públicas se rigen frecuentemente por convenio colectivo y contratación laboral, no por el régimen funcionarial, lo que cambia tanto el sistema de selección como las condiciones del puesto.",
  "fuerzas-armadas": "El acceso a las Fuerzas Armadas tiene requisitos propios de edad, condición física y reconocimiento médico, y distintas vías de ingreso según se opte a tropa y marinería, suboficiales u oficiales.",
  "tecnico-ingenieria": "Los cuerpos técnicos y de ingeniería exigen titulación específica y suelen incluir supuestos prácticos directamente relacionados con la especialidad, además del temario general de organización administrativa.",
  "otros": "Conviene revisar el texto completo de la convocatoria para conocer el tipo exacto de plaza, los requisitos de titulación y el sistema de selección aplicable.",
};

// ---------- títulos y descripciones pensados para el buscador ----------
//
// El título oficial del BOE empieza siempre por la fórmula administrativa
// ("Resolución de 2 de septiembre de 2026, de la Subsecretaría, por la que...").
// Eso es correcto legalmente pero pésimo en un resultado de búsqueda: la persona
// ve cincuenta caracteres de preámbulo antes de saber de qué va. Aquí generamos
// un título y una descripción que empiezan por lo que realmente se busca.

const MESES_CORTOS = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];

function fechaCorta(iso) {
  const [y, m, d] = iso.split("-");
  return `${parseInt(d, 10)} ${MESES_CORTOS[parseInt(m, 10) - 1]} ${y}`;
}

// Nombre corto del organismo: preferimos el municipio (más reconocible y más
// buscado que "ADMINISTRACIÓN LOCAL") y, si no lo hay, el departamento acortado.
function organismoCorto(item) {
  const municipio = extraerMunicipio(item.titulo);
  if (municipio) return municipio;
  const dip = item.titulo.match(/Diputaci[óo]n Provincial de ([^,(]+)/i);
  if (dip) return `Diputación de ${dip[1].trim()}`;
  const uni = item.titulo.match(/Universidad[^,(.]*/i);
  if (uni) return uni[0].trim();
  const depto = item.departamento || "";
  if (depto.toUpperCase() === "ADMINISTRACIÓN LOCAL") return "Administración Local";
  return depto.charAt(0).toUpperCase() + depto.slice(1).toLowerCase();
}

const TRAMITE_ETIQUETA_CORTA = {
  convocatoria: "Convocatoria",
  admitidos: "Lista provisional de admitidos",
  definitiva: "Lista definitiva de admitidos",
  tribunal: "Tribunal calificador",
  correccion: "Corrección de errores",
  nombramiento: "Nombramiento",
  llamamiento: "Fecha de examen",
  traslados: "Concurso de traslados",
  plazo: "Cambio de plazos",
};

// Versión corta de cada categoría, solo para los títulos de buscador: las
// etiquetas largas ("Administración Local (Ayuntamientos)") se comen el espacio
// del municipio, que es justo la palabra clave más buscada y más distintiva.
const CATEGORIA_CORTA = {
  "policia-guardia-civil": "policía",
  "bomberos": "bomberos",
  "sanidad": "sanidad",
  "docencia": "docencia",
  "justicia": "justicia",
  "administracion-general": "administración del Estado",
  "ayuntamientos": "ayuntamiento",
  "correos-empresas-publicas": "Correos",
  "fuerzas-armadas": "fuerzas armadas",
  "tecnico-ingenieria": "técnico",
  "otros": "empleo público",
};

function tituloSeo(item) {
  const cat = CATEGORIA_CORTA[item.categoria] ?? "empleo público";
  const etiqueta = TRAMITE_ETIQUETA_CORTA[detectarTipoTramite(item.titulo)] ?? "Convocatoria";
  const organismo = organismoCorto(item);
  const base = `${etiqueta} ${cat} · ${organismo}`;
  const limite = 66;
  const corto =
    base.length > limite ? base.slice(0, base.lastIndexOf(" ", limite)).trimEnd() + "…" : base;
  return `${corto} (${fechaCorta(item.fecha_publicacion)})`;
}

function descripcionSeo(item) {
  const tipo = detectarTipoTramite(item.titulo);
  const organismo = organismoCorto(item);
  const region =
    item.comunidad && !["estatal", "sin-determinar"].includes(item.comunidad)
      ? ` en ${COMUNIDAD_LABELS[item.comunidad]}`
      : "";
  const fecha = fechaCorta(item.fecha_publicacion);

  const aperturas = {
    convocatoria: `Convocatoria de ${organismo}${region} publicada en el BOE el ${fecha}. Consulta plazas, requisitos y plazo de solicitud, con enlace al texto oficial y al PDF.`,
    admitidos: `Lista provisional de admitidos y excluidos de ${organismo}${region}, publicada el ${fecha}. Comprueba si estás admitido y qué plazo tienes para subsanar.`,
    definitiva: `Lista definitiva de admitidos de ${organismo}${region}, publicada el ${fecha}. Accede al listado oficial y a los siguientes pasos del proceso selectivo.`,
    tribunal: `Composición del tribunal calificador de ${organismo}${region}, publicada el ${fecha}. Consulta los miembros designados en el texto oficial del BOE.`,
    correccion: `Corrección de errores de ${organismo}${region}, publicada el ${fecha}. Comprueba qué ha cambiado respecto a la convocatoria original antes de solicitar.`,
    nombramiento: `Nombramiento y adjudicación de destinos de ${organismo}${region}, publicado el ${fecha}. Consulta el listado oficial y los plazos de toma de posesión.`,
    llamamiento: `Fecha y lugar de examen de ${organismo}${region}, publicado el ${fecha}. Consulta el llamamiento oficial y qué documentación llevar el día de la prueba.`,
    traslados: `Concurso de provisión de puestos de ${organismo}${region}, publicado el ${fecha}. Consulta los puestos ofertados y el baremo de méritos aplicable.`,
    plazo: `Modificación de plazos de ${organismo}${region}, publicada el ${fecha}. Comprueba las fechas nuevas antes de presentar tu solicitud.`,
  };
  const texto = aperturas[tipo] ?? aperturas.convocatoria;
  return texto.length > 158 ? texto.slice(0, 155).trimEnd() + "…" : texto;
}

// ---------- ficha individual de cada convocatoria ----------
function paginaOposicion(item, base, hoyIso) {
  const catLabel = CATEGORIA_LABELS[item.categoria] ?? "Otras convocatorias";
  const urlAbs = `${SITE_URL}/oposicion/${item.id}.html`;
  const tipo = detectarTipoTramite(item.titulo);
  const tramite = TRAMITE_TEXTO[tipo] ?? TRAMITE_TEXTO.convocatoria;
  const contexto = CATEGORIA_CONTEXTO[item.categoria] ?? CATEGORIA_CONTEXTO.otros;

  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: catLabel, href: `${base}categoria/${item.categoria}.html`, hrefAbs: `${SITE_URL}/categoria/${item.categoria}.html` },
    { nombre: item.id, href: "", hrefAbs: urlAbs },
  ];

  const ambitoTexto = item.ambito === "Ámbito local"
    ? "Se trata de un proceso de ámbito local, gestionado directamente por la administración convocante."
    : item.ambito === "Universidades"
    ? "Se trata de un proceso convocado por una universidad pública, con normativa propia de acceso."
    : item.ambito === "Estado"
    ? "Se trata de un proceso de ámbito estatal."
    : `Se trata de un proceso vinculado al ámbito territorial de ${escapeHtml(item.ambito)}.`;

  const body = `
${migas(rutaMigas, base)}
<article class="ficha">
  <p class="etiqueta">${escapeHtml(catLabel)}</p>
  <h1>${escapeHtml(item.titulo)}</h1>
  <div class="ficha-meta">
    <span>${item.id}</span>
    <span>Publicado el ${formatearFecha(item.fecha_publicacion)}</span>
    <span>${escapeHtml(item.departamento)}</span>
    ${item.ambito ? `<span>${escapeHtml(item.ambito)}</span>` : ""}
  </div>

  <h2>¿Qué es este anuncio?</h2>
  <p><strong>${escapeHtml(tramite.etiqueta)}.</strong> ${escapeHtml(tramite.parrafo)}</p>
  <p>Fue publicado en el Boletín Oficial del Estado el ${formatearFecha(item.fecha_publicacion)} por ${escapeHtml(item.departamento)}. ${ambitoTexto}</p>

  <div class="ficha-acciones">
    <a href="${item.url_html}" target="_blank" rel="noopener">Ver texto completo en el BOE</a>
    <a href="${item.url_pdf}" class="secundario" target="_blank" rel="noopener">Descargar PDF oficial</a>
  </div>

  <h2>Qué conviene revisar</h2>
  <p>${escapeHtml(tramite.siguiente)}</p>

  <h2>Sobre las convocatorias de ${escapeHtml(catLabel.toLowerCase())}</h2>
  <p>${escapeHtml(contexto)}</p>
  <p>Puedes consultar el resto de convocatorias de esta categoría en <a href="${base}categoria/${item.categoria}.html">${escapeHtml(catLabel)}</a>, o repasar el funcionamiento general de los procesos selectivos en nuestra <a href="${base}guia.html">guía de oposiciones</a> y en el <a href="${base}glosario.html">glosario de términos</a>.</p>

  <p class="aviso-contenido">Esta ficha se genera automáticamente a partir de la API oficial del BOE y no sustituye al texto legal. La categoría "${escapeHtml(catLabel)}" y el tipo de trámite son clasificaciones orientativas nuestras basadas en el título del anuncio; el contenido vinculante es siempre el del texto oficial enlazado arriba.</p>
</article>`;

  return layout({
    title: `${tituloSeo(item)} | ${SITE_NAME}`,
    description: descripcionSeo(item),
    canonical: urlAbs,
    activeNav: "",
    base,
    bodyHtml: body,
    indexable: INDEXAR_FICHAS,
    // Google ignora los datos estructurados de páginas noindex, así que el
    // JobPosting solo se emite cuando las fichas son indexables.
    jsonLd: INDEXAR_FICHAS && debeEmitirJobPosting(item, hoyIso)
      ? [jobPostingJsonLd(item, urlAbs, hoyIso), migasJsonLd(rutaMigas, base)]
      : [migasJsonLd(rutaMigas, base)],
  });
}

// ---------- listado paginado por categoría ----------
function paginaCategoriaListado(catId, label, itemsCategoria, pagina, totalPaginas, base) {
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Categorías", href: `${base}categorias.html`, hrefAbs: `${SITE_URL}/categorias.html` },
    { nombre: label, href: "", hrefAbs: `${SITE_URL}/categoria/${catId}.html` },
  ];

  const prev = pagina > 0 ? `<a href="${nombreArchivo(`${base}categoria/${catId}`, pagina - 1)}">← Página anterior</a>` : `<span class="deshabilitado">← Página anterior</span>`;
  const next = pagina < totalPaginas - 1 ? `<a href="${nombreArchivo(`${base}categoria/${catId}`, pagina + 1)}">Página siguiente →</a>` : `<span class="deshabilitado">Página siguiente →</span>`;

  const body = `
${migas(rutaMigas, base)}
<section class="hero hero-compacta">
  <div class="hero-texto">
    <h1>${escapeHtml(label)}</h1>
    <p>${escapeHtml(CATEGORIA_INTRO[catId] ?? "")}</p>
  </div>
</section>
<section class="lista">
  ${itemsCategoria.map((it) => tarjeta(it, base)).join("\n") || "<p>Todavía no hay convocatorias registradas en esta categoría.</p>"}
</section>
<nav class="paginacion" aria-label="Paginación">${prev}<span class="pagina-actual">Página ${pagina + 1} de ${totalPaginas}</span>${next}</nav>
${pagina === 0 && CATEGORIA_CONTENIDO[catId] ? `<article class="contenido">${CATEGORIA_CONTENIDO[catId].replaceAll("{BASE}", base)}</article>` : ""}`;

  return layout({
    title: `${label} — convocatorias del BOE — ${SITE_NAME}${pagina > 0 ? ` (página ${pagina + 1})` : ""}`,
    description: (CATEGORIA_INTRO[catId] ?? `Convocatorias de ${label} publicadas en el BOE.`).slice(0, 155),
    canonical: `${SITE_URL}/categoria/${nombreArchivo(catId, pagina)}`,
    activeNav: "categorias",
    base,
    bodyHtml: body,
    // Solo la primera página (con el texto propio) se indexa; las siguientes
    // son listados sin contenido propio.
    indexable: pagina === 0,
    jsonLd: [migasJsonLd(rutaMigas, base), itemListJsonLd(itemsCategoria, SITE_URL)],
  });
}

// ---------- archivo mensual paginado ----------
function paginaArchivoMes(clave, itemsMes, pagina, totalPaginas, base) {
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Archivo", href: `${base}archivo/index.html`, hrefAbs: `${SITE_URL}/archivo/index.html` },
    { nombre: nombreMes(clave), href: "", hrefAbs: `${SITE_URL}/archivo/${clave}.html` },
  ];

  const prev = pagina > 0 ? `<a href="${nombreArchivo(`${base}archivo/${clave}`, pagina - 1)}">← Página anterior</a>` : `<span class="deshabilitado">← Página anterior</span>`;
  const next = pagina < totalPaginas - 1 ? `<a href="${nombreArchivo(`${base}archivo/${clave}`, pagina + 1)}">Página siguiente →</a>` : `<span class="deshabilitado">Página siguiente →</span>`;

  const body = `
${migas(rutaMigas, base)}
<section class="hero hero-compacta">
  <div class="hero-texto">
    <h1>Convocatorias de ${nombreMes(clave)}</h1>
    <p>Todas las convocatorias de oposiciones y concursos publicadas en el BOE durante ${nombreMes(clave)}.</p>
  </div>
</section>
<section class="lista">
  ${itemsMes.map((it) => tarjeta(it, base)).join("\n")}
</section>
<nav class="paginacion" aria-label="Paginación">${prev}<span class="pagina-actual">Página ${pagina + 1} de ${totalPaginas}</span>${next}</nav>`;

  return layout({
    title: `Convocatorias de ${nombreMes(clave)} — ${SITE_NAME}${pagina > 0 ? ` (página ${pagina + 1})` : ""}`,
    description: `Archivo completo de convocatorias de oposiciones publicadas en el BOE durante ${nombreMes(clave)}.`,
    canonical: `${SITE_URL}/archivo/${nombreArchivo(clave, pagina)}`,
    activeNav: "todas",
    base,
    bodyHtml: body,
    indexable: INDEXAR_FICHAS,
    jsonLd: [migasJsonLd(rutaMigas, base), itemListJsonLd(itemsMes, SITE_URL)],
  });
}

function paginaArchivoIndex(mesesInfo, base) {
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Archivo", href: "", hrefAbs: `${SITE_URL}/archivo/index.html` },
  ];
  const body = `
${migas(rutaMigas, base)}
<section class="hero hero-compacta"><div class="hero-texto"><h1>Archivo completo por meses</h1><p>Histórico de todas las convocatorias publicadas, organizado por mes de publicación.</p></div></section>
<div class="lista-categorias">
  ${mesesInfo
    .map(
      (m) => `<a class="categoria-card" href="${base}archivo/${m.clave}.html"><span class="categoria-nombre">${escapeHtml(nombreMes(m.clave))}</span><span class="categoria-count">${m.total}</span></a>`
    )
    .join("\n")}
</div>`;
  return layout({
    title: `Archivo por meses — ${SITE_NAME}`,
    description: "Histórico completo de convocatorias de oposiciones del BOE, organizado por mes de publicación.",
    canonical: `${SITE_URL}/archivo/index.html`,
    activeNav: "todas",
    base,
    bodyHtml: body,
    indexable: INDEXAR_FICHAS, // índice de meses: solo enlaza a páginas noindex
    jsonLd: [migasJsonLd(rutaMigas, base)],
  });
}

// ---------- artículos de contenido propio ----------
function paginaArticulo(articulo, base) {
  const urlAbs = `${SITE_URL}/articulos/${articulo.slug}.html`;
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Artículos", href: `${base}articulos/index.html`, hrefAbs: `${SITE_URL}/articulos/index.html` },
    { nombre: articulo.titulo, href: "", hrefAbs: urlAbs },
  ];

  const articuloLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: articulo.titulo,
    description: articulo.descripcion,
    datePublished: articulo.fecha,
    dateModified: articulo.fecha,
    author: { "@type": "Person", name: "Fernando Torre-Enciso Pérez" },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: urlAbs,
  };

  const body = `
${migas(rutaMigas, base)}
<section class="hero">
  <div class="hero-texto">
    <h1>${escapeHtml(articulo.titulo)}</h1>
    <p>${escapeHtml(articulo.descripcion)}</p>
    <p class="hero-nota">Publicado el ${formatearFecha(articulo.fecha)}</p>
  </div>
</section>
<article class="contenido">
${articulo.cuerpo}
</article>`;

  return layout({
    title: `${articulo.titulo} — ${SITE_NAME}`,
    description: articulo.descripcion.slice(0, 155),
    canonical: urlAbs,
    activeNav: "recursos",
    base,
    bodyHtml: body,
    jsonLd: [articuloLd, migasJsonLd(rutaMigas, base)],
  });
}

function paginaArticulosIndex(base) {
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Artículos", href: "", hrefAbs: `${SITE_URL}/articulos/index.html` },
  ];
  const body = `
${migas(rutaMigas, base)}
<section class="hero hero-compacta">
  <div class="hero-texto">
    <h1>Artículos sobre oposiciones</h1>
    <p>Guías y explicaciones en profundidad sobre el funcionamiento del empleo público en España.</p>
  </div>
</section>
<section class="lista">
  ${ARTICULOS.map(
    (a) => `<article class="tarjeta">
    <div class="tarjeta-meta"><span class="etiqueta">Artículo</span><span class="fecha">${formatearFecha(a.fecha)}</span></div>
    <h3 class="tarjeta-titulo"><a href="${base}articulos/${a.slug}.html">${escapeHtml(a.titulo)}</a></h3>
    <p class="tarjeta-organismo">${escapeHtml(a.descripcion)}</p>
    <div class="tarjeta-acciones"><a href="${base}articulos/${a.slug}.html">Leer artículo</a></div>
  </article>`
  ).join("\n")}
</section>`;
  return layout({
    title: `Artículos sobre oposiciones — ${SITE_NAME}`,
    description: "Guías en profundidad sobre oposiciones y empleo público: cómo empezar, grupos de clasificación, plazos y dónde se publican las convocatorias.",
    canonical: `${SITE_URL}/articulos/index.html`,
    activeNav: "recursos",
    base,
    bodyHtml: body,
    jsonLd: [migasJsonLd(rutaMigas, base)],
  });
}

// ---------- listado paginado por comunidad autónoma ----------
function paginaComunidadListado(comId, label, itemsCom, pagina, totalPaginas, base) {
  const boletin = COMUNIDAD_BOLETIN[comId];
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Comunidades", href: `${base}comunidades.html`, hrefAbs: `${SITE_URL}/comunidades.html` },
    { nombre: label, href: "", hrefAbs: `${SITE_URL}/comunidad/${comId}.html` },
  ];

  const prev = pagina > 0 ? `<a href="${nombreArchivo(`${base}comunidad/${comId}`, pagina - 1)}">← Página anterior</a>` : `<span class="deshabilitado">← Página anterior</span>`;
  const next = pagina < totalPaginas - 1 ? `<a href="${nombreArchivo(`${base}comunidad/${comId}`, pagina + 1)}">Página siguiente →</a>` : `<span class="deshabilitado">Página siguiente →</span>`;

  const intro = comId === "estatal"
    ? "Convocatorias de ámbito estatal publicadas en el BOE: ministerios, agencias estatales y organismos dependientes de la Administración General del Estado."
    : comId === "sin-determinar"
    ? "Convocatorias en las que el título publicado en el BOE no permite deducir con fiabilidad el ámbito territorial. Consulta el texto oficial de cada una para conocer el organismo concreto."
    : `Convocatorias de oposiciones y empleo público relacionadas con ${label}, publicadas en el Boletín Oficial del Estado. Incluye principalmente convocatorias de ayuntamientos, diputaciones y otros organismos locales de esta comunidad.`;

  const avisoBoletin = boletin && boletin.url
    ? `<p class="aviso-contenido">Importante: muchas convocatorias de la administración autonómica de ${escapeHtml(label)} (sanidad, educación, cuerpos generales autonómicos) <strong>no se publican en el BOE</strong>, sino en el ${escapeHtml(boletin.nombre)} (${escapeHtml(boletin.sigla)}). Si buscas ese tipo de plazas, consulta también <a href="${boletin.url}" target="_blank" rel="noopener">el boletín oficial de ${escapeHtml(label)}</a>.</p>`
    : "";

  const body = `
${migas(rutaMigas, base)}
<section class="hero hero-compacta">
  <div class="hero-texto">
    <h1>Oposiciones en ${escapeHtml(label)}</h1>
    <p>${escapeHtml(intro)}</p>
  </div>
</section>
${avisoBoletin}
<section class="lista">
  ${itemsCom.map((it) => tarjeta(it, base)).join("\n") || "<p>Todavía no hay convocatorias registradas para esta comunidad.</p>"}
</section>
<nav class="paginacion" aria-label="Paginación">${prev}<span class="pagina-actual">Página ${pagina + 1} de ${totalPaginas}</span>${next}</nav>`;

  return layout({
    title: `Oposiciones en ${label} — convocatorias del BOE — ${SITE_NAME}${pagina > 0 ? ` (página ${pagina + 1})` : ""}`,
    description: intro.slice(0, 155),
    canonical: `${SITE_URL}/comunidad/${nombreArchivo(comId, pagina)}`,
    activeNav: "comunidades",
    base,
    bodyHtml: body,
    indexable: pagina === 0,
    jsonLd: [migasJsonLd(rutaMigas, base), itemListJsonLd(itemsCom, SITE_URL)],
  });
}

function paginaComunidadesIndex(conteo, base) {
  const rutaMigas = [
    { nombre: "Inicio", href: `${base}index.html`, hrefAbs: `${SITE_URL}/` },
    { nombre: "Comunidades", href: "", hrefAbs: `${SITE_URL}/comunidades.html` },
  ];
  // Autonómicas primero (ordenadas alfabéticamente), y al final estatal / sin determinar.
  const especiales = ["estatal", "sin-determinar"];
  const autonomicas = Object.entries(COMUNIDAD_LABELS)
    .filter(([id]) => !especiales.includes(id))
    .sort((a, b) => a[1].localeCompare(b[1], "es"));

  const tarjetaCom = ([id, label]) =>
    `<a class="categoria-card" href="${base}comunidad/${id}.html">
       <span class="categoria-nombre">${escapeHtml(label)}</span>
       <span class="categoria-count">${conteo[id] ?? 0}</span>
     </a>`;

  const body = `
${migas(rutaMigas, base)}
<section class="hero hero-compacta">
  <div class="hero-texto">
    <h1>Oposiciones por comunidad autónoma</h1>
    <p>Filtra las convocatorias publicadas en el BOE según el territorio al que corresponden. La comunidad se deduce de la provincia que consta en el propio anuncio oficial.</p>
  </div>
</section>
<div class="lista-categorias">
  ${autonomicas.map(tarjetaCom).join("\n")}
</div>
<h2 class="subtitulo-seccion">Otros ámbitos</h2>
<div class="lista-categorias">
  ${especiales.map((id) => tarjetaCom([id, COMUNIDAD_LABELS[id]])).join("\n")}
</div>
<p class="aviso-contenido">El BOE publica las convocatorias estatales y un extracto de las de administración local de toda España. Las convocatorias propias de cada administración autonómica (sanidad, educación, cuerpos autonómicos) se publican en su boletín correspondiente: puedes consultarlos en <a href="${base}boletines.html">boletines oficiales autonómicos</a>.</p>`;

  return layout({
    title: `Oposiciones por comunidad autónoma: Madrid, Andalucía, Cataluña… | ${SITE_NAME}`,
    description: "Consulta las convocatorias de oposiciones publicadas en el BOE filtradas por comunidad autónoma: Andalucía, Madrid, Cataluña, Galicia y el resto de España.",
    canonical: `${SITE_URL}/comunidades.html`,
    activeNav: "comunidades",
    base,
    bodyHtml: body,
    jsonLd: [migasJsonLd(rutaMigas, base)],
  });
}

async function main() {
  let registros = [];
  try {
    registros = JSON.parse(await readFile(DATA_FILE, "utf-8"));
  } catch {
    console.warn("No se encontró data/oposiciones.json todavía; genero el sitio vacío.");
  }

  await mkdir(DOCS_DIR, { recursive: true });
  for (const carpeta of ["oposicion", "categoria", "archivo", "comunidad", "articulos"]) {
    await rm(path.join(DOCS_DIR, carpeta), { recursive: true, force: true });
    await mkdir(path.join(DOCS_DIR, carpeta), { recursive: true });
  }

  // ---------- copiar los estáticos de assets/ a docs/ ----------
  let copiados = 0;
  try {
    for (const nombre of await readdir(ASSETS_DIR)) {
      await cp(path.join(ASSETS_DIR, nombre), path.join(DOCS_DIR, nombre));
      copiados++;
    }
  } catch (err) {
    if (err.code === "ENOENT") {
      // Sin assets/ el sitio se publica sin hoja de estilos ni iconos: se ve
      // como HTML sin formato. Es un fallo grave y silencioso, así que se
      // aborta en lugar de generar un sitio roto.
      throw new Error(
        `No existe la carpeta ${ASSETS_DIR}, que contiene la hoja de estilos, los ` +
        `scripts y los iconos. Sin ella el sitio se publicaría sin diseño, así que ` +
        `no se genera nada. Recupérala antes de volver a compilar.`
      );
    }
    throw err;
  }
  if (copiados === 0) {
    throw new Error(`La carpeta ${ASSETS_DIR} está vacía: faltan la hoja de estilos y los iconos.`);
  }

  const TAM_PAGINA = 40;
  const sitemapUrls = []; // { loc, lastmod }
  const hoyIso = new Date().toISOString().slice(0, 10);

  // ---------- página de inicio ----------
  const ultimas = registros.slice(0, 30);
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/todas.html?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  const inicioHtml = `
<section class="hero">
  <div class="hero-texto">
    <h1>Oposiciones y empleo público publicadas en el BOE</h1>
    <p>${SITE_DESC}</p>
    <p class="hero-nota">Última actualización: ${registros[0] ? formatearFecha(registros[0].fecha_publicacion) : "—"}</p>
  </div>
  <div class="sello">
    <strong>${registros.length}</strong>
    <span>CONVOCATORIAS REGISTRADAS</span>
  </div>
</section>
<section class="lista">
  ${ultimas.map((it) => tarjeta(it, "")).join("\n") || "<p>Todavía no hay datos. El sitio se actualiza automáticamente cada día que se publica el BOE.</p>"}
</section>
<p class="ver-todas"><a href="todas.html">Ver todas las convocatorias →</a></p>`;

  await writeFile(
    path.join(DOCS_DIR, "index.html"),
    layout({
      title: `Oposiciones 2026: todas las convocatorias del BOE, día a día`,
      description: `${registros.length} convocatorias de oposiciones y empleo público del BOE, clasificadas por categoría y comunidad autónoma. Actualizado cada día. Consulta gratuita.`,
      canonical: `${SITE_URL}/`,
      activeNav: "inicio",
      bodyHtml: inicioHtml,
      jsonLd: [websiteLd],
    })
  );
  sitemapUrls.push({ loc: `${SITE_URL}/`, lastmod: hoyIso });

  // ---------- ficha individual por cada convocatoria ----------
  for (const item of registros) {
    await writeFile(path.join(DOCS_DIR, "oposicion", `${item.id}.html`), paginaOposicion(item, "../", hoyIso));
    if (INDEXAR_FICHAS) sitemapUrls.push({ loc: `${SITE_URL}/oposicion/${item.id}.html`, lastmod: item.fecha_publicacion });
  }

  // ---------- categorías: hub + páginas paginadas por categoría ----------
  const porCategoria = {};
  for (const r of registros) {
    (porCategoria[r.categoria] ??= []).push(r);
  }
  for (const [catId, label] of Object.entries(CATEGORIA_LABELS)) {
    const itemsCat = porCategoria[catId] ?? [];
    const paginas = paginar(itemsCat, TAM_PAGINA);
    for (let i = 0; i < paginas.length; i++) {
      const pageItems = paginas[i];
      await writeFile(
        path.join(DOCS_DIR, "categoria", nombreArchivo(catId, i)),
        paginaCategoriaListado(catId, label, pageItems, i, paginas.length, "../")
      );
      if (i === 0) sitemapUrls.push({
        loc: `${SITE_URL}/categoria/${nombreArchivo(catId, i)}`,
        lastmod: pageItems[0]?.fecha_publicacion ?? hoyIso,
      });
    }
  }


  const conteoPorCategoria = {};
  for (const r of registros) conteoPorCategoria[r.categoria] = (conteoPorCategoria[r.categoria] ?? 0) + 1;
  const categoriasHtml = `
<section class="hero hero-compacta">
  <h1>Categorías de oposiciones</h1>
</section>
<section class="lista-categorias">
  ${Object.entries(CATEGORIA_LABELS)
    .map(
      ([id, label]) =>
        `<a class="categoria-card" href="categoria/${id}.html">
           <span class="categoria-nombre">${label}</span>
           <span class="categoria-count">${conteoPorCategoria[id] ?? 0}</span>
         </a>`
    )
    .join("\n")}
</section>`;
  await writeFile(
    path.join(DOCS_DIR, "categorias.html"),
    layout({
      title: `Oposiciones por categoría: policía, sanidad, bomberos, docencia | ${SITE_NAME}`,
      description: "Encuentra tu oposición por sector: policía y guardia civil, bomberos, sanidad, docencia, justicia, administración general y administración local. Actualizado a diario.",
      canonical: `${SITE_URL}/categorias.html`,
      activeNav: "categorias",
      bodyHtml: categoriasHtml,
    })
  );
  sitemapUrls.push({ loc: `${SITE_URL}/categorias.html`, lastmod: hoyIso });

  // ---------- comunidades autónomas: hub + páginas paginadas ----------
  await mkdir(path.join(DOCS_DIR, "comunidad"), { recursive: true });
  const porComunidad = {};
  for (const r of registros) {
    const com = r.comunidad ?? "sin-determinar";
    (porComunidad[com] ??= []).push(r);
  }
  for (const comId of Object.keys(COMUNIDAD_LABELS)) {
    const itemsCom = porComunidad[comId] ?? [];
    const paginas = paginar(itemsCom, TAM_PAGINA);
    for (let i = 0; i < paginas.length; i++) {
      await writeFile(
        path.join(DOCS_DIR, "comunidad", nombreArchivo(comId, i)),
        paginaComunidadListado(comId, COMUNIDAD_LABELS[comId], paginas[i], i, paginas.length, "../")
      );
      if (i === 0) sitemapUrls.push({
        loc: `${SITE_URL}/comunidad/${nombreArchivo(comId, i)}`,
        lastmod: paginas[i][0]?.fecha_publicacion ?? hoyIso,
      });
    }
  }
  const conteoComunidad = {};
  for (const r of registros) {
    const com = r.comunidad ?? "sin-determinar";
    conteoComunidad[com] = (conteoComunidad[com] ?? 0) + 1;
  }
  await writeFile(path.join(DOCS_DIR, "comunidades.html"), paginaComunidadesIndex(conteoComunidad, ""));
  sitemapUrls.push({ loc: `${SITE_URL}/comunidades.html`, lastmod: hoyIso });

  // ---------- archivo mensual paginado ----------
  const porMes = {};
  for (const r of registros) (porMes[claveMes(r.fecha_publicacion)] ??= []).push(r);
  const clavesMeses = Object.keys(porMes).sort().reverse();
  for (const clave of clavesMeses) {
    const paginas = paginar(porMes[clave], TAM_PAGINA);
    for (let i = 0; i < paginas.length; i++) {
      const pageItems = paginas[i];
      await writeFile(
        path.join(DOCS_DIR, "archivo", nombreArchivo(clave, i)),
        paginaArchivoMes(clave, pageItems, i, paginas.length, "../")
      );
      if (INDEXAR_FICHAS) sitemapUrls.push({ loc: `${SITE_URL}/archivo/${nombreArchivo(clave, i)}`, lastmod: pageItems[0]?.fecha_publicacion ?? hoyIso });
    }
  }
  const mesesInfo = clavesMeses.map((clave) => ({ clave, total: porMes[clave].length }));
  await writeFile(path.join(DOCS_DIR, "archivo", "index.html"), paginaArchivoIndex(mesesInfo, "../"));
  if (INDEXAR_FICHAS) sitemapUrls.push({ loc: `${SITE_URL}/archivo/index.html`, lastmod: hoyIso });

  // ---------- "todas.html": las más recientes, con buscador cliente ----------
  const LIMITE_TODAS = 300;
  const recientes = registros.slice(0, LIMITE_TODAS);
  const todasHtml = `
<section class="hero hero-compacta">
  <div class="hero-texto">
    <h1>Todas las convocatorias</h1>
    <div class="filtros">
      <input type="search" id="buscador" placeholder="Buscar por título u organismo…">
      <select id="filtro-categoria">
        <option value="">Todas las categorías</option>
        ${Object.entries(CATEGORIA_LABELS).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}
      </select>
      <select id="filtro-comunidad">
        <option value="">Todas las comunidades</option>
        ${Object.entries(COMUNIDAD_LABELS).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}
      </select>
    </div>
    <p class="hero-nota"><span id="contador-resultados">${recientes.length} convocatorias</span> · Mostrando las más recientes.${registros.length > LIMITE_TODAS ? ` Para convocatorias anteriores, consulta el <a href="archivo/index.html">archivo completo por meses</a>.` : ""}</p>
  </div>
</section>
<section class="lista" id="lista-completa">
  ${recientes.map((it) => tarjeta(it, "")).join("\n")}
</section>
<script src="buscador.js"></script>`;

  await writeFile(
    path.join(DOCS_DIR, "todas.html"),
    layout({
      title: `Buscador de oposiciones del BOE: filtra por categoría y comunidad | ${SITE_NAME}`,
      description: "Busca entre las últimas convocatorias de oposiciones publicadas en el BOE y filtra por categoría y comunidad autónoma. Acceso directo al texto oficial y al PDF.",
      canonical: `${SITE_URL}/todas.html`,
      activeNav: "todas",
      bodyHtml: todasHtml,
    })
  );
  sitemapUrls.push({ loc: `${SITE_URL}/todas.html`, lastmod: hoyIso });

  // ---------- páginas de contenido propio (recursos, guía, FAQ, glosario, boletines, legal) ----------
  const paginasEstaticas = [
    ["recursos.html", `Recursos para opositores — ${SITE_NAME}`, "Guía, preguntas frecuentes, glosario de términos y boletines oficiales autonómicos para quienes preparan una oposición.", "recursos", paginaRecursos()],
    ["guia.html", `Guía para preparar una oposición — ${SITE_NAME}`, "Guía general sobre tipos de proceso selectivo, requisitos, fases de una convocatoria y consejos de planificación para opositar en España.", "recursos", paginaGuia()],
    ["faq.html", `Preguntas frecuentes sobre oposiciones — ${SITE_NAME}`, "Respuestas a las dudas más habituales sobre plazos, requisitos y el proceso de oposiciones en España.", "recursos", paginaFaq()],
    ["glosario.html", `Glosario de términos de oposiciones — ${SITE_NAME}`, "Diccionario de los términos más habituales en las bases de una convocatoria de empleo público: turno libre, autobaremo, OEP y más.", "recursos", paginaGlosario()],
    ["boletines.html", `Boletines oficiales autonómicos — ${SITE_NAME}`, "Enlaces directos a los boletines oficiales de cada comunidad autónoma española, para convocatorias que no se publican en el BOE.", "recursos", paginaBoletines()],
    ["sobre-nosotros.html", `Sobre nosotros — ${SITE_NAME}`, "Qué es Oposiciones BOE Hoy, de dónde salen los datos, cómo se clasifican las convocatorias y quién mantiene el sitio.", "", paginaSobreNosotros()],
    ["contacto.html", `Contacto — ${SITE_NAME}`, "Cómo contactar con Oposiciones BOE Hoy para comunicar errores, enviar sugerencias o ejercer tus derechos de privacidad.", "", paginaContacto()],
    ["aviso-legal.html", `Aviso legal — ${SITE_NAME}`, "Aviso legal del sitio.", "", paginaAvisoLegal()],
    ["privacidad.html", `Política de privacidad y cookies — ${SITE_NAME}`, "Política de privacidad y uso de cookies, incluida la publicidad de terceros.", "", paginaPrivacidad()],
  ];
  for (const [archivo, title, description, activeNav, bodyHtml] of paginasEstaticas) {
    await writeFile(
      path.join(DOCS_DIR, archivo),
      layout({ title, description, canonical: `${SITE_URL}/${archivo}`, activeNav, bodyHtml })
    );
    sitemapUrls.push({ loc: `${SITE_URL}/${archivo}`, lastmod: hoyIso });
  }

  // ---------- artículos de contenido propio ----------
  await mkdir(path.join(DOCS_DIR, "articulos"), { recursive: true });
  await writeFile(path.join(DOCS_DIR, "articulos", "index.html"), paginaArticulosIndex("../"));
  sitemapUrls.push({ loc: `${SITE_URL}/articulos/index.html`, lastmod: hoyIso });
  for (const articulo of ARTICULOS) {
    await writeFile(path.join(DOCS_DIR, "articulos", `${articulo.slug}.html`), paginaArticulo(articulo, "../"));
    sitemapUrls.push({ loc: `${SITE_URL}/articulos/${articulo.slug}.html`, lastmod: articulo.fecha });
  }

  // ---------- JSON público (por si en el futuro quieres una app o widget) ----------
  await writeFile(path.join(DOCS_DIR, "oposiciones.json"), JSON.stringify(registros, null, 2));

  // ---------- sitemap.xml completo, con lastmod ----------
  const xmlUrls = sitemapUrls
    .map((u) => `<url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`)
    .join("\n");
  await writeFile(
    path.join(DOCS_DIR, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlUrls}\n</urlset>`
  );

  await writeFile(
    path.join(DOCS_DIR, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );

  // ---------- ads.txt: obligatorio para que AdSense active la monetización ----------
  await writeFile(
    path.join(DOCS_DIR, "ads.txt"),
    `google.com, ${ADSENSE_PUB_ID}, DIRECT, f08c47fec0942fa0\n`
  );

  // ---------- CNAME: lo que ata el dominio propio a GitHub Pages ----------
  //
  // Sin este fichero, GitHub Pages deja de servir el sitio en boeoposiciones.es
  // y solo responde en la URL github.io. Ya pasó una vez: se borró sin querer y
  // el dominio dejó de funcionar durante días.
  //
  // Por eso se GENERA en cada compilación a partir de SITE_URL, en lugar de
  // guardarse a mano: así es imposible que vuelva a perderse, y si algún día
  // cambias de dominio basta con cambiar SITE_URL.
  const dominio = new URL(SITE_URL).hostname;
  await writeFile(path.join(DOCS_DIR, "CNAME"), `${dominio}\n`);

  // .nojekyll evita que GitHub Pages procese el sitio con Jekyll, que ignoraría
  // los ficheros y carpetas que empiezan por guion bajo o punto.
  await writeFile(path.join(DOCS_DIR, ".nojekyll"), "");

  console.log(
    `Sitio generado en ${DOCS_DIR} con ${registros.length} convocatorias, ` +
    `${sitemapUrls.length} URLs en el sitemap. Dominio en CNAME: ${dominio}`
  );
}

main().catch((err) => {
  console.error("Error en build-site.mjs:", err);
  process.exit(1);
});
