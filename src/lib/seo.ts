import type { ProgramItem } from '../data/catalog';

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://vigotsky.pe';

export function buildOrganizationJsonLd(address: string, waDocentes: string, waCoarPreu: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Academia de Alto Rendimiento Vigotsky',
    alternateName: 'Corporación Educativa Vigotsky Ayacucho',
    foundingDate: '2014',
    url: SITE_URL,
    logo: `${SITE_URL}/assets/logo_vigotsky_real.webp`,
    disambiguatingDescription:
      'Entidad privada independiente en Huamanga (Jr. 28 de Julio 178, 2do Piso). Sin vínculo oficial con MINEDU, COAR ni UNSCH, y distinta a I.E.P. Lev S. Vigotsky (San Juan Bautista) y Vigotsky 816 S.A.C. (Huanta).',
    areaServed: ['Huamanga', 'Ayacucho', 'Perú'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: address,
      addressLocality: 'Ayacucho',
      addressRegion: 'Ayacucho',
      postalCode: '05003',
      addressCountry: 'PE',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'Capacitaciones Docentes',
        telephone: `+${waDocentes}`,
        areaServed: 'PE',
        availableLanguage: ['es', 'qu'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'Escolares COAR, Pre UNSCH y Olimpiada',
        telephone: `+${waCoarPreu}`,
        areaServed: 'PE',
        availableLanguage: ['es'],
      },
    ],
  };
}

export function buildCourseJsonLd(course: ProgramItem) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.shortSummary,
    url: `${SITE_URL}/cursos/${course.slug}`,
    ...(course.hours > 0 ? { timeRequired: `PT${course.hours}H` } : {}),
    ...(course.modules.length > 0 ? { teaches: course.modules.map((m) => `${m.title}: ${m.topics}`) } : {}),
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Academia de Alto Rendimiento Vigotsky',
      sameAs: SITE_URL,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: course.modality === 'presencial' ? 'onsite' : course.modality === 'virtual' ? 'online' : 'blended',
      location:
        course.modality === 'virtual'
          ? 'Google Classroom + Meet en vivo'
          : 'Jr. 28 de Julio 178, 2do Piso, Huamanga, Ayacucho',
    },
    offers: {
      '@type': 'Offer',
      ...(course.investmentAmount > 0 ? { price: course.investmentAmount } : {}),
      priceCurrency: 'PEN',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/cursos/${course.slug}`,
    },
  };
}

export function buildFaqJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildItemListJsonLd(name: string, items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: `${SITE_URL}${item.path}`,
    })),
  };
}

function stripContext<T extends Record<string, unknown>>(node: T): Omit<T, '@context'> {
  const { '@context': _ignored, ...rest } = node;
  return rest;
}

export function buildGraphJsonLd(nodes: Array<Record<string, unknown>>) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.map((n) => stripContext(n)),
  };
}

export function buildHomeGraphJsonLd(
  address: string,
  waDocentes: string,
  waCoarPreu: string,
  featured: ProgramItem[],
) {
  return buildGraphJsonLd([
    buildOrganizationJsonLd(address, waDocentes, waCoarPreu),
    buildFaqJsonLd([
      {
        question: '¿Qué modalidades ofrecen (presencial y virtual)?',
        answer:
          'Dictamos clases presenciales en Huamanga (Jr. 28 de Julio 178, 2do Piso), modalidad virtual en vivo para todo el Perú y formato híbrido con acceso a Google Classroom y grabaciones.',
      },
      {
        question: '¿Cómo se diferencia de otros colegios Vigotsky en Ayacucho?',
        answer:
          'Somos una academia especializada en Capacitación Docente, Preparación COAR y Pre UNSCH en Huamanga; no pertenecemos a colegios homónimos ubicados en San Juan Bautista ni en Huanta.',
      },
      {
        question: '¿Cuáles son los canales oficiales de atención?',
        answer:
          'Atendemos por WhatsApp Docentes (999 212 454), WhatsApp Escolares/COAR y Pre UNSCH (927 145 041) y en nuestra sede única de Huamanga.',
      },
    ]),
    buildItemListJsonLd(
      'Programas Destacados Academia Vigotsky Ayacucho',
      featured.map((c) => ({
        name: c.title,
        path: c.category === 'olimpiadas' ? '/recursos/bases-olimpiada-2027' : `/cursos/${c.slug}`,
      })),
    ),
  ]);
}
