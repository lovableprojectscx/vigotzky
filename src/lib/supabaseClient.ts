import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes('your-project.supabase.co'),
);

export const supabase: SupabaseClient<Database> | null =
  isSupabaseConfigured && url && anonKey ? createClient<Database>(url, anonKey) : null;
