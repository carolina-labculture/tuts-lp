import { getFormOptions } from '../../shared/form-options';
import { buildLeadRequestSchema, type LeadFieldName, type LeadResponse, type LeadStatus } from '../../shared/lead-schema';
import { liveAdapter, mockAdapter, type TutsAdapter } from './tuts-adapter';
import { verifyTurnstile } from './turnstile';

export interface Env {
  LEAD_MODE?: string; // 'mock' | 'live'
  TURNSTILE_SECRET?: string;
  TURNSTILE_BYPASS?: string; // 'true' só é aceito em LEAD_MODE=mock
  TURNSTILE_HOSTNAME?: string;
  ALLOWED_ORIGIN?: string; // ex.: https://cadastro.tutsapp.com.br
  TUTS_API_URL?: string;
  TUTS_API_TOKEN?: string;
}

const MAX_BODY = 8 * 1024;
const HTTP: Record<LeadStatus, number> = {
  success: 200,
  duplicate: 409,
  invalid: 422,
  bot_check: 403,
  rate_limited: 429,
  unavailable: 503,
};

function reply(status: LeadStatus, requestId: string, extra: Partial<LeadResponse> = {}, httpOverride?: number): Response {
  const body: LeadResponse = { status, requestId, ...extra };
  return new Response(JSON.stringify(body), {
    status: httpOverride ?? HTTP[status],
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Request-Id': requestId,
    },
  });
}

/** Log mínimo, sem PII (nunca nome, telefone, corpo, token ou cookies). */
function log(requestId: string, event: string, extra: Record<string, string | number> = {}) {
  console.log(JSON.stringify({ requestId, event, ...extra }));
}

export async function handleLead(request: Request, env: Env, deps: { adapter?: TutsAdapter; fetchImpl?: typeof fetch } = {}): Promise<Response> {
  const requestId = crypto.randomUUID();
  const mode = env.LEAD_MODE === 'live' ? 'live' : 'mock';

  if (request.method !== 'POST') {
    const r = reply('invalid', requestId, {}, 405);
    r.headers.set('Allow', 'POST');
    return r;
  }

  // Same-origin: Origin precisa bater com o domínio permitido (CORS não é proteção contra bots).
  const origin = request.headers.get('Origin');
  const selfOrigin = new URL(request.url).origin;
  const allowed = new Set([selfOrigin, ...(env.ALLOWED_ORIGIN ? [env.ALLOWED_ORIGIN] : [])]);
  if (!origin || !allowed.has(origin)) {
    log(requestId, 'origin_rejected');
    return reply('invalid', requestId, {}, 403);
  }

  const ct = request.headers.get('Content-Type') ?? '';
  if (!/^application\/json(;\s*charset=utf-8)?$/i.test(ct.trim())) return reply('invalid', requestId, {}, 415);

  const declared = Number(request.headers.get('Content-Length') ?? '0');
  if (declared > MAX_BODY) return reply('invalid', requestId, {}, 413);
  let raw: string;
  try {
    const buf = await request.arrayBuffer();
    if (buf.byteLength > MAX_BODY) return reply('invalid', requestId, {}, 413);
    raw = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(buf);
  } catch {
    return reply('invalid', requestId, {}, 400);
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return reply('invalid', requestId, {}, 400);
  }

  const options = getFormOptions(mode === 'mock');
  if (!options.tipos.length) {
    log(requestId, 'not_configured', { reason: 'form_options' });
    return reply('unavailable', requestId);
  }

  // Honeypot preenchido: responde como recebido, sem encaminhar (não ensina o bot).
  if (json && typeof json === 'object' && 'website' in json && (json as { website?: unknown }).website !== '') {
    log(requestId, 'honeypot');
    return reply('success', requestId);
  }

  const parsed = buildLeadRequestSchema(options).safeParse(json);
  if (!parsed.success) {
    const fields = new Set<LeadFieldName>();
    let structural = false;
    for (const i of parsed.error.issues) {
      if (i.path[0] === 'fields' && typeof i.path[1] === 'string') fields.add(i.path[1] as LeadFieldName);
      else structural = true;
    }
    log(requestId, 'invalid', { fields: [...fields].join(','), structural: structural ? 1 : 0 });
    return reply('invalid', requestId, fields.size && !structural ? { fields: [...fields] } : {});
  }
  const { fields, utm, turnstileToken } = parsed.data;

  // Turnstile
  const bypass = mode === 'mock' && env.TURNSTILE_BYPASS === 'true';
  if (!bypass) {
    if (!env.TURNSTILE_SECRET) {
      log(requestId, 'not_configured', { reason: 'turnstile_secret' });
      return reply('unavailable', requestId);
    }
    const check = await verifyTurnstile({
      token: turnstileToken,
      secret: env.TURNSTILE_SECRET,
      ip: request.headers.get('CF-Connecting-IP'),
      expectedHostname: env.TURNSTILE_HOSTNAME,
      expectedAction: 'lead',
      fetchImpl: deps.fetchImpl,
    });
    if (!check.ok) {
      log(requestId, 'bot_check_failed', { reason: check.reason ?? 'unknown' });
      return reply(check.reason === 'siteverify_unavailable' ? 'unavailable' : 'bot_check', requestId);
    }
  }

  const adapter = deps.adapter ?? (mode === 'live' ? liveAdapter({ url: env.TUTS_API_URL, token: env.TUTS_API_TOKEN }) : mockAdapter);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const result = await adapter.createLead(
      {
        nome: fields.nome,
        whatsapp: fields.whatsapp,
        cidade: fields.cidade,
        tipo: fields.tipo,
        tipoOutro: fields.tipoOutro || undefined,
        estabelecimento: fields.estabelecimento,
        utm: utm ?? undefined,
      },
      ctrl.signal,
    );
    log(requestId, 'adapter_result', { result, mode });
    if (result === 'created') return reply('success', requestId);
    if (result === 'duplicate') return reply('duplicate', requestId);
    return reply('unavailable', requestId);
  } catch (e) {
    const timeout = (e as Error)?.name === 'AbortError';
    log(requestId, timeout ? 'adapter_timeout' : 'adapter_error', { mode });
    return reply('unavailable', requestId, {}, timeout ? 504 : 503);
  } finally {
    clearTimeout(timer);
  }
}
