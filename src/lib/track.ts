/**
 * Contrato de eventos internos (dataLayer → GTM). Nunca enviar PII:
 * nome, telefone, campos do formulário, tokens ou URLs com dados pessoais.
 */
export type TrackEvent =
  | { event: 'cta_click'; cta_id: string; section: string }
  | { event: 'form_start'; form_id: 'pre_cadastro' }
  | { event: 'form_submit_attempt'; form_id: 'pre_cadastro' }
  | { event: 'form_error'; form_id: 'pre_cadastro'; error_type: string }
  | { event: 'generate_lead'; form_id: 'pre_cadastro' }
  | { event: 'app_store_click'; section: string }
  | { event: 'google_play_click'; section: string }
  | { event: 'whatsapp_click'; section: string };

type DataLayer = Array<Record<string, unknown> | IArguments>;

declare global {
  interface Window {
    dataLayer?: DataLayer;
  }
}

export function track(payload: TrackEvent): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ...payload, page_path: window.location.pathname });
}
