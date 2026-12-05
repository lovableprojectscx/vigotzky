import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ExternalLink, Menu, Phone, X } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { formatWaDisplay } from '../../lib/whatsapp';

const MAIN_NAV = [
  { to: '/capacitaciones', label: 'Capacitaciones' },
  { to: '/escolares-coar', label: 'Escolares COAR' },
  { to: '/pre-unsch', label: 'Pre UNSCH' },
  { to: '/cursos', label: 'Cursos' },
  { to: '/plana-docente', label: 'Plana Docente' },
  { to: '/ingresantes', label: 'Ingresantes' },
];

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [heroTheme, setHeroTheme] = useState<'dark' | 'light'>('dark');
  const { pathname } = useLocation();
  const { settings } = useSiteData();
  const isHome = pathname === '/';
  const isHomeHeroTop = isHome && !scrolledPastHero;

  useEffect(() => {
    const onHeroTheme = (e: Event) => {
      const detail = (e as CustomEvent<'dark' | 'light'>).detail;
      if (detail === 'dark' || detail === 'light') setHeroTheme(detail);
    };
    window.addEventListener('vigotsky-hero-theme', onHeroTheme);
    return () => window.removeEventListener('vigotsky-hero-theme', onHeroTheme);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isHome) {
      setScrolledPastHero(false);
      return;
    }
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  return (
    <header
      className={
        isHomeHeroTop
          ? 'pointer-events-none fixed inset-x-0 top-0 z-40 w-full'
          : isHome
            ? 'fixed inset-x-0 top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 text-[#051638] shadow-xs backdrop-blur'
            : 'sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 text-[#051638] backdrop-blur'
      }
    >
      <div
        className={`mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 lg:gap-6 lg:px-10 ${
          isHomeHeroTop ? 'h-20' : 'h-16'
        }`}
      >
        <Link
          to="/"
          aria-label="Inicio Academia Vigotsky"
          className="pointer-events-auto flex min-h-[44px] shrink-0 items-center py-1"
        >
          <img
            src={isHomeHeroTop && heroTheme === 'dark' ? '/assets/logo_vigotsky_dark.webp' : '/assets/logo_vigotsky_real.webp'}
            alt="Corporación Educativa Vigotsky"
            width={720}
            height={174}
            className={`w-auto object-contain transition-opacity duration-300 ${
              isHomeHeroTop ? 'h-8 sm:h-10 drop-shadow-[0_2px_8px_rgba(5,22,56,0.18)]' : 'h-7 sm:h-8'
            }`}
          />
        </Link>

        {!isHomeHeroTop && (
          <nav aria-label="Navegación principal" className="hidden items-center gap-5 lg:flex">
            {MAIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap text-[13px] font-semibold transition-colors duration-200 ${
                    isActive ? 'text-[#0052FF]' : 'text-slate-600 hover:text-[#051638]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {!isHomeHeroTop && (
          <div className="hidden items-center gap-3 lg:flex">
            {settings.classroomMode === 'direct' ? (
              <a
                href={settings.classroomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#051638]"
              >
                Classroom <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                to="/aula-classroom"
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#051638]"
              >
                Classroom <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link
              to="/inscripcion"
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full bg-[#0052FF] px-5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0B3D91]"
            >
              Pre-matrícula
            </Link>
          </div>
        )}

        <div className={`pointer-events-auto flex shrink-0 items-center gap-2 ${isHomeHeroTop ? '' : 'lg:hidden'}`}>
          <Link
            to="/inscripcion"
            className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full bg-[#0052FF] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0B3D91]"
          >
            Pre-matrícula
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
            className={`flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border text-[#051638] transition-colors ${
              isHomeHeroTop
                ? 'border-slate-200/80 bg-white/95 shadow-sm backdrop-blur hover:bg-white'
                : 'rounded-xl border-slate-200 bg-slate-50 hover:bg-slate-100'
            }`}
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          data-testid="mobile-drawer"
          className={`pointer-events-auto max-h-[calc(100dvh-80px)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 text-[#051638] shadow-xl ${
            isHomeHeroTop ? 'mx-4 rounded-2xl border lg:ml-auto lg:mr-10 lg:max-w-sm' : 'lg:hidden'
          }`}
        >
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold hover:bg-slate-100"
            >
              Inicio
            </Link>
            {MAIN_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
            {settings.classroomMode === 'direct' ? (
              <a
                href={settings.classroomUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-semibold text-[#0052FF] hover:bg-slate-100"
              >
                <span>Aula Classroom</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : (
              <Link
                to="/aula-classroom"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-semibold text-[#0052FF] hover:bg-slate-100"
              >
                <span>Aula Classroom</span>
                <ExternalLink className="h-4 w-4" />
              </Link>
            )}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <a
              href={`https://wa.me/${settings.waDocentes}?text=${encodeURIComponent('Hola Vigotsky, consultas Docentes.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-xs font-bold text-white transition-colors hover:bg-[#166534]"
            >
              <Phone className="h-3.5 w-3.5" />
              WA Docentes: {formatWaDisplay('docentes', settings.waDocentes)}
            </a>
            <a
              href={`https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent('Hola Vigotsky, consultas COAR/PreU.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 text-xs font-bold text-white transition-colors hover:bg-[#166534]"
            >
              <Phone className="h-3.5 w-3.5" />
              WA COAR / PreU: {formatWaDisplay('coar_preu', settings.waCoarPreu)}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
