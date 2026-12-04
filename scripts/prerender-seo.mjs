import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const catalogPath = path.resolve('src/data/catalog.ts');
const siteUrl = (process.env.VITE_SITE_URL || 'https://vigotsky.pe').replace(/\/+$/, '');

if (!fs.existsSync(distDir)) {
  console.log('[prerender-seo] dist/ not found, skipping post-build.');
  process.exit(0);
}

const STATIC_ROUTE_META = [
  {
    route: '/',
    title: 'Academia de Alto Rendimiento Vigotsky | Ayacucho',
    description:
      'Capacitación docente MINEDU y Quechua Chanka EIB, preparación COAR Ayacucho y Ciclo Preuniversitario UNSCH en Huamanga. Jr. 28 de Julio 178, 2do Piso.',
  },
  {
    route: '/capacitaciones',
    title: 'Capacitación Docente MINEDU y Quechua Chanka EIB | Vigotsky',
    description:
      'Nombramiento y Ascenso EBR 2027, Quechua Chanka EIB normalizado (EDLO/RNDBLO), Casuística CNEB y Taller Clase Modelo en Huamanga y Virtual.',
  },
  {
    route: '/escolares-coar',
    title: 'Preparación COAR Ayacucho y Alto Rendimiento Escolar | Vigotsky',
    description:
      'Preparación integral para examen COAR PUA y Fase II, Olimpiada Regional 2027, Matemática y Comunicación en Huamanga.',
  },
  {
    route: '/pre-unsch',
    title: 'Ciclo Preuniversitario UNSCH en Huamanga | Vigotsky Ayacucho',
    description:
      'Preparación intensiva Áreas I, II y III para el examen de admisión UNSCH con simulacros tipo admisión de 100 + 20 preguntas.',
  },
  {
    route: '/cursos',
    title: 'Catálogo de Cursos y Programas | Academia Vigotsky',
    description:
      'Explora todos los ciclos presenciales, virtuales en vivo e híbridos de Capacitación Docente, COAR, Pre UNSCH y Olimpiada Regional 2027.',
  },
  {
    route: '/plana-docente',
    title: 'Plana Docente Especialista | Academia Vigotsky',
    description:
      'Conoce al equipo docente de Vigotsky en Ayacucho especializado en CNEB, Quechua Chanka EIB, COAR y admisión UNSCH.',
  },
  {
    route: '/ingresantes',
    title: 'Ingresantes COAR, UNSCH y Nombrados | Academia Vigotsky',
    description:
      'Historial de ingresantes COAR Ayacucho, UNSCH Áreas I, II y III y docentes nombrados formados en Vigotsky desde 2014.',
  },
  {
    route: '/inscripcion',
    title: 'Pre-Matrícula, Olimpiada 2027 y Simulacro Gratis | Vigotsky',
    description:
      'Registra tu pre-matrícula en ciclos Docentes MINEDU, COAR, Pre UNSCH u Olimpiada Regional 2027 con validación Ley N.° 29733.',
  },
  {
    route: '/simulacros',
    title: 'Mini-Simulacros Gratis con Puntaje Inmediato | Vigotsky',
    description:
      'Evalúa tus conocimientos gratis con 5 preguntas tipo Nombramiento MINEDU o COAR y desbloquea el solucionario comentado en PDF.',
  },
  {
    route: '/recursos/temario-unsch',
    title: 'Temario Oficial de Admisión UNSCH PDF | Academia Vigotsky',
    description:
      'Estructura de preguntas, puntaje mínimo 450 pts y materias de Áreas I, II y III para el examen de admisión UNSCH.',
  },
  {
    route: '/recursos/bases-olimpiada-2027',
    title: 'Bases Oficiales Olimpiada Regional Vigotsky 2027 | Ayacucho',
    description:
      'Reglamento, categorías (Inicial, Primaria y Secundaria), premios y requisitos de inscripción para la Olimpiada Regional Vigotsky 2027.',
  },
  {
    route: '/aula-classroom',
    title: 'Guía de Ingreso a Google Classroom | Academia Vigotsky',
    description:
      'Pasos rápidos para ingresar a tu Aula Virtual en Google Classroom o solicitar tu código de clase oficial.',
  },
  {
    route: '/libro-de-reclamaciones',
    title: 'Libro de Reclamaciones Virtual INDECOPI | Academia Vigotsky',
    description:
      'Registra tu reclamo o queja (Anexo I D.S. 011-2011-PCM), descarga tu Constancia PDF y consulta el estado sin crear cuenta.',
  },
  {
    route: '/terminos',
    title: 'Términos y Condiciones | Academia Vigotsky',
    description:
      'Términos y condiciones de matrícula, certificación y servicios educativos de Academia de Alto Rendimiento Vigotsky en Ayacucho.',
  },
  {
    route: '/privacidad',
    title: 'Política de Privacidad Ley N.° 29733 | Academia Vigotsky',
    description:
      'Política de protección de datos personales, derechos ARCO y autorización para menores en Academia Vigotsky.',
  },
  {
    route: '/cookies',
    title: 'Política de Cookies D.S. N.° 016-2024-JUS | Academia Vigotsky',
    description:
      'Detalle de cookies esenciales y control opt-in previo de analítica y marketing en Academia Vigotsky.',
  },
];

