/** Validação server-side do Turnstile (Siteverify). */
export type TurnstileCheck = { ok: boolean; reason?: string };

export async function verifyTurnstile(opts: {
  token: string;
  secret: string;
  ip?: string | null;
  expectedHostname?: string;
  expectedAction?: string;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileCheck> {
  const f = opts.fetchImpl ?? fetch;
  const body = new FormData();
  body.append('secret', opts.secret);
  body.append('response', opts.token);
  if (opts.ip) body.append('remoteip', opts.ip);
  body.append('idempotency_key', crypto.randomUUID());
  try {
    const res = await f('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { ok: false, reason: 'siteverify_http' };
    const data = (await res.json()) as { success?: boolean; hostname?: string; action?: string; 'error-codes'?: string[] };
    if (!data.success) return { ok: false, reason: (data['error-codes'] ?? ['invalid']).join(',') };
    if (opts.expectedHostname && data.hostname !== opts.expectedHostname) return { ok: false, reason: 'hostname' };
    if (opts.expectedAction && data.action !== opts.expectedAction) return { ok: false, reason: 'action' };
    return { ok: true };
  } catch {
    return { ok: false, reason: 'siteverify_unavailable' };
  }
}
