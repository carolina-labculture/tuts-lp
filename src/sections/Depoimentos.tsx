import { useEffect, useRef } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { TESTIMONIALS } from '../content/testimonials';

/** Mobile: o carrossel passa sozinho (um card a cada ~4,5 s) enquanto está na tela.
 *  Para de vez quando a pessoa toca/arrasta, e não roda com redução de movimento. */
function useAutoplay(ref: React.RefObject<HTMLUListElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(max-width: 767px)');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let visivel = false;
    let parado = false;
    const io = new IntersectionObserver(([e]) => (visivel = !!e?.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    const parar = () => (parado = true);
    el.addEventListener('pointerdown', parar, { passive: true });
    el.addEventListener('touchstart', parar, { passive: true });
    el.addEventListener('wheel', parar, { passive: true });
    el.addEventListener('focusin', parar);
    const id = window.setInterval(() => {
      if (parado || !visivel || !mq.matches || document.hidden) return;
      const itens = [...el.children] as HTMLElement[];
      if (itens.length < 2) return;
      const passo = itens[1]!.offsetLeft - itens[0]!.offsetLeft;
      const fim = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: fim ? 0 : el.scrollLeft + passo, behavior: 'smooth' });
    }, 4500);
    return () => {
      window.clearInterval(id);
      io.disconnect();
      el.removeEventListener('pointerdown', parar);
      el.removeEventListener('touchstart', parar);
      el.removeEventListener('wheel', parar);
      el.removeEventListener('focusin', parar);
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
        {/* Mobile: carrossel com scroll-snap (rolável por toque e teclado). md+: grade. */}
        <ul
          ref={lista}
          className="carrossel-fade no-scrollbar mx-[calc(50%-50vw)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[max(20px,calc(50vw-280px))] px-[max(20px,calc(50vw-280px))] pb-3 max-md:-mt-3 max-md:pt-3 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 lg:gap-7"
          aria-label="Depoimentos"
          tabIndex={0}
        >
          {TESTIMONIALS.map((t, i) => (
            <li
              key={i}
              className="reveal reveal-fade-mobile depo w-[min(290px,calc(100vw-72px))] shrink-0 snap-start md:w-auto"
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
          ))}
        </ul>
      </div>
    </section>
  );
}
