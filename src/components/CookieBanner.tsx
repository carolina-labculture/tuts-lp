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
    'inline-flex h-11 items-center justify-center rounded-pill px-5 text-[15px] font-bold transition-transform duration-200 hover:-translate-y-0.5';

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={titleId}
      className="on-dark fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[720px] rounded-[24px] border-2 border-brand-black bg-brand-black p-5 text-text-inverse shadow-[6px_6px_0_0_#E63AA6] md:bottom-6 md:p-6"
    >
      <h2 id={titleId} className="text-[18px] font-bold leading-[1.25]">
        Cookies, só com a sua permissão
      </h2>
      <p className="mt-2 text-[14px] leading-[1.5] text-text-inverse-muted">
        Usamos cookies necessários para a página funcionar. Com o seu consentimento, também usamos cookies de medição e de
        publicidade para entender o desempenho das campanhas. Saiba mais na{' '}
        <MaybeLink link={LEGAL_LINKS.privacidade} className="font-semibold text-text-inverse underline" />.
      </p>
      {custom && (
        <fieldset className="mt-4 flex flex-col gap-3 rounded-2xl border border-border-dark p-4">
          <legend className="sr-only">Categorias de cookies</legend>
          <label className="flex items-start gap-3 text-[14px]">
            <input type="checkbox" checked disabled className="mt-0.5 size-5 accent-brand-yellow" />
            <span>
              <strong className="block">Necessários</strong>
              <span className="text-text-inverse-muted">Sempre ativos. Guardam esta escolha e protegem o formulário.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-[14px]">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-0.5 size-5 accent-brand-yellow" />
            <span>
              <strong className="block">Medição</strong>
              <span className="text-text-inverse-muted">Estatísticas de visita e de uso da página.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-[14px]">
            <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} className="mt-0.5 size-5 accent-brand-yellow" />
            <span>
              <strong className="block">Publicidade</strong>
              <span className="text-text-inverse-muted">Medição de campanhas e anúncios (Google e Meta).</span>
            </span>
          </label>
        </fieldset>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {custom ? (
          <button type="button" className={`${btn} bg-pill-gradient text-text-primary`} onClick={() => save(analytics, ads)}>
            Salvar preferências
          </button>
        ) : (
          <button type="button" className={`${btn} bg-pill-gradient text-text-primary`} onClick={() => save(true, true)}>
            Aceitar todos
          </button>
        )}
        <button type="button" className={`${btn} border-[1.5px] border-text-inverse text-text-inverse`} onClick={() => save(false, false)}>
          Rejeitar não essenciais
        </button>
        {!custom && (
          <button type="button" className={`${btn} text-text-inverse underline underline-offset-4`} onClick={() => setCustom(true)}>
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
