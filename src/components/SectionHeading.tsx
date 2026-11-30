import type { ReactNode } from 'react';
import { Adesivo, cx } from './ui';

/** Adesivo + H2 com trecho em marca-texto (padrão das seções). */
export function SectionHeading({
  id,
  adesivo,
  title,
  highlight,
  align = 'left',
  tone = 'light',
  className,
  children,
}: {
  id: string;
  adesivo: string;
  title: ReactNode;
  highlight?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cx('reveal flex flex-col gap-3 lg:gap-5', align === 'center' && 'md:items-center md:text-center', className)}>
      <Adesivo tone={tone}>{adesivo}</Adesivo>
      <h2 id={id} className={cx('h2', tone === 'dark' ? 'text-text-inverse' : 'text-text-primary')}>
        <span className="block text-balance">{title}</span>
        {highlight && (
          <span className="mt-1 inline-block">
            <span className="box-decoration-clone rounded-lg bg-brand-black px-1.5 pb-1 leading-[1.4] text-brand-yellow md:rounded-xl lg:rounded-2xl lg:pb-2 lg:pl-2.5 lg:pr-3 lg:pt-1 lg:leading-[1.3]">
              {highlight}
            </span>
          </span>
        )}
      </h2>
      {children}
    </div>
  );
}
