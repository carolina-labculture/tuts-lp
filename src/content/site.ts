/**
 * Links e contatos centralizados.
 * `null` = ainda não fornecido oficialmente. O componente renderiza texto sem link
 * (nunca inventamos URL). Preencha aqui quando o cliente enviar.
 */
export const WHATSAPP_NUMBER = '5515991945445';
export const WHATSAPP_DISPLAY = '(15) 99194-5445';
export const WHATSAPP_MESSAGE =
  'Olá! Vim pela página de cadastro de estabelecimentos do Tuts e quero saber mais.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const EMAIL = 'contato@tutsapp.com.br';

export const LEGAL = {
  razaoSocial: 'TUTS CONSULTORIA LTDA',
  cnpj: '57.916.341/0001-29',
} as const;

export type ExternalLink = { label: string; url: string | null };

/** Pendente: links oficiais das lojas. */
export const STORE_LINKS = {
  appStore: { label: 'Baixar na App Store', url: null } as ExternalLink,
  googlePlay: { label: 'Baixar no Google Play', url: null } as ExternalLink,
};

/** Pendente: perfis oficiais (o FAQ cita @tuts.oficial, ainda não confirmado como URL). */
export const SOCIAL_LINKS: Array<ExternalLink & { icon: 'instagram' | 'linkedin' | 'tiktok' }> = [
  { label: 'Instagram', url: null, icon: 'instagram' },
  { label: 'LinkedIn', url: null, icon: 'linkedin' },
  { label: 'TikTok', url: null, icon: 'tiktok' },
];

/** Pendente: textos jurídicos oficiais. */
export const LEGAL_LINKS = {
  privacidade: { label: 'Política de privacidade', url: null } as ExternalLink,
  termos: { label: 'Termos de uso', url: null } as ExternalLink,
};

export const LAB_CULTURE = { label: 'Lab Culture', url: 'https://labculture.com.br' } as ExternalLink;

export const NAV = [
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Benefícios', href: '#beneficios' },
  { label: 'Dúvidas', href: '#duvidas' },
] as const;

export const FORM_ANCHOR = '#cadastro';
