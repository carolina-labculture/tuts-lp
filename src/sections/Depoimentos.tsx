import { SectionHeading } from '../components/SectionHeading';
import { TESTIMONIALS } from '../content/testimonials';

export function Depoimentos() {
  return (
    <section aria-labelledby="depo-title" className="section-y overflow-hidden bg-surface-muted">
      <div className="container-page flex flex-col gap-10 lg:gap-16">
        <div className="flex flex-col gap-4 md:items-center md:text-center lg:gap-6">
          <SectionHeading id="depo-title" adesivo="Quem testou, conta" title="Teste feito, aprovado pela galera." align="center" className="md:items-center md:text-center" />
          <p className="reveal text-[17px] leading-[1.5] text-text-primary lg:text-[20px]">
            O que disseram as pessoas que testaram o app antes do lançamento.
          </p>
        </div>
        {/* Mobile e tablet: faixa que passa sozinha, bem devagar, como a de estabelecimentos (animação CSS,
            a lista vai duas vezes para o loop não ter emenda; a cópia fica escondida de leitores de tela).
            Pausa enquanto a pessoa segura o dedo. Com redução de movimento vira rolagem lateral normal.
            lg+: grade com os cards entrando em cascata. */}
        <div className="depo-faixa carrossel-fade no-scrollbar mx-[calc(50%-50vw)] pb-3 pl-[max(20px,calc(50vw-280px))] max-lg:-mt-3 max-lg:pt-3 md:pl-[max(48px,calc(50vw-412px))] lg:mx-0 lg:pb-0 lg:pl-0">
          <ul
            className="depo-track flex w-max lg:grid lg:w-auto lg:grid-cols-3 lg:gap-7"
            style={{ ['--depo-dur' as string]: `${TESTIMONIALS.length * 22}s` }}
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
