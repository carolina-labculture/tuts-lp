import linha from '../assets/icons/linha-tracejada.svg';
import { SectionHeading } from '../components/SectionHeading';
import { ButtonPill, cx } from '../components/ui';

const PASSOS = [
  { n: '1', title: 'Faça seu cadastro', text: 'Informe os dados básicos do seu estabelecimento. Leva menos de 1 minuto.', left: 39, top: 70 },
  { n: '2', title: 'Acesse o portal', text: 'Entre na plataforma do Tuts pra configurar e gerenciar seu espaço.', left: 369, top: 30 },
  { n: '3', title: 'Monte seu perfil', text: 'Fotos, horários, cardápio, características, eventos e promoções.', left: 699, top: 90 },
  { n: '4', title: 'Seja descoberto', text: 'Com o perfil publicado, seu lugar aparece no app pra novos clientes.', left: 1009, top: 30 },
];

export function ComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="como-title" className="on-dark section-y bg-brand-black">
      <div className="container-page flex flex-col gap-10 lg:items-center lg:gap-16">
        <SectionHeading id="como-title" adesivo="Como funciona" title="Em 4 passos seu espaço tá no app." align="center" tone="dark" className="md:items-center md:text-center" />

        <div className="relative w-full lg:mx-auto lg:h-[400px] lg:max-w-[1200px] xl:h-[360px]">
          <img
            src={linha}
            alt=""
            width={1200}
            height={160}
            loading="lazy"
            className="draw-x reveal pointer-events-none absolute left-0 top-0 hidden h-[160px] w-full lg:block"
          />
          <ol className="relative flex flex-col gap-0 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:block">
            {PASSOS.map((p, i) => (
              <li
                key={p.n}
                className="reveal relative flex gap-4 pb-8 last:pb-0 md:flex-col md:gap-[14px] md:pb-0 lg:absolute lg:w-[min(200px,16.67%)] lg:[left:var(--x)] lg:[top:var(--y)]"
                style={{
                  ['--x' as string]: `${(p.left / 1200) * 100}%`,
                  ['--y' as string]: `${p.top}px`,
                  ['--reveal-delay' as string]: `${i * 150}ms`,
                }}
              >
                {/* linha vertical tracejada (mobile) */}
                {i < PASSOS.length - 1 && (
                  <span aria-hidden="true" className="absolute bottom-0 left-[25px] top-[52px] border-l-2 border-dashed border-brand-pink md:hidden" />
                )}
                <span
                  className={cx(
                    'relative flex size-[52px] shrink-0 items-center justify-center rounded-full text-[22px] font-bold leading-[1.25] tracking-[-0.5px] md:size-16 lg:size-[76px] lg:text-[26px]',
                    i === 3 ? 'bg-brand-pink text-text-inverse' : 'bg-brand-yellow text-text-primary',
                  )}
                  aria-hidden="true"
                >
                  {p.n}
                </span>
                <div className="flex flex-col gap-1 pt-2 md:gap-[14px] md:pt-0">
                  <h3 className="text-balance text-[22px] font-bold leading-[1.25] tracking-[-0.5px] text-text-inverse lg:text-[26px]">
                    <span className="sr-only">Passo {p.n}: </span>
                    {p.title}
                  </h3>
                  <p className="text-[15px] leading-[1.55] text-text-inverse-muted lg:text-[17px]">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="reveal flex flex-col items-start gap-6 rounded-[24px] border border-border-dark bg-surface-dark-raised p-6 md:items-center md:text-center lg:flex-row lg:gap-8 lg:rounded-pill lg:py-4 lg:pl-10 lg:pr-4 lg:text-left">
          <p className="text-[17px] leading-[1.55] text-text-inverse">
            E depois? Você edita o perfil quando quiser e conta com nosso time pelo WhatsApp.
          </p>
          <ButtonPill label="Cadastrar meu espaço" ctaId="como_cadastrar" section="como_funciona" className="shrink-0 lg:h-[52px]" />
        </div>
      </div>
    </section>
  );
}
