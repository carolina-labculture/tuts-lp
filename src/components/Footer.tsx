import logo from '../assets/img/logo-tuts-240.webp';
import mail from '../assets/icons/icon-mail.svg';
import whats from '../assets/icons/icon-whatsapp-footer.svg';
import { EMAIL, LAB_CULTURE, LEGAL, LEGAL_LINKS, STORE_LINKS, WHATSAPP_DISPLAY, WHATSAPP_URL } from '../content/site';
import { track } from '../lib/track';
import { CookiePrefsLink } from './CookieBanner';
import { SocialLinks } from './SocialLinks';
import { IconMask, MaybeLink } from './ui';
import appStore48w from '../assets/img/store-appstore-48.webp';
import googlePlay72w from '../assets/img/store-googleplay-72.webp';

export function Footer() {
  return (
    <footer className="on-dark bg-brand-black text-text-inverse">
      <div className="container-page flex flex-col gap-6 py-12 lg:gap-8 lg:py-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-3 lg:gap-4">
            <img src={logo} alt="Tuts" width={240} height={91} loading="lazy" className="h-[29px] w-[76px] md:h-11 md:w-[114px]" />
            <p className="text-[15px] leading-[1.4] text-text-inverse-muted">Descubra, escolha, aproveite.</p>
          </div>
          <div className="flex flex-col gap-5 md:items-end">
            <SocialLinks className="gap-x-5 md:gap-x-8" />
            <div className="flex flex-wrap gap-3">
              <MaybeLink
                link={STORE_LINKS.appStore}
                onClick={() => track({ event: 'app_store_click', section: 'rodape' })}
                className="inline-flex h-11 items-center gap-2 rounded-pill border-[1.5px] border-white/25 pl-3 pr-4 text-[14px] font-semibold text-text-inverse transition-colors hover:border-brand-yellow hover:text-brand-yellow"
              >
                <img src={appStore48w} alt="" width={22} height={22} className="size-[22px]" />
                App Store
              </MaybeLink>
              <MaybeLink
                link={STORE_LINKS.googlePlay}
                onClick={() => track({ event: 'google_play_click', section: 'rodape' })}
                className="inline-flex h-11 items-center gap-2 rounded-pill border-[1.5px] border-white/25 pl-3 pr-4 text-[14px] font-semibold text-text-inverse transition-colors hover:border-brand-yellow hover:text-brand-yellow"
              >
                <span className="relative size-[22px] overflow-hidden">
                  <img src={googlePlay72w} alt="" width={32} height={32} className="absolute left-[-31.91%] top-[-23.4%] size-[146.81%] max-w-none" />
                </span>
                Google Play
              </MaybeLink>
            </div>
          </div>
        </div>
        <ul className="flex flex-col gap-4 md:flex-row md:gap-9">
          <li>
            <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 text-[15px] font-semibold transition-colors hover:text-brand-yellow">
              <IconMask src={mail} className="size-6" />
              {EMAIL}
            </a>
          </li>
          <li>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track({ event: 'whatsapp_click', section: 'rodape' })}
              className="inline-flex items-center gap-2 text-[15px] font-semibold transition-colors hover:text-brand-yellow"
            >
              <IconMask src={whats} className="size-6" />
              <span>
                <span className="sr-only">WhatsApp </span>
                {WHATSAPP_DISPLAY}
              </span>
            </a>
          </li>
        </ul>
        <hr className="border-border-dark" />
        <div className="grid gap-3 text-[15px] leading-[1.45] text-text-inverse-muted md:grid-cols-[1fr_auto] md:gap-x-8">
          <p>
            {LEGAL.razaoSocial}
            <span className="hidden md:inline"> · </span>
            <br className="md:hidden" />
            CNPJ {LEGAL.cnpj}
          </p>
          <ul className="flex flex-col gap-3 font-semibold text-text-inverse md:flex-row md:gap-5 md:font-medium">
            <li>
              <MaybeLink link={LEGAL_LINKS.privacidade} className="hover:text-brand-yellow" />
            </li>
            <li>
              <MaybeLink link={LEGAL_LINKS.termos} className="hover:text-brand-yellow" />
            </li>
            <li>
              <CookiePrefsLink className="text-left hover:text-brand-yellow" />
            </li>
          </ul>
          <p>
            Desenvolvido por <MaybeLink link={LAB_CULTURE} className="font-bold text-text-inverse transition-colors hover:text-brand-yellow" />
          </p>
        </div>
      </div>
    </footer>
  );
}
