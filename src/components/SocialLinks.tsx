import instagram from '../assets/icons/icon-instagram.svg';
import linkedin from '../assets/icons/icon-linkedin.svg';
import tiktok from '../assets/icons/icon-tiktok.svg';
import { SOCIAL_LINKS } from '../content/site';
import { MaybeLink, cx } from './ui';

const ICONS = { instagram, linkedin, tiktok } as const;

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cx('flex flex-wrap items-center gap-x-8 gap-y-3', className)}>
      {SOCIAL_LINKS.map((s) => (
        <li key={s.label}>
          <MaybeLink link={s} className="inline-flex items-center gap-2 text-[15px] font-semibold text-text-inverse hover:text-brand-yellow">
            <img src={ICONS[s.icon]} alt="" width={24} height={24} className="size-6" />
            {s.label}
          </MaybeLink>
        </li>
      ))}
    </ul>
  );
}
