import type { ReactNode } from 'react';
import arrowRight from '../assets/icons/arrow-right.svg';
import arrowRightWhite from '../assets/icons/arrow-right-white.svg';
import pontoPink from '../assets/icons/ponto-pink.svg';
import pontoYellow from '../assets/icons/ponto-yellow.svg';
import { FORM_ANCHOR, type ExternalLink } from '../content/site';
import { track } from '../lib/track';

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');
export { cx };

/**
 * Botão pílula com gradiente (Button Pill V2) e seta num círculo preto, com sombra sólida curta
 * (a mesma linguagem dos cards); no hover sobe e a sombra cresce. Todos os "Cadastrar" levam ao formulário.
 * `sm` é a versão compacta do header.
 */
export function ButtonPill({
  label,
  ctaId,
  section,
  href = FORM_ANCHOR,
  size = 'md',
  arrow = 'always',
  className,
}: {
  label: string;
  ctaId: string;
  section: string;
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  /** O texto nunca quebra: onde falta espaço, a seta some. 'roomy' esconde a seta em telas < 380px. */
  arrow?: 'always' | 'never' | 'roomy';
  className?: string;
}) {
  const sm = size === 'sm';
  return (
    <a
      href={href}
      onClick={() => track({ event: 'cta_click', cta_id: ctaId, section })}
      className={cx(
        'btn-cta group relative inline-flex items-center justify-center whitespace-nowrap rounded-pill bg-pill-gradient font-bold text-text-primary',
        sm ? 'h-11 gap-2 px-5 text-[15px] lg:text-[16px]' : 'h-14 gap-3 pl-8 pr-[7px] text-[17px] max-[379px]:h-[52px] max-[379px]:gap-2 max-[379px]:pl-6 max-[379px]:text-[15.5px] lg:h-[62px] lg:pl-9 lg:pr-2 lg:text-[19px]',
        !sm && arrow === 'never' && '!px-8',
        !sm && arrow === 'roomy' && 'max-[379px]:pr-6',
        size === 'lg' && 'lg:text-[20px]',
        className,
      )}
    >
      <span>{label}</span>
      {sm ? (
        <img src={arrowRight} alt="" width={20} height={20} className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
      ) : (
        <span
          className={cx(
            'flex size-[42px] shrink-0 items-center justify-center rounded-full bg-brand-black lg:size-[46px]',
            arrow === 'never' && 'hidden',
            arrow === 'roomy' && 'max-[379px]:hidden',
          )}
        >
          <img src={arrowRightWhite} alt="" width={20} height={20} className="size-[18px] transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      )}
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

/** Ícone monocromático que herda a cor do texto (para mudar de cor no hover junto com o link). */
export function IconMask({ src, className }: { src: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('inline-block shrink-0 bg-current', className)}
      style={{
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    />
  );
}
