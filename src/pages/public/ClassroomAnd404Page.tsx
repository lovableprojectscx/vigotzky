import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { SeoHead } from '../../components/seo/SeoHead';
import { useSiteData } from '../../context/SiteDataContext';

export function ClassroomGuidePage() {
  const { settings } = useSiteData();
  return (
    <section className="mx-auto max-w-4xl px-6 py-14">
      <SeoHead
        title="Guía de Ingreso a Google Classroom | Academia Vigotsky"
        description="Pasos rápidos para ingresar a tu Aula Virtual en Google Classroom o solicitar tu código de clase oficial."
        canonicalPath="/aula-classroom"
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">Aula Virtual</p>
        <h1 className="mt-1 font-display text-3xl font-black text-[#051638]">Ingreso a Google Classroom</h1>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-600">
          <li>Inicia sesión con tu cuenta Gmail personal o del apoderado.</li>
          <li>Abre Google Classroom e ingresa el código oficial de tu ciclo.</li>
          <li>Si extraviaste tu código, solicítalo según tu programa:</li>
        </ol>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={settings.classroomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0052FF] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
          >
            Ir a Google Classroom <ExternalLink className="h-4 w-4" />
          </a>
          <a
            href={`https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, solicito mi código de Classroom Docentes.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-4 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
          >
            Solicitar código Docentes
          </a>
          <a
            href={`https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, solicito mi código de Classroom COAR/PreU.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#15803D]/30 bg-emerald-50/70 px-4 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#15803D] hover:text-white"
          >
            Solicitar código COAR / PreU
          </a>
        </div>
      </div>
    </section>
  );
}

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl px-6 py-20 text-center">
      <SeoHead
        title="404 — Página no encontrada | Academia Vigotsky"
        description="El programa o ruta solicitada no está disponible actualmente."
        canonicalPath="/404"
        noindex
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-[#051638] shadow-xs">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">404</p>
        <h1 className="mt-2 font-display text-3xl font-black">404 — Programa o página no disponible</h1>
        <p className="mt-2 text-sm text-slate-600">El enlace que buscas no está disponible o ha cambiado.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/cursos"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0052FF] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
          >
            Ver catálogo de cursos →
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 text-xs font-bold text-[#051638] transition-colors hover:bg-slate-100"
          >
            Volver al Inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
