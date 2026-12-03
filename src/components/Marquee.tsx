import { useRef, useState } from 'react';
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
  const box = useRef<HTMLDivElement>(null);
  const ramp = useRef(0);

  // Com o mouse em cima, as faixas desaceleram suavemente até 20% da velocidade (sem parar);
  // ao sair, voltam ao normal.
  const easeTo = (target: number) => {
    const tracks = box.current?.querySelectorAll<HTMLElement>('.marquee-track');
    if (!tracks || typeof tracks[0]?.getAnimations !== 'function') return;
    const anims = Array.from(tracks).flatMap((t) => t.getAnimations());
    if (!anims.length) return;
    cancelAnimationFrame(ramp.current);
    const from = anims[0]?.playbackRate ?? 1;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 600);
      const e = 1 - Math.pow(1 - k, 3);
      anims.forEach((a) => a.updatePlaybackRate(from + (target - from) * e));
      if (k < 1) ramp.current = requestAnimationFrame(step);
    };
    ramp.current = requestAnimationFrame(step);
  };

  return (
    <div
      ref={box}
      className="marquee flex flex-col gap-1"
      data-paused={paused}
      onMouseEnter={() => easeTo(0.2)}
      onMouseLeave={() => easeTo(1)}
    >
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
      {/* Pausa discreta (exigida para movimento automático longo); o hover só desacelera. */}
      <button
        type="button"
        onClick={() => setPaused((v) => !v)}
        aria-pressed={paused}
        aria-label={paused ? 'Retomar animação dos estabelecimentos' : 'Pausar animação dos estabelecimentos'}
        title={paused ? 'Retomar animação' : 'Pausar animação'}
        className="marquee-toggle inline-flex size-7 items-center justify-center self-end rounded-full text-text-secondary opacity-50 transition-opacity hover:opacity-100 focus-visible:opacity-100"
      >
        {paused ? (
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor">
            <rect x="3" y="2.5" width="3.2" height="11" rx="1" />
            <rect x="9.8" y="2.5" width="3.2" height="11" rx="1" />
          </svg>
        )}
      </button>
    </div>
  );
}
