import { useEffect, useRef } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { TESTIMONIALS } from '../content/testimonials';

/** Mobile e tablet: faixa infinita. Anda sozinha bem devagar e também aceita arrastar com o dedo para
 *  os dois lados. A lista vai duas vezes e a posição "dá a volta" na metade, então nunca chega ao fim
 *  nem reinicia. Movida por transform (não pela rolagem nativa), o que evita os pulos do iPhone.
 *  Com redução de movimento não anda sozinha, mas o arraste continua. */
const VELOCIDADE = 16; // px por segundo
const RETOMA_APOS = 2500; // ms depois de soltar o dedo
function useFaixaInfinita(faixaRef: React.RefObject<HTMLDivElement | null>, trilhoRef: React.RefObject<HTMLUListElement | null>) {
  useEffect(() => {
    const faixa = faixaRef.current;
    const trilho = trilhoRef.current;
    if (!faixa || !trilho) return;
    const mq = window.matchMedia('(max-width: 1199px)');
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0;
    let visivel = false;
    let pausaAte = 0;
    let ultimo = 0;
    let raf = 0;
    let arrastando = false;
    let inicioX = 0;
    let inicioY = 0;
    let baseX = 0;
    let decidido = false;
    let horizontal = false;
    let idPonteiro = -1;

    const periodo = () => trilho.scrollWidth / 2;
    const aplica = () => {
      const p = periodo();
      if (p > 0) {
        while (x <= -p) x += p;
        while (x > 0) x -= p;
      }
      trilho.style.transform = mq.matches ? `translate3d(${x}px,0,0)` : '';
    };

    const io = new IntersectionObserver(([e]) => (visivel = !!e?.isIntersecting), { threshold: 0.2 });
    io.observe(faixa);

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = ultimo ? Math.min(t - ultimo, 100) : 0;
      ultimo = t;
      if (!mq.matches) {
        if (trilho.style.transform) trilho.style.transform = '';
        return;
      }
      if (reduz || arrastando || !visivel || document.hidden || t < pausaAte) return;
      x -= (VELOCIDADE * dt) / 1000;
      aplica();
    };
    raf = requestAnimationFrame(frame);

    // Arraste: no toque usamos touch events (os mais confiáveis no Safari do iPhone), com
    // preventDefault só quando o gesto é horizontal; no mouse, pointer events.
    const inicia = (cx: number, cy: number) => {
      if (!mq.matches) return false;
      arrastando = true;
      decidido = false;
      horizontal = false;
      inicioX = cx;
      inicioY = cy;
      baseX = x;
      return true;
    };
    /** Devolve true quando o gesto é horizontal e a faixa deve seguir o dedo. */
    const segue = (cx: number, cy: number) => {
      if (!arrastando) return false;
      const dx = cx - inicioX;
      const dy = cy - inicioY;
      if (!decidido) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return false;
        decidido = true;
        horizontal = Math.abs(dx) > Math.abs(dy);
        if (!horizontal) {
          arrastando = false;
          return false;
        }
      }
      if (!horizontal) return false;
      x = baseX + dx;
      aplica();
      return true;
    };
    const solta = () => {
      if (!arrastando && !decidido) return;
      arrastando = false;
      pausaAte = performance.now() + RETOMA_APOS;
    };

    const tStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (e.touches.length === 1 && t) inicia(t.clientX, t.clientY);
    };
    const tMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && segue(t.clientX, t.clientY) && e.cancelable) e.preventDefault();
    };
    const tEnd = () => solta();

    const pDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (inicia(e.clientX, e.clientY)) {
        idPonteiro = e.pointerId;
        faixa.setPointerCapture?.(e.pointerId);
      }
    };
    const pMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.pointerId === idPonteiro) segue(e.clientX, e.clientY);
    };
    const pUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.pointerId === idPonteiro) {
        idPonteiro = -1;
        solta();
      }
    };
    const tecla = (e: KeyboardEvent) => {
      if (!mq.matches || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      const [a, b] = [trilho.children[0], trilho.children[1]] as HTMLElement[];
      const passo = a && b ? b.offsetLeft - a.offsetLeft : 300;
      x += e.key === 'ArrowLeft' ? passo : -passo;
      aplica();
      pausaAte = performance.now() + RETOMA_APOS * 2;
    };
    faixa.addEventListener('touchstart', tStart, { passive: true });
    faixa.addEventListener('touchmove', tMove, { passive: false });
    faixa.addEventListener('touchend', tEnd);
    faixa.addEventListener('touchcancel', tEnd);
    faixa.addEventListener('pointerdown', pDown);
    faixa.addEventListener('pointermove', pMove);
    faixa.addEventListener('pointerup', pUp);
    faixa.addEventListener('pointercancel', pUp);
    faixa.addEventListener('keydown', tecla);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      faixa.removeEventListener('touchstart', tStart);
      faixa.removeEventListener('touchmove', tMove);
      faixa.removeEventListener('touchend', tEnd);
      faixa.removeEventListener('touchcancel', tEnd);
      faixa.removeEventListener('pointerdown', pDown);
      faixa.removeEventListener('pointermove', pMove);
      faixa.removeEventListener('pointerup', pUp);
      faixa.removeEventListener('pointercancel', pUp);
      faixa.removeEventListener('keydown', tecla);
      trilho.style.transform = '';
    };
  }, [faixaRef, trilhoRef]);
}

export function Depoimentos() {
  const faixa = useRef<HTMLDivElement>(null);
  const trilho = useRef<HTMLUListElement>(null);
  useFaixaInfinita(faixa, trilho);
  return (
    <section aria-labelledby="depo-title" className="section-y overflow-hidden bg-surface-muted">
      <div className="container-page flex flex-col gap-10 lg:gap-16">
        <div className="flex flex-col gap-4 md:items-center md:text-center lg:gap-6">
          <SectionHeading id="depo-title" adesivo="Quem testou, conta" title="Teste feito, aprovado pela galera." align="center" className="md:items-center md:text-center" />
          <p className="reveal text-[17px] leading-[1.5] text-text-primary lg:text-[20px]">
            O que disseram as pessoas que testaram o app antes do lançamento.
          </p>
        </div>
        {/* Mobile e tablet: faixa que passa sozinha, bem devagar, como a de estabelecimentos (movida por JS,
            a lista vai duas vezes para o loop não ter emenda; a cópia fica escondida de leitores de tela).
            Dá para arrastar com o dedo; o loop é infinito. lg+: grade com os cards entrando em cascata. */}
        <div ref={faixa} tabIndex={0} role="region" aria-label="Depoimentos (use as setas para passar)" className="depo-faixa carrossel-fade no-scrollbar mx-[calc(50%-50vw)] pb-3 pl-[max(20px,calc(50vw-280px))] max-lg:-mt-3 max-lg:pt-3 md:pl-[max(48px,calc(50vw-412px))] lg:mx-0 lg:pb-0 lg:pl-0">
          <ul
            ref={trilho}
            className="depo-track flex w-max lg:grid lg:w-auto lg:grid-cols-3 lg:gap-7"
            aria-label="Depoimentos"
          >
            {[...TESTIMONIALS, ...TESTIMONIALS].map((t, k) => {
              const i = k % TESTIMONIALS.length;
              const copia = k >= TESTIMONIALS.length;
              return (
              <li
                key={k}
                aria-hidden={copia || undefined}
                className={`reveal depo mr-4 w-[min(290px,calc(100vw-72px))] shrink-0 md:mr-6 md:w-[340px] lg:mr-0 lg:w-auto ${copia ? 'lg:hidden' : ''}`}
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
      </div>
    </section>
  );
}
