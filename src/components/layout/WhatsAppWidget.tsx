import { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { formatWaDisplay } from '../../lib/whatsapp';

function WhatsAppLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.002 3.2C8.944 3.2 3.2 8.942 3.2 16c0 2.256.592 4.46 1.716 6.402L3.1 28.9l6.678-1.752A12.74 12.74 0 0 0 16.002 28.8c7.058 0 12.8-5.744 12.8-12.8 0-7.058-5.742-12.8-12.8-12.8Zm0 23.438a10.6 10.6 0 0 1-5.408-1.482l-.388-.23-3.962 1.04 1.058-3.862-.252-.402A10.58 10.58 0 0 1 5.362 16c0-5.866 4.774-10.64 10.64-10.64 5.866 0 10.64 4.774 10.64 10.64 0 5.866-4.774 10.638-10.64 10.638Zm5.836-7.968c-.32-.16-1.894-.934-2.188-1.04-.294-.108-.508-.16-.72.16-.214.32-.826 1.04-1.014 1.254-.186.214-.374.24-.694.08-.32-.16-1.352-.498-2.576-1.59-.952-.85-1.596-1.9-1.782-2.22-.186-.32-.02-.494.14-.652.144-.144.32-.374.48-.56.16-.186.214-.32.32-.534.108-.214.054-.4-.026-.56-.08-.16-.72-1.734-.988-2.374-.26-.624-.524-.54-.72-.55h-.614c-.214 0-.56.08-.854.4-.294.32-1.12 1.094-1.12 2.668s1.148 3.094 1.308 3.308c.16.214 2.258 3.448 5.47 4.834.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.126.614-.092 1.894-.774 2.16-1.522.268-.746.268-1.386.188-1.52-.08-.134-.294-.214-.614-.374Z" />
    </svg>
  );
}

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [selectedArea, setSelectedArea] = useState<'docentes' | 'coar_preu'>('docentes');
  const [hasInteracted, setHasInteracted] = useState(false);
  const { settings } = useSiteData();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setTyping(false);
      return;
    }
    const reduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTyping(false);
      return;
    }
    setTyping(true);
    const t = window.setTimeout(() => setTyping(false), 450);
    return () => window.clearTimeout(t);
  }, [open]);

  const channels = {
    docentes: {
      label: 'Docentes MINEDU',
      phone: formatWaDisplay('docentes', settings.waDocentes),
      href: `https://wa.me/${settings.waDocentes}?text=${encodeURIComponent(
        'Hola Academia Vigotsky, deseo información sobre Capacitaciones Docentes y Quechua Chanka EIB.',
      )}`,
    },
    coar_preu: {
      label: 'COAR • Pre UNSCH',
      phone: formatWaDisplay('coar_preu', settings.waCoarPreu),
      href: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent(
        'Hola Academia Vigotsky, deseo información sobre Preparación COAR, Pre UNSCH u Olimpiada 2027.',
      )}`,
    },
  };

  const active = channels[selectedArea];

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end sm:bottom-6 sm:right-6">
      {/* Ventana de chat con animación morph estilo Joinchat */}
      {open && (
        <div
          role="dialog"
          aria-label="Chat de WhatsApp Academia Vigotsky"
          className="wa-panel-enter mb-3"
        >
          <div className="w-[calc(100vw-2rem)] max-w-[348px] overflow-hidden rounded-[26px] bg-[#F5F7F6] text-[#051638] shadow-[0_22px_55px_rgba(5,22,56,0.26)] ring-1 ring-black/5">
          {/* Cabecera verde WhatsApp */}
          <div className="flex items-center justify-between bg-[#25D366] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <WhatsAppLogo className="h-7 w-7 shrink-0" />
              <div className="leading-tight">
                <p className="font-display text-base font-extrabold tracking-tight">WhatsApp</p>
                <p className="text-[11px] font-semibold text-white/90">Academia Vigotsky</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat de WhatsApp"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-black/20 text-white transition-colors hover:bg-black/30"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cuerpo tipo chat con burbuja + selector de área + botón Abrir chat */}
          <div className="space-y-4 p-4 pb-5">
            {/* Burbuja de mensaje con colita izquierda o indicador escribiendo */}
            <div className="relative ml-2 max-w-[88%]">
              <span
                aria-hidden="true"
                className="absolute -left-2 bottom-2.5 h-3.5 w-3.5 rotate-45 bg-white shadow-[-2px_2px_4px_rgba(5,22,56,0.05)]"
              />
              {typing ? (
                <div className="relative inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-3.5 shadow-[0_4px_14px_rgba(5,22,56,0.08)]">
                  <span className="wa-typing-dot h-2 w-2 rounded-full bg-slate-400" />
                  <span
                    className="wa-typing-dot h-2 w-2 rounded-full bg-slate-400"
                    style={{ animationDelay: '0.16s' }}
                  />
                  <span
                    className="wa-typing-dot h-2 w-2 rounded-full bg-slate-400"
                    style={{ animationDelay: '0.32s' }}
                  />
                </div>
              ) : (
                <div className="wa-bubble-enter relative rounded-2xl bg-white px-4 py-3.5 text-[14px] leading-relaxed text-slate-700 shadow-[0_4px_14px_rgba(5,22,56,0.08)]">
                  <p className="font-semibold text-[#051638]">Hola 👋</p>
                  <p className="mt-0.5">¿En qué podemos ayudarte?</p>
                </div>
              )}
            </div>

            {/* Selector rápido de línea Vigotsky */}
            <div className="flex gap-2">
              {(Object.keys(channels) as Array<'docentes' | 'coar_preu'>).map((key) => {
                const isSelected = selectedArea === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedArea(key)}
                    className={`min-h-[44px] flex-1 cursor-pointer rounded-2xl border px-3 py-2 text-left text-xs transition-all ${
                      isSelected
                        ? 'border-[#16A34A] bg-emerald-50/90 text-[#051638] shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="block font-display font-extrabold">{channels[key].label}</span>
                    <span className="mt-0.5 block text-[11px] font-bold text-[#15803D]">
                      {channels[key].phone}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Botón grande estilo Joinchat "Abrir chat" alineado a la derecha */}
            <div className="flex justify-end pt-1">
              <a
                href={active.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[54px] items-center gap-3 rounded-full bg-[#25D366] px-6 py-3 font-display text-sm font-extrabold text-white shadow-[0_12px_26px_rgba(37,211,102,0.42)] transition-all duration-200 hover:scale-[1.02] hover:bg-[#16A34A] active:scale-[0.98]"
              >
                <span>Abrir chat</span>
                <Send className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Botón circular flotante con pulso animado y transición al abrir */}
      <button
        type="button"
        onClick={() => {
          setHasInteracted(true);
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label={open ? 'Cerrar menú de WhatsApp' : 'Abrir chat de WhatsApp'}
        className={`relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_rgba(37,211,102,0.45)] transition-all duration-300 hover:scale-105 hover:bg-[#16A34A] active:scale-95 ${
          open ? 'rotate-90 bg-[#15803D]' : ''
        }`}
      >
        {!open && !hasInteracted && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/55 animate-ping"
          />
        )}
        <span className="relative z-10 flex items-center justify-center">
          {open ? <X className="h-6 w-6" /> : <WhatsAppLogo className="h-8 w-8" />}
        </span>
        {!open && !hasInteracted && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[#EF4444] text-[11px] font-black text-white shadow-xs ring-2 ring-white"
          >
            1
          </span>
        )}
      </button>
    </div>
  );
}
