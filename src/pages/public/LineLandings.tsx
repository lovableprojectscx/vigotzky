import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { useSiteData } from '../../context/SiteDataContext';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildItemListJsonLd } from '../../lib/seo';
import { buildCourseWaUrl } from '../../lib/whatsapp';

export function CapacitacionesPage() {
  const { courses, settings } = useSiteData();
  const docentes = courses.filter((p) => p.category === 'docentes').slice(0, 4);
  const jsonLd = useMemo(
    () =>
      buildGraphJsonLd([
        buildBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Capacitaciones', path: '/capacitaciones' },
        ]),
        buildItemListJsonLd(
          'Capacitaciones Docentes Vigotsky',
          docentes.map((c) => ({ name: c.title, path: `/cursos/${c.slug}` })),
        ),
      ]),
    [docentes],
  );

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Capacitación Docente MINEDU y Quechua EIB | Vigotsky Ayacucho"
        description="Nombramiento y Ascenso EBR 2027, Quechua Chanka EIB normalizado (EDLO/RNDBLO), Casuística CNEB y Taller Clase Modelo en Huamanga y Virtual."
        canonicalPath="/capacitaciones"
        jsonLd={jsonLd}
      />
      <section className="bg-[#0052FF] px-6 py-10 text-white lg:px-14">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-100">
              Capacitación Docente • Ayacucho y Virtual
            </p>
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
              Capacitación Docente y Quechua EIB
            </h1>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/simulacros?modo=docentes"
                className="inline-flex min-h-[44px] items-center rounded-full bg-white px-5 text-xs font-bold text-[#0052FF] shadow-xs transition-colors hover:bg-blue-50"
              >
                Mini-Simulacro Gratis
              </Link>
              <a
                href={`https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, deseo inscribirme en Capacitaciones Docentes.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/30 bg-white/10 px-5 text-xs font-bold text-white transition-colors hover:border-[#15803D] hover:bg-[#15803D]"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <div className="relative flex h-52 w-48 items-end justify-center">
              <div aria-hidden="true" className="absolute inset-x-2 bottom-0 h-40 rounded-[24px] bg-[#FFC700]" />
              <div className="relative z-10 flex h-full w-full items-end justify-center [clip-path:inset(-40px_-14px_0px_-14px_round_0px_0px_24px_24px)]">
                <img
                  src="/assets/docente_joven_cutout.webp"
                  alt="Docente en Capacitación Vigotsky"
                  width={546}
                  height={628}
                  fetchPriority="high"
                  className="h-48 w-auto max-w-none object-contain object-bottom drop-shadow-md"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-6 pt-10 md:grid-cols-2 lg:px-14">
        {docentes.map((c) => (
          <article key={c.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">{c.modalityLabel}</span>
              <h2 className="mt-1 text-lg font-extrabold text-[#051638]">{c.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{c.shortSummary}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
              <Link to={`/cursos/${c.slug}`} className="inline-flex min-h-[44px] items-center rounded-lg text-xs font-bold text-[#0052FF] hover:underline">
                Ver temario y cert. →
              </Link>
              <a
                href={buildCourseWaUrl(c.title, c.modalityLabel, 'docentes', settings.waDocentes)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-4 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
              >
                Consultar WA →
              </a>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export function EscolaresCoarPage() {
  const { settings } = useSiteData();
  const jsonLd = useMemo(
    () =>
      buildGraphJsonLd([
        buildBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Escolares y COAR', path: '/escolares-coar' },
        ]),
        buildItemListJsonLd('Rutas Escolares Vigotsky', [
          { name: 'Preparación Integral COAR', path: '/cursos/preparacion-integral-coar' },
          { name: 'Alto Rendimiento y Olimpiadas', path: '/recursos/bases-olimpiada-2027' },
        ]),
      ]),
    [],
  );

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Preparación Escolar COAR y Olimpiadas | Vigotsky Ayacucho"
        description="Preparación exclusiva para 6.° de primaria, 1.° y 2.° de secundaria rumbo al COAR Ayacucho. Ciclo vacacional desde el 4 y 11 de enero, simulacros sábados y seminarios gratuitos."
        canonicalPath="/escolares-coar"
        jsonLd={jsonLd}
      />
      <section className="bg-[#0B3D91] px-6 py-10 text-white lg:px-14">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200">
              Exclusivo 6.° Primaria, 1.° y 2.° Sec. • Inicio 4 y 11 de Enero
            </p>
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
              Preparación Escolar y COAR
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-blue-100 sm:text-sm">
              Ciclo Vacacional: presencial mañana (8:00 a. m. – 1:00 p. m.) o tarde (4:00 – 7:00 p. m.) y virtual noche
              (7:00 – 9:00 p. m.). Incluye simulacros los sábados y seminarios gratuitos.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/simulacros?modo=coar"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#FFC700] px-5 text-xs font-black text-[#051638] transition-colors hover:brightness-95"
              >
                Mini-Simulacro COAR Gratis
              </Link>
              <a
                href={`https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, consulto por Preparación Escolar y COAR.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/30 bg-white/10 px-5 text-xs font-bold text-white transition-colors hover:border-[#15803D] hover:bg-[#15803D]"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <div className="relative flex h-52 w-48 items-end justify-center">
              <div aria-hidden="true" className="absolute inset-x-2 bottom-0 h-40 rounded-[24px] bg-white shadow-md" />
              <div className="relative z-10 flex h-full w-full items-end justify-center [clip-path:inset(-40px_-14px_0px_-14px_round_0px_0px_24px_24px)]">
                <img
                  src="/assets/alumna_coar_cutout.webp"
                  alt="Estudiante Preparación COAR"
                  width={720}
                  height={1148}
                  fetchPriority="high"
                  className="h-48 w-auto max-w-none object-contain object-bottom drop-shadow-md"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-6 pt-10 md:grid-cols-2 lg:px-14">
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">Ruta A • Vacacional 4 y 11 de Enero</span>
            <h2 className="mt-1 text-xl font-extrabold text-[#051638]">Preparación Integral COAR</h2>
            <p className="mt-2 text-sm text-slate-600">
              Exclusivo 6.° de primaria, 1.° y 2.° de secundaria. Turnos presencial mañana (8:00 a. m.–1:00 p. m.),
              tarde (4:00–7:00 p. m.) y virtual noche (7:00–9:00 p. m.). Precio por consultar.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-3">
            <Link to="/cursos/preparacion-integral-coar" className="inline-flex min-h-[44px] items-center rounded-lg text-xs font-bold text-[#0052FF] hover:underline">
              Ver plan y horarios →
            </Link>
            <Link
              to="/inscripcion?tipo=ciclo&slug=preparacion-integral-coar"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#0B3D91] px-4 text-xs font-bold text-white transition-colors hover:bg-[#051638]"
            >
              Pre-matricularme →
            </Link>
          </div>
        </article>
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">Ruta B</span>
            <h2 className="mt-1 text-xl font-extrabold text-[#051638]">Alto Rendimiento y Olimpiadas</h2>
            <p className="mt-2 text-sm text-slate-600">Entrenamiento competitivo ONEM, CONAMAT y Olimpiada Regional Vigotsky.</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3">
            <Link to="/recursos/bases-olimpiada-2027" className="inline-flex min-h-[44px] items-center rounded-lg text-xs font-bold text-[#0052FF] hover:underline">
              Ver bases y olimpiadas →
            </Link>
            <a
              href={`https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, consulto por Alto Rendimiento y Olimpiadas.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-4 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </article>
      </section>
    </div>
  );
}

const UNSCH_AREAS = [
  {
    code: 'I',
    title: 'ÁREA I — Ciencias e Ingenierías',
    careers: 'Ing. Civil, Sistemas, Minas, Agrícola, Química, Arquitectura, Economía, Administración y Contabilidad.',
  },
  {
    code: 'II',
    title: 'ÁREA II — Letras, Derecho y Educación',
    careers: 'Derecho, Ciencias de la Comunicación, Antropología, Historia, Trabajo Social y Educación.',
  },
  {
    code: 'III',
    title: 'ÁREA III — Biomédicas y Salud',
    careers: 'Medicina Humana, Enfermería, Obstetricia, Farmacia y Bioquímica, Veterinaria y Biología.',
  },
] as const;

export function PreUnschPage() {
  const jsonLd = useMemo(
    () =>
      buildGraphJsonLd([
        buildBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Pre UNSCH', path: '/pre-unsch' },
        ]),
        buildItemListJsonLd(
          'Áreas de Preparación Pre UNSCH',
          UNSCH_AREAS.map((area) => ({
            name: area.title,
            path: `/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=${area.code}`,
          })),
        ),
      ]),
    [],
  );

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Ciclo Preuniversitario UNSCH en Huamanga | Vigotsky Ayacucho"
        description="Preparación intensiva Áreas I, II y III para el examen de admisión UNSCH con simulacros tipo admisión de 100 + 20 preguntas."
        canonicalPath="/pre-unsch"
        jsonLd={jsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">
              Preuniversitario UNSCH • Inicia 4 de Enero • Huamanga
            </p>
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
              Ciclo Preuniversitario UNSCH
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
              Inicio oficial 4 de enero en Jr. 28 de Julio 178. Incluye simulacros presenciales los sábados, seminarios
              gratuitos y preparación por áreas I, II y III.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#0052FF] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
              >
                Pre-matricularme ahora →
              </Link>
              <Link
                to="/recursos/temario-unsch"
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 bg-white px-5 text-xs font-bold text-[#051638] transition-colors hover:border-[#0052FF] hover:text-[#0052FF]"
              >
                Temario UNSCH PDF
              </Link>
            </div>
          </div>
          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <div className="relative flex h-52 w-48 items-end justify-center">
              <div aria-hidden="true" className="absolute inset-x-2 bottom-0 h-40 rounded-[24px] bg-[#0052FF]" />
              <div className="relative z-10 flex h-full w-full items-end justify-center [clip-path:inset(-40px_-14px_0px_-14px_round_0px_0px_24px_24px)]">
                <img
                  src="/assets/postulantes_unsch_cutout.webp"
                  alt="Postulantes Ciclo Preuniversitario UNSCH"
                  width={579}
                  height={588}
                  fetchPriority="high"
                  className="h-48 w-auto max-w-none object-contain object-bottom drop-shadow-md"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-6 pt-10 md:grid-cols-3 lg:px-14">
        {UNSCH_AREAS.map((area) => (
          <article key={area.code} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">
                Área {area.code}
              </span>
              <h2 className="mt-1 text-lg font-extrabold text-[#051638]">{area.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{area.careers}</p>
            </div>
            <Link
              to={`/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=${area.code}`}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0B3D91] px-4 text-xs font-bold text-white transition-colors hover:bg-[#051638]"
            >
              Pre-matricularme en Área {area.code} →
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}

export function PlanaDocentePage() {
  const { settings } = useSiteData();
  const milestones = [
    {
      area: 'XII Seminario Taller • 12 Años',
      name: 'Maestros de Ayacucho desde 2014',
      desc: 'Decimosegundo Seminario Taller consecutivo formando docentes para Nombramiento, Ascenso y Etapa Descentralizada con certificación DREA Ayacucho.',
      img: '/assets/docente_joven_cutout.webp',
      courseSlug: '/cursos/nombramiento-ebr-2027',
    },
    {
      area: 'Modalidad Asincrónica',
      name: 'Quechua Chanka EIB (EDLO / RNDBLO)',
      desc: 'Curso asincrónico activo con acceso inmediato a clases grabadas y certificación oficial a nombre de la DREA Ayacucho.',
      img: '/assets/docente_quechua_cutout.webp',
      courseSlug: '/cursos/quechua-chanka-eib',
    },
    {
      area: 'Certificaciones DREA Ayacucho',
      name: 'Respaldo Regional Vigente',
      desc: 'Las capacitaciones y seminarios taller de Academia Vigotsky cuentan con certificación oficial a nombre de la DREA Ayacucho.',
      img: '/assets/alumna_coar_cutout.webp',
      courseSlug: '/capacitaciones',
    },
    {
      area: 'Ciclos Vacacionales desde Enero',
      name: 'COAR y Preuniversitario UNSCH',
      desc: 'Simulacros presenciales los sábados y seminarios gratuitos para escolares (6.° prim., 1.° y 2.° sec.) y postulantes UNSCH.',
      img: '/assets/postulantes_unsch_cutout.webp',
      courseSlug: '/escolares-coar',
    },
  ];
  const jsonLd = useMemo(
    () =>
      buildGraphJsonLd([
        buildBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: '12 Años Vigotsky', path: '/plana-docente' },
        ]),
        buildItemListJsonLd(
          'XII Seminario Taller y Trayectoria Vigotsky (12 años)',
          milestones.map((m) => ({ name: m.name, path: m.courseSlug })),
        ),
      ]),
    [],
  );

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="12 Años y XII Seminario Taller | Academia Vigotsky Ayacucho"
        description="12 años de trayectoria en Ayacucho con maestros que pasaron por el XII Seminario Taller y certificaciones a nombre de la DREA Ayacucho."
        canonicalPath="/plana-docente"
        jsonLd={jsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">
            Trayectoria desde 2014 • XII Seminario Taller
          </p>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-[#051638]">
            12 Años con Maestros del Seminario Taller en Ayacucho
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Dirección y Coordinación Académica: <strong>Prof. Jorge Espinoza</strong>. Sede única en Huamanga con{' '}
            <strong>certificaciones a nombre de la DREA Ayacucho</strong>.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-6 pt-8 md:grid-cols-2 lg:px-14">
        {milestones.map((t) => (
          <article key={t.name} className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="hidden h-24 w-24 shrink-0 items-end justify-center overflow-hidden rounded-2xl bg-[#F4F7FB] pt-2 sm:flex">
              <img src={t.img} alt={t.name} width={192} height={192} loading="lazy" className="h-full w-auto object-contain object-bottom" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">{t.area}</p>
              <h2 className="mt-1 text-lg font-extrabold text-[#051638]">{t.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{t.desc}</p>
              <Link to={t.courseSlug} className="mt-2 inline-flex min-h-[44px] items-center text-xs font-bold text-[#0052FF] hover:underline">
                Ver detalles →
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 lg:px-14">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-slate-600">
            Consulta sobre el XII Seminario Taller, capacitaciones docentes y certificaciones DREA Ayacucho directamente por WhatsApp.
          </p>
          <a
            href={`https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, consulto sobre el XII Seminario Taller y certificaciones DREA Ayacucho.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#15803D]/30 bg-emerald-50/70 px-5 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
          >
            Consultar coordinación por WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

export function IngresantesPage() {
  const [cat, setCat] = useState('Todos');
  const { settings } = useSiteData();
  const rows = [
    {
      cat: 'COAR Ayacucho',
      conv: 'PUA COAR 2026',
      prog: 'Preparación Escolar COAR',
      merit: 'Ingresantes de 1.° y 2.° de secundaria preparados en Ayacucho (nómina sujeta a autorización familiar).',
      actionLabel: 'Ver plan COAR →',
      actionTo: '/cursos/preparacion-integral-coar',
    },
    {
      cat: 'Olimpiada Regional',
      conv: 'OLIMPIADA 2026',
      prog: 'Matemática y Comunicación',
      merit: '1.° Puestos y delegaciones medallistas premiadas en Huamanga (colegios públicos y privados).',
      actionLabel: 'Ver bases 2027 →',
      actionTo: '/recursos/bases-olimpiada-2027',
    },
    {
      cat: 'Docentes MINEDU',
      conv: 'MINEDU EIB',
      prog: 'Quechua Chanka y Casuística',
      merit: 'Maestros preparados para examen escrito y entrevista EDLO / RNDBLO y Nombramiento.',
      actionLabel: 'Probar simulacro →',
      actionTo: '/simulacros?modo=docentes',
    },
  ];
  const filtered = cat === 'Todos' ? rows : rows.filter((r) => r.cat === cat);
  const jsonLd = useMemo(
    () =>
      buildGraphJsonLd([
        buildBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Ingresantes', path: '/ingresantes' },
        ]),
        buildItemListJsonLd(
          'Resultados Verificados Academia Vigotsky',
          rows.map((r) => ({ name: `${r.conv}: ${r.prog}`, path: r.actionTo })),
        ),
      ]),
    [],
  );

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Ingresantes COAR y Medallistas | Academia Vigotsky Ayacucho"
        description="Resultados verificados de ingresantes COAR Ayacucho, medallistas regionales y docentes aprobados."
        canonicalPath="/ingresantes"
        jsonLd={jsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 lg:px-14">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">Resultados Verificados</p>
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight text-[#051638]">
              Ingresantes COAR Ayacucho y Medallistas Regionales
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Por protección de menores (Ley N.° 29733), solo publicamos nombres individuales tras contar con la
              autorización escrita de padres o apoderados.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Todos', 'COAR Ayacucho', 'Olimpiada Regional', 'Docentes MINEDU'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`min-h-[44px] cursor-pointer rounded-full px-4 text-xs font-bold transition-colors ${
                    cat === c ? 'bg-[#051638] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
              <img
                src="/assets/olimpiada_2026_4k.webp"
                alt="Premiación Olimpiada Regional Vigotsky 2026"
                width={1200}
                height={616}
                className="aspect-[1200/616] w-full object-cover"
              />
              <figcaption className="bg-white px-4 py-2.5 text-[11px] font-semibold text-slate-600">
                Premiación oficial • Olimpiada Regional Vigotsky en Huamanga
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 lg:px-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {filtered.map((r) => (
            <article key={r.conv} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">{r.conv}</p>
                <h2 className="mt-1 text-lg font-extrabold text-[#051638]">{r.prog}</h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{r.merit}</p>
              </div>
              <Link to={r.actionTo} className="mt-4 inline-flex min-h-[44px] items-center text-xs font-bold text-[#0052FF] hover:underline">
                {r.actionLabel}
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-600">
            Ciclo Preuniversitario UNSCH (Lanzamiento 2027): el primer cuadro de ingresantes se publicará tras el
            próximo examen de admisión. Puedes descargar el formato de autorización de menores en Privacidad.
          </p>
          <Link to="/privacidad" className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-bold text-[#0052FF] hover:underline">
            Ver Política de Privacidad →
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/inscripcion?tipo=olimpiada"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#0052FF] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
          >
            Inscribir a Olimpiada 2027 →
          </Link>
          <a
            href={`https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, consulto por vacantes COAR / PreU.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#15803D]/30 bg-emerald-50/70 px-5 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
          >
            Consultar vacantes por WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
