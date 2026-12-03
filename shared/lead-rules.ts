/**
 * Regras de validação do pré-cadastro SEM dependências (usadas no navegador).
 * O servidor aplica as mesmas regras via Zod em lead-schema.ts (fonte única das regras: este arquivo).
 */

/** DDDs válidos no Brasil (Anatel). */
export const DDDS_VALIDOS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46,
  47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85,
  86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export const onlyDigits = (v: string) => v.replace(/\D+/g, '');

/** Telefone BR: 10 (fixo) ou 11 dígitos (celular, começa com 9 depois do DDD). */
export function isValidBrPhone(digits: string): boolean {
  if (!/^\d{10,11}$/.test(digits)) return false;
  if (!DDDS_VALIDOS.has(Number(digits.slice(0, 2)))) return false;
  if (digits.length === 11 && digits[2] !== '9') return false;
  if (digits.length === 10 && !/[2-5]/.test(digits[2] ?? '')) return false;
  if (/^(\d)\1+$/.test(digits.slice(2))) return false;
  return true;
}

/** Letras (com acentos), espaço, apóstrofo, hífen e ponto. */
export const NOME_RE = /^[\p{L}][\p{L}\p{M}' .-]*$/u;
/** Sem caracteres de controle nem < >. */
export const TEXTO_SEGURO_RE = /^[^\p{Cc}<>]*$/u;
export const normalizeText = (v: string) => v.normalize('NFC').replace(/\s+/g, ' ').trim();

export const LIMITS = { nome: [2, 80], estabelecimento: [2, 100], cidade: [2, 60], tipoOutro: [2, 60], whatsappRaw: 20 } as const;

export const OUTROS_TIPO = 'Outros';

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'] as const;
export const UTM_VALUE_RE = /^[\p{L}\p{N} _.\-+:|/%]{1,100}$/u;

export type LeadFieldName = 'nome' | 'whatsapp' | 'cidade' | 'tipo' | 'tipoOutro' | 'estabelecimento' | 'aceite';
export type LeadFields = {
  nome: string;
  whatsapp: string;
  cidade: string;
  tipo: string;
  /** Texto livre, só quando tipo = "Outros". */
  tipoOutro: string;
  estabelecimento: string;
  aceite: boolean;
};

/** Respostas da função (sem detalhes internos). */
export type LeadStatus = 'success' | 'duplicate' | 'invalid' | 'bot_check' | 'rate_limited' | 'unavailable';
export interface LeadResponse {
  status: LeadStatus;
  requestId: string;
  /** Somente em `invalid`: nomes dos campos recusados (nunca os valores). */
  fields?: LeadFieldName[];
}

/** Mensagens de erro por campo (mostradas no navegador). */
export const FIELD_MESSAGES: Record<LeadFieldName, string> = {
  nome: 'Informe seu nome (só letras, de 2 a 80 caracteres).',
  whatsapp: 'Informe um WhatsApp válido com DDD, por exemplo (15) 99999-9999.',
  cidade: 'Informe sua cidade (de 2 a 60 caracteres).',
  tipo: 'Escolha um tipo da lista. Se não achar o seu, escolha "Outros".',
  tipoOutro: 'Conte qual é o tipo do seu estabelecimento (de 2 a 60 caracteres).',
  estabelecimento: 'Informe o nome do estabelecimento (de 2 a 100 caracteres).',
  aceite: 'Para continuar, marque que concorda com a Política de Privacidade.',
};

export const fieldValid = {
  nome: (v: string) => {
    const n = normalizeText(v);
    return n.length >= LIMITS.nome[0] && n.length <= LIMITS.nome[1] && NOME_RE.test(n);
  },
  whatsapp: (v: string) => v.length <= LIMITS.whatsappRaw && isValidBrPhone(onlyDigits(v)),
  estabelecimento: (v: string) => {
    const n = normalizeText(v);
    return n.length >= LIMITS.estabelecimento[0] && n.length <= LIMITS.estabelecimento[1] && TEXTO_SEGURO_RE.test(n);
  },
  cidade: (v: string) => {
    const n = normalizeText(v);
    return n.length >= LIMITS.cidade[0] && n.length <= LIMITS.cidade[1] && NOME_RE.test(n);
  },
  tipoOutro: (v: string) => {
    const n = normalizeText(v);
    return n.length >= LIMITS.tipoOutro[0] && n.length <= LIMITS.tipoOutro[1] && TEXTO_SEGURO_RE.test(n);
  },
};

/** Validação do navegador: devolve os campos inválidos. */
export function validateFields(
  v: LeadFields,
  opts: { tipos: readonly string[] },
): LeadFieldName[] {
  const bad: LeadFieldName[] = [];
  if (!fieldValid.estabelecimento(v.estabelecimento)) bad.push('estabelecimento');
  if (!fieldValid.nome(v.nome)) bad.push('nome');
  if (!fieldValid.whatsapp(v.whatsapp)) bad.push('whatsapp');
  if (!fieldValid.cidade(v.cidade)) bad.push('cidade');
  if (!opts.tipos.includes(v.tipo)) bad.push('tipo');
  else if (v.tipo === OUTROS_TIPO && !fieldValid.tipoOutro(v.tipoOutro)) bad.push('tipoOutro');
  if (v.aceite !== true) bad.push('aceite');
  return bad;
}
