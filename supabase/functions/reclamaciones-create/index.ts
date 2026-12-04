import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { buildCorsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifyTurnstileToken } from '../_shared/turnstile.ts';

interface ReclamacionPayload {
  consumerName: string;
  consumerDocType: 'DNI' | 'CE';
  consumerDocNumber: string;
  consumerAddress: string;
  consumerPhone: string;
  consumerEmail: string;
  isMinor: boolean;
  guardianName?: string | null;
  guardianDocNumber?: string | null;
  guardianContact?: string | null;
  itemType: 'producto' | 'servicio';
  claimedAmount?: number | null;
  itemDescription: string;
  claimType: 'reclamo' | 'queja';
  incidentDetail: string;
  consumerRequest: string;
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
    const body = (await req.json()) as ReclamacionPayload;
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

    const { data, error } = await adminClient.rpc('submit_reclamacion', {
      p_consumer_name: body.consumerName,
      p_consumer_doc_type: body.consumerDocType,
      p_consumer_doc_number: body.consumerDocNumber,
      p_consumer_address: body.consumerAddress,
      p_consumer_phone: body.consumerPhone,
      p_consumer_email: body.consumerEmail,
      p_is_minor: Boolean(body.isMinor),
      p_guardian_name: body.guardianName ?? null,
      p_guardian_doc_number: body.guardianDocNumber ?? null,
      p_guardian_contact: body.guardianContact ?? null,
      p_item_type: body.itemType,
      p_claimed_amount: body.claimedAmount ?? 0,
      p_item_description: body.itemDescription,
      p_claim_type: body.claimType,
      p_incident_detail: body.incidentDetail,
      p_consumer_request: body.consumerRequest,
    });

    if (error) {
      return jsonResponse({ error: error.message }, 400, corsHeaders);
    }

    // Notificación opcional vía Resend cuando RESEND_API_KEY está configurada en producción.
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const claimRow = Array.isArray(data) ? data[0] : data;
    if (resendKey && claimRow?.claim_code) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: Deno.env.get('MAIL_FROM') ?? 'Vigotsky Libro Virtual <no-reply@vigotsky.pe>',
          to: [body.consumerEmail],
          subject: `Constancia Libro de Reclamaciones ${claimRow.claim_code}`,
          text: `Registramos su ${body.claimType} con código ${claimRow.claim_code}. Fecha límite de respuesta (15 días hábiles): ${claimRow.due_date}.`,
        }),
      }).catch(() => undefined);
    }

    return jsonResponse(claimRow, 201, corsHeaders);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'INTERNAL_ERROR' },
      500,
      corsHeaders,
    );
  }
});
