import { useEffect, useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { useCookieConsent } from '../../context/CookieConsentContext';

export function CookieBanner() {
  const { consent, isModalOpen, openModal, closeModal, acceptAll, rejectNonEssential, savePreferences } =
    useCookieConsent();
  const [analyticsOn, setAnalyticsOn] = useState(consent.analytics);
  const [marketingOn, setMarketingOn] = useState(consent.marketing);

  useEffect(() => {
    setAnalyticsOn(consent.analytics);
    setMarketingOn(consent.marketing);
  }, [consent.analytics, consent.marketing, isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, closeModal]);

  return (
    <>
      {!consent.decided && !isModalOpen && (
        <aside
          role="dialog"
          aria-label="Preferencias de privacidad y cookies"
          data-testid="cookie-banner"
          className="fixed bottom-2 left-2 right-2 z-50 mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-3.5 text-[#051638] shadow-lg backdrop-blur md:bottom-4 md:left-auto md:right-6 md:max-w-xl md:p-4"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0052FF]">
                Privacidad y Cookies • D.S. N.° 016-2024-JUS
              </p>
              <h2 className="text-sm font-extrabold">Tu privacidad en Academia Vigotsky</h2>
              <p className="text-[11px] leading-snug text-slate-600 sm:text-xs">
                Las cookies de medición y publicidad permanecen bloqueadas por defecto hasta tu autorización.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-row sm:items-center sm:gap-2">
              <button
                type="button"
                onClick={acceptAll}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#051638] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91] sm:px-4"
              >
                Aceptar todas
              </button>
              <button
                type="button"
                onClick={rejectNonEssential}
                className="min-h-[44px] cursor-pointer rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-[#051638] transition-colors hover:bg-slate-200 sm:px-4"
              >
                Rechazar no esenciales
              </button>
              <button
                type="button"
                onClick={openModal}
                className="col-span-2 min-h-[44px] cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:col-auto sm:px-3"
              >
                Configurar preferencias
              </button>
            </div>
          </div>
        </aside>
      )}

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          data-testid="cookie-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-[#051638] shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#0052FF]">
                  D.S. N.° 016-2024-JUS • Control Granular
                </p>
                <h2 id="cookie-modal-title" className="text-xl font-black">
                  Configurar Privacidad y Cookies
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar configuración de cookies"
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-[#F4F7FB] p-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0052FF]" />
                  <span className="text-xs font-bold">Técnicas necesarias (incluye Turnstile anti-bot)</span>
                </div>
                <span className="text-[11px] font-bold text-[#15803D]">SIEMPRE ACTIVA</span>
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3">
                <span className="text-xs font-bold">Analítica (Google Analytics 4)</span>
                <input
                  type="checkbox"
                  checked={analyticsOn}
                  onChange={(e) => setAnalyticsOn(e.target.checked)}
                  aria-label="Activar Analítica GA4"
                  className="h-5 w-5 accent-[#0052FF]"
                />
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3">
                <span className="text-xs font-bold">Marketing y Publicidad (Meta Pixel)</span>
                <input
                  type="checkbox"
                  checked={marketingOn}
                  onChange={(e) => setMarketingOn(e.target.checked)}
                  aria-label="Activar Marketing Meta Pixel"
                  className="h-5 w-5 accent-[#0052FF]"
                />
              </label>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => savePreferences(analyticsOn, marketingOn)}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#0052FF] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
              >
                Guardar preferencias
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#051638] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0B3D91]"
              >
                Aceptar todas
              </button>
              <button
                type="button"
                onClick={rejectNonEssential}
                className="min-h-[44px] cursor-pointer rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-[#051638] transition-colors hover:bg-slate-200"
              >
                Rechazar todas
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
