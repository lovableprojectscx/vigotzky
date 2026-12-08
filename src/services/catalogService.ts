import {
  INITIAL_PROGRAMS,
  type CourseCategory,
  type CourseModality,
  type ProgramItem,
} from '../data/catalog';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type { WaChannel } from '../lib/whatsapp';
import { WA_NUMBERS } from '../lib/whatsapp';

export interface CampusOption {
  id: number;
  code: string;
  label: string;
  modality: CourseModality;
}

export interface SiteSettingsData {
  waDocentes: string;
  waCoarPreu: string;
  classroomUrl: string;
  classroomMode: 'direct' | 'guide';
  legalBusinessName: string;
  legalRuc: string;
  legalAddress: string;
  rnpdpCodes: string;
  claimsNotificationEmail: string;
}

export const DEFAULT_CAMPUSES: CampusOption[] = [
  { id: 1, code: 'presencial-huamanga', label: 'Presencial Sede Huamanga (Jr. 28 de Julio 178)', modality: 'presencial' },
  { id: 2, code: 'virtual-vivo', label: 'Virtual en vivo (Google Classroom + Meet)', modality: 'virtual' },
  { id: 3, code: 'hibrido-huamanga', label: 'Híbrido (Huamanga + Virtual en vivo)', modality: 'hibrido' },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  waDocentes: WA_NUMBERS.docentes,
  waCoarPreu: WA_NUMBERS.coar_preu,
  classroomUrl: 'https://classroom.google.com',
  classroomMode: 'direct',
  legalBusinessName: '[RAZÓN SOCIAL EXACTA DEL TITULAR]',
  legalRuc: '[POR CONFIRMAR]',
  legalAddress: 'Jr. 28 de Julio 178, 2do Piso — Centro Cultural Turístico "San Cristóbal", Ayacucho 05003',
  rnpdpCodes: '[POR COMPLETAR TRAS INSCRIPCIÓN SIPDP]',
  claimsNotificationEmail: 'cevigotsky@gmail.com',
};

const MODALITY_LABELS: Record<CourseModality, string> = {
  presencial: 'Presencial (Sede Huamanga)',
  virtual: 'Virtual en vivo',
  hibrido: 'Híbrido (Presencial Huamanga + Virtual)',
};

const CATEGORY_LABELS: Record<CourseCategory, string> = {
  docentes: 'Docentes MINEDU',
  coar: 'Escolares COAR',
  pre_unsch: 'Pre UNSCH',
  olimpiadas: 'Olimpiadas',
};

function toWebpAsset(url: string | null | undefined, fallback: string): string {
  const target = url || fallback;
  if (target.startsWith('/assets/') && !target.includes('/icons/') && target.endsWith('.png')) {
    return `${target.slice(0, -4)}.webp`;
  }
  return target;
}

const ICON_BY_SLUG: Record<string, string> = Object.fromEntries(INITIAL_PROGRAMS.map((p) => [p.slug, p.iconUrl]));
const CERT_BY_SLUG: Record<string, string> = Object.fromEntries(INITIAL_PROGRAMS.map((p) => [p.slug, p.certLabel]));

export interface SiteSnapshot {
  courses: ProgramItem[];
  campuses: CampusOption[];
  settings: SiteSettingsData;
  source: 'supabase' | 'fallback';
}

export async function fetchSiteSnapshot(): Promise<SiteSnapshot> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      courses: INITIAL_PROGRAMS,
      campuses: DEFAULT_CAMPUSES,
      settings: DEFAULT_SITE_SETTINGS,
      source: 'fallback',
    };
  }

  try {
    const [coursesRes, modulesRes, campusesRes, settingsRes] = await Promise.all([
      supabase
        .from('courses')
        .select('*')
        .eq('status', 'published')
        .order('sort_order', { ascending: true }),
      supabase
        .from('course_modules')
        .select('*')
        .order('module_order', { ascending: true }),
      supabase
        .from('campuses')
        .select('id, code, label, modality')
        .eq('is_active', true)
        .order('id', { ascending: true }),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (coursesRes.error || !coursesRes.data || coursesRes.data.length === 0) {
      throw new Error(coursesRes.error?.message || 'Empty courses result');
    }

    const modulesByCourse = new Map<string, Array<{ title: string; hours: number; topics: string }>>();
    for (const mod of modulesRes.data ?? []) {
      const list = modulesByCourse.get(mod.course_id) ?? [];
      list.push({ title: mod.title, hours: mod.hours, topics: mod.topics });
      modulesByCourse.set(mod.course_id, list);
    }

    const courses: ProgramItem[] = coursesRes.data.map((row) => {
      const category = row.category_code as CourseCategory;
      const modality = row.modality as CourseModality;
      const waChannel = row.wa_channel as WaChannel;
      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        category,
        categoryLabel: CATEGORY_LABELS[category] ?? row.category_code,
        shortSummary: row.short_summary,
        bannerUrl: toWebpAsset(row.banner_url, '/assets/cursos/curso_banner_nombramiento.webp'),
        iconUrl: ICON_BY_SLUG[row.slug] || '/assets/icons/vigotsky_icon_nombramiento.png',
        modality,
        modalityLabel: MODALITY_LABELS[modality] ?? row.modality,
        hours: row.hours,
        startDateLabel: row.start_date_label,
        scheduleLabel: row.schedule_label,
        investmentAmount: Number(row.investment_amount),
        investmentLabel: row.investment_label,
        promoLabel: row.promo_label ?? undefined,
        certType: row.cert_type as 'privada' | 'convenio_ayni',
        certLabel:
          row.cert_type === 'convenio_ayni' && row.cert_entity
            ? `Certificación oficial a nombre de la ${row.cert_entity} (${row.hours}h)`
            : CERT_BY_SLUG[row.slug] || `Constancia privada Vigotsky (${row.hours}h)`,
        waChannel,
        isFeatured: row.is_featured,
        modules: modulesByCourse.get(row.id) ?? [],
      };
    });

    const campuses: CampusOption[] =
      campusesRes.data && campusesRes.data.length > 0
        ? campusesRes.data.map((c) => ({
            id: c.id,
            code: c.code,
            label: c.label,
            modality: c.modality as CourseModality,
          }))
        : DEFAULT_CAMPUSES;

    const s = settingsRes.data;
    const settings: SiteSettingsData = s
      ? {
          waDocentes: s.wa_docentes,
          waCoarPreu: s.wa_coar_preu,
          classroomUrl: s.classroom_url,
          classroomMode: (s.classroom_mode as 'direct' | 'guide') || 'direct',
          legalBusinessName: s.legal_business_name,
          legalRuc: s.legal_ruc,
          legalAddress: s.legal_address,
          rnpdpCodes: s.rnpdp_codes,
          claimsNotificationEmail: s.claims_notification_email,
        }
      : DEFAULT_SITE_SETTINGS;

    return { courses, campuses, settings, source: 'supabase' };
  } catch {
    return {
      courses: INITIAL_PROGRAMS,
      campuses: DEFAULT_CAMPUSES,
      settings: DEFAULT_SITE_SETTINGS,
      source: 'fallback',
    };
  }
}
