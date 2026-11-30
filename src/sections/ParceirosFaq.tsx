import appStore48w from '../assets/img/store-appstore-48.webp';
import googlePlay72w from '../assets/img/store-googleplay-72.webp';
import { Faq } from '../components/Faq';
import { Marquee } from '../components/Marquee';
import { SectionHeading } from '../components/SectionHeading';
import { MaybeLink } from '../components/ui';
import { PARTNERS } from '../content/partners';
import { STORE_LINKS } from '../content/site';
import { track } from '../lib/track';

export function ParceirosFaq() {
  return (
    <section aria-labelledby="parceiros-title" className="section-y bg-surface-white">
      <div className="container-page flex flex-col gap-16 lg:flex-row lg:items-start lg:gap-24">
        <div className="flex min-w-0 flex-col gap-6 lg:flex-1">
          <SectionHeading id="parceiros-title" adesivo="Quem tá no Tuts" title="Muitos dentre os melhores da gastronomia já estão por aqui.">
            <p className="text-[17px] leading-[1.55] text-text-secondary lg:text-[20px] lg:leading-[1.5]">
              Bar, café, restaurante, doceria… olha quem já cadastrou o espaço no Tuts.
            </p>
          </SectionHeading>
          <div className="reveal -mx-5 md:mx-0">
            <Marquee partners={PARTNERS} />
          </div>
          <p className="text-[14px] font-bold leading-[1.2] text-brand-pink md:text-[16px] md:leading-none">
            + um monte de gente boa, e o seu espaço pode ser o próximo.
          </p>
          <div className="reveal card-solid flex flex-col gap-5 p-4 md:p-7">
            <p className="text-center text-[16px] font-semibold text-text-primary md:text-[20px]">
              Quer ver como seu espaço aparece?
              <br />
              Baixe o app e teste como usuário:
            </p>
            <div className="flex flex-col gap-3 md:flex-row">
              <MaybeLink
                link={STORE_LINKS.appStore}
                onClick={() => track({ event: 'app_store_click', section: 'parceiros' })}
                className="flex h-12 shrink-0 items-center justify-center gap-[10px] rounded-pill bg-brand-black md:flex-1 pl-[18px] pr-[22px] text-[15px] font-bold text-text-inverse"
              >
                <img src={appStore48w} alt="" width={24} height={24} className="size-6" />
                Baixar na App Store
              </MaybeLink>
              <MaybeLink
                link={STORE_LINKS.googlePlay}
                onClick={() => track({ event: 'google_play_click', section: 'parceiros' })}
                className="flex h-12 shrink-0 items-center justify-center gap-[10px] rounded-pill bg-brand-black md:flex-1 pl-[18px] pr-[22px] text-[15px] font-bold text-text-inverse"
              >
                <span className="relative size-6 overflow-hidden">
                  <img src={googlePlay72w} alt="" width={35} height={35} className="absolute left-[-31.91%] top-[-23.4%] size-[146.81%] max-w-none" />
                </span>
                Baixar no Google Play
              </MaybeLink>
            </div>
          </div>
        </div>
        <div id="duvidas" aria-labelledby="duvidas-title" role="region" className="reveal w-full lg:w-[560px] lg:shrink-0">
          <Faq />
        </div>
      </div>
    </section>
  );
}
