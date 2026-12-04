import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface ConsentState {
  decided: boolean;
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string | null;
}

interface CookieConsentContextValue {
  consent: ConsentState;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (analytics: boolean, marketing: boolean) => void;
  trackEvent: (eventName: string, payload?: Record<string, string | number | boolean>) => void;
}

const COOKIE_NAME = 'vigotsky_consent';
const DEFAULT_STATE: ConsentState = {
  decided: false,
  essential: true,
  analytics: false,
  marketing: false,
  updatedAt: null,
};

function readCookieConsent(): ConsentState {
  if (typeof document === 'undefined') return DEFAULT_STATE;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
  if (!match) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as Partial<ConsentState>;
    return {
      decided: Boolean(parsed.decided),
      essential: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function writeCookieConsent(state: ConsentState): void {
  if (typeof document === 'undefined') return;
  const val = encodeURIComponent(JSON.stringify(state));
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${val}; Path=/; Max-Age=15552000; SameSite=Lax${secure}`;
}

function expireCookie(name: string): void {
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const rootDomain = host.endsWith('vigotsky.pe') ? '; domain=.vigotsky.pe' : '';
  document.cookie = `${name}=; Path=/; Max-Age=0`;
  if (rootDomain) {
    document.cookie = `${name}=; Path=/; Max-Age=0${rootDomain}`;
  }
}

function clearTrackerCookies(clearAnalytics = true, clearMarketing = true): void {
  if (typeof document === 'undefined') return;
  const existingNames = document.cookie
    .split(';')
    .map((c) => c.trim().split('=')[0])
    .filter(Boolean);

  if (clearAnalytics) {
    expireCookie('_ga');
    expireCookie('_gid');
    for (const cName of existingNames) {
      if (cName.startsWith('_ga_')) expireCookie(cName);
    }
    const gaId = import.meta.env.VITE_GA4_ID as string | undefined;
    if (gaId && typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = true;
    }
    window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  }

  if (clearMarketing) {
    expireCookie('_fbp');
    expireCookie('_fbc');
    window.fbq?.('consent', 'revoke');
    window.gtag?.('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }
}

declare global {
  interface Window {
    __vigotskyTrackedEvents?: Array<{ event: string; category: 'analytics' | 'marketing'; payload?: Record<string, unknown> }>;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

function loadAnalyticsIfAllowed(analytics: boolean, marketing: boolean) {
  if (typeof document === 'undefined' || import.meta.env.MODE === 'test') return;
  const gaId = import.meta.env.VITE_GA4_ID as string | undefined;
  if (analytics && gaId) {
    (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = false;
    if (!document.querySelector('script[data-vigotsky-ga4="true"]')) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      window.gtag('config', gaId, { anonymize_ip: true });
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      s.setAttribute('data-vigotsky-ga4', 'true');
      document.head.appendChild(s);
    } else {
      window.gtag?.('consent', 'update', { analytics_storage: 'granted' });
    }
  }

  const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined;
  if (marketing && pixelId) {
    if (!document.querySelector('script[data-vigotsky-fbq="true"]')) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      s.setAttribute('data-vigotsky-fbq', 'true');
      s.onload = () => {
        // Verifica nuevamente consentimiento vigente al completar la descarga asíncrona
        if (!readCookieConsent().marketing) return;
        window.fbq?.('consent', 'grant');
        window.fbq?.('init', pixelId);
        window.fbq?.('track', 'PageView');
      };
      document.head.appendChild(s);
    } else {
      window.fbq?.('consent', 'grant');
    }
  }
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(() => readCookieConsent());
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!consent.decided) return;
    if (!consent.analytics || !consent.marketing) {
      clearTrackerCookies(!consent.analytics, !consent.marketing);
    }
    if (consent.analytics || consent.marketing) {
      loadAnalyticsIfAllowed(consent.analytics, consent.marketing);
    }
  }, [consent]);

  const persist = useCallback((analytics: boolean, marketing: boolean) => {
    const next: ConsentState = {
      decided: true,
      essential: true,
      analytics,
      marketing,
      updatedAt: new Date().toISOString(),
    };
    writeCookieConsent(next);
    if (!analytics || !marketing) {
      clearTrackerCookies(!analytics, !marketing);
    }
    setConsent(next);
    setIsModalOpen(false);
  }, []);

  const acceptAll = useCallback(() => persist(true, true), [persist]);
  const rejectNonEssential = useCallback(() => persist(false, false), [persist]);
  const savePreferences = useCallback((analytics: boolean, marketing: boolean) => persist(analytics, marketing), [persist]);

  const trackEvent = useCallback(
    (eventName: string, payload?: Record<string, string | number | boolean>) => {
      if (typeof window === 'undefined') return;
      if (!consent.analytics && !consent.marketing) return;
      window.__vigotskyTrackedEvents = window.__vigotskyTrackedEvents || [];
      window.__vigotskyTrackedEvents.push({
        event: eventName,
        category: consent.marketing ? 'marketing' : 'analytics',
        payload,
      });
      if (consent.analytics && window.gtag) {
        window.gtag('event', eventName, payload);
      }
      if (consent.marketing && window.fbq) {
        window.fbq('trackCustom', eventName, payload);
      }
    },
    [consent.analytics, consent.marketing]
  );

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        isModalOpen,
        openModal: () => setIsModalOpen(true),
        closeModal: () => setIsModalOpen(false),
        acceptAll,
        rejectNonEssential,
        savePreferences,
        trackEvent,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) throw new Error('useCookieConsent debe usarse dentro de CookieConsentProvider');
  return ctx;
}
