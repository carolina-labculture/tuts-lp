/**
 * Consentimento (LGPD) + Google Consent Mode v2 + carregamento do GTM.
 * Modo "básico": o GTM só é carregado depois que a pessoa aceita ao menos uma
 * categoria opcional. Antes disso, os estados padrão ficam "denied".
 */
export type Consent = { analytics: boolean; ads: boolean; ts: string; v: 1 };

const KEY = 'tuts_consent_v1';
const GTM_ID = import.meta.env.VITE_GTM_ID ?? '';
const IS_PROD = import.meta.env.VITE_APP_ENV === 'production';
let gtmLoaded = false;

function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Partial<Consent>;
    if (c.v !== 1 || typeof c.analytics !== 'boolean' || typeof c.ads !== 'boolean') return null;
    return c as Consent;
  } catch {
    return null;
  }
}

function toModes(c: Pick<Consent, 'analytics' | 'ads'>) {
  const g = (b: boolean) => (b ? 'granted' : 'denied');
  return {
    analytics_storage: g(c.analytics),
    ad_storage: g(c.ads),
    ad_user_data: g(c.ads),
    ad_personalization: g(c.ads),
  };
}

/** Chamado uma vez, antes de qualquer tag. */
export function initConsentDefaults() {
  gtag('consent', 'default', { ...toModes({ analytics: false, ads: false }), wait_for_update: 500 });
  gtag('set', 'ads_data_redaction', true);
  const saved = readConsent();
  if (saved) applyConsent(saved, false);
}

export function applyConsent(c: Pick<Consent, 'analytics' | 'ads'>, persist = true) {
  const full: Consent = { analytics: c.analytics, ads: c.ads, ts: new Date().toISOString(), v: 1 };
  if (persist) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(full));
    } catch {
      /* navegação privada: segue sem persistir */
    }
  }
  gtag('consent', 'update', toModes(full));
  if (full.analytics || full.ads) loadGtm();
}

/** Snippet oficial do GTM (equivalente ao <script> padrão), carregado uma única vez. */
function loadGtm() {
  if (gtmLoaded || !GTM_ID || !IS_PROD || !/^GTM-[A-Z0-9]{4,10}$/.test(GTM_ID)) return;
  gtmLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(s);
}

export const OPEN_PREFS_EVENT = 'tuts:open-cookie-prefs';
