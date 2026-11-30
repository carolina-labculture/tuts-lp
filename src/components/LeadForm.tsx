import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import chevron from '../assets/icons/icon-chevron.svg';
import arrowRight from '../assets/icons/arrow-right.svg';
import iconCheck from '../assets/icons/icon-check.svg';
import { getFormOptions } from '../../shared/form-options';
import {
  FIELD_MESSAGES,
  validateFields,
  type LeadFieldName,
  type LeadResponse,
  type LeadStatus,
} from '../../shared/lead-rules';
import { LEGAL_LINKS, WHATSAPP_URL } from '../content/site';
import { maskPhone } from '../lib/phone';
import { track } from '../lib/track';
import { loadTurnstile } from '../lib/turnstile';
import { captureUtm } from '../lib/utm';
import { cx, MaybeLink } from './ui';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '';
const OPTIONS = getFormOptions(USE_MOCKS);
const TIMEOUT_MS = 15000;
/** Prévia estática (sem servidor): simula as respostas da função com os mesmos gatilhos do mock. */
const DEMO = import.meta.env.VITE_DEMO === 'true';

async function demoFetch(body: string): Promise<Response> {
  const est = String((JSON.parse(body) as { fields?: { estabelecimento?: string } }).fields?.estabelecimento ?? '').toLowerCase();
  await new Promise((r) => setTimeout(r, 900));
  const json = (status: LeadStatus, http: number) =>
    new Response(JSON.stringify({ status, requestId: 'demo' }), { status: http, headers: { 'Content-Type': 'application/json' } });
  if (est.includes('teste timeout')) await new Promise((r) => setTimeout(r, TIMEOUT_MS + 1000));
  if (est.includes('teste duplicado')) return json('duplicate', 409);
  if (est.includes('teste falha')) return json('unavailable', 503);
  return json('success', 200);
}

type Values = { nome: string; whatsapp: string; cidade: string; tipo: string; estabelecimento: string; aceite: boolean };
const EMPTY: Values = { nome: '', whatsapp: '', cidade: '', tipo: '', estabelecimento: '', aceite: false };
type Phase = 'idle' | 'submitting' | 'success';
type SubmitError = Exclude<LeadStatus, 'success'> | 'network' | 'timeout';

const ERROR_TEXT: Record<SubmitError, string> = {
  invalid: 'Alguns dados não passaram na validação. Confira os campos destacados e tente de novo.',
  duplicate: 'Já recebemos um pré-cadastro com esse WhatsApp. Nosso time vai falar com você. Se preferir, chame a gente no WhatsApp.',
  bot_check: 'Não conseguimos confirmar a verificação de segurança. Aguarde alguns segundos e tente de novo.',
  rate_limited: 'Muitas tentativas em pouco tempo. Espere um minuto e tente de novo.',
  unavailable: 'Nosso cadastro está instável agora. Seus dados continuam aqui: tente de novo em instantes ou fale com a gente no WhatsApp.',
  network: 'Parece que a conexão caiu. Seus dados continuam aqui: confira a internet e tente de novo.',
  timeout: 'O envio demorou mais que o esperado. Seus dados continuam aqui: tente de novo em instantes.',
};

function validate(v: Values): Partial<Record<LeadFieldName, string>> {
  const errs: Partial<Record<LeadFieldName, string>> = {};
  for (const k of validateFields(v, OPTIONS)) errs[k] = FIELD_MESSAGES[k];
  return errs;
}

