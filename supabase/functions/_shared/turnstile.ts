interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string | null,
): Promise<{ ok: boolean; errors: string[] }> {
  const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
  const allowSandbox = Deno.env.get('ALLOW_TURNSTILE_SANDBOX') === 'true';

  if (!secret) {
    if (
      allowSandbox &&
      (token.startsWith('turnstile-test:') ||
        token.startsWith('turnstile-sandbox-') ||
        token === 'XXXX.DUMMY.TOKEN.XXXX')
    ) {
      return { ok: true, errors: [] };
    }
    return { ok: false, errors: ['missing-turnstile-secret'] };
  }

  const body = new URLSearchParams();
  body.set('secret', secret);
  body.set('response', token);
  if (remoteIp) {
    body.set('remoteip', remoteIp);
  }

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) {
    return { ok: false, errors: [`http-${response.status}`] };
  }

  const data = (await response.json()) as TurnstileVerifyResponse;
  return {
    ok: Boolean(data.success),
    errors: data['error-codes'] ?? [],
  };
}
