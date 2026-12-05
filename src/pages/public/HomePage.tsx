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
        kicker: '280H • DOCENTES MINEDU Y EIB',
        title: 'Nombramiento, Ascenso y Quechua Chanka',
        subtitle:
          'Preparación presencial en Huamanga y virtual en vivo con casuística MINEDU y simulacros comentados.',
        ctaLabel: 'Ver capacitaciones',
        watermark: 'DOCENTES',
        bgClass: 'bg-[#0052FF] text-white',
        kickerClass: 'bg-[#FFC700] text-[#051638]',
        watermarkClass: 'text-white/[0.08]',
        ctaClass: 'bg-white text-[#0052FF] hover:bg-blue-50',
        squircleClass: 'bg-[#FFC700]',
        waPillClass:
          'border border-white/30 bg-white/10 text-white hover:border-[#15803D] hover:bg-[#15803D]',
        controlClass: 'border-white/25 bg-white/15 text-white hover:bg-white/25',
        dotActiveClass: 'w-7 bg-[#FFC700]',
        dotIdleClass: 'w-2 bg-white/40 hover:bg-white/70',
        imageKind: 'cutout' as const,
        imageSrc: '/assets/docente_joven_cutout.webp',
        imageAlt: 'Docente en Capacitación Vigotsky',
        imageW: 546,
        imageH: 628,
        badgeSrc: '/assets/icons/vigotsky_icon_nombramiento.png',
        waHref: `https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre Capacitaciones Docentes y Quechua Chanka EIB.')}`,
        waAria: 'Consultar Capacitaciones Docentes por WhatsApp',
      },
      {
        id: 'coar',
        to: '/escolares-coar',
        kicker: '180H • ESCOLARES 1.° Y 2.° SECUNDARIA',
        title: 'Preparación Escolar y COAR Ayacucho',
        subtitle:
          'Razonamiento matemático, comprensión lectora, simulacros semanales y entrenamiento integral Fase II.',
        ctaLabel: 'Ver plan COAR',
        watermark: 'COAR',
        bgClass: 'bg-[#0B3D91] text-white',
        kickerClass: 'bg-[#FFC700] text-[#051638]',
        watermarkClass: 'text-white/[0.08]',
        ctaClass: 'bg-[#FFC700] text-[#051638] hover:brightness-95',
        squircleClass: 'bg-white shadow-[0_18px_40px_rgba(5,22,56,0.28)]',
        waPillClass:
          'border border-white/30 bg-white/10 text-white hover:border-[#15803D] hover:bg-[#15803D]',
        controlClass: 'border-white/25 bg-white/15 text-white hover:bg-white/25',
        dotActiveClass: 'w-7 bg-[#FFC700]',
        dotIdleClass: 'w-2 bg-white/40 hover:bg-white/70',
        imageKind: 'cutout' as const,
        imageSrc: '/assets/alumna_coar_cutout.webp',
        imageAlt: 'Estudiante Preparación COAR',
        imageW: 720,
        imageH: 1148,
        badgeSrc: '/assets/icons/vigotsky_icon_coar_ruta.png',
        waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre Preparación Escolar y COAR.')}`,
        waAria: 'Consultar Escolares y COAR por WhatsApp',
      },
      {
        id: 'unsch',
        to: '/pre-unsch',
        kicker: '240H • ÁREAS I, II Y III',
        title: 'Ciclo Preuniversitario UNSCH 2027',
        subtitle:
          'Simulacros presenciales de 100 preguntas los sábados en Jr. 28 de Julio 178 y rankings por escuela.',
        ctaLabel: 'Pre-matricularme',
        watermark: 'UNSCH',
        bgClass: 'bg-[#F4F7FB] text-[#051638]',
        kickerClass: 'bg-[#0052FF] text-white',
        watermarkClass: 'text-[#051638]/[0.06]',
        ctaClass: 'bg-[#0052FF] text-white hover:bg-[#0B3D91]',
        squircleClass: 'bg-[#0052FF]',
        waPillClass:
          'border border-slate-300 bg-white text-[#15803D] hover:border-[#15803D] hover:bg-[#15803D] hover:text-white',
        controlClass: 'border-slate-300 bg-white/90 text-[#051638] hover:bg-white',
        dotActiveClass: 'w-7 bg-[#0052FF]',
        dotIdleClass: 'w-2 bg-slate-300 hover:bg-slate-400',
        imageKind: 'cutout' as const,
        imageSrc: '/assets/postulantes_unsch_cutout.webp',
        imageAlt: 'Postulantes Ciclo Preuniversitario UNSCH',
        imageW: 720,
        imageH: 738,
        badgeSrc: '/assets/icons/vigotsky_icon_pre_unsch.png',
        waHref: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, deseo información sobre el Ciclo Preuniversitario UNSCH.')}`,
        waAria: 'Consultar Ciclo Preuniversitario UNSCH por WhatsApp',
      },
      {
        id: 'olimpiada',
        to: '/cursos/olimpiada-regional-vigotsky',
        kicker: 'AYACUCHO 2027 • MATEMÁTICA Y COMUNICACIÓN',
        title: 'Olimpiada Regional Vigotsky 2027',
        subtitle:
          'Convocatoria regional escolar en Huamanga con medallas, gallardetes, diplomas y becas integrales.',
        ctaLabel: 'Ver bases 2027',
        watermark: 'OLIMPIADA',
        bgClass: 'bg-[#051638] text-white',
        kickerClass: 'bg-[#FFC700] text-[#051638]',
        watermarkClass: 'text-white/[0.06]',
        ctaClass: 'bg-[#FFC700] text-[#051638] hover:brightness-95',
        squircleClass: 'bg-[#0052FF]',
        waPillClass:
          'border border-white/30 bg-white/10 text-white hover:border-[#15803D] hover:bg-[#15803D]',
        controlClass: 'border-white/25 bg-white/15 text-white hover:bg-white/25',
        dotActiveClass: 'w-7 bg-[#FFC700]',
        dotIdleClass: 'w-2 bg-white/40 hover:bg-white/70',
        imageKind: 'photo' as const,
        imageSrc: '/assets/olimpiada_2026_4k.webp',
        imageAlt: 'Medallistas de la Olimpiada Regional Vigotsky',
        imageW: 1200,
        imageH: 800,
        badgeSrc: '/assets/icons/vigotsky_icon_olimpiadas.png',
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
        className={`relative flex min-h-[calc(100svh-72px)] flex-col justify-between overflow-hidden pb-8 pt-24 transition-colors duration-500 sm:min-h-[640px] sm:pt-28 lg:min-h-[88svh] lg:max-h-[860px] lg:pb-12 ${currentSlide.bgClass}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap text-center font-display text-[76px] font-black uppercase tracking-tighter sm:text-[130px] lg:text-[210px] ${currentSlide.watermarkClass}`}
        >
          {currentSlide.watermark}
        </span>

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

        {/* Contenido central de la diapositiva activa */}
        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-6 md:grid-cols-12 md:px-16 lg:gap-12 lg:px-20">
          <div className="space-y-5 text-center md:col-span-7 md:text-left">
            <span
              className={`inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider shadow-xs ${currentSlide.kickerClass}`}
            >
              {currentSlide.kicker}
            </span>

            <h2 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-[52px]">
              {currentSlide.title}
            </h2>

            <p className="mx-auto max-w-xl text-sm leading-relaxed opacity-90 sm:text-base md:mx-0 lg:text-lg">
              {currentSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 md:justify-start">
              <Link
                to={currentSlide.to}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 font-display text-sm font-black shadow-md transition-colors duration-200 sm:text-base ${currentSlide.ctaClass}`}
              >
                {currentSlide.ctaLabel}
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
              <a
                href={currentSlide.waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={currentSlide.waAria}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition-colors duration-200 sm:text-sm ${currentSlide.waPillClass}`}
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="relative flex items-end justify-center md:col-span-5">
            {currentSlide.imageKind === 'cutout' ? (
              <div className="relative flex h-[270px] w-[240px] items-end justify-center sm:h-[340px] sm:w-[300px] lg:h-[420px] lg:w-[360px]">
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-2 bottom-0 h-[205px] rounded-[30px] sm:h-[260px] sm:rounded-[34px] lg:h-[325px] lg:rounded-[40px] ${currentSlide.squircleClass}`}
                />
                <div className="relative z-10 flex h-full w-full items-end justify-center [clip-path:inset(-40px_-10px_0px_-10px_round_0px_0px_30px_30px)] sm:[clip-path:inset(-56px_-18px_0px_-18px_round_0px_0px_34px_34px)] lg:[clip-path:inset(-72px_-26px_0px_-26px_round_0px_0px_40px_40px)]">
                  <img
                    src={currentSlide.imageSrc}
                    alt={currentSlide.imageAlt}
                    width={currentSlide.imageW}
                    height={currentSlide.imageH}
                    fetchPriority="high"
                    className="h-[255px] w-auto max-w-none origin-bottom object-contain object-bottom drop-shadow-xl sm:h-[325px] lg:h-[405px]"
                  />
                </div>
                <img
                  src={currentSlide.badgeSrc}
                  alt=""
                  aria-hidden="true"
                  width={128}
                  height={128}
                  className="pointer-events-none absolute right-0 top-6 z-20 h-11 w-11 rotate-3 rounded-2xl shadow-lg sm:h-14 sm:w-14 lg:h-16 lg:w-16"
                />
              </div>
            ) : (
              <div className="relative w-full max-w-[440px]">
                <div className="overflow-hidden rounded-[28px] border-4 border-white/15 shadow-2xl">
                  <img
                    src={currentSlide.imageSrc}
                    alt={currentSlide.imageAlt}
                    width={currentSlide.imageW}
                    height={currentSlide.imageH}
                    fetchPriority="high"
                    className="aspect-[3/2] w-full object-cover"
                  />
                </div>
                <img
                  src={currentSlide.badgeSrc}
                  alt=""
                  aria-hidden="true"
                  width={128}
                  height={128}
                  className="pointer-events-none absolute -right-2 -top-3 z-20 h-12 w-12 rotate-3 rounded-2xl shadow-lg sm:h-14 sm:w-14"
                />
              </div>
            )}
          </div>
        </div>

        {/* Barra inferior de controles e indicadores de diapositivas */}
        <div className="relative z-20 mx-auto mt-6 flex w-full max-w-[1440px] items-center justify-between gap-4 px-6 md:px-16 lg:px-20">
          <div className="flex items-center gap-0.5 sm:gap-1">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Ir a diapositiva ${idx + 1}: ${slide.title}`}
                aria-current={idx === activeSlide ? 'true' : undefined}
                className="flex min-h-[44px] min-w-[22px] cursor-pointer items-center justify-center px-0.5 sm:min-w-[28px] sm:px-1"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide ? currentSlide.dotActiveClass : currentSlide.dotIdleClass
                  }`}
                />
              </button>
            ))}
            <span className="ml-1.5 whitespace-nowrap text-xs font-bold opacity-80 sm:ml-2">
              0{activeSlide + 1} / 0{heroSlides.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Diapositiva anterior móvil"
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors md:hidden ${currentSlide.controlClass}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente diapositiva móvil"
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors md:hidden ${currentSlide.controlClass}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((v) => !v)}
              aria-label={isPaused ? 'Reanudar diapositivas' : 'Pausar diapositivas'}
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${currentSlide.controlClass}`}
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
