import icon from '../assets/icons/icon-whatsapp.svg';
import { WHATSAPP_URL } from '../content/site';
import { track } from '../lib/track';

export function WhatsAppFloat() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com o Tuts no WhatsApp (abre em nova aba)"
      onClick={() => track({ event: 'whatsapp_click', section: 'flutuante' })}
      className="fixed bottom-5 right-5 z-30 flex size-12 items-center justify-center rounded-full bg-whatsapp shadow-[0_9px_22.5px_rgba(0,0,0,0.25)] transition-transform duration-200 hover:scale-105 md:bottom-12 md:right-12 md:size-[72px]"
    >
      <img src={icon} alt="" width={36} height={36} className="size-6 md:size-9" />
    </a>
  );
}
