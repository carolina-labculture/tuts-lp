/**
 * Textos canônicos do FAQ: frame "Todas as respostas do FAQ" (Figma 2187:5031),
 * com correções de digitação aprovadas:
 *  - "O Tuts vai monetizará" → "O Tuts monetizará"
 *  - "Apple Store" → "App Store"
 */
export type FaqItem = { q: string; a: string };

export const FAQ: FaqItem[] = [
  {
    q: 'O que é o Tuts, afinal?',
    a: 'É o app de descoberta de lugares e experiências nas cidades. As pessoas usam para achar bares, restaurantes, cafés, pizzarias, docerias, hamburguerias etc. Para cada ocasião, guardam os favoritos e voltam sempre. É onde a decisão de “onde a gente vai?” acontece.',
  },
  {
    q: 'É gratuito? Tem algum custo? Cobra comissão?',
    a: 'Em breve, o Tuts terá planos de assinatura para estabelecimentos, com mais recursos e alcance para o seu perfil. O que o Tuts não faz é cobrar comissão sobre o que você vende: ele não intermedia pedidos nem vendas. A ideia é te dar visibilidade para ser descoberto por quem está decidindo onde ir na cidade.',
  },
  {
    q: 'Como o Tuts monetiza?',
    a: 'O Tuts monetizará com planos muito acessíveis de assinatura para estabelecimentos, contando com um plano free, para integrar a todos. O app seguirá evoluindo, buscando sempre manter seu propósito de promover a melhor experiência aos usuários e a melhor parceria para os donos dos espaços gastronômicos.',
  },
  {
    q: 'Preciso pagar para aparecer em primeiro?',
    a: 'Os resultados aparecem por relevância para quem está buscando, não por pagamento. O que mais ajuda a aparecer bem é ter o perfil completo, atualizado e com seus eventos, promoções e comodidades no ar.',
  },
  {
    q: 'Já estou em apps de delivery e redes sociais. Por que preciso do Tuts?',
    a: 'São canais diferentes. O Tuts não é sobre entrega: é sobre o cliente descobrir o seu espaço e ir viver a experiência aí presencialmente. É o momento em que ele escolhe para onde sair e você quer estar na frente dele nessa hora. São inúmeros benefícios.',
  },
  {
    q: 'Dá para promover minhas promoções, eventos e contato dentro do app?',
    a: 'Sim. Seu perfil reúne fotos, informações, horários, localização e os seus eventos e promoções, tudo direto para quem está procurando viver momentos memoráveis. O cliente descobre o seu espaço e já vê o que você tem para oferecer, com os seus canais de contato. Procure sempre manter o perfil do seu espaço atualizado.',
  },
  {
    q: 'Como faço para cadastrar meu estabelecimento?',
    a: 'É simples: você acessa o ambiente de cadastro, preenche as informações do seu espaço e sobe suas fotos, eventos e promoções. Nosso time acompanha e, qualquer dúvida, te ajuda no passo a passo.',
  },
  {
    q: 'Quanto tempo leva para o meu perfil ficar no ar?',
    a: 'Depois do cadastro, o perfil passa por uma conferência rápida da nossa equipe antes de ser publicado. A gente trabalha para que isso aconteça no período máximo de 24 horas.',
  },
  {
    q: 'Como eu gerencio o perfil do meu espaço?',
    a: 'Pela plataforma, o ambiente do parceiro, que hoje funciona pela web. É por ali que você atualiza fotos, horários, eventos e promoções sempre que quiser.',
  },
  {
    q: 'Quando o app lança?',
    a: 'O app já está no ar nas lojas de aplicativos App Store e Play Store. Siga o @tuts.oficial para acompanhar e, se você é dono de um espaço, aproveite para já deixar seu cadastro e seus eventos no ar.',
  },
];
