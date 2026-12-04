import iconSearch from '../assets/icons/icon-search.svg';
import arrowDown from '../assets/icons/icon-arrow-down.svg';
import seta2 from '../assets/icons/seta-2.svg';
import seta3 from '../assets/icons/seta-3.svg';
import { SectionHeading } from '../components/SectionHeading';
import { cx } from '../components/ui';

const FILTROS_PERDIDOS = ['Música ao vivo', 'Área externa', 'Climatizado', 'Espaço kids', 'Estacionamento', 'Instagramável'];

function Numero({ n }: { n: string }) {
  return (
    <span className="inline-flex self-start rounded-lg bg-brand-black px-1.5 pb-1 text-[28px] font-extrabold leading-[1.12] tracking-[-1px] text-brand-yellow lg:rounded-2xl lg:pb-2 lg:pl-2.5 lg:pr-3 lg:pt-1">
      {n}
    </span>
  );
}

function Card({
  n,
  title,
  text,
  illus,
  delay,
}: {
  n: string;
  title: string;
  text: string;
  illus: React.ReactNode;
  delay: number;
}) {
  return (
    <li
      className="reveal card-solid flex min-w-0 flex-col px-3 pb-3 pt-6 md:flex-row md:gap-2 md:pt-3 lg:flex-col lg:gap-0 lg:pt-7"
      style={{ ['--reveal-delay' as string]: `${delay}ms` }}
    >
      <div className="flex flex-col gap-[10px] px-3 pb-6 md:flex-1 md:py-3 lg:min-h-[261px] lg:flex-none lg:pb-7 lg:pt-0">
        <Numero n={n} />
        <h3 className="text-balance text-[22px] font-bold leading-[1.25] tracking-[-0.5px] lg:text-[26px] baixa:text-[23px]">{title}</h3>
        <p className="text-[15px] leading-[1.55] text-text-secondary lg:text-[17px]">{text}</p>
      </div>
      <div className="relative mt-auto flex flex-col justify-center rounded-[20px] bg-surface-muted p-4 md:mt-0 md:w-[340px] md:shrink-0 lg:mt-auto lg:h-[245px] lg:w-auto lg:p-6">
        {illus}
      </div>
    </li>
  );
}

function Seta({ src, w, h, box, rot, flip, className }: { src: string; w: number; h: number; box: string; rot: number; flip?: boolean; className: string }) {
  return (
    <div aria-hidden="true" data-reveal className={cx('seta-wrap pointer-events-none absolute flex origin-bottom scale-[0.7] items-center justify-center md:scale-75 lg:scale-100', box, className)}>
      <div className="flex-none" style={{ transform: `rotate(${rot}deg)${flip ? " scaleY(-1)" : ""}` }}>
        {/* A caixa da seta é observada sozinha (data-reveal): o traço se refaz toda vez que ela volta à tela. */}
        <img src={src} alt="" width={w} height={h} className="draw-seta block" style={{ width: w, height: h }} />
      </div>
    </div>
  );
}

