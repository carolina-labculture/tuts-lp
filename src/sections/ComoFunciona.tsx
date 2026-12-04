import { useEffect, useRef, useState } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { ButtonPill, cx } from '../components/ui';
import { useReducedMotion } from '../hooks/useReducedMotion';

const PASSOS = [
  { n: '1', title: 'Faça seu cadastro', text: 'Informe os dados básicos do seu estabelecimento. Leva menos de 1 minuto.', left: 39, top: 70 },
  { n: '2', title: 'Acesse o portal', text: 'Entre na plataforma do Tuts pra configurar e gerenciar seu espaço.', left: 369, top: 30 },
  { n: '3', title: 'Monte seu perfil', text: 'Fotos, horários, cardápio, características, eventos e promoções.', left: 699, top: 90 },
  { n: '4', title: 'Seja descoberto', text: 'Com o perfil publicado, seu lugar aparece no app pra novos clientes.', left: 1009, top: 30 },
];

// Caminho contínuo da linha do Figma (mesmos pontos do linha-tracejada.svg), para os traços poderem "andar".
const LINHA_D =
  'M58.9 102.1 L61.8 100.4 L73.6 93.7 L76.6 92.1 L79.5 90.5 L82.4 88.9 L93.0 83.4 L95.9 81.8 L98.9 80.3 L101.8 78.9 L112.6 73.6 L115.6 72.1 L118.6 70.7 L121.6 69.4 L132.4 64.5 L135.5 63.2 L138.6 61.9 L141.6 60.6 L152.7 56.2 L155.8 55.0 L158.9 53.8 L162.0 52.7 L173.3 48.8 L176.4 47.7 L179.6 46.7 L182.8 45.7 L194.2 42.4 L197.4 41.5 L200.7 40.6 L203.8 39.8 L215.5 37.2 L218.7 36.5 L222.0 35.8 L225.2 35.2 L237.0 33.3 L240.3 32.8 L243.6 32.4 L246.9 32.0 L258.8 31.0 L262.1 30.7 L265.4 30.5 L268.7 30.4 L280.6 30.2 L284.0 30.3 L287.3 30.3 L290.6 30.5 L302.5 31.3 L305.8 31.5 L309.1 31.9 L312.4 32.3 L324.2 34.0 L327.5 34.6 L330.7 35.2 L334.0 35.9 L345.6 38.5 L348.8 39.4 L352.0 40.2 L355.2 41.1 L366.6 44.7 L369.8 45.7 L372.9 46.8 L376.0 48.0 L387.1 52.3 L390.2 53.6 L393.2 54.9 L396.3 56.2 L407.1 61.3 L410.1 62.7 L413.1 64.2 L416.0 65.7 L426.5 71.3 L429.4 72.9 L432.3 74.6 L435.2 76.2 L445.4 82.4 L448.3 84.1 L451.1 85.9 L454.0 87.7 L464.4 93.9 L467.3 95.6 L470.2 97.3 L473.1 98.9 L483.8 104.6 L486.8 106.1 L489.8 107.7 L492.8 109.1 L503.7 114.3 L506.8 115.7 L509.9 117.1 L512.9 118.4 L524.1 123.0 L527.3 124.2 L530.4 125.4 L533.6 126.5 L545.0 130.5 L548.2 131.5 L551.4 132.5 L554.6 133.4 L566.3 136.6 L569.6 137.5 L572.8 138.3 L576.1 139.0 L588.0 141.4 L591.3 142.0 L594.6 142.6 L597.9 143.1 L609.9 144.6 L613.3 145.0 L616.6 145.3 L619.9 145.5 L632.0 146.1 L635.4 146.2 L638.8 146.2 L642.1 146.2 L654.2 145.8 L657.6 145.6 L660.9 145.3 L664.2 145.0 L676.3 143.5 L679.6 143.0 L682.9 142.5 L686.2 141.8 L698.0 139.3 L701.3 138.5 L704.5 137.6 L707.8 136.7 L719.3 133.1 L722.5 132.0 L725.6 130.8 L728.8 129.6 L739.9 124.9 L743.0 123.5 L746.0 122.1 L749.0 120.5 L759.7 114.9 L762.6 113.2 L765.5 111.5 L768.4 109.7 L778.5 103.1 L781.2 101.2 L784.0 99.3 L786.7 97.3 L796.2 89.9 L798.9 87.7 L801.4 85.6 L804.0 83.5 L813.5 76.6 L816.3 74.8 L819.1 73.1 L821.9 71.5 L832.4 66.2 L835.4 64.8 L838.4 63.5 L841.4 62.4 L852.6 58.6 L855.7 57.7 L858.9 56.9 L862.1 56.2 L873.7 53.9 L876.9 53.4 L880.1 53.0 L883.4 52.7 L895.2 51.8 L898.4 51.7 L901.7 51.6 L905.0 51.7 L916.8 52.0 L920.0 52.2 L923.3 52.4 L926.5 52.7 L938.3 54.0 L941.5 54.5 L944.7 54.9 L948.0 55.5 L959.5 57.6 L962.8 58.3 L966.0 59.0 L969.1 59.7 L980.6 62.5 L983.7 63.4 L986.9 64.2 L990.0 65.2 L1001.3 68.6 L1004.5 69.5 L1007.6 70.6 L1010.7 71.6 L1021.8 75.5 L1024.9 76.6 L1028.0 77.7 L1031.0 78.9 L1042.0 83.2 L1045.0 84.4';

