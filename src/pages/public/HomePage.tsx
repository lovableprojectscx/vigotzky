import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, ChevronDown, MessageCircle } from 'lucide-react';
import { CourseBannerVisual } from '../../components/catalog/CourseBannerVisual';
import { SeoHead } from '../../components/seo/SeoHead';
import { useSiteData } from '../../context/SiteDataContext';
import { buildHomeGraphJsonLd } from '../../lib/seo';
import { buildCourseWaUrl } from '../../lib/whatsapp';

const TRUST_PILLARS = [
  {
    icon: '/assets/icons/vigotsky_icon_olimpiadas.png',
    label: '12+ años en Ayacucho (desde 2014)',
  },
  {
    icon: '/assets/icons/vigotsky_icon_presencial.png',
    label: 'Presencial Huamanga + En vivo 24/7',
  },
  {
    icon: '/assets/icons/vigotsky_icon_virtual_classroom.png',
    label: 'Aula Google Classroom',
  },
  {
    icon: '/assets/icons/vigotsky_icon_casuistica.png',
    label: 'Docentes MINEDU, COAR y UNSCH',
  },
] as const;

export function HomePage() {
  const { courses, settings } = useSiteData();
  const featured = courses.filter((p) => p.isFeatured);
  const orgJsonLd = useMemo(
    () => buildHomeGraphJsonLd(settings.legalAddress, settings.waDocentes, settings.waCoarPreu, featured),
    [settings.legalAddress, settings.waDocentes, settings.waCoarPreu, featured],
  );

  const heroPillars = [
    {
      id: 'docentes',
      to: '/capacitaciones',
      title: 'Capacitaciones',
      watermark: 'DOCENTES',
      watermarkSize: 'text-4xl sm:text-5xl md:text-[52px] lg:text-[74px] xl:text-[82px]',
      subtitle: 'Nombramiento, Ascenso y Quechua EIB',
      bgClass: 'bg-[#0052FF] text-white',
      watermarkClass: 'text-white/[0.08] group-hover/pillar:text-white/[0.11]',
      ctaClass: 'bg-white text-[#0052FF] hover:bg-blue-50',
      squircleClass: 'bg-[#FFC700]',
      waPillClass:
        'border border-white/25 bg-white/10 text-white hover:border-[#15803D] hover:bg-[#15803D]',
      cutoutSrc: '/assets/docente_joven_cutout.webp',
      cutoutAlt: 'Docente en Capacitación Vigotsky',
      cutoutW: 546,
      cutoutH: 628,
      badgeSrc: '/assets/icons/vigotsky_icon_nombramiento.png',
      badgePos: 'rotate-3',
      waHref: `https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre Capacitaciones Docentes y Quechua Chanka EIB.')}`,
      waAria: 'Consultar Capacitaciones Docentes por WhatsApp',
    },
    {
      id: 'coar',
      to: '/escolares-coar',
      title: 'Escolares & COAR',
      watermark: 'COAR',
      watermarkSize: 'text-5xl sm:text-6xl md:text-[68px] lg:text-[100px]',
      subtitle: '1.° y 2.° Secundaria y Olimpiadas',
      bgClass: 'bg-[#0B3D91] text-white',
      watermarkClass: 'text-white/[0.08] group-hover/pillar:text-white/[0.11]',
      ctaClass: 'bg-[#FFC700] text-[#051638] hover:brightness-95',
      squircleClass: 'bg-white shadow-[0_18px_40px_rgba(5,22,56,0.22)]',
      waPillClass:
        'border border-white/25 bg-white/10 text-white hover:border-[#15803D] hover:bg-[#15803D]',
      cutoutSrc: '/assets/alumna_coar_cutout.webp',
      cutoutAlt: 'Estudiante Preparación COAR',
      cutoutW: 720,
      cutoutH: 1148,
      badgeSrc: '/assets/icons/vigotsky_icon_coar_ruta.png',
      badgePos: '-rotate-3',
      waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre Preparación Escolar y COAR.')}`,
      waAria: 'Consultar Escolares y COAR por WhatsApp',
    },
    {
      id: 'unsch',
      to: '/pre-unsch',
      title: 'Pre UNSCH',
      watermark: 'UNSCH',
      watermarkSize: 'text-5xl sm:text-6xl md:text-[64px] lg:text-[96px]',
      subtitle: 'Áreas I, II y III • Verano 2027',
      bgClass: 'bg-[#F4F7FB] text-[#051638]',
      watermarkClass: 'text-[#051638]/[0.055] group-hover/pillar:text-[#051638]/[0.08]',
      ctaClass: 'bg-white text-[#051638] ring-1 ring-slate-200/80 hover:bg-slate-50',
      squircleClass: 'bg-[#0052FF]',
      waPillClass:
        'border border-slate-300 bg-white text-[#15803D] hover:border-[#15803D] hover:bg-[#15803D] hover:text-white',
      cutoutSrc: '/assets/estudiante_alegre_cutout.webp',
      cutoutAlt: 'Postulante Preuniversitario UNSCH',
      cutoutW: 720,
      cutoutH: 738,
      badgeSrc: '/assets/icons/vigotsky_icon_pre_unsch.png',
      badgePos: 'rotate-3',
      waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre el Ciclo Preuniversitario UNSCH.')}`,
      waAria: 'Consultar Ciclo Preuniversitario UNSCH por WhatsApp',
    },
  ] as const;

  return (
    <div className="bg-white">
      <SeoHead
        title="Academia de Alto Rendimiento Vigotsky | Ayacucho"
        description="Capacitación docente MINEDU y Quechua Chanka EIB, preparación COAR Ayacucho y Ciclo Preuniversitario UNSCH en Huamanga. Jr. 28 de Julio 178, 2do Piso."
        canonicalPath="/"
        jsonLd={orgJsonLd}
      />

      {/* 3 Caminos Hero — Bandas de ancho completo con corte diagonal editorial en móvil + 3 columnas en desktop */}
      <section className="grid grid-cols-1 bg-[#F4F7FB] md:min-h-[450px] md:grid-cols-3 lg:min-h-[530px]">
        {heroPillars.map((pillar, index) => {
          const mobileDiagonalClass =
            index === 0
              ? 'pb-11 pt-7 [clip-path:polygon(0_0,100%_0,100%_calc(100%-22px),0_100%)] md:pb-6 md:pt-6 md:[clip-path:none]'
              : index === 1
                ? '-mt-[22px] pb-11 pt-11 [clip-path:polygon(0_22px,100%_0,100%_calc(100%-22px),0_100%)] md:mt-0 md:pb-6 md:pt-6 md:[clip-path:none]'
                : '-mt-[22px] pb-8 pt-11 [clip-path:polygon(0_22px,100%_0,100%_100%,0_100%)] md:mt-0 md:pb-6 md:pt-6 md:[clip-path:none]';

          return (
            <div
              key={pillar.id}
              className={`group/pillar relative flex min-h-[246px] flex-col justify-between overflow-hidden px-5 sm:min-h-[260px] sm:px-7 md:min-h-[450px] md:p-6 lg:min-h-[530px] lg:p-9 ${mobileDiagonalClass} ${pillar.bgClass}`}
            >
              <Link to={pillar.to} aria-hidden="true" tabIndex={-1} className="absolute inset-0 z-0" />

              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-center font-display font-black uppercase tracking-tighter transition-colors duration-500 md:top-[29%] ${pillar.watermarkSize} ${pillar.watermarkClass}`}
              >
                {pillar.watermark}
              </span>

              <div className="relative z-10 grid grid-cols-[1fr_138px] items-center gap-3 sm:grid-cols-[1fr_156px] sm:gap-4 md:flex md:h-full md:flex-col md:items-stretch md:justify-between md:gap-0">
                <div className="min-w-0">
                  <Link
                    to={pillar.to}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 font-display text-[13px] font-black shadow-sm transition-colors duration-200 sm:gap-2 sm:px-4 sm:text-base lg:px-5 lg:py-2.5 lg:text-lg ${pillar.ctaClass}`}
                  >
                    {pillar.title}
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 motion-safe:group-hover/pillar:translate-x-1 lg:h-5 lg:w-5" />
                  </Link>
                </div>

                <div className="relative row-span-2 flex h-[164px] w-[138px] items-end justify-center self-end sm:h-[178px] sm:w-[156px] md:row-span-1 md:my-3 md:h-[212px] md:w-[190px] md:self-center lg:my-4 lg:h-[268px] lg:w-[232px]">
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-1 bottom-0 h-[124px] rounded-[22px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/pillar:scale-[0.97] sm:h-[134px] md:inset-x-0 md:h-[164px] md:rounded-[24px] lg:h-[208px] lg:rounded-[28px] ${pillar.squircleClass}`}
                  />
                  <div className="relative z-10 flex h-full w-full items-end justify-center [clip-path:inset(-28px_-6px_0px_-6px_round_0px_0px_22px_22px)] md:[clip-path:inset(-56px_-18px_0px_-18px_round_0px_0px_24px_24px)] lg:[clip-path:inset(-72px_-26px_0px_-26px_round_0px_0px_28px_28px)]">
                    <img
                      src={pillar.cutoutSrc}
                      alt={pillar.cutoutAlt}
                      width={pillar.cutoutW}
                      height={pillar.cutoutH}
                      fetchPriority="high"
                      className="h-[154px] w-auto max-w-none origin-bottom object-contain object-bottom drop-shadow-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/pillar:-translate-y-2 motion-safe:group-hover/pillar:scale-105 sm:h-[166px] md:h-[200px] lg:h-[258px]"
                    />
                  </div>
                  <img
                    src={pillar.badgeSrc}
                    alt=""
                    aria-hidden="true"
                    width={128}
                    height={128}
                    className={`pointer-events-none absolute -right-1 top-1 z-20 h-9 w-9 rounded-xl shadow-md transition-transform duration-500 motion-safe:group-hover/pillar:-translate-y-1 motion-safe:group-hover/pillar:translate-x-0.5 md:-right-2 md:top-6 md:h-11 md:w-11 md:rounded-2xl lg:-right-3 lg:top-8 lg:h-12 lg:w-12 ${pillar.badgePos}`}
                  />
                </div>

                <div className="flex min-w-0 flex-col gap-3.5 md:gap-2.5">
                  <p className="text-[13px] font-semibold leading-relaxed sm:text-sm">{pillar.subtitle}</p>
                  <div>
                    <a
                      href={pillar.waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={pillar.waAria}
                      className={`relative z-20 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors duration-200 ${pillar.waPillClass}`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Barra fina de confianza en 1 línea por ítem */}
      <section aria-label="Diferenciales Vigotsky" className="border-t border-white/10 bg-[#051638] text-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-3 px-6 py-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:px-14">
          {TRUST_PILLARS.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <img
                src={item.icon}
                alt=""
                aria-hidden="true"
                width={64}
                height={64}
                className="h-8 w-8 shrink-0 rounded-lg object-contain"
              />
              <span className="text-xs font-semibold text-slate-200">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Entrada directa a Vitrina de Programas (sin muro de texto intermedio) */}
      <section className="mx-auto max-w-[1440px] px-6 py-14 lg:px-14 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">
              Sede Huamanga • Jr. 28 de Julio 178
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-black tracking-tight text-[#051638] sm:text-3xl lg:text-4xl">
              Capacitación Docente, Preparación COAR y Pre UNSCH en Ayacucho
            </h1>
          </div>
          <Link
            to="/cursos"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2 text-xs font-bold text-[#051638] transition-colors hover:border-[#0052FF] hover:text-[#0052FF]"
          >
            Ver los {courses.length} programas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {featured.map((prog) => {
            const primaryLabel =
              prog.category === 'pre_unsch'
                ? 'Pre-matricular →'
                : prog.category === 'olimpiadas'
                  ? 'Ver bases →'
                  : prog.category === 'coar'
                    ? 'Ver plan →'
                    : 'Ver temario →';
            const primaryTo =
              prog.category === 'pre_unsch'
                ? `/inscripcion?tipo=ciclo&slug=${prog.slug}`
                : prog.category === 'olimpiadas'
                  ? '/recursos/bases-olimpiada-2027'
                  : `/cursos/${prog.slug}`;
            const waOverride = prog.waChannel === 'docentes' ? settings.waDocentes : settings.waCoarPreu;

            return (
              <article
                key={prog.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-[#0052FF]/35 hover:shadow-md"
              >
                <CourseBannerVisual course={prog} imgClassName="aspect-[1200/616] w-full" />
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {prog.categoryLabel}
                    </span>
                    <h2 className="mt-1 text-base font-extrabold leading-snug text-[#051638] sm:text-lg">{prog.title}</h2>
                    <p className="mt-1 text-xs font-medium text-slate-500">{prog.investmentLabel}</p>
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                    <Link
                      to={primaryTo}
                      className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#0B3D91] px-3 text-xs font-bold text-white transition-colors hover:bg-[#051638]"
                    >
                      {primaryLabel}
                    </Link>
                    <a
                      href={buildCourseWaUrl(prog.title, prog.modalityLabel, prog.waChannel, waOverride)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Consultar ${prog.title} por WhatsApp`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#15803D]/30 bg-emerald-50/70 text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bloque Institucional SEO/GEO y Preguntas Frecuentes al pie (indexable sin recargar arriba) */}
      <section className="border-t border-slate-200 bg-[#F4F7FB]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-6 py-12 lg:grid-cols-12 lg:px-14">
          <div className="space-y-2 lg:col-span-5">
            <h2 className="text-base font-black text-[#051638]">Sobre Academia Vigotsky Ayacucho</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Corporación Educativa Vigotsky opera desde 2014 en Jr. 28 de Julio 178, 2do Piso — Centro Cultural
              Turístico &quot;San Cristóbal&quot; (frente al Banco de la Nación), Huamanga. Es una entidad privada
              independiente sin vínculo oficial con MINEDU, COAR ni UNSCH, y distinta a I.E.P. Lev S. Vigotsky (San
              Juan Bautista) y Vigotsky 816 S.A.C. (Huanta).
            </p>
          </div>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white lg:col-span-7">
            <details className="group px-5 py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[#051638]">
                <span>¿Qué modalidades ofrecen (presencial y virtual)?</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Dictamos clases presenciales en Huamanga (Jr. 28 de Julio 178, 2do Piso), modalidad virtual en vivo
                para todo el Perú y formato híbrido con acceso a Google Classroom y grabaciones.
              </p>
            </details>
            <details className="group px-5 py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[#051638]">
                <span>¿Cómo se diferencia de otros colegios Vigotsky en Ayacucho?</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Somos una academia especializada en Capacitación Docente, Preparación COAR y Pre UNSCH en Huamanga; no
                pertenecemos a colegios homónimos ubicados en San Juan Bautista ni en Huanta.
              </p>
            </details>
            <details className="group px-5 py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[#051638]">
                <span>¿Cuáles son los canales oficiales de atención?</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Atendemos por WhatsApp Docentes (999 212 454), WhatsApp Escolares/COAR y Pre UNSCH (927 145 041) y en
                nuestra sede única de Huamanga.
              </p>
            </details>
          </div>
        </div>

        {/* Franja compacta Libro de Reclamaciones (Art. 151 Ley 29571) */}
        <div className="mx-auto max-w-[1440px] px-6 pb-10 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-600">
              ¿Tuviste algún inconveniente? Accede a nuestro Libro de Reclamaciones Virtual (Ley N.° 29571).
            </p>
            <Link
              to="/libro-de-reclamaciones"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-[#051638] transition-colors hover:border-[#051638] hover:bg-[#051638] hover:text-white"
            >
              <BookOpenCheck className="h-4 w-4 text-[#DC2626]" />
              Libro de Reclamaciones Virtual →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
