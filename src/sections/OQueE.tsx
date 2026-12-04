import { useEffect, useRef, useState } from 'react';
import iconFiltros from '../assets/icons/icon-filtros.svg';
import iconAlvo from '../assets/icons/icon-alvo.svg';
import iconPorcento from '../assets/icons/icon-porcento.svg';
import { SectionHeading } from '../components/SectionHeading';
import { ButtonPill, IconMask, cx } from '../components/ui';
import { useReducedMotion } from '../hooks/useReducedMotion';
import logoTuts from '../assets/img/logo-tuts-240.webp';
import formaRosa from '../assets/icons/forma-rosa-260.svg';

const CHIPS: Array<{ emoji: string; label: string; alvo: boolean }> = [
  { emoji: '🎠', label: 'Com crianças', alvo: false },
  { emoji: '🎤', label: 'Música ao vivo', alvo: true },
  { emoji: '🍔', label: 'Lanches', alvo: true },
  { emoji: '💕', label: 'Date night', alvo: false },
  { emoji: '🐕', label: 'Pet friendly', alvo: true },
  { emoji: '☀️', label: 'Área externa', alvo: false },
  { emoji: '📸', label: 'Instagramável', alvo: true },
];
const ALVOS = CHIPS.map((c, i) => (c.alvo ? i : -1)).filter((i) => i >= 0);
const FINAL = new Set(ALVOS);

