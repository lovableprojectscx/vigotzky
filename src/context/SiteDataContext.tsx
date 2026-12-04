import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_PROGRAMS, type ProgramItem } from '../data/catalog';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  DEFAULT_CAMPUSES,
  DEFAULT_SITE_SETTINGS,
  fetchSiteSnapshot,
  type CampusOption,
  type SiteSettingsData,
} from '../services/catalogService';

interface SiteDataContextValue {
  courses: ProgramItem[];
  campuses: CampusOption[];
  settings: SiteSettingsData;
  source: 'supabase' | 'fallback';
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  courses: INITIAL_PROGRAMS,
  campuses: DEFAULT_CAMPUSES,
  settings: DEFAULT_SITE_SETTINGS,
  source: 'fallback',
  loading: false,
  refresh: async () => undefined,
});

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [courses, setCourses] = useState<ProgramItem[]>(INITIAL_PROGRAMS);
  const [campuses, setCampuses] = useState<CampusOption[]>(DEFAULT_CAMPUSES);
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [source, setSource] = useState<'supabase' | 'fallback'>('fallback');
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await fetchSiteSnapshot();
      setCourses(snap.courses);
      setCampuses(snap.campuses);
      setSettings(snap.settings);
      setSource(snap.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SiteDataContext.Provider value={{ courses, campuses, settings, source, loading, refresh }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  return useContext(SiteDataContext);
}
