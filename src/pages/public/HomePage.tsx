import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Pause, Play } from 'lucide-react';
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

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const heroSlides = useMemo(
    () => [
      {
        id: 'docentes',
        to: '/capacitaciones',
        title: 'Capacitación Docente 2027: Nombramiento, Ascenso y Quechua Chanka EIB',
        ctaLabel: 'Ver capacitaciones',
        bgClass: 'bg-[#0052FF] text-white',
        ctaClass: 'bg-white text-[#0052FF] hover:bg-blue-50',
        waPillClass:
          'border border-white/30 bg-[#051638]/40 text-white backdrop-blur hover:border-[#15803D] hover:bg-[#15803D]',
        controlClass: 'border-white/25 bg-[#051638]/35 text-white hover:bg-[#051638]/55',
        dotActiveClass: 'w-7 bg-[#FFC700]',
        dotIdleClass: 'w-2 bg-white/45 hover:bg-white/75',
        desktopBanner: '/assets/hero/vigotsky_docentes_desktop.webp',
        mobileBanner: '/assets/hero/vigotsky_docentes_mobile.webp',
        waHref: `https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre Capacitaciones Docentes y Quechua Chanka EIB.')}`,
        waAria: 'Consultar Capacitaciones Docentes por WhatsApp',
      },
      {
        id: 'coar',
        to: '/escolares-coar',
        title: 'Rumbo al COAR en Ayacucho — 6.º de primaria, 1.º y 2.º de secundaria. Inicios 4 y 11 de enero',
        ctaLabel: 'Ver plan COAR',
        bgClass: 'bg-[#0B3D91] text-white',
        ctaClass: 'bg-[#FFC700] text-[#051638] hover:brightness-95',
        waPillClass:
          'border border-white/30 bg-[#051638]/40 text-white backdrop-blur hover:border-[#15803D] hover:bg-[#15803D]',
        controlClass: 'border-white/25 bg-[#051638]/35 text-white hover:bg-[#051638]/55',
        dotActiveClass: 'w-7 bg-[#FFC700]',
        dotIdleClass: 'w-2 bg-white/45 hover:bg-white/75',
        desktopBanner: '/assets/hero/rumbo_coar_desktop.webp',
        mobileBanner: '/assets/hero/rumbo_coar_mobile.webp',
        waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre Preparación Escolar y COAR.')}`,
        waAria: 'Consultar Escolares y COAR por WhatsApp',
      },
      {
        id: 'unsch',
        to: '/pre-unsch',
        title: 'Ciclo Preuniversitario UNSCH 2027 — Áreas I, II y III',
        ctaLabel: 'Pre-matricularme',
        bgClass: 'bg-[#EFF5FF] text-[#051638]',
        ctaClass: 'bg-[#0052FF] text-white hover:bg-[#0B3D91]',
        waPillClass:
          'border border-slate-300 bg-white/90 text-[#15803D] backdrop-blur hover:border-[#15803D] hover:bg-[#15803D] hover:text-white',
        controlClass: 'border-slate-300 bg-white/85 text-[#051638] hover:bg-white',
        dotActiveClass: 'w-7 bg-[#0052FF]',
        dotIdleClass: 'w-2 bg-slate-300 hover:bg-slate-400',
        desktopBanner: '/assets/hero/vigotsky_unsch_desktop.webp',
        mobileBanner: '/assets/hero/vigotsky_unsch_mobile.webp',
        waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre el Ciclo Preuniversitario UNSCH.')}`,
        waAria: 'Consultar Ciclo Preuniversitario UNSCH por WhatsApp',
      },
      {
        id: 'olimpiada',
        to: '/cursos/olimpiada-regional-vigotsky',
        title: 'Olimpiada Regional Vigotsky 2027 — Matemática y Comunicación',
        ctaLabel: 'Ver bases 2027',
        bgClass: 'bg-[#051638] text-white',
        ctaClass: 'bg-[#FFC700] text-[#051638] hover:brightness-95',
        waPillClass:
          'border border-white/30 bg-[#051638]/50 text-white backdrop-blur hover:border-[#15803D] hover:bg-[#15803D]',
        controlClass: 'border-white/25 bg-[#051638]/40 text-white hover:bg-[#051638]/65',
        dotActiveClass: 'w-7 bg-[#FFC700]',
        dotIdleClass: 'w-2 bg-white/45 hover:bg-white/75',
        desktopBanner: '/assets/hero/vigotsky_olimpiada_desktop.webp',
        mobileBanner: '/assets/hero/vigotsky_olimpiada_mobile.webp',
        waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre la Olimpiada Regional Vigotsky 2027.')}`,
        waAria: 'Consultar Olimpiada Regional por WhatsApp',
      },
    ],
    [settings.waDocentes, settings.waCoarPreu],
  );

  useEffect(() => {
    if (isPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, heroSlides.length]);

  const currentSlide = heroSlides[activeSlide] ?? heroSlides[0];
  const isLightSlide = currentSlide.id === 'unsch';

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('vigotsky-hero-theme', { detail: isLightSlide ? 'light' : 'dark' }));
    return () => {
      window.dispatchEvent(new CustomEvent('vigotsky-hero-theme', { detail: 'light' }));
    };
  }, [isLightSlide]);
  const goPrev = () => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const goNext = () => setActiveSlide((prev) => (prev + 1) % heroSlides.length);

  return (
    <div className="bg-white">
      <SeoHead
        title="Academia de Alto Rendimiento Vigotsky | Ayacucho"
        description="Capacitación docente MINEDU y Quechua Chanka EIB, preparación COAR Ayacucho y Ciclo Preuniversitario UNSCH en Huamanga. Jr. 28 de Julio 178, 2do Piso."
        canonicalPath="/"
        jsonLd={orgJsonLd}
      />

      {/* Primera vista tipo diapositivas full-screen (estilo Aduni / César Vallejo / Pamer) */}
      <section
        aria-roledescription="carousel"
        aria-label="Diapositivas principales Academia Vigotsky"
        tabIndex={0}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') goPrev();
          if (e.key === 'ArrowRight') goNext();
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const deltaX = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(deltaX) > 48) {
            if (deltaX > 0) goPrev();
            else goNext();
          }
        }}
        className={`relative flex aspect-[780/1200] w-full flex-col justify-end overflow-hidden transition-colors duration-500 md:aspect-[1920/860] md:max-h-[820px] ${currentSlide.bgClass}`}
      >
        <Link
          to={currentSlide.to}
          aria-label={currentSlide.title}
          className="absolute inset-0 z-0 block"
        >
          <picture className="block h-full w-full">
            <source media="(max-width: 767px)" srcSet={currentSlide.mobileBanner} />
            <img
              src={currentSlide.desktopBanner}
              alt={currentSlide.title}
              width={1920}
              height={860}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
          </picture>
        </Link>

        {/* Flechas laterales en Desktop */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Diapositiva anterior"
          className={`hidden md:flex absolute left-4 top-1/2 z-20 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-colors lg:left-6 ${currentSlide.controlClass}`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Siguiente diapositiva"
          className={`hidden md:flex absolute right-4 top-1/2 z-20 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-colors lg:right-6 ${currentSlide.controlClass}`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Barra inferior flotante: indicadores + acción rápida + controles */}
        <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 pl-4 pr-[84px] pb-4 sm:pr-36 md:px-16 md:pb-6 lg:px-20">
          <div className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-black/20 px-2.5 backdrop-blur-md sm:gap-1">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Ir a diapositiva ${idx + 1}: ${slide.title}`}
                aria-current={idx === activeSlide ? 'true' : undefined}
                className="flex min-h-[44px] min-w-[22px] cursor-pointer items-center justify-center px-0.5 sm:min-w-[26px]"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    idx === activeSlide ? currentSlide.dotActiveClass : currentSlide.dotIdleClass
                  }`}
                />
              </button>
            ))}
            <span
              className={`ml-1.5 whitespace-nowrap text-xs font-bold ${
                isLightSlide ? 'text-white' : 'text-white/90'
              }`}
            >
              0{activeSlide + 1} / 0{heroSlides.length}
            </span>
          </div>

          <div className="pointer-events-auto hidden items-center gap-2.5 sm:flex">
            <Link
              to={currentSlide.to}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-black shadow-md transition-colors duration-200 ${currentSlide.ctaClass}`}
            >
              {currentSlide.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={currentSlide.waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={currentSlide.waAria}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors duration-200 ${currentSlide.waPillClass}`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Diapositiva anterior móvil"
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-colors md:hidden ${currentSlide.controlClass}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente diapositiva móvil"
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-colors md:hidden ${currentSlide.controlClass}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((v) => !v)}
              aria-label={isPaused ? 'Reanudar diapositivas' : 'Pausar diapositivas'}
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-colors ${currentSlide.controlClass}`}
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          </div>
        </div>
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
