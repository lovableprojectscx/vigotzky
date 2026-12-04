import { Link } from 'react-router-dom';
import { FileDown } from 'lucide-react';
import { SeoHead } from '../../components/seo/SeoHead';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSiteData } from '../../context/SiteDataContext';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, SITE_URL } from '../../lib/seo';
import { trackResourceDownload } from '../../services/simulacroService';

export function BasesOlimpiadaPage() {
  const { settings } = useSiteData();
  const { trackEvent } = useCookieConsent();
  const jsonLd = buildGraphJsonLd([
    buildBreadcrumbJsonLd([
      { name: 'Inicio', path: '/' },
      { name: 'Bases Olimpiada 2027', path: '/recursos/bases-olimpiada-2027' },
    ]),
    {
      '@type': 'DigitalDocument',
      name: 'Bases Oficiales Olimpiada Regional Vigotsky 2027',
      url: `${SITE_URL}/recursos/bases-olimpiada-2027.pdf`,
    },
  ]);

  const handleDownloadBases = () => {
    void trackResourceDownload('bases-olimpiada-2027');
    trackEvent('file_download', { resource: 'bases-olimpiada-2027' });
  };

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Bases Oficiales Olimpiada Regional Vigotsky 2027 | Ayacucho"
        description="Reglamento, categorías (Inicial, Primaria y Secundaria), premios y requisitos de inscripción para la Olimpiada Regional Vigotsky 2027."
        canonicalPath="/recursos/bases-olimpiada-2027"
        jsonLd={jsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">
            Certamen Regional Ayacucho • Edición 2027
          </p>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight sm:text-4xl">
            Bases Olimpiada Regional Vigotsky 2027
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Matemática y Comunicación para colegios públicos y privados (Inicial, Primaria y Secundaria).
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-6 pt-10 lg:grid-cols-12 lg:px-14">
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#051638]">1. Categorías y Niveles</h2>
            <p className="mt-2 text-sm text-slate-600">
              Inicial (5 años), Primaria (1.° a 6.° grado) y Secundaria (1.° a 5.° grado), en modalidades separadas para
              instituciones públicas y privadas.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#051638]">2. Sede, Premios y Protección de Menores</h2>
            <p className="mt-2 text-sm text-slate-600">
              Medallas de oro, plata y bronce, gallardetes por institución y becas Vigotsky. La inscripción de menores
              exige registro obligatorio de padre, madre o apoderado (Ley N.° 29733).
            </p>
          </div>
        </div>

        <aside className="space-y-3 self-start rounded-2xl border border-slate-200 bg-white p-6 text-[#051638] shadow-xs lg:col-span-4">
          <h3 className="text-lg font-black">Acciones Rápidas</h3>
          <a
            href="/recursos/bases-olimpiada-2027.pdf"
            download="bases-olimpiada-2027.pdf"
            onClick={handleDownloadBases}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white transition-colors hover:brightness-95"
          >
            <FileDown className="h-4 w-4" /> Descargar Bases en PDF →
          </a>
          <Link
            to="/inscripcion?tipo=olimpiada"
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0052FF] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
          >
            Inscribir a Olimpiada 2027 →
          </Link>
          <a
            href={`https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, consulto por inscripción de delegaciones a Olimpiada 2027.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-4 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
          >
            Consultar delegaciones por WhatsApp
          </a>
        </aside>
      </section>
    </div>
  );
}

export function TemarioUnschPage() {
  const { trackEvent } = useCookieConsent();
  const jsonLd = buildGraphJsonLd([
    buildBreadcrumbJsonLd([
      { name: 'Inicio', path: '/' },
      { name: 'Temario UNSCH PDF', path: '/recursos/temario-unsch' },
    ]),
    {
      '@type': 'DigitalDocument',
      name: 'Temario Oficial de Admisión UNSCH — Áreas I, II y III',
      url: `${SITE_URL}/recursos/temario-unsch.pdf`,
    },
  ]);

  const handleDownloadTemario = () => {
    void trackResourceDownload('temario-unsch');
    trackEvent('file_download', { resource: 'temario-unsch' });
  };

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead
        title="Temario Oficial de Admisión UNSCH PDF | Academia Vigotsky"
        description="Estructura de preguntas, puntaje mínimo 450 pts y materias de Áreas I, II y III para el examen de admisión UNSCH."
        canonicalPath="/recursos/temario-unsch"
        jsonLd={jsonLd}
      />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">Admisión UNSCH</p>
            <h1 className="mt-1 font-display text-3xl font-black tracking-tight sm:text-4xl">
              Temario Oficial de Admisión UNSCH — Áreas I, II y III
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              100 preguntas de conocimientos (900 pts) + 20 aptitudinal (100 pts) = 1,000 pts • Mínimo 450 pts.
            </p>
          </div>
          <a
            href="/recursos/temario-unsch.pdf"
            download="temario-unsch.pdf"
            onClick={handleDownloadTemario}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#DC2626] px-5 text-xs font-bold text-white transition-colors hover:brightness-95"
          >
            <FileDown className="h-4 w-4" /> Descargar Temario UNSCH PDF ↓
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-10 lg:px-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            ['ÁREA I', 'Ciencias e Ingenierías', 'Civil, Sistemas, Minas, Agrícola, Química, Arquitectura, Economía, Administración y Contabilidad.'],
            ['ÁREA II', 'Letras, Derecho y Educación', 'Derecho, Comunicación, Antropología, Arqueología e Historia, Trabajo Social y Educación.'],
            ['ÁREA III', 'Biomédicas y Salud', 'Medicina Humana, Enfermería, Obstetricia, Farmacia y Bioquímica, Veterinaria y Biología.'],
          ].map(([code, title, desc]) => (
            <article key={code} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052FF]">{code}</p>
              <h2 className="mt-1 text-lg font-extrabold text-[#051638]">{title}</h2>
              <p className="mt-2 text-sm text-slate-600">{desc}</p>
              <Link
                to={`/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=${code.replace('ÁREA ', '')}`}
                className="mt-4 inline-flex min-h-[44px] items-center text-xs font-bold text-[#0052FF] hover:underline"
              >
                Pre-matricular {code} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
