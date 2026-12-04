import { calculateBusinessDueDate, getTodayLimaIso, PERU_HOLIDAYS_2026_2027 } from '../lib/dates-peru';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type { ReclamacionInput } from '../lib/validators';
import { DEFAULT_SITE_SETTINGS } from './catalogService';

export interface ReclamacionCreatedResult {
  id: string;
  claimCode: string;
  dueDate: string;
  providerName: string;
  providerRuc: string;
  providerAddress: string;
  createdAt: string;
  source: 'supabase' | 'offline-fallback';
}

export interface ReclamacionLookupResult {
  found: boolean;
  invalidFormat?: boolean;
  claimCode?: string;
  status?: 'REGISTRADO' | 'EN_PROCESO' | 'ATENDIDO';
  dueDate?: string;
  claimType?: string;
  itemType?: string;
  itemDescription?: string;
  claimedAmount?: number;
  providerName?: string;
  providerRuc?: string;
  providerAddress?: string;
  consumerName?: string;
  consumerDocType?: string;
  consumerDocMasked?: string;
  consumerAddress?: string;
  consumerPhone?: string;
  consumerEmail?: string;
  isMinor?: boolean;
  guardianName?: string | null;
  incidentDetail?: string;
  consumerRequest?: string;
  providerResponse?: string | null;
  respondedAt?: string | null;
  createdAt?: string;
}

function mapReclamacionError(msg: string): string {
  if (msg.includes('GUARDIAN_REQUIRED_FOR_MINOR_CLAIM')) {
    return 'Debes completar nombre y documento (8-12 dígitos) del padre, madre o apoderado.';
  }
  if (msg.includes('INVALID_GUARDIAN_CONTACT')) {
    return 'El contacto del apoderado debe ser un correo válido o celular Perú de 9 dígitos.';
  }
  if (msg.includes('TURNSTILE_FAILED')) {
    return 'No pudimos verificar Turnstile anti-bots. Recarga e inténtalo nuevamente.';
  }
  return 'No pudimos registrar tu hoja de reclamación en el servidor. Intenta nuevamente.';
}

export async function submitReclamacion(
  input: ReclamacionInput,
  turnstileToken = '',
): Promise<ReclamacionCreatedResult> {
  const useEdge = import.meta.env.VITE_USE_EDGE_FUNCTIONS === 'true';

  if (isSupabaseConfigured && supabase) {
    let data: unknown;
    let error: { message: string } | null;

    if (useEdge && turnstileToken) {
      const res = await supabase.functions.invoke('reclamaciones-create', {
        body: {
          consumerName: input.consumer_name,
          consumerDocType: input.consumer_doc_type,
          consumerDocNumber: input.consumer_doc_number,
          consumerAddress: input.consumer_address,
          consumerPhone: input.consumer_phone,
          consumerEmail: input.consumer_email,
          isMinor: input.is_minor,
          guardianName: input.guardian_name || null,
          guardianDocNumber: input.guardian_doc_number || null,
          guardianContact: input.guardian_contact || null,
          itemType: input.item_type,
          claimedAmount: input.claimed_amount,
          itemDescription: input.item_description,
          claimType: input.claim_type,
          incidentDetail: input.incident_detail,
          consumerRequest: input.consumer_request,
          turnstileToken,
        },
      });
      data = res.data;
      error = res.error ? { message: res.error.message } : null;
    } else {
      const res = await supabase.rpc('submit_reclamacion', {
        p_consumer_name: input.consumer_name,
        p_consumer_doc_type: input.consumer_doc_type,
        p_consumer_doc_number: input.consumer_doc_number,
        p_consumer_address: input.consumer_address,
        p_consumer_phone: input.consumer_phone,
        p_consumer_email: input.consumer_email,
        p_is_minor: input.is_minor,
        p_guardian_name: input.guardian_name || undefined,
        p_guardian_doc_number: input.guardian_doc_number || undefined,
        p_guardian_contact: input.guardian_contact || undefined,
        p_item_type: input.item_type,
        p_claimed_amount: input.claimed_amount,
        p_item_description: input.item_description,
        p_claim_type: input.claim_type,
        p_incident_detail: input.incident_detail,
        p_consumer_request: input.consumer_request,
      });
      data = res.data;
      error = res.error;
    }

    if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error(mapReclamacionError(error?.message || 'RPC_ERROR'));
    }

    const r = data as {
      id: string;
      claim_code: string;
      due_date: string;
      provider_name: string;
      provider_ruc: string;
      provider_address: string;
      created_at: string;
    };

    return {
      id: r.id,
      claimCode: r.claim_code,
      dueDate: r.due_date,
      providerName: r.provider_name,
      providerRuc: r.provider_ruc,
      providerAddress: r.provider_address,
      createdAt: r.created_at,
      source: 'supabase',
    };
  }

  const todayIso = getTodayLimaIso();
  return {
    id: 'offline-' + Date.now(),
    claimCode: `LR-2026-${String(Math.floor(100 + Math.random() * 900)).padStart(6, '0')}`,
    dueDate: calculateBusinessDueDate(todayIso, PERU_HOLIDAYS_2026_2027, 15),
    providerName: DEFAULT_SITE_SETTINGS.legalBusinessName,
    providerRuc: DEFAULT_SITE_SETTINGS.legalRuc,
    providerAddress: DEFAULT_SITE_SETTINGS.legalAddress,
    createdAt: new Date().toISOString(),
    source: 'offline-fallback',
  };
}

