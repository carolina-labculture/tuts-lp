import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

// Tokens com os mesmos nomes das variáveis do Figma (arquivo "UI Design - Tuts").
export default {
  // hover só em dispositivos com mouse: no toque o estado não "gruda" (ex.: pergunta do FAQ rosa).
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    screens: {
      // 390 (mobile) → 834 (tablet) → 1440 (desktop) no Figma.
      md: '768px',
      lg: '1200px',
      xl: '1440px',
    },
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: { yellow: '#FFFF00', pink: '#E63AA6', black: '#0A0A0A' },
        surface: { white: '#FFFFFF', muted: '#F2F2F2', base: '#F2F2F2', 'dark-raised': '#1A1A1A' },
        text: { primary: '#0A0A0A', secondary: '#55534E', inverse: '#FFFFFF', 'inverse-muted': '#E0E0E0' },
        border: { default: '#DCD8CE', dark: '#333333' },
        status: { open: '#2F7A3A', 'open-bg': '#E6F2E5' },
        whatsapp: '#26AD61',
        'pink-text': '#CA017F',
        'tag-bg': '#FFE2F4',
        'yellow-grad': '#F5EF3D',
      },
      borderRadius: { card: '28px', pill: '999px' },
      boxShadow: {
        'solid-3': '3px 3px 0 0 #000',
        'solid-6': '6px 6px 0 0 #000',
        'solid-8': '8px 8px 0 0 #000',
        'solid-pink-3': '3px 3px 0 0 #E63AA6',
      },
      letterSpacing: { overline: '1.36px' },
      maxWidth: { page: '1440px' },
      backgroundImage: {
        'cta-desktop': 'linear-gradient(108.73deg, #FFFF00 -16.176%, #E63AA6 100%)',
        'cta-mobile': 'linear-gradient(187.6deg, #FFFF00 -13.46%, #E63AA6 98.22%)',
      },
    },
  },
  plugins: [
    // baixa: notebooks (1200–1439px de largura, ou desktop com pouca altura): títulos um pouco menores.
    plugin(({ addVariant }) => {
      addVariant('baixa', '@media (min-width: 1200px) and (max-width: 1439px), (min-width: 1200px) and (max-height: 760px) { html & }');
    }),
  ],
} satisfies Config;
