import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { CourseBannerVisual } from '../../components/catalog/CourseBannerVisual';
import { SeoHead } from '../../components/seo/SeoHead';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSiteData } from '../../context/SiteDataContext';
import { buildBreadcrumbJsonLd, buildCourseJsonLd, buildGraphJsonLd } from '../../lib/seo';
import { buildCourseWaUrl } from '../../lib/whatsapp';
import { NotFoundPage } from './ClassroomAnd404Page';

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { courses, settings } = useSiteData();
  const { consent } = useCookieConsent();
  const course = courses.find((p) => p.slug === slug);
  const [openIdx, setOpenIdx] = useState<number>(0);
  const jsonLd = useMemo(
    () =>
      course
        ? buildGraphJsonLd([
            buildCourseJsonLd(course),
            buildBreadcrumbJsonLd([
              { name: 'Inicio', path: '/' },
              { name: 'Cursos', path: '/cursos' },
              { name: course.title, path: `/cursos/${course.slug}` },
            ]),
          ])
        : undefined,
    [course],
  );

  if (!course) {
    return <NotFoundPage />;
  }

  const waNum = course.waChannel === 'docentes' ? settings.waDocentes : settings.waCoarPreu;

  return (
    <div className="bg-[#F4F7FB] pb-24 lg:pb-16">
      <SeoHead
        title={`${course.title} | Academia Vigotsky Ayacucho`}
        description={course.shortSummary}
        canonicalPath={`/cursos/${course.slug}`}
        jsonLd={jsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500">
              <Link to="/" className="hover:text-[#0052FF]">
                Inicio
              </Link>{' '}
              /{' '}
              <Link to="/cursos" className="hover:text-[#0052FF]">
                Cursos
              </Link>{' '}
              / <span aria-current="page" className="text-[#051638]">{course.categoryLabel}</span>
            </nav>
            <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-bold text-[#0052FF]">
              {course.modalityLabel}
            </span>
            <h1 className="font-display text-3xl font-black leading-tight tracking-tight sm:text-4xl">{course.title}</h1>
            <p className="text-sm leading-relaxed text-slate-600">{course.shortSummary}</p>
          </div>
          <div className="lg:col-span-5">
            <CourseBannerVisual
              course={course}
              imgClassName="aspect-[1200/616] w-full rounded-2xl border border-slate-200 shadow-xs"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-6 pt-10 lg:grid-cols-12 lg:px-14">
        <div className="space-y-5 lg:col-span-7">
          <h2 className="font-display text-2xl font-black text-[#051638]">Estructura Académica y Temario</h2>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-xs">
            {course.modules.map((mod, idx) => {
              const expanded = openIdx === idx;
              return (
                <div key={`${mod.title}-${idx}`} className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(expanded ? -1 : idx)}
                    aria-expanded={expanded}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 text-left"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#0052FF]">
                        MÓDULO 0{idx + 1} • {mod.hours}h
                      </p>
                      <h3 className="text-base font-extrabold text-[#051638]">{mod.title}</h3>
                    </div>
                    {expanded ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
                  </button>
                  {expanded && <p className="mt-2 pt-1 text-sm text-slate-600">{mod.topics}</p>}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 border-l-4 border-l-[#0052FF] bg-white p-6 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0052FF]">
              Certificación (RVM N.° 215-2021-MINEDU)
            </p>
            <p className="mt-2 text-sm text-slate-700">{course.certLabel}</p>
          </div>
        </div>

        <aside className="self-start rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-xl font-black text-[#051638]">Ficha Técnica del Programa</h2>
          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Modalidad</dt>
              <dd className="mt-0.5 font-bold text-[#051638]">{course.modalityLabel}</dd>
            </div>
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Carga horaria</dt>
              <dd className="mt-0.5 font-bold text-[#051638]">
                {course.hours > 0 ? `${course.hours} horas` : 'Jornada regional'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Inicio y horario</dt>
              <dd className="mt-0.5 font-bold text-[#051638]">
                {[course.startDateLabel, course.scheduleLabel].filter(Boolean).join(' • ') || 'Consultar por WhatsApp'}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Inversión</dt>
              <dd className="mt-0.5 font-bold text-[#051638]">
                {course.investmentLabel} {course.promoLabel ? `(${course.promoLabel})` : ''}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-3">
            <Link
              to={`/inscripcion?tipo=ciclo&slug=${course.slug}`}
              className="flex min-h-[48px] items-center justify-center rounded-xl bg-[#0052FF] px-4 text-sm font-bold text-white transition-colors hover:bg-[#0B3D91]"
            >
              Pre-matricularme ahora →
            </Link>
            <a
              href={buildCourseWaUrl(course.title, course.modalityLabel, course.waChannel, waNum)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-4 text-sm font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" /> Consultar por WhatsApp
            </a>
          </div>
        </aside>
      </section>

      {/* Sticky Bottom Bar Móvil / Tablet (se oculta si el banner de cookies aún está visible para evitar solapamiento) */}
      {consent.decided && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_20px_rgba(5,22,56,0.08)] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-lg gap-2">
            <Link
              to={`/inscripcion?tipo=ciclo&slug=${course.slug}`}
              className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-[#0052FF] px-3 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
            >
              Pre-matricularme →
            </Link>
            <a
              href={buildCourseWaUrl(course.title, course.modalityLabel, course.waChannel, waNum)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#15803D] px-4 text-xs font-bold text-white transition-colors hover:bg-[#166534]"
            >
              WA
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
