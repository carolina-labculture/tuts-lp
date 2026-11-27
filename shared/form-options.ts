/**
 * Listas do formulário (cidade e tipo de estabelecimento).
 *
 * PENDENTE: os valores OFICIAIS precisam vir da Tuts / documentação da API, exatamente
 * como a API aceita. Enquanto estiverem vazios, o build de produção falha de propósito
 * (ver scripts/prerender.mjs) e a função /api/lead recusa envios reais.
 *
 * As listas MOCK servem só para desenvolvimento e preview. Não usar em produção.
 */
export const CIDADES_OFICIAIS: readonly string[] = [];
export const TIPOS_OFICIAIS: readonly string[] = [];

export const CIDADES_MOCK: readonly string[] = ['Cidade exemplo 1', 'Cidade exemplo 2', 'Cidade exemplo 3'];
// Rótulos retirados do próprio texto da LP (FAQ), apenas para simulação.
export const TIPOS_MOCK: readonly string[] = ['Bar', 'Restaurante', 'Café', 'Pizzaria', 'Doceria', 'Hamburgueria'];

export function getFormOptions(useMocks: boolean) {
  return useMocks
    ? { cidades: CIDADES_MOCK, tipos: TIPOS_MOCK }
    : { cidades: CIDADES_OFICIAIS, tipos: TIPOS_OFICIAIS };
}
