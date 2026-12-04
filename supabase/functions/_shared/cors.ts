const ALLOWED_ORIGINS = (
  Deno.env.get('ALLOWED_ORIGINS') ??
  'https://vigotsky.pe,https://www.vigotsky.pe,http://localhost:5173,http://127.0.0.1:4173'
)
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

export function buildCorsHeaders(originHeader: string | null): Record<string, string> {
  const allowedOrigin =
    originHeader && ALLOWED_ORIGINS.includes(originHeader)
      ? originHeader
      : ALLOWED_ORIGINS[0] ?? 'https://vigotsky.pe';

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function jsonResponse(
  payload: unknown,
  status = 200,
  corsHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
