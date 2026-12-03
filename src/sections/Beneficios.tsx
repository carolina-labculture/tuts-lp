import type { ReactNode } from 'react';
import forma380 from '../assets/icons/forma-rosa-380.svg';
import forma260 from '../assets/icons/forma-rosa-260.svg';
import whats from '../assets/icons/icon-whatsapp-24.svg';
import perfil480w from '../assets/img/foto-perfil-480.webp';
import perfil720w from '../assets/img/foto-perfil-720.webp';
import evento500w from '../assets/img/foto-evento-500.webp';
import evento750w from '../assets/img/foto-evento-750.webp';
import { SectionHeading } from '../components/SectionHeading';
import { ButtonPill, cx } from '../components/ui';

const SIZES = '(min-width: 768px) 452px, calc(100vw - 76px)';

// Só WebP: aceito no compartilhamento público e suportado por todos os navegadores atuais.
function Foto({ srcSet, fallback, alt, className }: { srcSet: string; fallback: string; alt: string; className: string }) {
  return (
    <img
      src={fallback}
      srcSet={srcSet}
      sizes={SIZES}
      alt={alt}
      width={1536}
      height={1024}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

/** Área visual 560×440 (desktop/tablet); no mobile vira um card simples, sem rotação. */
function Visual({
  forma,
  box,
  rot,
  delay = 0,
  children,
}: {
  forma: { src: string; size: number; left: number; top: number };
  box: { left: number; top: number; w: number; h: number };
  rot: number;
  /** Defasagem (s) da flutuação, para os três cards não subirem juntos. */
  delay?: number;
  children: ReactNode;
}) {
  return (
    <div className="reveal benefit-visual relative w-full md:mx-auto md:h-[440px] md:w-[560px] md:shrink-0 lg:mx-0 lg:[zoom:0.88]" aria-hidden="false">
      <img
        src={forma.src}
        alt=""
        width={forma.size}
        height={forma.size}
        loading="lazy"
        className="benefit-forma pointer-events-none absolute hidden max-w-none md:block"
        style={{ left: forma.left, top: forma.top, width: forma.size, height: forma.size }}
      />
      <div
        className="benefit-box md:absolute md:flex md:items-center md:justify-center"
        style={{ ['--l' as string]: `${box.left}px`, ['--t' as string]: `${box.top}px`, ['--w' as string]: `${box.w}px`, ['--h' as string]: `${box.h}px` }}
      >
        <div className="benefit-float w-full max-md:mx-auto max-md:max-w-[340px] md:w-auto" style={{ ['--float-delay' as string]: `${-delay}s` }}>
          <div className="benefit-card w-full md:w-[500px]" style={{ ['--rot' as string]: `${rot}deg` }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function Texto({ n, title, text, cta }: { n: string; title: ReactNode; text: string; cta?: boolean }) {
  return (
    <div className="reveal flex flex-col items-start gap-3 lg:min-w-0 lg:flex-1 lg:gap-4">
      <span className="rounded-pill bg-brand-black px-3 py-[5px] text-[19px] font-bold leading-[1.25] tracking-[-0.3px] text-brand-yellow md:px-[14px] md:py-[6px] md:text-[22px]">
        {n}
      </span>
      <h3 className="text-balance text-[22px] font-bold leading-[1.25] tracking-[-0.5px] md:text-[40px] md:font-extrabold md:leading-[1.08] md:tracking-[-1.25px] lg:text-[48px] lg:tracking-[-1.5px]">
        {title}
      </h3>
      <p className="text-[17px] leading-[1.5] text-text-secondary lg:text-[20px]">{text}</p>
      {cta && <ButtonPill label="Cadastrar meu espaço" ctaId="beneficios_cadastrar" section="beneficios" className="mt-2 hidden md:inline-flex" />}
    </div>
  );
}

function Linha({ children, reverse }: { children: ReactNode; reverse?: boolean }) {
  return (
    <li className={cx('flex flex-col gap-6 md:gap-10 lg:flex-row lg:items-center lg:gap-24', reverse && 'lg:flex-row-reverse')}>{children}</li>
  );
}

const CHIP_GRUPOS: Array<{ titulo: string; chips: Array<[string, string]> }> = [
  {
    titulo: 'COMODIDADES',
    chips: [
      ['♿', 'Acessibilidade'],
      ['☀️', 'Área externa'],
      ['🎠', 'Espaço kids'],
      ['❄️', 'Climatizado'],
    ],
  },
  {
    titulo: 'CULINÁRIA',
    chips: [
      ['🍽️', 'Árabe'],
      ['🍴', 'Brasileira'],
      ['🔥', 'Churrasco'],
    ],
  },
  {
    titulo: 'ESTILO MUSICAL',
    chips: [
      ['🎶', 'Eletrônica / House'],
      ['🎸', 'Ao vivo'],
    ],
  },
];

export function Beneficios() {
  return (
    <section id="beneficios" aria-labelledby="beneficios-title" className="section-y bg-surface-white">
      <div className="container-page flex flex-col gap-12 md:gap-16 lg:gap-24">
        <SectionHeading
          id="beneficios-title"
          adesivo="Benefícios"
          title="Seu espaço merece mais destaque."
          highlight="Veja como o Tuts te ajuda nisso."
        />
        <ol className="flex flex-col gap-16 lg:gap-24">
          <Linha>
            <Texto
              n="01"
              title="Monte seu perfil do seu jeito."
              text="Fotos, cardápio, horários e endereço com rota no mapa. Quem abre já vê se tá aberto."
            />
            <Visual forma={{ src: forma380, size: 380, left: 190, top: 30 }} box={{ left: 15.59, top: 61.24, w: 510.793, h: 335.256 }} rot={2}>
              <div className="card-solid flex flex-col gap-[10px] p-3.5 md:gap-[14px] md:p-6">
                <Foto
                  srcSet={`${perfil480w} 480w, ${perfil720w} 720w`}
                  fallback={perfil720w}
                  alt="Exemplo de foto da fachada de um restaurante no perfil do Tuts"
                  className="h-[150px] w-full rounded-[18px] object-cover md:h-[180px] md:rounded-[24px]"
                />
                <p className="text-[18px] font-bold leading-[1.25] tracking-[-0.3px] md:text-[26px] md:tracking-[-0.5px]">Nome do seu restaurante</p>
                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                  <span className="rounded-pill bg-status-open-bg px-2 py-[3px] text-[12px] md:px-[10px] md:py-1 md:text-[14px] font-semibold leading-[1.2] text-status-open">
                    Aberto até às 23:00
                  </span>
                  <span className="text-[12px] font-semibold leading-[1.2] text-brand-pink md:text-[14px]">Abrir no mapa</span>
                </div>
              </div>
            </Visual>
          </Linha>

          <Linha reverse>
            <Texto
              n="02"
              title={
                <>
                  <span className="md:text-brand-pink">50+</span> características que viram filtro para o usuário.
                </>
              }
              text="Comodidades, culinária, estilo musical e tipo de local. Acessibilidade, área externa, espaço kids: tudo o que te diferencia ajuda o cliente certo a te escolher."
            />
            <Visual forma={{ src: forma380, size: 380, left: -26.5, top: -6.45 }} box={{ left: 11.35, top: 33.31, w: 511.212, h: 347.249 }} rot={-2} delay={2}>
              <div className="card-solid flex flex-col gap-[10px] overflow-clip p-3.5 leading-[1.2] md:gap-[14px] md:p-7">
                {CHIP_GRUPOS.map((g) => (
                  <div key={g.titulo} className="flex flex-col gap-2 md:gap-[14px]">
                    <p className="text-[12px] font-bold tracking-overline text-text-secondary md:text-[17px]">{g.titulo}</p>
                    <ul className="flex flex-wrap gap-1.5 text-[11px] font-semibold md:gap-2 md:text-[14px]">
                      {g.chips.map(([e, l]) => (
                        <li key={l} className="flex items-center gap-1 whitespace-nowrap rounded-pill bg-surface-muted px-2 py-1.5 md:p-2">
                          <span aria-hidden="true">{e}</span>
                          {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Visual>
          </Linha>

          <Linha>
            <Texto
              n="03"
              title="Divulgue seus eventos e promoções."
              text="Noite do vinho, happy hour, promo da semana: publica no app e aparece pra quem tá decidindo o rolê."
            />
            <Visual forma={{ src: forma380, size: 380, left: 200.59, top: -1.42 }} box={{ left: 37.05, top: 34.5, w: 512.643, h: 388.224 }} rot={2} delay={4}>
              <div className="card-solid flex flex-col overflow-clip pb-4 md:pb-7">
                <Foto
                  srcSet={`${evento500w} 500w, ${evento750w} 750w`}
                  fallback={evento750w}
                  alt="Exemplo de evento divulgado no app: Noite do Vinho"
                  className="h-[160px] w-full object-cover md:h-[220px]"
                />
                <div className="flex flex-col items-start gap-1.5 px-3.5 pt-3.5 md:gap-2 md:px-7 md:pt-5">
                  <span className="rounded-pill bg-brand-pink px-2.5 py-[3px] text-[12px] md:px-3 md:py-[5px] md:text-[14px] font-semibold leading-[1.2] text-text-inverse">
                    Sexta · 20:00
                  </span>
                  <p className="text-[18px] font-bold leading-[1.25] tracking-[-0.3px] md:text-[26px] md:tracking-[-0.5px]">Noite do Vinho</p>
                  <p className="text-[12.5px] leading-[1.5] text-text-secondary md:text-[15px]">No seu estabelecimento · aba Eventos do app</p>
                </div>
              </div>
            </Visual>
          </Linha>

          <Linha reverse>
            <Texto
              n="04"
              cta
              title="Cadastre seu link delivery e receba pedidos."
              text="Quem quiser pedir chega direto no seu link. Sem intermediário e sem comissão do Tuts."
            />
            <Visual forma={{ src: forma260, size: 260, left: -15, top: 61.36 }} box={{ left: 21.84, top: 84.85, w: 507.827, h: 250.308 }} rot={-2}>
              <div className="card-solid flex flex-col gap-3 p-3.5 md:gap-[18px] md:p-7">
                <p className="text-center text-[18px] font-bold leading-[1.25] tracking-[-0.3px] md:text-left md:text-[26px] md:tracking-[-0.5px]">Pedido direto com você</p>
                <span className="flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp px-4 py-[10px] text-[14px] font-bold leading-none text-text-inverse md:gap-3 md:rounded-[14px] md:px-5 md:py-[14px] md:text-[16px]">
                  <img src={whats} alt="" width={24} height={24} className="size-5 md:size-6" />
                  Seu link delivery
                </span>
                <p className="flex items-center gap-2 md:gap-3">
                  <span className="text-[30px] font-extrabold leading-[1.08] tracking-[-1.5px] text-brand-pink md:text-[48px]">0%</span>
                  <span className="text-[13px] leading-[1.45] text-text-secondary md:text-[17px] md:leading-[1.55]">de comissão cobrada pelo Tuts</span>
                </p>
              </div>
            </Visual>
            <ButtonPill label="Cadastrar meu espaço" ctaId="beneficios_cadastrar" section="beneficios" className="self-start md:hidden" />
          </Linha>
        </ol>
      </div>
    </section>
  );
}