/** Chips do "Qual é o seu rolê?": os rosa são marcados um a um conforme a rolagem. */
function RoleCard() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // No HTML pré-renderizado (sem JS) o card já mostra o estado final.
  const [selected, setSelected] = useState<Set<number>>(FINAL);
  const [pulse, setPulse] = useState<number | null>(null);
  // Os chips são ilustração (não clicáveis): o efeito é só o da rolagem.
  const userTouched = false;
  // Cursorzinho que "clica" em cada chip rosa no momento em que ele é marcado pela rolagem.
  const chipRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [count, setCount] = useState<number | null>(null);
  // true quando a rolagem já marcou todos os chips: a partir daí o efeito reinicia sozinho, em loop.
  const [full, setFull] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number; on: boolean; click: number }>({ x: 0, y: 0, on: false, click: 0 });

  // Seleção ligada à rolagem: conforme o card sobe na tela, os chips rosa são marcados um a um;
  // rolando de volta, são desmarcados. Para quando a pessoa clica num chip.
  useEffect(() => {
    if (reduced || userTouched) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Espalhado por um trecho longo de rolagem: começa com o topo do card a 90% da tela
      // e termina com ele a 5%, para dar tempo de ver cada chip sendo marcado.
      const start = vh * 0.9;
      const end = vh * 0.05;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      const count = Math.min(ALVOS.length, Math.floor(p * (ALVOS.length + 0.999)));
      if (count === last) {
        if (r.top >= 0 && r.bottom <= vh) setFull(true);
        return;
      }
      if (count > last && last >= 0) setPulse(ALVOS[count - 1] ?? null);
      last = count;
      setSelected(new Set(ALVOS.slice(0, count)));
      setCount(count);
      // O loop começa quando a rolagem marca tudo OU quando o card já está inteiro na tela
      // (no desktop ele cabe na tela antes de o topo chegar perto do alto, e a rolagem não completava).
      const inteiro = r.top >= 0 && r.bottom <= vh;
      if (count === ALVOS.length || inteiro) setFull(true);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, userTouched]);

  // Leva o cursor até o chip da vez: ao marcar, ele fica no chip clicado e depois segue para o próximo.
  const prevCount = useRef<number | null>(null);
  const palco = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (count === null || userTouched || reduced) return;
    // Mede em relação à moldura (fora do card com overflow), para o cursor nunca ser cortado nas bordas.
    const card = palco.current;
    const posOf = (chipIdx: number | undefined) => {
      const b = chipIdx === undefined ? null : chipRefs.current[chipIdx];
      if (!card || !b) return null;
      const c = card.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      return { x: r.left - c.left + r.width * 0.62, y: r.top - c.top + r.height * 0.6 };
    };
    const prev = prevCount.current;
    prevCount.current = count;
    const timers: number[] = [];
    if (prev !== null && count > prev) {
      const at = posOf(ALVOS[count - 1]);
      if (at) setCursor((cur) => ({ ...at, on: true, click: cur.click + 1 }));
      const next = posOf(ALVOS[count]);
      timers.push(
        window.setTimeout(() => {
          if (next) setCursor((cur) => ({ ...cur, ...next }));
          else setCursor((cur) => ({ ...cur, on: false }));
        }, 750),
      );
    } else {
      const at = posOf(ALVOS[Math.min(count, ALVOS.length - 1)]);
      if (at) setCursor((cur) => ({ ...cur, ...at, on: count < ALVOS.length }));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [count, userTouched, reduced]);

  // Loop: com tudo marcado, espera um tempo, desmarca e volta a marcar um a um (só com o card na tela).
  useEffect(() => {
    if (!full || reduced || userTouched) return;
    const el = ref.current;
    let t = 0;
    let c = ALVOS.length;
    const naTela = () => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    const tick = () => {
      if (c >= ALVOS.length) {
        if (!naTela()) {
          t = window.setTimeout(tick, 1000);
          return;
        }
        c = 0;
        setSelected(new Set());
        setCount(0);
        t = window.setTimeout(tick, 1600);
        return;
      }
      c += 1;
      setSelected(new Set(ALVOS.slice(0, c)));
      setPulse(ALVOS[c - 1] ?? null);
      setCount(c);
      t = window.setTimeout(tick, c >= ALVOS.length ? 4200 : 1500);
    };
    t = window.setTimeout(tick, 4200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, reduced, userTouched]);

  // Tira o "pulso" do chip depois da animação curta.
  useEffect(() => {
    if (pulse === null) return;
    const t = window.setTimeout(() => setPulse(null), 600);
    return () => window.clearTimeout(t);
  }, [pulse]);

  return (
    // Ilustração de uma tela do app: moldura com barra preta e logo, levemente inclinada e flutuando
    // sobre a forma rosa. Os cards de baixo continuam retos e estáticos, como informação.
    <div className="reveal role-ilustra relative max-lg:mx-auto max-lg:my-4 max-md:w-[88%] md:max-lg:w-[540px] lg:w-[452px] lg:shrink-0">
      <img
        src={formaRosa}
        alt=""
        width={260}
        height={260}
        loading="lazy"
        className="role-forma pointer-events-none absolute -right-4 -top-9 size-[150px] max-w-none md:-right-6 md:-top-10 md:size-[220px] lg:-right-8 lg:-top-10 lg:size-[210px]"
      />
      <div ref={palco} className="role-float relative">
        <div ref={ref} className="role-tela relative overflow-clip rounded-[24px] border-2 border-brand-black bg-surface-white shadow-solid-6 lg:rounded-[28px]">
          <div className="flex items-center justify-between bg-brand-black px-4 py-2.5 md:px-6" aria-hidden="true">
            <img src={logoTuts} alt="" width={240} height={91} className="h-[18px] w-auto" />
            <span className="flex items-center gap-1.5 rounded-pill bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/70">
              <span className="size-1.5 rounded-full bg-brand-yellow" />
              Filtros de mood
            </span>
          </div>
          <div className="flex flex-col gap-2.5 p-4 md:gap-3 md:p-6">
      <h3 className="text-balance text-[17px] font-bold leading-[1.25] tracking-[-0.5px] md:text-[22px] lg:text-[19px]">Qual é o seu rolê?</h3>
      <p className="text-[13px] leading-[1.5] text-text-secondary md:text-[15px] lg:text-[14px]">
        Uma das funcionalidades que as pessoas mais amam no app é poder personalizar suas experiências.
      </p>
      <ul className="flex flex-wrap items-center gap-x-1.5 gap-y-2 md:gap-2" aria-label="Exemplos de filtros de mood no app">
        {CHIPS.map((c, i) => {
          const on = selected.has(i);
          return (
            <li key={c.label}>
              <span
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                className={cx(
                  'flex h-8 items-center gap-1 whitespace-nowrap rounded-pill border-2 px-2 text-[12px] md:h-10 md:gap-1.5 md:px-3 md:text-[14px] font-semibold leading-[1.2] transition-[background-color,border-color,color,box-shadow,transform] duration-500 ease-out lg:h-9 lg:gap-1.5 lg:px-3 lg:text-[14.5px]',
                  on
                    ? 'border-brand-pink bg-tag-bg text-pink-text shadow-solid-pink-3'
                    : 'border-brand-black bg-surface-white text-text-primary shadow-solid-3',
                  pulse === i && 'motion-safe:animate-[chip-press_0.55s_ease-out]',
                )}
              >
                <span aria-hidden="true" className="text-[12px] md:text-[14px] lg:text-[15px]">
                  {c.emoji}
                </span>
                {c.label}
              </span>
            </li>
          );
        })}
        <li className="text-[12px] font-semibold leading-[1.2] text-brand-pink md:text-[14px] lg:text-[14.5px]">+ 44 filtros</li>
      </ul>
          </div>
        </div>
      {!reduced && !userTouched && (
        <span
          aria-hidden="true"
          className="role-cursor pointer-events-none absolute left-0 top-0 z-10"
          data-on={cursor.on ? '' : undefined}
          style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
        >
          <span key={cursor.click} className={cx('block', cursor.click > 0 && 'role-cursor-click')}>
            <svg width="26" height="30" viewBox="0 0 26 30" fill="none">
              <path
                d="M3 2.5v21.2c0 .9 1 1.3 1.6.7l5-4.9 3.4 7.6c.2.5.8.7 1.3.5l3.1-1.4c.5-.2.7-.8.5-1.3l-3.4-7.5 7-.5c.9-.1 1.2-1.1.6-1.7L4.7 1.8C4.1 1.2 3 1.6 3 2.5Z"
                fill="#0A0A0A"
                stroke="#fff"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
      )}
      </div>
    </div>
  );
}

