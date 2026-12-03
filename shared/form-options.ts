/**
 * Opções do formulário.
 *
 * Tipos de estabelecimento: lista enviada pela Lab Culture (dez/2026), em ordem alfabética,
 * com "Outros" no fim (abre um campo livre). Cidade passou a ser campo livre.
 *
 * PENDENTE: confirmar com a documentação da API da Tuts se ela aceita estes rótulos como estão
 * (ou se precisa de um mapeamento para códigos) e como recebe o texto de "Outros".
 */
export const OUTROS = 'Outros';

const TIPOS_BASE = [
  'Bar / Lanchonete',
  'Pub',
  'Restaurante',
  'Balada / Casa noturna',
  'Cafeteria',
  'Hamburgueria',
  'Pizzaria',
  'Pastelaria',
  'Doceria',
  'Sorveteria / Açaiteria',
  'Padaria',
  'Churrascaria / Espetaria',
  'Food truck',
];

export const TIPOS_OFICIAIS: readonly string[] = [...[...TIPOS_BASE].sort((a, b) => a.localeCompare(b, 'pt-BR')), OUTROS];

export function getFormOptions(_useMocks?: boolean) {
  return { tipos: TIPOS_OFICIAIS };
}
