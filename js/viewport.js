/* Высота экрана. На телефонах и планшетах панели браузера прячутся и появляются при прокрутке, и вместе с ними
   меняются vh, svh и lvh: блоки растягиваются, страница прыгает. Поэтому высоты измеряются один раз, в пикселях:
     --S  видимая высота с открытыми панелями,  --B  самая большая, когда панели спрятаны.
   Пересчёт – только когда меняется ширина (поворот экрана). На компьютере – при любом изменении окна.
   Классы h820 … h480 на <html> заменяют @media(max-height: …). */
{
const root = document.documentElement, touch = matchMedia('(pointer:coarse)');
let width = 0, anchor = null, hold = 0;
const unit = h => { const d = document.createElement('div'); d.style.cssText = `position:fixed;top:0;width:0;visibility:hidden;height:100vh;height:${h}`; root.append(d); const v = d.offsetHeight; d.remove(); return v; };
const measure = () => {
  width = innerWidth;
  let S = innerHeight, B = innerHeight;
  if (touch.matches) {
    S = Math.min(innerHeight, unit('100svh')); B = Math.max(innerHeight, unit('100lvh'));
    const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), full = innerWidth > innerHeight ? a : b;
    B = Math.max(B, Math.min(full, S + 240));
  }
  window.VIEW = { S, B };
  root.style.setProperty('--S', `${S}px`); root.style.setProperty('--B', `${B}px`);
  for (const h of [820, 760, 700, 620, 480]) root.classList.toggle(`h${h}`, S <= h);
};
measure();
// при повороте остаёмся на том же месте страницы
const parts = () => document.querySelectorAll('#top,#shops,#origin,#catalog,#sizes,.site-foot');
const keep = () => { if (hold || innerWidth !== width) return; for (const el of parts()) { const r = el.getBoundingClientRect(); if (r.bottom > 1) { anchor = { el, at: -r.top / r.height }; break; } } };
const back = () => { if (anchor) scrollTo({ top: scrollY + anchor.el.getBoundingClientRect().top + anchor.at * anchor.el.offsetHeight, behavior: 'instant' }); };
addEventListener('scroll', keep, { passive: true });
addEventListener('resize', () => {
  if (touch.matches && innerWidth === width) return;      // это панели браузера или клавиатура, а не поворот
  const turned = innerWidth !== width; measure();
  if (!turned || !touch.matches) return;
  clearTimeout(hold); let n = 0;                         // блоки перестраиваются не сразу: держим место, пока всё не встанет
  const step = () => { measure(); back(); hold = ++n < 6 ? setTimeout(step, 120) : 0; };
  step();
});
for (const e of ['touchstart', 'wheel']) addEventListener(e, () => { clearTimeout(hold); hold = 0; }, { passive: true });
}
