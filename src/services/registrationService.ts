import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type { RegistrationInput } from '../lib/validators';
import { buildRegistrationWaUrl, type WaChannel } from '../lib/whatsapp';

export interface RegistrationSubmitParams {
  idempotencyKey: string;
  input: RegistrationInput;
  courseSlug: string | null;
  campusCode: string;
  fallbackChannel: WaChannel;
  turnstileToken?: string;
  waOverrideByChannel?: Record<WaChannel, string>;
}

export interface RegistrationSubmitResult {
  code: string;
  waUrl: string;
  channel: WaChannel;
  programLabel: string;
  source: 'supabase' | 'offline-fallback';
}

function mapSupabaseRegistrationError(msg: string): string {
  if (msg.includes('GUARDIAN_REQUIRED_FOR_MINOR')) {
    return 'Los datos completos del padre, madre o apoderado son obligatorios para menores de 18 años.';
  }
  if (msg.includes('PRIVACY_CONSENT_REQUIRED')) {
    return 'Debes aceptar la Política de Privacidad (Ley N.° 29733).';
  }
  if (msg.includes('TURNSTILE_FAILED')) {
    return 'La verificación anti-bots expiró. Vuelve a validarla antes de enviar.';
  }
  if (msg.includes('INVALID_CAMPUS')) {
    return 'La sede o modalidad seleccionada no está disponible actualmente.';
  }
  if (msg.includes('COURSE_NOT_FOUND_OR_HIDDEN')) {
    return 'El programa seleccionado no se encuentra disponible para inscripción.';
  }
  if (msg.includes('INVALID_WHATSAPP_PHONE') || msg.includes('INVALID_GUARDIAN_WHATSAPP_PHONE')) {
    return 'Verifica que el número de celular Perú tenga 9 dígitos e inicie en 9.';
  }
  return 'No pudimos registrar tu inscripción en el servidor. Verifica tu conexión e inténtalo nuevamente.';
}

export async function submitRegistration(params: RegistrationSubmitParams): Promise<RegistrationSubmitResult> {
  const { idempotencyKey, input, courseSlug, campusCode, fallbackChannel, turnstileToken, waOverrideByChannel } = params;
  const useEdge = import.meta.env.VITE_USE_EDGE_FUNCTIONS === 'true';

  if (isSupabaseConfigured && supabase) {
    let data: unknown;
    let error: { message: string } | null;

    if (useEdge && turnstileToken) {
      const res = await supabase.functions.invoke('registrations-create', {
        body: {
          idempotencyKey,
          type: input.type,
          courseSlug: courseSlug ?? null,
          campusCode,
          unschArea: input.unsch_area ?? null,
          participantName: input.participant_name,
          dni: input.dni,
          phoneWhatsapp: input.phone_whatsapp,
          ageGroup: input.age_group,
          guardianName: input.guardian_name || null,
          guardianDni: input.guardian_dni || null,
          guardianPhone: input.guardian_phone || null,
          schoolName: input.school_name || null,
          gradeOrLevel: input.grade_or_level || null,
          privacyConsent: true,
          commercialConsent: input.commercial_consent,
          turnstileToken,
        },
      });
      data = res.data;
      error = res.error ? { message: res.error.message } : null;
    } else {
      const res = await supabase.rpc('register_participant', {
        p_idempotency_key: idempotencyKey,
        p_type: input.type,
        p_course_slug: courseSlug ?? undefined,
        p_campus_code: campusCode,
        p_unsch_area: input.unsch_area ?? undefined,
        p_participant_name: input.participant_name,
        p_dni: input.dni,
        p_phone_whatsapp: input.phone_whatsapp,
        p_age_group: input.age_group,
        p_guardian_name: input.guardian_name || undefined,
        p_guardian_dni: input.guardian_dni || undefined,
        p_guardian_phone: input.guardian_phone || undefined,
        p_school_name: input.school_name || undefined,
        p_grade_or_level: input.grade_or_level || undefined,
        p_privacy_consent: true,
        p_commercial_consent: input.commercial_consent,
      });
      data = res.data;
      error = res.error;
    }

    if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error(mapSupabaseRegistrationError(error?.message || 'RPC_ERROR'));
    }

    const res = data as { code: string; wa_target_channel: WaChannel; program_label: string };
    const channel: WaChannel = res.wa_target_channel === 'docentes' ? 'docentes' : 'coar_preu';
    const waUrl = buildRegistrationWaUrl({
      code: res.code,
      type: input.type,
      programLabel: res.program_label || input.program_label,
      modalityCampus: input.modality_campus,
      channel,
      overrideNumber: waOverrideByChannel?.[channel],
    });
    return {
      code: res.code,
      waUrl,
      channel,
      programLabel: res.program_label || input.program_label,
      source: 'supabase',
    };
  }

  // Modo offline exclusivamente cuando Supabase no está configurado (tests unitarios aislados)
  const prefix = input.type === 'olimpiada' ? '#OLI-2027' : input.type === 'simulacro' ? '#SIM-2026' : '#VIG-2026';
  const seq = String(Math.floor(100 + Math.random() * 900)).padStart(4, '0');
  const code = `${prefix}-${seq}`;
  const waUrl = buildRegistrationWaUrl({
    code,
    type: input.type,
    programLabel: input.program_label,
    modalityCampus: input.modality_campus,
    channel: fallbackChannel,
    overrideNumber: waOverrideByChannel?.[fallbackChannel],
  });

  return {
    code,
    waUrl,
    channel: fallbackChannel,
    programLabel: input.program_label,
    source: 'offline-fallback',
  };
}
