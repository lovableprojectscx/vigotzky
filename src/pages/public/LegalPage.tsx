import { Link, useLocation } from 'react-router-dom';
import { FileDown } from 'lucide-react';
import { SeoHead } from '../../components/seo/SeoHead';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { useSiteData } from '../../context/SiteDataContext';
import { trackResourceDownload } from '../../services/simulacroService';

export function LegalPage() {
  const { pathname } = useLocation();
  const { openModal, trackEvent } = useCookieConsent();
  const { settings } = useSiteData();
  const active = pathname === '/privacidad' ? 'privacidad' : pathname === '/cookies' ? 'cookies' : 'terminos';

  const seoMeta =
    active === 'privacidad'
      ? {
          title: 'Política de Privacidad y Menores (Ley 29733) | Vigotsky',
          desc: 'Tratamiento de datos personales, derechos ARCO y autorización parental para menores de edad en Academia Vigotsky Ayacucho.',
          path: '/privacidad',
        }
      : active === 'cookies'
        ? {
            title: 'Política de Cookies (D.S. 016-2024-JUS) | Vigotsky',
            desc: 'Control granular Opt-In y pre-bloqueo de analítica y publicidad en Academia Vigotsky.',
            path: '/cookies',
          }
        : {
            title: 'Términos y Condiciones de Servicios Académicos | Vigotsky',
            desc: 'Condiciones de matrícula, modalidades y acceso al aula virtual de Academia Vigotsky Ayacucho.',
            path: '/terminos',
          };

  const pageHeading =
    active === 'privacidad'
      ? 'Política de Privacidad y Menores'
      : active === 'cookies'
        ? 'Política de Cookies'
        : 'Términos y Condiciones';

  return (
    <div className="bg-[#F4F7FB] pb-16">
      <SeoHead title={seoMeta.title} description={seoMeta.desc} canonicalPath={seoMeta.path} />
      <section className="border-b border-slate-200 bg-white px-6 py-10 text-[#051638] lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#0052FF]">
            Transparencia Legal • Ley N.° 29733 • D.S. N.° 016-2024-JUS
          </p>
          <h1 className="mt-1 font-display text-3xl font-black tracking-tight sm:text-4xl">{pageHeading}</h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 lg:px-14">
        <div className="mb-6 flex flex-wrap gap-2.5">
          {[
            ['/terminos', 'terminos', 'Términos y Condiciones'],
            ['/privacidad', 'privacidad', 'Política de Privacidad'],
            ['/cookies', 'cookies', 'Política de Cookies'],
          ].map(([to, key, label]) => (
            <Link
              key={key}
              to={to}
              className={`inline-flex min-h-[44px] items-center rounded-full px-5 text-xs font-bold transition-colors ${
                active === key
                  ? 'bg-[#051638] text-white'
                  : 'border border-slate-200 bg-white text-[#051638] hover:bg-slate-100'
              }`}
            >
              {label}
            </Link>
          ))}
          <Link
            to="/libro-de-reclamaciones"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#DC2626] px-5 text-xs font-bold text-white transition-colors hover:brightness-95"
          >
            Ir al Libro de Reclamaciones Virtual →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
            <h2 className="text-lg font-extrabold text-[#051638]">
              {active === 'privacidad'
                ? 'Tratamiento de Datos y Menores (Ley N.° 29733)'
                : active === 'cookies'
                  ? 'Pre-Bloqueo y Control Granular (Art. III.4 D.S. N.° 016-2024-JUS)'
                  : 'Condiciones de Servicios Académicos (Ley N.° 29571)'}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Titular: {settings.legalBusinessName} (RUC: {settings.legalRuc}) • Sede única: {settings.legalAddress}.
              Institución privada independiente sin vínculo oficial con MINEDU, COAR o UNSCH, ni con homónimos en
              Huanta o San Juan Bautista.
            </p>
            {active === 'privacidad' && (
              <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-slate-600">
                <li>
                  <strong>Finalidades necesarias vs. comerciales:</strong> Los datos de pre-matrícula y Libro de
                  Reclamaciones se tratan solo para la atención académica o legal solicitada; las comunicaciones
                  promocionales requieren consentimiento comercial opt-in separado y revocable.
                </li>
                <li>
                  <strong>Encargados y transferencia internacional:</strong> Almacenamiento cifrado en Supabase (EE.
                  UU.), protección anti-bots Cloudflare Turnstile, envíos Resend y aulas en Google Classroom.
                </li>
                <li>
                  <strong>Plazos, RNPDP y Derechos ARCO:</strong> Reclamos INDECOPI conservados mínimo 2 años por ley.
                  Derechos ARCO gratuitos vía {settings.claimsNotificationEmail}. Códigos RNPDP: {settings.rnpdpCodes}.
                </li>
                <li>
                  <strong>Protección de menores:</strong> La publicación de imágenes de ingresantes o medallistas
                  requiere autorización escrita previa del padre, madre o apoderado.
                </li>
              </ul>
            )}
            {active === 'cookies' && (
              <div className="space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Las cookies no esenciales (Google Analytics 4 y Meta Pixel) permanecen pre-bloqueadas hasta recibir tu
                  consentimiento expreso. Puedes modificar o revocar tu decisión en cualquier momento sin afectar el
                  acceso a la web.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[#051638]">
                        <th className="py-2 pr-3 font-bold">Cookie / Proveedor</th>
                        <th className="py-2 pr-3 font-bold">Categoría</th>
                        <th className="py-2 font-bold">Finalidad y Duración</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2 pr-3 font-semibold">vigotsky_consent</td>
                        <td className="py-2 pr-3">Esencial (propia)</td>
                        <td className="py-2">Guarda preferencia de consentimiento (180 días)</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold">_ga / Google Analytics 4</td>
                        <td className="py-2 pr-3">Analítica (opt-in)</td>
                        <td className="py-2">Medición anónima de navegación y simulacros</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold">_fbp / Meta Pixel</td>
                        <td className="py-2 pr-3">Marketing (opt-in)</td>
                        <td className="py-2">Atribución de campañas educativas Vigotsky</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {active === 'terminos' && (
              <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-slate-600">
                <li>
                  <strong>Matrícula y modalidad:</strong> La pre-matrícula web genera un código correlativo reservado;
                  la inscripción definitiva y el acceso presencial en Huamanga o Google Classroom se confirman vía
                  WhatsApp oficial sin cobros automáticos en línea.
                </li>
                <li>
                  <strong>Certificación y reclamos:</strong> La certificación privada o por convenio Ayni Educativo se
                  emite al cumplir asistencia y evaluación mínima. Toda disconformidad se atiende vía Libro de
                  Reclamaciones Virtual en máximo 15 días hábiles improrrogables (Ley N.° 31435).
                </li>
              </ul>
            )}
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-[#051638] shadow-xs">
              <h3 className="text-base font-extrabold">Control de Cookies</h3>
              <p className="mt-1 text-xs text-slate-600">
                Acepta, rechaza o revoca cookies de medición y publicidad en cualquier momento.
              </p>
              <button
                type="button"
                onClick={openModal}
                className="mt-4 min-h-[44px] w-full cursor-pointer rounded-xl bg-[#051638] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
              >
                Configurar preferencias
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-base font-extrabold text-[#051638]">Autorización Escrita de Menores PDF</h3>
              <p className="mt-1 text-xs text-slate-600">Formato oficial Ley N.° 29733 y Art. 15 C.C.</p>
              <a
                href="/recursos/autorizacion-menores-vigotsky.pdf"
                download="autorizacion-menores-vigotsky.pdf"
                onClick={() => {
                  void trackResourceDownload('autorizacion-menores');
                  trackEvent('file_download', { resource: 'autorizacion-menores' });
                }}
                className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0052FF] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
              >
                <FileDown className="h-4 w-4" /> Descargar Formato de Autorización PDF
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
