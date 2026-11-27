import { useId, useState } from 'react';
import plus from '../assets/icons/icon-plus.svg';
import minus from '../assets/icons/icon-minus.svg';
import { FAQ } from '../content/faq';

/** Accordion acessível: botões com aria-expanded/aria-controls; primeiro item aberto (como no Figma). */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="flex flex-col">
      <h2 id="duvidas-title" className="mb-4 text-[17px] font-bold uppercase leading-[1.2] tracking-overline text-brand-pink">
        Dúvidas frequentes
      </h2>
      <ul>
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          const btnId = `${base}-q${i}`;
          const panelId = `${base}-a${i}`;
          return (
            <li key={item.q} className="border-b border-border-default">
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center gap-4 py-[22px] text-left text-[17px] font-bold leading-[1.4] text-text-primary transition-colors hover:text-brand-pink lg:text-[18px]"
                >
                  <span className="flex-1">{item.q}</span>
                  <img src={isOpen ? minus : plus} alt="" width={24} height={24} className="size-6 shrink-0" />
                </button>
              </h3>
              <div id={panelId} role="region" aria-labelledby={btnId} className="faq-panel" data-open={isOpen}>
                <div className="overflow-hidden" {...(!isOpen ? { inert: '' } : {})}>
                  <p className="pb-6 pt-2 text-[17px] leading-[1.55] text-text-secondary">{item.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