/** Duração do desenho da linha no desktop (s). Cada passo aparece quando o traço chega nele. */
const DUR = 2.4;

/**
 * Efeito ao chegar na seção: a linha se desenha sozinha, os números aparecem com "pop" em
 * sequência e, completa, a linha segue com os traços andando devagar. Ao sair totalmente da
 * tela, volta ao início para tocar de novo. Sem JS ou com movimento reduzido, fica tudo visível.
 */
function usePlay() {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState<boolean | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !('IntersectionObserver' in window)) {
      setPlay(null);
      return;
    }
    setPlay(false);
    const enter = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setPlay(true)),
      { threshold: 0.35 },
    );
    const leave = new IntersectionObserver((es) => es.forEach((e) => !e.isIntersecting && setPlay(false)), { threshold: 0 });
    enter.observe(el);
    leave.observe(el);
    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, [reduced]);

  return { ref, play };
}

export function ComoFunciona() {
  const { ref, play } = usePlay();
  return (
    <section id="como-funciona" aria-labelledby="como-title" className="on-dark section-y bg-brand-black">
      <div className="container-page flex flex-col gap-10 lg:items-center lg:gap-16">
        <SectionHeading id="como-title" adesivo="Como funciona" title="Em 4 passos seu espaço tá no app." align="center" tone="dark" className="md:items-center md:text-center" />

        <div
          ref={ref}
          data-play={play === null ? undefined : play ? 'on' : 'off'}
          className="passos relative w-full lg:mx-auto lg:h-[400px] lg:max-w-[1200px] xl:h-[360px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 160"
            preserveAspectRatio="none"
            className="passos-linha pointer-events-none absolute left-0 top-0 hidden h-[160px] w-full overflow-visible lg:block"
            style={{ ['--dur' as string]: `${DUR}s` }}
          >
            <path d={LINHA_D} fill="none" stroke="#E63AA6" strokeWidth={3} strokeLinecap="round" strokeDasharray="10 9" vectorEffect="non-scaling-stroke" className="passos-traco" />
          </svg>
          <ol className="relative flex flex-col gap-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:block">
            {PASSOS.map((p, i) => (
              <li
                key={p.n}
                className="passo relative flex gap-5 pb-8 last:pb-0 md:flex-col md:gap-[14px] md:pb-0 lg:absolute lg:w-[min(200px,16.67%)] lg:[left:var(--x)] lg:[top:var(--y)]"
                style={{
                  ['--x' as string]: `${(p.left / 1200) * 100}%`,
                  ['--y' as string]: `${p.top}px`,
                  // desktop: quando o traço chega no círculo; mobile: um passo a cada 0,55s
                  ['--d' as string]: `${((p.left / 1200) * DUR).toFixed(2)}s`,
                  ['--dm' as string]: `${(i * 0.55).toFixed(2)}s`,
                }}
              >
                {/* linha vertical tracejada (mobile) */}
                {i < PASSOS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="passo-seg absolute bottom-0 left-[21px] top-[44px] w-[2px] md:hidden"
                  />
                )}
                <span
                  className={cx(
                    'passo-num relative flex size-11 shrink-0 items-center justify-center rounded-full text-[18px] md:text-[22px] font-bold leading-[1.25] tracking-[-0.5px] md:size-16 lg:size-[76px] lg:text-[26px]',
                    i === 3 ? 'passo-final bg-brand-yellow text-text-primary' : 'bg-brand-pink text-text-inverse',
                  )}
                  aria-hidden="true"
                >
                  {p.n}
                </span>
                <div className="passo-txt flex flex-col gap-1.5 pt-1.5 md:gap-[14px] md:pt-0">
                  <h3 className="text-balance text-[22px] font-bold leading-[1.25] tracking-[-0.5px] text-text-inverse lg:text-[26px] baixa:text-[23px]">
                    <span className="sr-only">Passo {p.n}: </span>
                    {p.title}
                  </h3>
                  <p className="text-[15px] leading-[1.55] text-text-inverse-muted lg:text-[17px]">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="reveal flex flex-col items-center gap-4 rounded-[20px] border border-border-dark bg-surface-dark-raised px-4 py-5 text-center md:gap-6 md:rounded-[24px] md:p-6 lg:flex-row lg:gap-8 lg:rounded-pill lg:py-4 lg:pl-10 lg:pr-4 lg:text-left">
          <p className="text-[15px] leading-[1.5] text-text-inverse md:text-[17px] md:leading-[1.55]">
            E depois? Você edita o perfil quando quiser e conta com nosso time pelo WhatsApp.
          </p>
          <ButtonPill label="Cadastrar meu espaço" ctaId="como_cadastrar" section="como_funciona" arrow="roomy" className="shrink-0" />
        </div>
      </div>
    </section>
  );
}
