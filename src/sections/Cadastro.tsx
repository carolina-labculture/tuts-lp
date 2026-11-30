import iconCheck from '../assets/icons/icon-check.svg';
import { LeadForm } from '../components/LeadForm';
import { Adesivo } from '../components/ui';

const VANTAGENS = ['Perfil no ar em até 24 horas', 'Sem comissão sobre as suas vendas', 'Ajuda do nosso time pelo WhatsApp'];

export function Cadastro() {
  return (
    <section id="cadastro" aria-labelledby="cadastro-title" className="section-y bg-cta-mobile md:bg-cta-desktop">
      <div className="container-page flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-24">
        <div className="reveal flex flex-col items-start gap-6 lg:min-w-0 lg:flex-1 lg:gap-7">
          <Adesivo>Cadastre seu espaço</Adesivo>
          <h2
            id="cadastro-title"
            className="text-balance text-[32px] font-black leading-[1.06] tracking-[-1px] text-text-primary md:text-[48px] md:font-extrabold md:leading-[1.04] md:tracking-[-1.5px] lg:text-[58px] lg:leading-[1.02] lg:tracking-[-2px]"
          >
            Bora colocar seu lugar no mapa?
          </h2>
          <p className="text-[17px] leading-[1.5] text-text-primary lg:text-[20px]">
            Cadastre seu espaço e apareça para quem está decidindo onde ir. Sem comissão sobre as suas vendas.
          </p>
          <ul className="flex flex-col gap-[14px]">
            {VANTAGENS.map((v) => (
              <li key={v} className="flex items-center gap-3 text-[16px] font-bold leading-none text-text-primary">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-pink">
                  <img src={iconCheck} alt="" width={20} height={20} className="size-5" />
                </span>
                {v}
              </li>
            ))}
          </ul>
          <p className="w-full rounded-pill border-2 border-brand-black bg-surface-base px-[18px] py-[10px] text-center text-[14px] font-semibold leading-[1.2] text-text-primary shadow-solid-3 md:w-auto">
            <span aria-hidden="true">📍 </span>Começando pela sua cidade
          </p>
        </div>
        <div className="reveal w-full rounded-[24px] border-2 border-brand-black bg-surface-white px-5 py-6 shadow-solid-8 md:mx-auto md:max-w-[560px] md:p-9 lg:mx-0 lg:w-[560px] lg:shrink-0 lg:rounded-card">
          <h3 className="mb-[18px] text-[22px] font-bold leading-[1.25] tracking-[-0.5px] text-text-primary lg:text-[26px]">
            Se preferir, deixe seus dados e entramos em contato.
          </h3>
          <LeadForm />
        </div>
      </div>
    </section>
  );
}
