import { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { formatWaDisplay } from '../../lib/whatsapp';

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const { settings } = useSiteData();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const channels = [
    {
      id: 'docentes',
      title: 'Capacitaciones Docentes y EIB',
      subtitle: 'Nombramiento, Ascenso, Quechua y DUA',
      phone: formatWaDisplay('docentes', settings.waDocentes),
      href: `https://wa.me/${settings.waDocentes}?text=${encodeURIComponent(
        'Hola Academia Vigotsky, deseo información sobre Capacitaciones Docentes y Quechua Chanka EIB.',
      )}`,
    },
    {
      id: 'coar_preu',
      title: 'COAR, Pre UNSCH y Olimpiada',
      subtitle: 'Escolares, Áreas I–III y Bases 2027',
      phone: formatWaDisplay('coar_preu', settings.waCoarPreu),
      href: `https://wa.me/${settings.waCoarPreu}?text=${encodeURIComponent(
        'Hola Academia Vigotsky, deseo información sobre Preparación COAR, Pre UNSCH u Olimpiada 2027.',
      )}`,
    },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label="Canales de atención por WhatsApp"
          className="w-[calc(100vw-2rem)] max-w-[340px] overflow-hidden rounded-3xl border border-slate-200 bg-white text-[#051638] shadow-[0_20px_50px_rgba(5,22,56,0.22)]"
        >
          <div className="flex items-center justify-between bg-[#15803D] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">WhatsApp Vigotsky</p>
                <p className="text-[11px] font-medium text-emerald-100">Atención directa en Huamanga</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat de WhatsApp"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-3 bg-[#F8FAFC] p-4">
            <div className="rounded-2xl rounded-tl-xs border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 shadow-2xs">
              ¡Hola! ¿En qué podemos ayudarte hoy? Elige el área que buscas para abrir el chat:
            </div>

            <div className="space-y-2">
              {channels.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 transition-all hover:border-[#15803D] hover:shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs font-extrabold text-[#051638] group-hover:text-[#15803D]">
                      {ch.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{ch.subtitle}</p>
                    <p className="mt-0.5 text-[11px] font-bold text-[#15803D]">{ch.phone}</p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white transition-transform group-hover:scale-105">
                    <Send className="h-4 w-4" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Cerrar menú de WhatsApp' : 'Abrir chat de WhatsApp'}
        className="flex h-14 min-w-[56px] cursor-pointer items-center gap-2 rounded-full bg-[#15803D] px-4 text-white shadow-[0_12px_28px_rgba(21,128,61,0.38)] transition-transform duration-200 hover:scale-105 hover:bg-[#166534] active:scale-95"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        <span className="hidden text-xs font-extrabold tracking-wide sm:inline">WhatsApp</span>
      </button>
    </div>
  );
}
