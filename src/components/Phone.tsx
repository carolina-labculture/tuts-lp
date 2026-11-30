import m340w from '../assets/img/hero-mockup-340.webp';
import m680w from '../assets/img/hero-mockup-680.webp';
import rect1 from '../assets/icons/hero-rect1.svg';
import rect2 from '../assets/icons/hero-rect2.svg';

/**
 * Mockup do app com as máscaras pretas do Figma sobre a ilha da câmera.
 * Posições em % da caixa do celular (337,013 × 713,142 no desktop).
 */
export function Phone({ sizes, className }: { sizes: string; className?: string }) {
  return (
    <div className={`relative aspect-[337.013/713.142] ${className ?? ''}`}>
      <img
          src={m680w}
          srcSet={`${m340w} 340w, ${m680w} 680w`}
          sizes={sizes}
          alt="Tela inicial do app Tuts com eventos, promoções, busca e filtros de mood"
          width={1413}
          height={2990}
          // A versão certa já vem do preload no <head>; lazy evita baixar o celular que está escondido nesta largura.
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      <img src={rect1} alt="" className="absolute left-[30.64%] top-[3.646%] h-[4.95%] w-[22.08%]" />
      <img src={rect2} alt="" className="absolute left-[44.73%] top-[3.311%] h-[4.95%] w-[27.32%] -scale-x-100" />
      <span className="absolute left-[47.56%] top-[3.479%] h-[0.569%] w-[4.67%] bg-black" />
    </div>
  );
}
