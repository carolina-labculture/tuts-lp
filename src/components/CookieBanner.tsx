import { useEffect, useId, useRef, useState } from 'react';
import { LEGAL_LINKS } from '../content/site';
import { applyConsent, OPEN_PREFS_EVENT, readConsent } from '../lib/consent';
import { MaybeLink } from './ui';

/**
 * Barra de cookies fina no rodapé da tela: aceitar, configurar e fechar (fechar = só necessários).
 * Enquanto aberta, publica a própria altura em --cookie-bar-h para o WhatsApp subir e não ficar coberto.
 */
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

  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) {
      root.style.removeProperty('--cookie-bar-h');
      return;
    }
    const set = () => root.style.setProperty('--cookie-bar-h', `${el.offsetHeight}px`);
    set();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(set) : null;
    ro?.observe(el);
    return () => {
      ro?.disconnect();
      root.style.removeProperty('--cookie-bar-h');
    };
  }, [visible, custom]);

  if (!visible) return null;

  const save = (a: boolean, d: boolean) => {
    applyConsent({ analytics: a, ads: d });
    setVisible(false);
    setCustom(false);
  };

  const btn =
    'inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg px-4 text-[13px] max-md:min-w-0 max-md:flex-1 max-md:px-2 max-[359px]:text-[12.5px] font-semibold transition-colors duration-200';
  const outline = `${btn} border-[1.5px] border-brand-black bg-surface-white text-text-primary hover:bg-surface-muted`;
  const solid = `${btn} border-[1.5px] border-brand-black bg-brand-black text-text-inverse hover:bg-[#333]`;

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 z-[60] max-h-[70dvh] overflow-y-auto rounded-t-[16px] border-t border-border-default bg-surface-white text-text-primary shadow-[0_-6px_24px_rgba(0,0,0,0.12)]"
    >
      <div className="relative mx-auto flex max-w-page flex-col gap-3 py-3 pl-4 pr-12 md:flex-row md:items-center md:gap-6 md:py-3.5 md:pl-12 md:pr-16 lg:pl-24">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-[14px] font-bold leading-[1.3]">
            Privacidade e cookies
          </h2>
          <p className="mt-0.5 text-[12.5px] leading-[1.45] text-text-secondary md:text-[13px]">
            Usamos cookies para melhorar sua navegação e, com a sua permissão, medir visitas e campanhas. Saiba mais na{' '}
            <MaybeLink link={LEGAL_LINKS.privacidade} className="font-semibold text-text-primary underline" />.
          </p>
          {custom && (
            <fieldset className="mt-2 flex flex-col gap-x-5 gap-y-1.5 text-[13px] md:flex-row md:flex-wrap">
              <legend className="sr-only">Categorias de cookies</legend>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked disabled className="size-4 shrink-0 accent-brand-black" />
                <span>
                  <strong>Necessários</strong> <span className="text-text-secondary">(sempre ativos)</span>
                </span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="size-4 shrink-0 accent-brand-black" />
                <span>
                  <strong>Medição</strong> <span className="text-text-secondary">(visitas e uso)</span>
                </span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} className="size-4 shrink-0 accent-brand-black" />
                <span>
                  <strong>Publicidade</strong> <span className="text-text-secondary">(Google e Meta)</span>
                </span>
              </label>
            </fieldset>
          )}
        </div>
        <div className="flex shrink-0 gap-2 max-md:-mr-8">
          {custom ? (
            <button type="button" className={solid} onClick={() => save(analytics, ads)}>
              Salvar preferências
            </button>
          ) : (
            <>
              <button type="button" className={outline} onClick={() => setCustom(true)}>
                Configurar cookies
              </button>
              <button type="button" className={solid} onClick={() => save(true, true)}>
                Aceitar cookies
              </button>
            </>
          )}
        </div>
        <button
          type="button"
          aria-label="Fechar e recusar cookies opcionais"
          title="Fechar e recusar cookies opcionais"
          onClick={() => save(false, false)}
          className="absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-full text-text-primary hover:bg-surface-muted md:right-5 md:top-1/2 md:-translate-y-1/2"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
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
