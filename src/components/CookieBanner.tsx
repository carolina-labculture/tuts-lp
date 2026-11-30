import { useEffect, useId, useRef, useState } from 'react';
import { LEGAL_LINKS } from '../content/site';
import { applyConsent, OPEN_PREFS_EVENT, readConsent } from '../lib/consent';
import { MaybeLink } from './ui';

/** Banner de cookies: aceitar, rejeitar não essenciais, personalizar e revogar (link no rodapé). */
export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!readConsent()) setVisible(true);
    const open = () => {
      const c = readConsent();
      setAnalytics(c?.analytics ?? false);
      setAds(c?.ads ?? false);
      setCustom(true);
      setVisible(true);
      window.setTimeout(() => ref.current?.querySelector<HTMLElement>('input, button')?.focus(), 50);
    };
    window.addEventListener(OPEN_PREFS_EVENT, open);
    return () => window.removeEventListener(OPEN_PREFS_EVENT, open);
  }, []);

  if (!visible) return null;

  const save = (a: boolean, d: boolean) => {
    applyConsent({ analytics: a, ads: d });
    setVisible(false);
    setCustom(false);
  };

  const btn =
    'inline-flex h-9 items-center justify-center rounded-pill px-4 text-[13px] font-bold transition-transform duration-200 hover:-translate-y-0.5';

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={titleId}
      className="fixed inset-x-3 bottom-3 z-[60] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[20px] border-2 border-brand-black bg-surface-white p-4 text-text-primary shadow-solid-6 md:inset-x-auto md:bottom-6 md:left-6 md:w-[360px]"
    >
      <h2 id={titleId} className="text-[15px] font-bold leading-[1.3]">
        Cookies, só com a sua permissão
      </h2>
      <p className="mt-1.5 text-[13px] leading-[1.45] text-text-secondary">
        Usamos cookies necessários para a página funcionar e, com a sua permissão, cookies de medição e publicidade.
        Saiba mais na{' '}
        <MaybeLink link={LEGAL_LINKS.privacidade} className="font-semibold text-text-primary underline" />.
      </p>
      {custom && (
        <fieldset className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-border-default p-3">
          <legend className="sr-only">Categorias de cookies</legend>
          <label className="flex items-start gap-2.5 text-[13px]">
            <input type="checkbox" checked disabled className="mt-0.5 size-4 shrink-0 accent-brand-black" />
            <span>
              <strong className="block">Necessários</strong>
              <span className="text-text-secondary">Sempre ativos. Guardam esta escolha e protegem o formulário.</span>
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-[13px]">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-black" />
            <span>
              <strong className="block">Medição</strong>
              <span className="text-text-secondary">Estatísticas de visita e de uso da página.</span>
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-[13px]">
            <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-black" />
            <span>
              <strong className="block">Publicidade</strong>
              <span className="text-text-secondary">Medição de campanhas e anúncios (Google e Meta).</span>
            </span>
          </label>
        </fieldset>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {custom ? (
          <button type="button" className={`${btn} bg-pill-gradient text-text-primary`} onClick={() => save(analytics, ads)}>
            Salvar preferências
          </button>
        ) : (
          <button type="button" className={`${btn} bg-pill-gradient text-text-primary`} onClick={() => save(true, true)}>
            Aceitar todos
          </button>
        )}
        <button type="button" className={`${btn} border-[1.5px] border-brand-black text-text-primary`} onClick={() => save(false, false)}>
          Rejeitar
        </button>
        {!custom && (
          <button type="button" className={`${btn} !px-1.5 text-text-primary underline underline-offset-4`} onClick={() => setCustom(true)}>
            Personalizar
          </button>
        )}
      </div>
    </div>
  );
}

export function CookiePrefsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_PREFS_EVENT))}>
      Preferências de cookies
    </button>
  );
}
