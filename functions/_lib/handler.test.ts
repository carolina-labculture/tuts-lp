import { describe, expect, it, vi } from 'vitest';
import { handleLead, type Env } from './handler';
import type { TutsAdapter } from './tuts-adapter';

type Body = { status: string; fields?: string[] };
const body = async (r: Response) => (await r.json()) as Body;

const ORIGIN = 'https://lp.exemplo.test';
const env: Env = { LEAD_MODE: 'mock', TURNSTILE_SECRET: 'test-secret', TURNSTILE_HOSTNAME: 'lp.exemplo.test' };

const valid = () => ({
  fields: {
    nome: 'Maria Exemplo',
    whatsapp: '(15) 99999-1234',
    cidade: 'Sorocaba',
    tipo: 'Bar / Lanchonete',
    estabelecimento: 'Bar Fictício',
    aceite: true,
  },
  utm: { utm_source: 'google', utm_campaign: 'teste_lp' },
  turnstileToken: 'tok',
  website: '',
});

function req(body: unknown, init: { method?: string; origin?: string | null; ct?: string; raw?: string } = {}) {
  const headers: Record<string, string> = { 'Content-Type': init.ct ?? 'application/json' };
  if (init.origin !== null) headers.Origin = init.origin ?? ORIGIN;
  return new Request(`${ORIGIN}/api/lead`, {
    method: init.method ?? 'POST',
    headers,
    body: init.method === 'GET' ? undefined : (init.raw ?? JSON.stringify(body)),
  });
}

const siteverify = (payload: Record<string, unknown>, ok = true) =>
  vi.fn(async () => new Response(JSON.stringify(payload), { status: ok ? 200 : 500 })) as unknown as typeof fetch;
const okVerify = siteverify({ success: true, hostname: 'lp.exemplo.test', action: 'lead' });
const adapter = (r: Awaited<ReturnType<TutsAdapter['createLead']>>): TutsAdapter & { calls: number } => {
  const a = { calls: 0, async createLead() { a.calls++; return r; } };
  return a;
};

