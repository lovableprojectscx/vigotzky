import { Link } from 'react-router-dom';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSiteData } from '../../context/SiteDataContext';
import { formatWaDisplay } from '../../lib/whatsapp';

export function Footer() {
  const { openModal } = useCookieConsent();
  const { settings } = useSiteData();

  return (
    <footer className="bg-[#051638] text-slate-300">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-6 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-14">
        <div className="space-y-3">
          <img
            src="/assets/logo_vigotsky_dark.webp"
            alt="Academia de Alto Rendimiento Vigotsky"
            width={720}
            height={174}
            className="h-10 w-auto object-contain"
          />
          <p className="text-xs leading-relaxed text-slate-400">
            Academia de Alto Rendimiento Vigotsky (desde 2014). Institución privada independiente distinta a I.E.P.
            Lev S. Vigotsky (San Juan Bautista) y Vigotsky 816 S.A.C. (Huanta), y sin vínculo oficial con MINEDU,
            COAR o UNSCH.
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Programas y recursos</h3>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link to="/capacitaciones" className="hover:text-white">
                Capacitaciones Docentes
              </Link>
            </li>
            <li>
              <Link to="/escolares-coar" className="hover:text-white">
                Escolares y COAR
              </Link>
            </li>
            <li>
              <Link to="/pre-unsch" className="hover:text-white">
                Preuniversitario UNSCH
              </Link>
            </li>
            <li>
              <Link to="/simulacros" className="hover:text-white">
                Mini-Simulacro Gratis
              </Link>
            </li>
            <li>
              <Link to="/recursos/temario-unsch" className="hover:text-white">
                Temario UNSCH PDF
              </Link>
            </li>
            <li>
              <Link to="/recursos/bases-olimpiada-2027" className="hover:text-white">
                Bases Olimpiada 2027
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sede Huamanga</h3>
          <p className="text-sm">{settings.legalAddress}</p>
          <p className="text-xs text-slate-400">Frente al Banco de la Nación • Ayacucho</p>
          <div className="flex flex-col gap-1.5 pt-1 text-sm">
            <a
              href={`https://wa.me/${settings.waDocentes}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Docentes: {formatWaDisplay('docentes', settings.waDocentes)}
            </a>
            <a
              href={`https://wa.me/${settings.waCoarPreu}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              COAR / PreU: {formatWaDisplay('coar_preu', settings.waCoarPreu)}
            </a>
            <a href={`mailto:${settings.claimsNotificationEmail}`} className="hover:text-white">
              {settings.claimsNotificationEmail}
            </a>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Transparencia</h3>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link to="/privacidad" className="hover:text-white">
                Privacidad
              </Link>
            </li>
            <li>
              <Link to="/cookies" className="hover:text-white">
                Cookies
              </Link>
            </li>
            <li>
              <Link to="/terminos" className="hover:text-white">
                Términos
              </Link>
            </li>
            <li>
              <Link to="/libro-de-reclamaciones" className="font-bold text-white hover:text-[#FFC700]">
                Libro de Reclamaciones Virtual
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={openModal}
                className="inline-flex min-h-[44px] cursor-pointer items-center text-left text-xs text-slate-300 underline hover:text-white"
              >
                Configurar cookies
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-6 py-4 text-xs text-slate-400 md:flex-row lg:px-14">
          <span>© 2026 Academia de Alto Rendimiento Vigotsky (desde 2014) — Huamanga, Ayacucho, Perú.</span>
          <span>Sede única Huamanga • Protección de menores (Ley N.° 29733)</span>
        </div>
      </div>
    </footer>
  );
}
