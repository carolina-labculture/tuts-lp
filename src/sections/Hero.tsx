import forma from '../assets/icons/hero-forma-organica.svg';
import { Phone } from '../components/Phone';
import { Adesivo, ButtonPill } from '../components/ui';

function Badge({ children, className, small = false }: { children: string; className: string; small?: boolean }) {
  return (
    <span
      className={`absolute whitespace-nowrap rounded-pill border-brand-black bg-surface-white font-semibold leading-[1.2] text-text-primary ${
        small
          ? 'border-2 px-2 py-[5px] text-[12px] drop-shadow-[2.5px_2.5px_0_#000]'
          : 'border-[2.405px] px-3 py-[10px] text-[16.835px] drop-shadow-[4.81px_4.81px_0_#000]'
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Hero() {
  return (
    <section id="topo" aria-labelledby="hero-title" className="on-dark relative overflow-hidden bg-brand-black pt-16 md:pt-[88px] lg:pt-0">
      <div className="mx-auto flex max-w-page flex-col px-5 pt-5 max-md:max-w-[600px] md:px-12 md:max-lg:max-w-[920px] md:pt-16 lg:flex-row lg:items-start lg:gap-10 lg:px-12 lg:pb-16 lg:pt-[144px] xl:px-24 xl:pb-20 xl:pt-[164px]">
        {/* Conteúdo */}
        <div className="relative z-10 flex flex-col gap-6 lg:min-w-0 lg:flex-1 lg:gap-10 lg:pt-4">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-5">
              <Adesivo tone="dark" className="hero-in [--d:0s]">Tuts App Brasil</Adesivo>
              <h1 id="hero-title" className="hero-in [--d:0.1s] text-[clamp(26px,8.2vw,32px)] min-[560px]:text-[38px] md:max-w-[600px] lg:max-w-none font-extrabold leading-[1.08] tracking-[-1px] text-text-inverse md:text-[44px] md:tracking-[-1.25px] lg:text-[48px] baixa:text-[42px] lg:tracking-[-1.5px]">
                Do ambiente ao cardápio, cada detalhe do seu espaço ganha{' '}
                <span className="hero-destaque mt-[6px] inline-block whitespace-nowrap rounded-[10px] bg-surface-base pb-1 pl-2 pr-[10px] text-text-primary md:mt-5 lg:rounded-[14px] lg:pb-2 lg:pl-[14px] lg:pr-[18px] lg:pt-[2px]">
                  destaque no Tuts.
                </span>
              </h1>
            </div>
            <p className="hero-in [--d:0.2s] text-[15px] leading-[1.55] min-[560px]:text-[17px] text-text-inverse-muted md:max-w-[560px]">
              Música ao vivo, happy hour... No Tuts, as pessoas escolhem o rolê pelo que querem viver. Coloque o seu
              estabelecimento no caminho delas, no momento exato da busca.
            </p>
          </div>
          <div className="hero-in [--d:0.3s]">
            <ButtonPill label="Cadastrar meu espaço" ctaId="hero_cadastrar" section="hero" />
          </div>
        </div>

        {/* Colagem — desktop/tablet */}
        <div className="hero-colagem relative mx-auto mt-16 hidden h-[620px] w-[540px] shrink-0 md:block lg:mt-0 lg:h-[527px] lg:w-[459px] xl:h-[620px] xl:w-[540px]">
          <div className="absolute left-0 top-0 h-[620px] w-[540px] origin-top-left lg:scale-[0.85] xl:scale-100">
          <img
            src={forma}
            alt=""
            className="pointer-events-none absolute left-[-224.33px] top-[-153.97px] size-[920.7px] max-w-none"
          />
          {/* Selo fica ATRÁS do celular, como na ordem de camadas do Figma (2154:6693). */}
          <div className="absolute left-[362.48px] top-[-79.78px] flex size-[192.6px] items-center justify-center" aria-hidden="true">
            <div className="relative size-[167.478px] rotate-[9.41deg] rounded-full border-[3.865px] border-brand-black bg-brand-yellow spin-slow">
              <p className="absolute left-[calc(50%+6.34px)] top-[calc(50%-47.53px)] flex h-[92.252px] w-[120.559px] -translate-x-1/2 items-center justify-center">
                <span className="block w-[115.323px] rotate-[3.69deg] text-center text-[17.142px] font-bold leading-none text-text-primary">
                  Parceria
                  <br />
                  de verdade:
                  <br />
                  acessível
                  <br />e sem comissão
                </span>
              </p>
            </div>
          </div>
          <div className="absolute left-[75.7px] top-[-34.37px] w-[337.013px] float-slow">
            <Phone sizes="(max-width: 767px) 1px, 337px" />
          </div>
          <Badge className="left-[363px] top-[188px] badge-float badge-float-1">Eventos e promoções</Badge>
          <Badge className="left-[360.88px] top-[408.41px] badge-float badge-float-2">+50 filtros de busca</Badge>
          <Badge className="left-[-19.16px] top-[514.72px] badge-float badge-float-3">Pedidos no seu Link</Badge>
          <p className="sr-only">Parceria de verdade: acessível e sem comissão. Eventos e promoções, mais de 50 filtros de busca e pedidos no seu link.</p>
          </div>
        </div>

        {/* Colagem — mobile: celular cortado */}
        <div className="hero-colagem relative mt-10 h-[364px] overflow-hidden md:hidden max-[379px]:h-[330px]">
          {/* Em telas intermediárias (520–767px) sobra espaço ao lado do celular: o selo aparece atrás dele. */}
          <div className="absolute left-[calc(50%+126px)] top-[4px] hidden size-[122px] min-[560px]:block" aria-hidden="true">
            <div className="relative flex size-full rotate-[9deg] items-center justify-center rounded-full border-[3px] border-brand-black bg-brand-yellow">
              <span className="block w-[86px] rotate-[3deg] text-center text-[12.5px] font-bold leading-none text-text-primary">
                Parceria
                <br />
                de verdade:
                <br />
                acessível
                <br />e sem comissão
              </span>
            </div>
          </div>
          <div className="absolute left-1/2 top-[2px] w-[309px] -translate-x-1/2 max-[379px]:w-[276px]">
            <Phone sizes="(min-width: 768px) 1px, 309px" />
          </div>
          {/* Mobile: duas badges fixas, uma de cada lado do celular, para não cobrir a tela do app.
              Posicionadas a partir do centro (do celular), não das bordas, para não se afastarem em telas maiores. */}
          <div aria-hidden="true">
            <Badge small className="right-[max(10px,calc(50%-230px))] top-[58px] max-[379px]:top-[52px] min-[560px]:top-[136px] badge-float badge-float-sm badge-float-1">Eventos e promoções</Badge>
            <Badge small className="left-[max(10px,calc(50%-230px))] top-[282px] max-[379px]:top-[250px] badge-float badge-float-sm badge-float-2">+50 filtros de busca</Badge>
          </div>
        </div>
      </div>
    </section>
  );
}