let courseMetaList = [];
if (fs.existsSync(catalogPath)) {
  const catalogRaw = fs.readFileSync(catalogPath, 'utf8');
  // Divide solo por entradas de programa de nivel superior (`id: '...'`), evitando capturar `title:` de módulos internos.
  const blocks = catalogRaw.split(/\n\s*\{\s*\n\s*id:\s*'/).slice(1);
  const seen = new Set();
  for (const block of blocks) {
    const slugMatch = block.match(/slug:\s*'([a-z0-9-]+)'/);
    const titleMatch = block.match(/title:\s*'([^']+)'/);
    const summaryMatch = block.match(/shortSummary:\s*'([^']+)'/);
    const priceMatch = block.match(/investmentAmount:\s*(\d+)/);
    if (!slugMatch || seen.has(slugMatch[1])) continue;
    seen.add(slugMatch[1]);
    courseMetaList.push({
      route: `/cursos/${slugMatch[1]}`,
      slug: slugMatch[1],
      title: `${titleMatch?.[1] || slugMatch[1]} | Academia Vigotsky Ayacucho`,
      description: summaryMatch?.[1] || 'Programa oficial de preparación en Academia Vigotsky Ayacucho.',
      price: priceMatch ? Number(priceMatch[1]) : undefined,
    });
  }
}

// Si hay credenciales Supabase públicas en entorno de build, añade cursos publicados adicionales
const sbUrl = process.env.VITE_SUPABASE_URL;
const sbKey = process.env.VITE_SUPABASE_ANON_KEY;
if (sbUrl && sbKey) {
  try {
    const res = await fetch(`${sbUrl}/rest/v1/courses?status=eq.published&select=slug,title,short_summary`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
    });
    if (res.ok) {
      const dbCourses = await res.json();
      if (Array.isArray(dbCourses) && dbCourses.length > 0) {
        const seen = new Set(courseMetaList.map((c) => c.slug));
        for (const c of dbCourses) {
          if (c.slug && !seen.has(c.slug)) {
            seen.add(c.slug);
            courseMetaList.push({
              route: `/cursos/${c.slug}`,
              slug: c.slug,
              title: `${c.title} | Academia Vigotsky`,
              description: c.short_summary || 'Programa académico en Academia Vigotsky.',
            });
          }
        }
      }
    }
  } catch {
    // Mantiene lista local si el entorno CI no tiene red/variables
  }
}

