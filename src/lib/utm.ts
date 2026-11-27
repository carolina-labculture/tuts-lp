import { UTM_KEYS, UTM_VALUE_RE } from '../../shared/lead-rules';

type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

let captured: Utm | undefined;

/**
 * Lê UTMs da URL uma única vez e guarda SÓ em memória (a LP é uma página única,
 * então não precisamos de cookie/storage). Valores fora do formato são descartados.
 */
export function captureUtm(search: string = typeof window !== 'undefined' ? window.location.search : ''): Utm | undefined {
  if (captured !== undefined) return captured;
  const params = new URLSearchParams(search);
  const out: Utm = {};
  for (const k of UTM_KEYS) {
    const v = params.get(k);
    if (v) {
      if (UTM_VALUE_RE.test(v)) out[k] = v;
    }
  }
  captured = Object.keys(out).length ? out : undefined;
  return captured;
}

export function resetUtmForTests() {
  captured = undefined;
}