export async function lookupReclamacion(claimCode: string, verifier: string): Promise<ReclamacionLookupResult> {
  const cleanCode = claimCode.trim().toUpperCase();
  const cleanVer = verifier.trim();

  if (!/^LR-\d{4}-\d{6}$/.test(cleanCode) || cleanVer.length < 5) {
    return { found: false, invalidFormat: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('lookup_reclamacion', {
      p_claim_code: cleanCode,
      p_verifier: cleanVer,
    });

    if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('Error consultando el estado de tu hoja de reclamación.');
    }

    const r = data as {
      found: boolean;
      claim_code?: string;
      status?: 'REGISTRADO' | 'EN_PROCESO' | 'ATENDIDO';
      due_date?: string;
      claim_type?: string;
      item_type?: string;
      item_description?: string;
      claimed_amount?: number;
      provider_name?: string;
      provider_ruc?: string;
      provider_address?: string;
      consumer_name?: string;
      consumer_doc_type?: string;
      consumer_doc_masked?: string;
      consumer_address?: string;
      consumer_phone?: string;
      consumer_email?: string;
      is_minor?: boolean;
      guardian_name?: string | null;
      incident_detail?: string;
      consumer_request?: string;
      provider_response?: string | null;
      responded_at?: string | null;
      created_at?: string;
    };

    if (!r.found) return { found: false };

    return {
      found: true,
      claimCode: r.claim_code,
      status: r.status,
      dueDate: r.due_date,
      claimType: r.claim_type,
      itemType: r.item_type,
      itemDescription: r.item_description,
      claimedAmount: Number(r.claimed_amount ?? 0),
      providerName: r.provider_name,
      providerRuc: r.provider_ruc,
      providerAddress: r.provider_address,
      consumerName: r.consumer_name,
      consumerDocType: r.consumer_doc_type,
      consumerDocMasked: r.consumer_doc_masked,
      consumerAddress: r.consumer_address,
      consumerPhone: r.consumer_phone,
      consumerEmail: r.consumer_email,
      isMinor: r.is_minor,
      guardianName: r.guardian_name ?? null,
      incidentDetail: r.incident_detail,
      consumerRequest: r.consumer_request,
      providerResponse: r.provider_response ?? null,
      respondedAt: r.responded_at ?? null,
      createdAt: r.created_at,
    };
  }

  return {
    found: true,
    claimCode: cleanCode,
    status: 'REGISTRADO',
    dueDate: calculateBusinessDueDate(getTodayLimaIso(), PERU_HOLIDAYS_2026_2027, 15),
    claimType: 'reclamo',
    itemType: 'servicio',
    itemDescription: 'Servicio Académico Vigotsky',
    claimedAmount: 0,
    providerName: DEFAULT_SITE_SETTINGS.legalBusinessName,
    providerRuc: DEFAULT_SITE_SETTINGS.legalRuc,
    providerAddress: DEFAULT_SITE_SETTINGS.legalAddress,
    consumerName: 'Consumidor Verificado',
    consumerDocType: 'DNI',
    consumerDocMasked: '****0000',
    incidentDetail: 'Registro en proceso de verificación.',
    consumerRequest: 'Atención conforme a plazo legal de 15 días hábiles.',
    providerResponse: null,
    respondedAt: null,
    createdAt: new Date().toISOString(),
  };
}