const allEntries = [...STATIC_ROUTE_META, ...courseMetaList];
const baseHtmlPath = path.join(distDir, 'index.html');
const baseHtml = fs.existsSync(baseHtmlPath) ? fs.readFileSync(baseHtmlPath, 'utf8') : '';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRouteHtml(template, entry) {
  const canonicalUrl = `${siteUrl}${entry.route === '/' ? '/' : entry.route}`;
  const ogImage = `${siteUrl}/assets/olimpiada_2026_4k.webp`;
  const schemaJsonLd = entry.slug
    ? {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: entry.title.replace(/\s*\|\s*Academia Vigotsky(?:\s+Ayacucho)?$/, ''),
        description: entry.description,
        url: canonicalUrl,
        provider: {
          '@type': 'EducationalOrganization',
          name: 'Academia de Alto Rendimiento Vigotsky',
          sameAs: siteUrl,
        },
        offers: {
          '@type': 'Offer',
          ...(typeof entry.price === 'number' ? { price: entry.price } : {}),
          priceCurrency: 'PEN',
          availability: 'https://schema.org/InStock',
          url: canonicalUrl,
        },
      }
    : {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'EducationalOrganization',
            name: 'Academia de Alto Rendimiento Vigotsky',
            alternateName: 'Corporación Educativa Vigotsky Ayacucho',
            foundingDate: '2014',
            url: siteUrl,
            logo: `${siteUrl}/assets/logo_vigotsky_real.webp`,
            disambiguatingDescription:
              'Entidad privada independiente en Huamanga (Jr. 28 de Julio 178, 2do Piso). Sin vínculo oficial con MINEDU, COAR ni UNSCH, y distinta a I.E.P. Lev S. Vigotsky (San Juan Bautista) y Vigotsky 816 S.A.C. (Huanta).',
            areaServed: ['Huamanga', 'Ayacucho', 'Perú'],
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Jr. 28 de Julio 178, 2do Piso',
              addressLocality: 'Ayacucho',
              addressRegion: 'Ayacucho',
              addressCountry: 'PE',
            },
          },
          {
            '@type': 'WebPage',
            name: entry.title,
            description: entry.description,
            url: canonicalUrl,
          },
        ],
      };

  const headInject = [
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_PE" />`,
    `<meta property="og:site_name" content="Academia de Alto Rendimiento Vigotsky" />`,
    `<meta property="og:title" content="${escapeHtml(entry.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(entry.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(entry.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(entry.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    `<script type="application/ld+json" data-vigotsky-seo="true">${JSON.stringify(schemaJsonLd)}</script>`,
  ].join('\n    ');

  let out = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(entry.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(entry.description)}" />`,
    )
    .replace('</head>', `    ${headInject}\n  </head>`);

  const semanticBody = `<div id="root"><main class="sr-only"><h1>${escapeHtml(entry.title)}</h1><p>${escapeHtml(entry.description)}</p><p>Academia de Alto Rendimiento Vigotsky — Jr. 28 de Julio 178, 2do Piso, Huamanga, Ayacucho.</p></main></div>`;
  out = out.replace('<div id="root"></div>', semanticBody);
  return out;
}

if (baseHtml) {
  for (const entry of allEntries) {
    const html = buildRouteHtml(baseHtml, entry);
    if (entry.route === '/') {
      fs.writeFileSync(baseHtmlPath, html, 'utf8');
    } else {
      const targetDir = path.join(distDir, entry.route.replace(/^\/+/, ''));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
    }
  }
}

const urlsXml = allEntries
  .map(
    (entry) =>
      `  <url>\n    <loc>${siteUrl}${entry.route}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${entry.route === '/' ? '1.0' : entry.route.startsWith('/cursos/') ? '0.9' : '0.8'}</priority>\n  </url>`,
  )
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

const redirects = `/* /index.html 200\n`;
fs.writeFileSync(path.join(distDir, '_redirects'), redirects, 'utf8');

console.log(
  `[prerender-seo] Generated ${allEntries.length} static HTML routes, sitemap.xml (${STATIC_ROUTE_META.length} static + ${courseMetaList.length} courses), and _redirects.`,
);
