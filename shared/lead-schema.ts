/** Schema estrito do servidor (Zod). As regras vêm de lead-rules.ts. */
import { z } from 'zod';
import { LIMITS, NOME_RE, TEXTO_SEGURO_RE, UTM_KEYS, UTM_VALUE_RE, isValidBrPhone, normalizeText, onlyDigits } from './lead-rules';

export * from './lead-rules';

const trimmed = (min: number, max: number) => z.string().max(max * 4).transform(normalizeText).pipe(z.string().min(min).max(max));

export const utmSchema = z
  .strictObject(
    Object.fromEntries(UTM_KEYS.map((k) => [k, z.string().regex(UTM_VALUE_RE).optional()])) as Record<
      (typeof UTM_KEYS)[number],
      z.ZodOptional<z.ZodString>
    >,
  )
  .optional();

/** Campos digitados pela pessoa (validados de novo no servidor). */
export function buildLeadFieldsSchema(opts: { cidades: readonly string[]; tipos: readonly string[] }) {
  return z.strictObject({
    nome: trimmed(...LIMITS.nome).pipe(z.string().regex(NOME_RE)),
    whatsapp: z.string().max(LIMITS.whatsappRaw).transform(onlyDigits).refine(isValidBrPhone),
    cidade: z.string().refine((v) => opts.cidades.includes(v)),
    tipo: z.string().refine((v) => opts.tipos.includes(v)),
    estabelecimento: trimmed(...LIMITS.estabelecimento).pipe(z.string().regex(TEXTO_SEGURO_RE)),
    aceite: z.literal(true),
  });
}

/** Corpo completo aceito por POST /api/lead. Qualquer campo extra é rejeitado. */
export function buildLeadRequestSchema(opts: { cidades: readonly string[]; tipos: readonly string[] }) {
  return z.strictObject({
    fields: buildLeadFieldsSchema(opts),
    utm: utmSchema,
    turnstileToken: z.string().min(1).max(2048),
    // honeypot: precisa chegar vazio
    website: z.literal(''),
  });
}
