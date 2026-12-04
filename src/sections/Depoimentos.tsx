import { useEffect, useRef } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { TESTIMONIALS } from '../content/testimonials';

/** Mobile e tablet: o carrossel passa sozinho, bem devagar e sem parar (como a faixa de estabelecimentos),
 *  enquanto está na tela. Pausa quando a pessoa toca, arrasta ou rola, e volta depois de alguns segundos.
 *  A lista é renderizada duas vezes (a cópia fica escondida de leitores de tela) para o loop não ter emenda.
 *  Não roda com redução de movimento. */
const VELOCIDADE = 16; // px por segundo
const RETOMA_APOS = 5000; // ms sem interação
function useAutoplay(ref: React.RefObject<HTMLUListElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(max-width: 1199px)');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visivel = false;
    let pausaAte = 0;
    let pos = el.scrollLeft;
    let ultimo = 0;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => (visivel = !!e?.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    // O snap fica desligado enquanto o autoplay existe: religar no toque faria o card "pular" para o encaixe.
    const pausar = () => {
      pausaAte = performance.now() + RETOMA_APOS;
    };
    const eventos = ['pointerdown', 'touchstart', 'wheel', 'focusin'] as const;
    eventos.forEach((ev) => el.addEventListener(ev, pausar, { passive: true }));
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = ultimo ? Math.min(t - ultimo, 100) : 0;
      ultimo = t;
      if (!visivel || !mq.matches || document.hidden || t < pausaAte) {
        pos = el.scrollLeft;
        return;
      }
      const itens = el.children;
      const n = itens.length / 2;
      if (n < 2) return;
      const periodo = (itens[n] as HTMLElement).offsetLeft - (itens[0] as HTMLElement).offsetLeft;
      if (!el.classList.contains('carrossel-auto')) el.classList.add('carrossel-auto');
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      pos += (VELOCIDADE * dt) / 1000;
      if (pos >= periodo) pos -= periodo;
      el.scrollLeft = pos;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      eventos.forEach((ev) => el.removeEventListener(ev, pausar));
    };
  }, [ref]);
}

export function Depoimentos() {
  const lista = useRef<HTMLUListElement>(null);
  useAutoplay(lista);
  return (
    <section aria-labelledby="depo-title" className="section-y overflow-hidden bg-surface-muted">
      <div className="container-page flex flex-col gap-10 lg:gap-16">
        <div className="flex flex-col gap-4 md:items-center md:text-center lg:gap-6">
          <SectionHeading id="depo-title" adesivo="Quem testou, conta" title="Teste feito, aprovado pela galera." align="center" className="md:items-center md:text-center" />
          <p className="reveal text-[17px] leading-[1.5] text-text-primary lg:text-[20px]">
            O que disseram as pessoas que testaram o app antes do lançamento.
          </p>
        </div>
        {/* Mobile e tablet: carrossel com scroll-snap (rolável por toque e teclado) que passa sozinho. lg+: grade. */}
        <ul
          ref={lista}
          className="carrossel-fade no-scrollbar mx-[calc(50%-50vw)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[max(20px,calc(50vw-280px))] px-[max(20px,calc(50vw-280px))] pb-3 max-lg:-mt-3 max-lg:pt-3 md:gap-6 md:scroll-px-[max(48px,calc(50vw-412px))] md:px-[max(48px,calc(50vw-412px))] lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-7 lg:overflow-visible lg:px-0 lg:pb-0"
          aria-label="Depoimentos"
          tabIndex={0}
        >
          {[...TESTIMONIALS, ...TESTIMONIALS].map((t, k) => {
            const i = k % TESTIMONIALS.length;
            const copia = k >= TESTIMONIALS.length;
            return (
            <li
              key={k}
              aria-hidden={copia || undefined}
              className={`reveal reveal-fade-mobile depo w-[min(290px,calc(100vw-72px))] shrink-0 snap-start md:w-[340px] lg:w-auto ${copia ? 'lg:hidden' : ''}`}
              style={{
                ['--reveal-delay' as string]: `${(i % 3) * 140 + Math.floor(i / 3) * 90}ms`,
                // cada card entra girando para um lado e flutua no seu próprio ritmo
                ['--r' as string]: `${[-3, 2.5, -2, 3, -2.5, 2][i % 6]}deg`,
                ['--fd' as string]: `${-(i * 1.3).toFixed(1)}s`,
              }}
            >
              <div className="depo-float h-full">
              <figure className="card-solid flex h-full flex-col gap-2 p-4 md:p-6 lg:min-h-[276px] lg:p-7">
                <span aria-hidden="true" className="depo-aspas inline-block origin-bottom-left text-[48px] font-extrabold leading-[1.08] tracking-[-1.5px] text-brand-pink">
                  “
                </span>
                <blockquote className="text-[15px] leading-[1.55] text-text-primary md:text-[17px]">
                  <p>{t}</p>
                </blockquote>
              </figure>
              </div>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