function Field({
  id,
  label,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx('flex min-w-0 flex-col gap-2', className)}>
      <label htmlFor={id} className="text-[14px] font-semibold leading-[1.2] text-text-primary">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-erro`} className="flex items-start gap-1.5 text-[14px] font-semibold leading-[1.35] text-[#B3006B]">
          <span aria-hidden="true">!</span>
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  'h-12 w-full rounded-pill border-[1.5px] bg-surface-white px-4 text-[17px] leading-[1.55] text-text-primary placeholder:text-text-secondary transition-[border-color,box-shadow] focus:outline-none focus-visible:outline-none focus:shadow-[0_0_0_3px_rgba(230,58,166,0.35)] disabled:cursor-not-allowed disabled:opacity-60';

export function LeadForm({ title }: { title?: string } = {}) {
  const uid = useId();
  const ids = {
    nome: `${uid}-nome`,
    whatsapp: `${uid}-whatsapp`,
    cidade: `${uid}-cidade`,
    tipo: `${uid}-tipo`,
    estabelecimento: `${uid}-estab`,
    aceite: `${uid}-aceite`,
  };
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<LeadFieldName, string>>>({});
  const [phase, setPhase] = useState<Phase>('idle');
  const [submitError, setSubmitError] = useState<SubmitError | null>(null);
  const [token, setToken] = useState('');
  const started = useRef(false);
  const leadSent = useRef(false);
  const inFlight = useRef(false);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    captureUtm();
  }, []);

  // Turnstile: só carrega depois da primeira interação com o formulário.
  const ensureTurnstile = () => {
    if (!SITE_KEY || widgetId.current || !widget.current) return;
    loadTurnstile()
      .then(() => {
        if (!window.turnstile || !widget.current || widgetId.current) return;
        widgetId.current = window.turnstile.render(widget.current, {
          sitekey: SITE_KEY,
          action: 'lead',
          size: 'flexible',
          appearance: 'interaction-only',
          language: 'pt-br',
          callback: (t: string) => setToken(t),
          'expired-callback': () => setToken(''),
          'error-callback': () => setToken(''),
        });
      })
      .catch(() => {
        /* tratado no envio (bot_check) */
      });
  };

  const onFirstInteraction = () => {
    if (!started.current) {
      started.current = true;
      track({ event: 'form_start', form_id: 'pre_cadastro' });
    }
    ensureTurnstile();
  };

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    if (errors[k as LeadFieldName]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[k as LeadFieldName];
        return next;
      });
    }
  };

  const blurValidate = (k: LeadFieldName) => {
    const all = validate(values);
    const msg = all[k];
    const raw = values[k];
    if (msg && (typeof raw === 'string' ? raw.length > 0 : false)) setErrors((p) => ({ ...p, [k]: msg }));
  };

  const focusFirstError = (errs: Partial<Record<LeadFieldName, string>>) => {
    const order: LeadFieldName[] = ['nome', 'whatsapp', 'cidade', 'tipo', 'estabelecimento', 'aceite'];
    const first = order.find((k) => errs[k]);
    if (first) document.getElementById(ids[first])?.focus();
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current || phase === 'success') return; // evita envio simultâneo
    onFirstInteraction();
    track({ event: 'form_submit_attempt', form_id: 'pre_cadastro' });
    setSubmitError(null);

    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      track({ event: 'form_error', form_id: 'pre_cadastro', error_type: 'validation' });
      focusFirstError(errs);
      return;
    }

    const honeypot = (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
    const turnstileToken = SITE_KEY ? token : USE_MOCKS ? 'dev-mock-token' : '';
    if (!turnstileToken) {
      setSubmitError('bot_check');
      track({ event: 'form_error', form_id: 'pre_cadastro', error_type: 'bot_check' });
      return;
    }

    inFlight.current = true;
    setPhase('submitting');
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    let result: SubmitError | 'success';
    let invalidFields: LeadFieldName[] = [];
    try {
      const payload = JSON.stringify({ fields: values, utm: captureUtm(), turnstileToken, website: honeypot });
      const res = DEMO
        ? await Promise.race([
            demoFetch(payload),
            new Promise<never>((_, reject) =>
              ctrl.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))),
            ),
          ])
        : await fetch('/api/lead', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            credentials: 'same-origin',
            signal: ctrl.signal,
            body: payload,
          });
      let data: Partial<LeadResponse> = {};
      try {
        data = (await res.json()) as Partial<LeadResponse>;
      } catch {
        data = {};
      }
      const known: LeadStatus[] = ['success', 'duplicate', 'invalid', 'bot_check', 'rate_limited', 'unavailable'];
      const status = known.includes(data.status as LeadStatus) ? (data.status as LeadStatus) : 'unavailable';
      // Sucesso só com confirmação real: HTTP 2xx E status "success".
      result = res.ok && status === 'success' ? 'success' : status === 'success' ? 'unavailable' : status;
      if (status === 'invalid' && Array.isArray(data.fields)) invalidFields = data.fields;
    } catch (err) {
      result = (err as Error)?.name === 'AbortError' ? 'timeout' : 'network';
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
    }

    if (result === 'success') {
      if (!leadSent.current) {
        leadSent.current = true;
        track({ event: 'generate_lead', form_id: 'pre_cadastro' });
      }
      setPhase('success');
      setValues(EMPTY); // não manter dados pessoais depois do sucesso
      return;
    }

    setPhase('idle');
    setSubmitError(result);
    track({ event: 'form_error', form_id: 'pre_cadastro', error_type: result });
    if (invalidFields.length) {
      const fe: Partial<Record<LeadFieldName, string>> = {};
      invalidFields.forEach((f) => {
        if (f in FIELD_MESSAGES) fe[f] = FIELD_MESSAGES[f];
      });
      setErrors(fe);
    }
    // token do Turnstile é de uso único
    setToken('');
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    statusRef.current?.focus();
  }

  useEffect(() => {
    if (phase === 'success') successRef.current?.focus();
  }, [phase]);

  if (phase === 'success') {
    return (
      <div className="flex flex-col items-start gap-4 py-2" role="status">
        <span className="flex size-14 items-center justify-center rounded-full border-2 border-brand-black bg-brand-yellow">
          <img src={iconCheck} alt="" width={20} height={20} className="size-6 invert" />
        </span>
        <h3 ref={successRef} tabIndex={-1} className="text-[22px] font-bold leading-[1.25] tracking-[-0.5px] focus:outline-none md:text-[26px]">
          Pronto! Recebemos seus dados.
        </h3>
        <p className="text-[17px] leading-[1.55] text-text-secondary">
          Nosso time vai entrar em contato pelo WhatsApp para os próximos passos do cadastro do seu espaço.
        </p>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track({ event: 'whatsapp_click', section: 'form_sucesso' })}
          className="text-[15px] font-semibold text-text-primary underline underline-offset-4 hover:text-brand-pink"
        >
          Quer adiantar? Fale com a gente no WhatsApp
        </a>
      </div>
    );
  }

  const submitting = phase === 'submitting';
  const describedBy = (k: LeadFieldName) => (errors[k] ? `${ids[k]}-erro` : undefined);
  const border = (k: LeadFieldName) => (errors[k] ? 'border-[#B3006B] border-2' : 'border-brand-black');

  return (
    <>
    {title && (
      <h3 className="mb-[18px] text-[22px] font-bold leading-[1.25] tracking-[-0.5px] text-text-primary lg:text-[26px]">{title}</h3>
    )}
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      onFocus={onFirstInteraction}
      aria-busy={submitting}
      aria-describedby={`${uid}-dica`}
      className="flex flex-col gap-[18px]"
    >
      <fieldset disabled={submitting} className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        <legend className="sr-only">Dados para pré-cadastro</legend>
        <Field id={ids.nome} label="Nome do responsável" error={errors.nome} className="md:col-span-2">
          <input
            id={ids.nome}
            name="nome"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            maxLength={80}
            required
            placeholder="Seu nome"
            value={values.nome}
            onChange={(e) => set('nome', e.target.value)}
            onBlur={() => blurValidate('nome')}
            aria-invalid={!!errors.nome}
            aria-describedby={describedBy('nome')}
            className={cx(inputBase, border('nome'))}
          />
        </Field>
        <Field id={ids.whatsapp} label="WhatsApp" error={errors.whatsapp}>
          <input
            id={ids.whatsapp}
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            maxLength={16}
            required
            placeholder="(15) 99999-9999"
            value={values.whatsapp}
            onChange={(e) => set('whatsapp', maskPhone(e.target.value))}
            onBlur={() => blurValidate('whatsapp')}
            aria-invalid={!!errors.whatsapp}
            aria-describedby={describedBy('whatsapp')}
            className={cx(inputBase, border('whatsapp'))}
          />
        </Field>
        <Field id={ids.cidade} label="Cidade" error={errors.cidade}>
          <Select
            id={ids.cidade}
            name="cidade"
            placeholder="Selecione"
            options={OPTIONS.cidades}
            value={values.cidade}
            onChange={(v) => set('cidade', v)}
            invalid={!!errors.cidade}
            describedBy={describedBy('cidade')}
            borderClass={border('cidade')}
          />
        </Field>
        <Field id={ids.tipo} label="Tipo de estabelecimento" error={errors.tipo} className="order-1 md:order-none md:col-span-2">
          <Select
            id={ids.tipo}
            name="tipo"
            placeholder="Bar, restaurante, café…"
            options={OPTIONS.tipos}
            value={values.tipo}
            onChange={(v) => set('tipo', v)}
            invalid={!!errors.tipo}
            describedBy={describedBy('tipo')}
            borderClass={border('tipo')}
          />
        </Field>
        <Field id={ids.estabelecimento} label="Nome do estabelecimento" error={errors.estabelecimento} className="md:col-span-2">
          <input
            id={ids.estabelecimento}
            name="estabelecimento"
            type="text"
            autoComplete="organization"
            maxLength={100}
            required
            placeholder="Ex.: Bar do Centro"
            value={values.estabelecimento}
            onChange={(e) => set('estabelecimento', e.target.value)}
            onBlur={() => blurValidate('estabelecimento')}
            aria-invalid={!!errors.estabelecimento}
            aria-describedby={describedBy('estabelecimento')}
            className={cx(inputBase, border('estabelecimento'))}
          />
        </Field>
        {/* Honeypot: invisível para pessoas, fora da ordem de foco e ignorado por leitores de tela. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${uid}-website`}>Não preencha este campo</label>
          <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>
        <div className="order-2 flex flex-col gap-2 md:order-none md:col-span-2">
          <div className="flex items-start gap-3">
            <input
              id={ids.aceite}
              name="aceite"
              type="checkbox"
              required
              checked={values.aceite}
              onChange={(e) => set('aceite', e.target.checked)}
              aria-invalid={!!errors.aceite}
              aria-describedby={describedBy('aceite')}
              className={cx(
                'mt-[3px] size-5 shrink-0 cursor-pointer appearance-none rounded-[5px] border-[1.5px] bg-surface-white bg-center bg-no-repeat checked:border-brand-black checked:bg-brand-black',
                errors.aceite ? 'border-2 border-[#B3006B]' : 'border-brand-black',
                'checked:bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20viewBox%3D%270%200%2020%2020%27%3E%3Cpath%20d%3D%27M5%2010.5l3%203%207-7%27%20fill%3D%27none%27%20stroke%3D%27%23FFFF00%27%20stroke-width%3D%272.4%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27/%3E%3C/svg%3E")]',
              )}
            />
            <label htmlFor={ids.aceite} className="text-[15px] leading-[1.5] text-text-secondary">
              Concordo com a{' '}
              <MaybeLink link={{ ...LEGAL_LINKS.privacidade, label: 'Política de Privacidade' }} className="text-text-primary underline" />{' '}
              e com o uso dos meus dados para o cadastro no Tuts.
            </label>
          </div>
          {errors.aceite && (
            <p id={`${ids.aceite}-erro`} className="text-[14px] font-semibold leading-[1.35] text-[#B3006B]">
              {errors.aceite}
            </p>
          )}
        </div>
      </fieldset>

      <div ref={widget} className="empty:hidden" />

      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="focus:outline-none">
        {submitError && (
          <div role="alert" className="rounded-2xl border-2 border-[#B3006B] bg-tag-bg px-4 py-3 text-[15px] font-semibold leading-[1.45] text-text-primary">
            {ERROR_TEXT[submitError]}
            {(submitError === 'duplicate' || submitError === 'unavailable') && (
              <>
                {' '}
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  Abrir WhatsApp
                </a>
              </>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="group inline-flex h-12 w-full items-center justify-center gap-[10px] rounded-pill bg-pill-gradient text-[18px] font-bold text-text-primary transition-[transform,box-shadow,opacity] duration-200 hover:-translate-y-0.5 hover:shadow-solid-3 active:translate-y-0 active:shadow-none disabled:cursor-wait disabled:opacity-80 disabled:hover:translate-y-0 disabled:hover:shadow-none lg:h-[52px]"
      >
        {submitting ? (
          <>
            <span aria-hidden="true" className="size-5 animate-spin rounded-full border-[2.5px] border-brand-black border-t-transparent motion-reduce:animate-none" />
            Enviando…
          </>
        ) : (
          <>
            Receber contato
            <img src={arrowRight} alt="" width={20} height={20} className="size-5 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </button>
      <p id={`${uid}-dica`} className="text-center text-[15px] leading-[1.5] text-text-secondary">
        Leva menos de 1 minuto e não tem compromisso.
      </p>
      {USE_MOCKS && (
        <p className="rounded-lg bg-surface-muted px-3 py-2 text-center text-[12px] text-text-secondary">
          Ambiente de teste: listas e envio simulados. Nenhum dado é enviado à Tuts.
          {DEMO && ' Para ver os estados de erro, use "Teste duplicado" ou "Teste falha" no nome do estabelecimento.'}
        </p>
      )}
    </form>
    </>
  );
}

function Select({
  id,
  name,
  placeholder,
  options,
  value,
  onChange,
  invalid,
  describedBy,
  borderClass,
}: {
  id: string;
  name: string;
  placeholder: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  invalid: boolean;
  describedBy?: string;
  borderClass: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cx(inputBase, borderClass, 'cursor-pointer appearance-none pr-11', !value && 'text-text-secondary')}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="text-text-primary">
            {o}
          </option>
        ))}
      </select>
      <img src={chevron} alt="" width={20} height={20} className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2" />
    </div>
  );
}