export function Dores() {
  return (
    <section aria-labelledby="dores-title" className="section-y bg-surface-white">
      <div className="container-page flex flex-col gap-10 lg:items-center lg:gap-16">
        <SectionHeading
          id="dores-title"
          adesivo="o desafio"
          title="Você investiu muito no seu espaço,"
          highlight="mas está cansado de…"
          align="center"
        />
        <ul className="grid w-full gap-6 md:grid-cols-1 lg:grid-cols-3">
          <Card
            n="01"
            delay={0}
            title="…ver seus diferenciais passarem despercebidos?"
            text="Música ao vivo, área externa, eventos, espaço kids: nas plataformas tradicionais, quase nunca dá para filtrar por isso."
            illus={
              <div className="flex flex-col gap-[10px]" aria-hidden="true">
                <div className="mr-14 flex min-w-0 items-center gap-2 rounded-pill max-[379px]:mr-0 border border-border-default bg-surface-white px-[14px] py-[10px] lg:mr-16">
                  <img src={iconSearch} alt="" width={16} height={16} className="size-4" />
                  <span className="min-w-0 truncate text-[14px] font-semibold leading-[1.2] text-text-secondary">Pesquisar restaurante</span>
                </div>
                <div className="flex flex-wrap gap-2 max-[479px]:gap-1.5">
                  {FILTROS_PERDIDOS.map((f) => (
                    <span
                      key={f}
                      className="whitespace-nowrap rounded-pill border-[1.5px] border-dashed border-border-default px-3 py-[7px] text-[14px] font-semibold leading-none text-text-secondary line-through opacity-80 max-[479px]:px-2.5 max-[479px]:py-[6px] max-[479px]:text-[12.5px] lg:text-[16px]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <Seta src={seta3} w={152.534} h={76.267} rot={53.61} box="left-[calc(50%+116.59px)] top-[-58px] h-[168.038px] w-[151.889px] -translate-x-1/2 max-lg:left-[calc(100%-62px)] max-lg:top-[-88px] md:max-lg:top-[-60px]" className="max-[379px]:hidden" />
              </div>
            }
          />
          <Card
            n="02"
            delay={120}
            title="…depender do algoritmo para ser visto?"
            text="Cada post disputa atenção no feed. Impulsionar custa caro e o retorno é difícil de prever, até para divulgar eventos e promoções."
            illus={
              <div className="flex flex-col gap-2" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className={cx('items-center gap-[10px] rounded-xl bg-surface-white px-2 py-[6px]', i === 2 ? 'hidden lg:flex' : 'flex')}>
                    <span className="size-8 shrink-0 rounded-lg bg-surface-muted" />
                    <span className="flex min-w-0 flex-1 flex-col gap-[5px]">
                      <span className="h-[7px] w-full max-w-[120px] rounded bg-surface-muted" />
                      <span className="h-[7px] w-[80px] rounded bg-surface-muted" />
                    </span>
                    <span className="text-[14px] font-semibold leading-[1.2] text-text-secondary">Patrocinado</span>
                  </div>
                ))}
                <div className="flex items-center gap-[10px] rounded-xl border-2 border-brand-pink bg-surface-white py-[10px] pl-[10px] pr-3">
                  <span className="flex min-w-0 flex-1">
                    <span className="h-[7px] w-full max-w-[120px] rounded bg-surface-muted" />
                  </span>
                  <span className="text-[14px] font-semibold leading-[1.2] text-brand-pink">Seu post lá no final</span>
                </div>
                <Seta src={seta2} w={227.469} h={113.735} rot={59.83} box="left-[calc(50%+16.66px)] top-[-36.33px] h-[253.815px] w-[212.647px] -translate-x-1/2 max-lg:left-[calc(50%-10px)] max-lg:top-[-94px] md:max-lg:left-[calc(50%-40px)] md:max-lg:top-[-62px]" className="" />
              </div>
            }
          />
          <Card
            n="03"
            delay={240}
            title="…perder um pedaço de cada venda em comissão?"
            text="Você precisa de um parceiro que inspire e leve as pessoas a viverem experiências no seu local, sem te fazer perder margem e lucro."
            illus={
              <div className="flex flex-col gap-[14px] max-lg:gap-6" aria-hidden="true">
                <span className="text-[14px] font-semibold leading-[1.2]">Seus pedidos</span>
                <span className="flex gap-1">
                  <span className="h-11 flex-1 rounded-[10px] bg-brand-black" />
                  <span className="h-11 w-[70px] rounded-[10px] bg-brand-pink" />
                </span>
                <span className="flex justify-between gap-2 text-[14px] font-semibold leading-[1.2]">
                  <span className="text-text-secondary">o que fica com você</span>
                  <span className="text-brand-pink">comissão do app</span>
                </span>
                <Seta src={seta3} w={152.534} h={76.267} rot={53.61} box="left-[calc(50%+116.59px)] top-[-41.84px] h-[168.038px] w-[151.889px] -translate-x-1/2 max-lg:left-[calc(100%-62px)] max-lg:top-[-94px] md:max-lg:top-[-64px]" className="max-md:scale-[0.6]" />
              </div>
            }
          />
        </ul>
        <a
          href="#o-que-e"
          className="reveal group inline-flex items-center gap-3 self-center whitespace-nowrap rounded-pill bg-brand-black py-2 pl-5 pr-2 text-[15px] font-semibold max-[379px]:min-h-12 max-[379px]:px-5 max-[379px]:text-[14px] leading-[1.2] text-text-inverse lg:gap-5 lg:py-3 lg:pl-9 lg:pr-3 lg:text-[20px]"
        >
          Spoiler: dá pra ser MUITO diferente.
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-yellow-grad to-brand-pink max-[379px]:hidden lg:size-[52px]">
            <img src={arrowDown} alt="" width={24} height={24} className="bounce-down size-4 lg:size-6" />
          </span>
        </a>
      </div>
    </section>
  );
}
