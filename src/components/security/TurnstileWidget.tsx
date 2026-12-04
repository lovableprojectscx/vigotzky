import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          theme?: 'light' | 'dark';
        },
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export function TurnstileWidget({ onVerify }: TurnstileWidgetProps) {
  const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '1x00000000000000000000AA';
  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const isTestMode =
    import.meta.env.MODE === 'test' || (siteKey.startsWith('1x0000') && (import.meta.env.DEV || isLocalHost));
  const [verified, setVerified] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isTestMode) {
      const timer = window.setTimeout(() => {
        setVerified(true);
        onVerify(`turnstile-test:${siteKey}`);
      }, 60);
      return () => window.clearTimeout(timer);
    }

    let widgetId: string | undefined;
    const mountWidget = () => {
      if (window.turnstile && containerRef.current) {
        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token: string) => {
            setVerified(true);
            onVerify(token);
          },
          'expired-callback': () => {
            setVerified(false);
            onVerify('');
          },
        });
      }
    };

    if (!window.turnstile) {
      const existing = document.querySelector('script[data-turnstile-api="true"]');
      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.setAttribute('data-turnstile-api', 'true');
        script.onload = mountWidget;
        document.head.appendChild(script);
      } else {
        existing.addEventListener('load', mountWidget, { once: true });
      }
    } else {
      mountWidget();
    }

    return () => {
      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [isTestMode, onVerify, siteKey]);

  return (
    <div data-testid="turnstile-widget" className="space-y-2">
      <div className="flex min-h-[44px] items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs text-[#051638]">
        <div className="flex items-center gap-2 font-bold">
          <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
          <span>Protección anti-bots activa (Cloudflare Turnstile técnico necesario)</span>
        </div>
        <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[10px] font-black text-white">
          {verified ? 'VERIFICADO' : 'VALIDANDO'}
        </span>
      </div>
      {!isTestMode && <div ref={containerRef} />}
    </div>
  );
}
