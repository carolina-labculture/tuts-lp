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
        {/* Mobile: carrossel com scroll-snap (rolável por toque e teclado). md+: grade. */}
        <ul
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-3 max-md:-mt-3 max-md:pt-3 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 lg:gap-7"
          aria-label="Depoimentos"
          tabIndex={0}
        >
          {TESTIMONIALS.map((t, i) => (
            <li
              key={i}
              className="reveal reveal-fade-mobile card-solid w-[290px] shrink-0 snap-start p-4 md:w-auto md:p-6 lg:min-h-[276px] lg:p-7"
              style={{ ['--reveal-delay' as string]: `${(i % 3) * 100}ms` }}
            >
              <figure className="flex flex-col gap-2">
                <span aria-hidden="true" className="text-[48px] font-extrabold leading-[1.08] tracking-[-1.5px] text-brand-pink">
                  “
                </span>
                <blockquote className="text-[15px] leading-[1.55] text-text-primary md:text-[17px]">
                  <p>{t}</p>
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
