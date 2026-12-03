import { useCallback, useEffect, useRef, useState } from 'react';
import logo from '../assets/img/logo-tuts-240.webp';
import iconMenu from '../assets/icons/icon-menu.svg';
import iconClose from '../assets/icons/icon-close.svg';
import menuSeta from '../assets/icons/menu-seta.svg';
import iconWhats from '../assets/icons/icon-whatsapp-24.svg';
import { NAV, WHATSAPP_URL } from '../content/site';
import { ButtonPill } from './ui';
import { SocialLinks } from './SocialLinks';
import { track } from '../lib/track';

export function Header() {
  const [open, setOpen] = useState(false);
  const openBtn = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    openBtn.current?.focus();
  }, []);

  // Esc fecha, foco preso no menu enquanto aberto, rolagem do fundo bloqueada.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = drawer.current?.querySelector<HTMLElement>('button, a');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !drawer.current) return;
      const items = Array.from(drawer.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      if (!items.length) return;
      const firstEl = items[0]!;
      const lastEl = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  // Fecha o menu se a tela crescer para o layout com navegação.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <header className="on-dark fixed inset-x-0 top-0 z-40 border-b border-white/5">
      {/* Vidro em camada própria: backdrop-filter no <header> prenderia o menu mobile (position: fixed) dentro dele. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[rgba(10,10,10,0.75)] backdrop-blur-[12px]" />
      <a href="#conteudo" className="sr-only-focusable absolute left-4 top-2 z-50 rounded bg-brand-yellow px-3 py-2 font-semibold text-text-primary">
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex h-[76px] max-w-page items-center justify-between px-5 md:h-[88px] md:px-12 lg:h-[72px] lg:px-24">
        <a href="#topo" aria-label="Tuts, voltar ao início" className="shrink-0">
          <img src={logo} alt="Tuts" width={240} height={91} className="h-[29px] w-[76px] md:h-9 md:w-[94.5px]" />
        </a>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-6 lg:gap-9">
            {NAV.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  className="text-[14px] font-semibold text-text-inverse underline-offset-8 transition-colors hover:text-brand-yellow hover:underline"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonPill label="Cadastrar" ctaId="header_cadastrar" section="header" size="sm" className="hidden md:inline-flex" />
        <button
          ref={openBtn}
          type="button"
          className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-border-dark bg-surface-dark-raised md:hidden"
          aria-label="Abrir menu"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen(true)}
        >
          <img src={iconMenu} alt="" width={24} height={24} />
        </button>
      </div>

      {/* Menu lateral (mobile) */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
        // inert evita foco em itens escondidos
        {...(!open ? { inert: '' } : {})}
      >
        <div
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 motion-reduce:transition-none ${open ? 'opacity-100' : 'opacity-0'}`}
          onClick={close}
        />
        <div
          ref={drawer}
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 right-0 flex w-[330px] max-w-[88vw] flex-col overflow-y-auto rounded-l-[28px] bg-brand-black px-6 pb-8 pt-[14px] shadow-[-12px_0_20px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <div className="flex items-center justify-between">
            <img src={logo} alt="Tuts" width={240} height={91} className="h-[29px] w-[76px]" />
            <button
              type="button"
              onClick={close}
              aria-label="Fechar menu"
              className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-border-dark bg-surface-dark-raised"
            >
              <img src={iconClose} alt="" width={24} height={24} />
            </button>
          </div>
          <nav aria-label="Menu" className="mt-8">
            <ul>
              {NAV.map((n) => (
                <li key={n.href} className="border-b border-border-dark">
                  <a
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-5 text-[22px] font-bold text-text-inverse"
                  >
                    {n.label}
                    <img src={menuSeta} alt="" width={24} height={24} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto flex flex-col gap-3 pt-10" onClick={() => setOpen(false)}>
            <ButtonPill label="Cadastrar meu espaço" ctaId="menu_cadastrar" section="menu" arrow="never" className="w-full" />
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track({ event: 'whatsapp_click', section: 'menu' })}
              className="inline-flex h-12 w-full items-center justify-center gap-[10px] rounded-pill border-[1.5px] border-text-inverse text-[16px] font-bold text-text-inverse"
            >
              <img src={iconWhats} alt="" width={20} height={20} className="size-5" />
              Falar no WhatsApp
            </a>
          </div>
          <SocialLinks className="mt-8 flex-wrap justify-center gap-x-6" />
        </div>
      </div>
    </header>
  );
}