describe('POST /api/lead', () => {
  it('aceita lead válido e encaminha só depois do Turnstile', async () => {
    const a = adapter('created');
    const res = await handleLead(req(valid()), env, { adapter: a, fetchImpl: okVerify });
    expect(res.status).toBe(200);
    expect((await body(res)).status).toBe('success');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(a.calls).toBe(1);
  });

  it('405 para métodos diferentes de POST', async () => {
    const res = await handleLead(req(null, { method: 'GET' }), env, { fetchImpl: okVerify });
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  it('recusa Origin ausente ou de outro site', async () => {
    expect((await handleLead(req(valid(), { origin: null }), env)).status).toBe(403);
    expect((await handleLead(req(valid(), { origin: 'https://malicioso.test' }), env)).status).toBe(403);
  });

  it('recusa Content-Type errado e corpo grande', async () => {
    expect((await handleLead(req(valid(), { ct: 'text/plain' }), env)).status).toBe(415);
    const big = JSON.stringify({ ...valid(), pad: 'x'.repeat(10_000) });
    expect((await handleLead(req(null, { raw: big }), env)).status).toBe(413);
  });

  it('recusa JSON inválido e campos extras', async () => {
    expect((await handleLead(req(null, { raw: '{"a":' }), env)).status).toBe(400);
    const extra = { ...valid(), admin: true };
    const res = await handleLead(req(extra), env, { fetchImpl: okVerify });
    expect(res.status).toBe(422);
    const extraField = valid() as ReturnType<typeof valid> & { fields: Record<string, unknown> };
    extraField.fields.email = 'x@y.z';
    expect((await handleLead(req(extraField), env, { fetchImpl: okVerify })).status).toBe(422);
  });

  it('valida campos e devolve só os nomes inválidos', async () => {
    const b = valid();
    b.fields.whatsapp = '(00) 11111-1111';
    b.fields.cidade = '<b>';
    b.fields.nome = '<script>alert(1)</script>';
    const res = await handleLead(req(b), env, { fetchImpl: okVerify });
    expect(res.status).toBe(422);
    const data = await body(res);
    expect(data.fields?.sort()).toEqual(['cidade', 'nome', 'whatsapp']);
    expect(JSON.stringify(data)).not.toContain('script');
  });

  it('tipo "Outros" exige o texto; outros tipos não aceitam texto extra', async () => {
    const b = valid() as unknown as { fields: Record<string, unknown> };
    b.fields.tipo = 'Outros';
    let res = await handleLead(req(b), env, { fetchImpl: okVerify, adapter: adapter('created') });
    expect((await body(res)).fields).toEqual(['tipoOutro']);
    b.fields.tipoOutro = 'Bistrô';
    res = await handleLead(req(b), env, { fetchImpl: okVerify, adapter: adapter('created') });
    expect(res.status).toBe(200);
    b.fields.tipo = 'Pub';
    res = await handleLead(req(b), env, { fetchImpl: okVerify, adapter: adapter('created') });
    expect((await body(res)).fields).toEqual(['tipoOutro']);
  });

  it('exige aceite da política', async () => {
    const b = valid() as unknown as { fields: { aceite: boolean } };
    b.fields.aceite = false;
    const res = await handleLead(req(b), env, { fetchImpl: okVerify });
    expect((await body(res)).fields).toEqual(['aceite']);
  });

  it('honeypot preenchido não encaminha', async () => {
    const a = adapter('created');
    const res = await handleLead(req({ ...valid(), website: 'spam' }), env, { adapter: a, fetchImpl: okVerify });
    expect(res.status).toBe(200);
    expect(a.calls).toBe(0);
  });

  it('Turnstile inválido, de outro hostname ou indisponível bloqueia o envio', async () => {
    const a = adapter('created');
    const bad = siteverify({ success: false, 'error-codes': ['timeout-or-duplicate'] });
    expect((await handleLead(req(valid()), env, { adapter: a, fetchImpl: bad })).status).toBe(403);
    const host = siteverify({ success: true, hostname: 'outro.test', action: 'lead' });
    expect((await handleLead(req(valid()), env, { adapter: a, fetchImpl: host })).status).toBe(403);
    const down = vi.fn(async () => {
      throw new Error('down');
    }) as unknown as typeof fetch;
    expect((await handleLead(req(valid()), env, { adapter: a, fetchImpl: down })).status).toBe(503);
    const noToken = { ...valid(), turnstileToken: '' };
    expect((await handleLead(req(noToken), env, { adapter: a, fetchImpl: okVerify })).status).toBe(422);
    expect(a.calls).toBe(0);
  });

  it('sem segredo do Turnstile falha de forma segura', async () => {
    const a = adapter('created');
    const res = await handleLead(req(valid()), { LEAD_MODE: 'mock' }, { adapter: a });
    expect(res.status).toBe(503);
    expect(a.calls).toBe(0);
  });

  it('bypass do Turnstile só vale em modo mock', async () => {
    const a = adapter('created');
    const live = await handleLead(req(valid()), { LEAD_MODE: 'live', TURNSTILE_BYPASS: 'true' }, { adapter: a });
    expect(live.status).toBe(503); // live sem listas oficiais → não configurado
    const mock = await handleLead(req(valid()), { LEAD_MODE: 'mock', TURNSTILE_BYPASS: 'true' }, { adapter: a });
    expect(mock.status).toBe(200);
  });

  it('mapeia duplicidade, falha e timeout do adaptador', async () => {
    expect((await handleLead(req(valid()), env, { adapter: adapter('duplicate'), fetchImpl: okVerify })).status).toBe(409);
    expect((await handleLead(req(valid()), env, { adapter: adapter('failed'), fetchImpl: okVerify })).status).toBe(503);
    const throws: TutsAdapter = {
      async createLead() {
        throw new DOMException('aborted', 'AbortError');
      },
    };
    expect((await handleLead(req(valid()), env, { adapter: throws, fetchImpl: okVerify })).status).toBe(504);
  });

  it('modo live sem contrato nunca declara sucesso', async () => {
    const res = await handleLead(req(valid()), { LEAD_MODE: 'live', TURNSTILE_SECRET: 's' }, { fetchImpl: okVerify });
    expect(res.status).toBe(503);
  });

  it('logs não contêm dados pessoais', async () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    await handleLead(req(valid()), env, { adapter: adapter('created'), fetchImpl: okVerify });
    const out = spy.mock.calls.flat().join(' ');
    spy.mockRestore();
    expect(out).not.toMatch(/Maria|99999|Fictício|tok/);
  });
});