const RESPOSTAS = [
  {
    icon: iconFiltros,
    title: 'Seu diferencial vira filtro',
    text: 'Mais de 50 características pra pessoa encontrar exatamente o que você oferece.',
  },
  {
    icon: iconAlvo,
    title: 'Seu espaço, sem brigar com o algoritmo',
    // Texto do mobile ("a te encontrar"), aprovado para todas as larguras.
    text: 'Perfil completo, eventos e promoções. Os filtros ajudam o cliente certo a te encontrar, no momento em que ele mais deseja o que você oferece.',
  },
  {
    icon: iconPorcento,
    title: 'Comissão no delivery? Zero.',
    text: 'Quem quiser falar com você, fala direto. O Tuts não cobra comissão: ele quer promover a sua conexão com o cliente.',
  },
];

export function OQueE() {
  return (
    <section id="o-que-e" aria-labelledby="oque-title" className="section-y bg-surface-muted max-md:pb-24">
      <div className="container-page flex flex-col gap-10 lg:gap-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
          <div className="flex flex-col gap-6 lg:min-w-0 lg:flex-1">
            <SectionHeading id="oque-title" adesivo="prazer, tuts" title="O app que mostra o seu lugar" highlight="do jeitinho que ele é." />
            <p className="reveal text-[17px] leading-[1.5] text-text-secondary lg:text-[20px]">
              Quem busca música ao vivo acha quem tem música ao vivo. Quem quer levar as crianças acha quem tem espaço kids. Simples
              assim.
            </p>
          </div>
          <RoleCard />
        </div>
        <ul className="grid gap-6 lg:grid-cols-3 lg:gap-7">
          {RESPOSTAS.map((r, i) => (
            <li
              key={r.title}
              className="reveal card-solid flex flex-col gap-3 p-4 pb-7 md:p-6 md:pb-8 lg:p-7 lg:pb-9"
              style={{ ['--reveal-delay' as string]: `${i * 120}ms` }}
            >
              <span className="flex size-14 items-center justify-center rounded-full border-2 border-brand-black bg-brand-black text-brand-yellow">
                <IconMask src={r.icon} className="size-[24px]" />
              </span>
              <h3 className="text-balance text-[22px] font-bold leading-[1.25] tracking-[-0.5px] lg:text-[26px] baixa:text-[23px]">{r.title}</h3>
              <p className="text-[15px] leading-[1.55] text-text-secondary lg:text-[17px]">{r.text}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-center">
          <ButtonPill label="Cadastrar meu espaço" ctaId="oque_cadastrar" section="o_que_e" />
        </div>
      </div>
    </section>
  );
}
