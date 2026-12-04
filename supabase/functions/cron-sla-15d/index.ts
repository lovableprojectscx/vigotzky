import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { buildCorsHeaders, jsonResponse } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Fail-closed: si CRON_SECRET no está configurado o no coincide, rechaza con 401
  const cronSecret = Deno.env.get('CRON_SECRET');
  const authHeader = req.headers.get('authorization') ?? '';
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return jsonResponse({ error: 'UNAUTHORIZED' }, 401, corsHeaders);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // Calcula hoy + 3 días calendario como umbral preventivo dentro de los 15 días hábiles INDECOPI.
  const today = new Date();
  const limitDate = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const { data: pendingClaims, error } = await adminClient
    .from('reclamaciones')
    .select('id, claim_code, claim_type, due_date, status')
    .in('status', ['REGISTRADO', 'EN_PROCESO'])
    .lte('due_date', limitDate)
    .order('due_date', { ascending: true });

  if (error) {
    return jsonResponse({ error: error.message }, 500, corsHeaders);
  }

  const resendKey = Deno.env.get('RESEND_API_KEY');
  const directorEmail = Deno.env.get('DIRECTOR_ALERT_EMAIL');
  if (resendKey && directorEmail && pendingClaims && pendingClaims.length > 0) {
    const lines = pendingClaims.map(
      (c) => `- ${c.claim_code} (${c.claim_type.toUpperCase()} · ${c.status}) vence ${c.due_date}`,
    );
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: Deno.env.get('MAIL_FROM') ?? 'Alertas SLA Vigotsky <no-reply@vigotsky.pe>',
        to: [directorEmail],
        subject: `[SLA Libro INDECOPI] ${pendingClaims.length} caso(s) por atender`,
        text: `Casos con vencimiento próximo (<= ${limitDate}):\n\n${lines.join('\n')}`,
      }),
    }).catch(() => undefined);

    await adminClient.from('reclamacion_audit_logs').insert(
      pendingClaims.map((c) => ({
        reclamacion_id: c.id,
        event_type: 'SLA_REMINDER',
        actor: 'cron_sla_15d',
        metadata: { due_date: c.due_date, status: c.status },
      })),
    );
  }

  return jsonResponse(
    {
      checkedAt: today.toISOString(),
      thresholdDate: limitDate,
      urgentCount: pendingClaims?.length ?? 0,
      claims: pendingClaims ?? [],
    },
    200,
    corsHeaders,
  );
});
