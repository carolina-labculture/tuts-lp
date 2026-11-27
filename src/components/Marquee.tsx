import { useState } from 'react';
import cafe from '../assets/icons/tag-cafe.svg';
import cerveja from '../assets/icons/tag-cerveja.svg';
import fogo from '../assets/icons/tag-fogo.svg';
import folha from '../assets/icons/tag-folha.svg';
import prato from '../assets/icons/tag-prato.svg';
import talheres from '../assets/icons/tag-talheres.svg';
import tigela from '../assets/icons/tag-tigela.svg';
import { partnerRows, type Partner, type PartnerIcon } from '../content/partners';

const ICONS: Record<PartnerIcon, string> = { cafe, cerveja, fogo, folha, prato, talheres, tigela };

function Chip({ p }: { p: Partner }) {
  return (
    <li className="flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-pill border-[1.5px] border-brand-black bg-surface-white py-2 pl-3 pr-4 text-[14px] font-semibold text-text-primary">
      <img src={ICONS[p.icon]} alt="" width={16} height={16} className="size-4" />
      {p.name}
    </li>
  );
}

/**
 * Faixas rolantes em direções alternadas. A segunda cópia de cada trilho é
 * oculta de leitores de tela; com movimento reduzido vira lista estática.
 */
export function Marquee({ partners }: { partners: Partner[] }) {
  const [paused, setPaused] = useState(false);
  const rows = partnerRows(partners, 3);
  return (
    <div className="marquee flex flex-col gap-3" data-paused={paused}>
      <div className="marquee-mask flex flex-col gap-[10px] overflow-hidden py-1">
        {rows.map((row, r) => (
          <div key={r} className="marquee-row overflow-hidden">
            <div
              className="marquee-track flex w-max"
              data-direction={r % 2 === 0 ? 'right' : 'left'}
              style={{ ['--marquee-duration' as string]: `${row.length * 5 + r * 3}s` }}
            >
              <ul className="flex gap-[10px] pr-[10px]" aria-label={r === 0 ? 'Estabelecimentos no Tuts' : undefined}>
                {row.map((p) => (
                  <Chip key={p.name} p={p} />
                ))}
              </ul>
              <ul className="marquee-clone flex gap-[10px] pr-[10px]" aria-hidden="true">
                {row.map((p) => (
                  <Chip key={p.name} p={p} />
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-pressed={paused}
        className="marquee-toggle inline-flex items-center gap-2 self-start rounded-pill border-[1.5px] border-border-default px-3 py-1.5 text-[13px] font-semibold text-text-secondary transition-colors hover:border-brand-black hover:text-text-primary"
      >
        <span aria-hidden="true" className="text-[11px]">
          {paused ? '▶' : '❚❚'}
        </span>
        {paused ? 'Retomar animação' : 'Pausar animação'}
      </button>
    </div>
  );
}
