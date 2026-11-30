/**
 * Entradas discretas (.reveal) que repetem a cada vez que o elemento volta à tela.
 * - Entra: ganha .is-visible quando ~12% aparece (com margem inferior de 10%).
 * - Sai: perde .is-visible só quando está totalmente fora da tela com folga de 48px,
 *   para o deslocamento de 24px da animação não fazê-lo "piscar" na borda.
 */
export function initReveal(): void {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal, [data-reveal]'));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const enter = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) e.target.classList.add('is-visible');
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
  );
  const leave = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (!e.isIntersecting) e.target.classList.remove('is-visible');
    },
    { rootMargin: '48px 0px 48px 0px', threshold: 0 },
  );
  els.forEach((el) => {
    enter.observe(el);
    leave.observe(el);
  });
}
