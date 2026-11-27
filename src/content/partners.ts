/**
 * Estabelecimentos exibidos em "Quem tá no Tuts".
 * ATENÇÃO: nomes copiados do Figma enquanto a LISTA OFICIAL não chega.
 * Para atualizar: edite este array (nome + ícone). Cada linha do marquee recebe
 * um terço da lista, na ordem.
 */
export type PartnerIcon = 'cafe' | 'cerveja' | 'fogo' | 'folha' | 'prato' | 'talheres' | 'tigela';
export type Partner = { name: string; icon: PartnerIcon };

export const PARTNERS: Partner[] = [
  { name: '15 Coffee Company', icon: 'cafe' },
  { name: 'A Casa Árvore', icon: 'talheres' },
  { name: 'Astuto Gastro Bar', icon: 'cerveja' },
  { name: 'Atmosfera Bar', icon: 'cerveja' },
  { name: 'Aurora Cafeteria Afetiva', icon: 'cafe' },
  { name: 'Bar do Argentino', icon: 'cerveja' },
  { name: 'Bendito Fermento', icon: 'folha' },
  { name: 'Board Pizza', icon: 'prato' },
  { name: 'Butiquim da Carne', icon: 'cerveja' },
  { name: 'Cálice Bar', icon: 'cerveja' },
  { name: 'Cão Véio Gastropub', icon: 'cerveja' },
  { name: 'Cerveja Los Gatos', icon: 'cerveja' },
  { name: 'Dolci Gelatti', icon: 'tigela' },
  { name: 'Doma Trattoria', icon: 'talheres' },
  { name: 'Dos Bacanas Bar', icon: 'cerveja' },
  { name: 'Drink Me Speakeasy', icon: 'cerveja' },
  { name: 'Empório Artesanal', icon: 'folha' },
  { name: 'Espetaria do Bruschi', icon: 'fogo' },
];

export function partnerRows(list: Partner[], rows = 3): Partner[][] {
  const size = Math.ceil(list.length / rows);
  return Array.from({ length: rows }, (_, i) => list.slice(i * size, (i + 1) * size)).filter((r) => r.length);
}
