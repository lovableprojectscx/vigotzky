import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { buildCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifyTurnstileToken } from '../_shared/turnstile.ts';

interface RegistrationPayload {
  idempotencyKey: string;
  type: 'ciclo' | 'olimpiada' | 'simulacro';
  courseSlug?: string | null;
  campusCode: string;
  unschArea?: 'I' | 'II' | 'III' | null;
  participantName: string;
  dni: string;
  phoneWhatsapp: string;
  ageGroup: '<14' | '14-17' | '18+';
  guardianName?: string | null;
  guardianDni?: string | null;
  guardianPhone?: string | null;
  schoolName?: string | null;
  gradeOrLevel?: string | null;
  privacyConsent: boolean;
  commercialConsent?: boolean;
  turnstileToken: string;
}

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'METHOD_NOT_ALLOWED' }, 405, corsHeaders);
  }

  try {
    const body = (await req.json()) as RegistrationPayload;
    if (!body.privacyConsent) {
      return jsonResponse({ error: 'PRIVACY_CONSENT_REQUIRED' }, 400, corsHeaders);
    }

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null;
    const turnstile = await verifyTurnstileToken(body.turnstileToken ?? '', clientIp);
    if (!turnstile.ok) {
      return jsonResponse(
        { error: 'TURNSTILE_FAILED', details: turnstile.errors },
        403,
        corsHeaders,
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data, error } = await adminClient.rpc('register_participant', {
      p_idempotency_key: body.idempotencyKey,
      p_type: body.type,
      p_course_slug: body.courseSlug ?? null,
      p_campus_code: body.campusCode,
      p_unsch_area: body.unschArea ?? null,
      p_participant_name: body.participantName,
      p_dni: body.dni,
      p_phone_whatsapp: body.phoneWhatsapp,
      p_age_group: body.ageGroup,
      p_guardian_name: body.guardianName ?? null,
      p_guardian_dni: body.guardianDni ?? null,
      p_guardian_phone: body.guardianPhone ?? null,
      p_school_name: body.schoolName ?? null,
      p_grade_or_level: body.gradeOrLevel ?? null,
      p_privacy_consent: body.privacyConsent,
      p_commercial_consent: Boolean(body.commercialConsent),
    });

    if (error) {
      const msg = error.message;
      const isBadRequest =
        msg.includes('INVALID_') ||
        msg.includes('GUARDIAN_REQUIRED_FOR_MINOR') ||
        msg.includes('PRIVACY_CONSENT_REQUIRED') ||
        msg.includes('COURSE_NOT_FOUND_OR_HIDDEN');
      return jsonResponse({ error: msg }, isBadRequest ? 400 : 500, corsHeaders);
    }

    return jsonResponse(data, 201, corsHeaders);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'INTERNAL_ERROR' },
      500,
      corsHeaders,
    );
  }
});
