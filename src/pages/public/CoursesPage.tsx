import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageCircle, Search, X } from 'lucide-react';
import { CourseBannerVisual } from '../../components/catalog/CourseBannerVisual';
import { SeoHead } from '../../components/seo/SeoHead';
import { useSiteData } from '../../context/SiteDataContext';
import type { CourseCategory, CourseModality } from '../../data/catalog';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildItemListJsonLd } from '../../lib/seo';
import { buildCourseWaUrl } from '../../lib/whatsapp';

const CATEGORY_TABS: Array<{ id: 'all' | CourseCategory; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'docentes', label: 'Capacitaciones Docentes' },
  { id: 'coar', label: 'Escolares y COAR' },
  { id: 'pre_unsch', label: 'Pre UNSCH' },
  { id: 'olimpiadas', label: 'Olimpiadas' },
];

const MODALITY_OPTIONS: Array<{ id: 'all' | CourseModality; label: string }> = [
  { id: 'all', label: 'Todas modalidades' },
  { id: 'presencial', label: 'Presencial Huamanga' },
  { id: 'virtual', label: 'Virtual en vivo' },
  { id: 'hibrido', label: 'Híbrido (Mixto)' },
];

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { courses, settings } = useSiteData();

  const urlCat = (searchParams.get('cat') as 'all' | CourseCategory) || 'all';
  const urlMod = (searchParams.get('mod') as 'all' | CourseModality) || 'all';
  const urlQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(urlQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery);

  // Resincroniza input cuando el usuario navega externamente (p. ej. clic en OLIMPIADAS en Header o Atrás)
  useEffect(() => {
    setQuery(urlQuery);
    setDebouncedQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (query !== urlQuery) {
        const next = new URLSearchParams(searchParams);
        if (query.trim()) {
          next.set('q', query.trim());
        } else {
          next.delete('q');
        }
        setSearchParams(next, { replace: true });
        setDebouncedQuery(query);
      }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, urlQuery, searchParams, setSearchParams]);

  const setCategory = (cat: 'all' | CourseCategory) => {
    const next = new URLSearchParams(searchParams);
    if (cat === 'all') next.delete('cat');
    else next.set('cat', cat);
    setSearchParams(next, { replace: true });
  };

  const setModality = (mod: 'all' | CourseModality) => {
    const next = new URLSearchParams(searchParams);
    if (mod === 'all') next.delete('mod');
    else next.set('mod', mod);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setSearchParams({}, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return courses.filter((p) => {
      if (urlCat !== 'all' && p.category !== urlCat) return false;
      if (urlMod !== 'all' && p.modality !== urlMod) return false;
      if (q && !`${p.title} ${p.shortSummary} ${p.categoryLabel} ${p.modalityLabel}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [courses, debouncedQuery, urlCat, urlMod]);

  const catalogJsonLd = useMemo(
    () =>
      buildGraphJsonLd([
        buildBreadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Cursos', path: '/cursos' },
        ]),
        buildItemListJsonLd(
          'Catálogo de Cursos Academia Vigotsky',
          courses.map((c) => ({
            name: c.title,
            path: c.category === 'olimpiadas' ? '/recursos/bases-olimpiada-2027' : `/cursos/${c.slug}`,
          })),
        ),
      ]),
    [courses],
  );

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Catálogo de Cursos, Ciclos y Olimpiadas | Academia Vigotsky"
        description="Explora nuestros 9 programas vigentes en Ayacucho y Virtual: Capacitaciones Docentes MINEDU, Quechua EIB, Preparación COAR, Pre UNSCH y Olimpiada Regional 2027."
        canonicalPath="/cursos"
        jsonLd={catalogJsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto max-w-[1440px] space-y-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h1 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
              Cursos, Ciclos y Olimpiadas Vigotsky
            </h1>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar curso, área o modalidad..."
                  aria-label="Buscar curso, área o modalidad"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] pl-10 pr-11 text-sm text-[#051638] outline-none transition focus:border-[#0052FF] focus:bg-white"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setDebouncedQuery('');
                      const next = new URLSearchParams(searchParams);
                      next.delete('q');
                      setSearchParams(next, { replace: true });
                    }}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-1 top-0.5 flex min-h-[42px] min-w-[42px] cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <select
                value={urlMod}
                onChange={(e) => setModality(e.target.value as 'all' | CourseModality)}
                aria-label="Filtrar por modalidad"
                className="min-h-[44px] cursor-pointer rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-xs font-bold text-[#051638] outline-none transition focus:border-[#0052FF] focus:bg-white"
              >
                {MODALITY_OPTIONS.map((mod) => (
                  <option key={mod.id} value={mod.id}>
                    {mod.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[44px] cursor-pointer rounded-full px-4 text-xs font-bold transition-colors ${
                  urlCat === tab.id
                    ? 'bg-[#051638] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.id === 'all' ? `Todos (${courses.length})` : tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 lg:px-14">
        <p className="mb-5 text-xs font-semibold text-slate-600" data-testid="courses-count">
          Mostrando {filtered.length} de {courses.length} programas
        </p>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-lg font-black text-[#051638]">No encontramos programas con ese filtro</h2>
            <p className="mt-1 text-sm text-slate-600">Prueba cambiando la categoría, modalidad o texto de búsqueda.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 min-h-[44px] cursor-pointer rounded-full bg-[#0052FF] px-6 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const waNum = item.waChannel === 'docentes' ? settings.waDocentes : settings.waCoarPreu;
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:border-[#0052FF]/35 hover:shadow-md"
                >
                  <CourseBannerVisual course={item} imgClassName="aspect-[1200/616] w-full" />
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {item.categoryLabel}
                        </span>
                        <span className="text-xs font-bold text-[#051638]">{item.investmentLabel}</span>
                      </div>
                      <h2 className="mt-1.5 text-lg font-extrabold leading-snug text-[#051638]">{item.title}</h2>
                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        {item.modalityLabel} {item.hours > 0 ? `• ${item.hours}h` : ''}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <Link
                        to={item.category === 'olimpiadas' ? '/recursos/bases-olimpiada-2027' : `/cursos/${item.slug}`}
                        className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-xs font-bold text-[#0052FF] hover:underline"
                      >
                        {item.category === 'olimpiadas' ? 'Ver bases →' : 'Ver temario y cert. →'}
                      </Link>
                      <a
                        href={buildCourseWaUrl(item.title, item.modalityLabel, item.waChannel, waNum)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Consultar ${item.title} por WhatsApp`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-3.5 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
