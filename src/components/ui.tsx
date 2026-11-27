import type { ReactNode } from 'react';
import arrowRight from '../assets/icons/arrow-right.svg';
import pontoPink from '../assets/icons/ponto-pink.svg';
import pontoYellow from '../assets/icons/ponto-yellow.svg';
import { FORM_ANCHOR, type ExternalLink } from '../content/site';
import { track } from '../lib/track';

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');
export { cx };

/** Botão pílula com gradiente (Button Pill V2). Todos os "Cadastrar" levam ao formulário. */
export function ButtonPill({
  label,
  ctaId,
  section,
  href = FORM_ANCHOR,
  size = 'md',
  className,
}: {
  label: string;
  ctaId: string;
  section: string;
  href?: string;
  size?: 'md' | 'lg';
  className?: string;
}) {
  return (
    <a
      href={href}
      onClick={() => track({ event: 'cta_click', cta_id: ctaId, section })}
      className={cx(
        'group inline-flex items-center justify-center gap-[10px] rounded-pill bg-pill-gradient font-bold text-text-primary',
        'transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-solid-3 active:translate-y-0 active:shadow-none',
        size === 'lg' ? 'h-12 px-8 text-[18px] lg:h-[52px] lg:text-[20px]' : 'h-12 px-8 text-[16px] lg:text-[18px]',
        className,
      )}
    >
      <span>{label}</span>
      <img
        src={arrowRight}
        alt=""
        width={20}
        height={20}
        className="size-5 transition-transform duration-200 group-hover:translate-x-1"
      />
    </a>
  );
}

/** "Adesivo (V2)": ponto + texto em caixa alta. */
export function Adesivo({ children, tone = 'light', className }: { children: ReactNode; tone?: 'light' | 'dark'; className?: string }) {
  return (
    <p
      className={cx(
        'inline-flex items-center gap-2 py-[10px] text-[14px] font-semibold uppercase leading-[1.2]',
        tone === 'dark' ? 'text-text-inverse' : 'text-text-primary',
        className,
      )}
    >
      <img src={tone === 'dark' ? pontoYellow : pontoPink} alt="" width={8} height={8} className="size-2" />
      {children}
    </p>
  );
}

/** "Marca-texto": fundo preto com texto amarelo (ou variação clara no hero). */
export function MarcaTexto({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'box-decoration-clone rounded-lg bg-brand-black px-1.5 pb-1 text-brand-yellow lg:rounded-2xl lg:pb-2 lg:pl-2.5 lg:pr-3 lg:pt-1',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Número em marca-texto (01, 02…). */
export function NumeroTag({ n, className }: { n: string; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex h-10 items-center rounded-pill bg-brand-black px-3 text-[22px] font-extrabold leading-none text-brand-yellow lg:h-[44px] lg:px-[14px] lg:text-[28px]',
        className,
      )}
    >
      {n}
    </span>
  );
}

/** Link externo que vira texto quando a URL oficial ainda não existe. */
export function MaybeLink({
  link,
  className,
  children,
  onClick,
}: {
  link: ExternalLink;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  if (!link.url) {
    return (
      <span className={className} data-pending-link="true">
        {children ?? link.label}
      </span>
    );
  }
  return (
    <a href={link.url} className={className} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {children ?? link.label}
    </a>
  );
}
