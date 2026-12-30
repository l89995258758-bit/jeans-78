{
/* Шапка: над главным экраном стоит всегда (он начинается под ней), дальше при прокрутке вниз прячется, вверх – возвращается */
const head = document.getElementById('site-head'), burger = document.getElementById('burger'), hero = document.getElementById('hero'), stage = document.getElementById('stage');   // высоты сцены не зависят от панелей браузера
let last = scrollY, turn = scrollY;
const menu = open => { head.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
const onScroll = () => {
  const y = Math.max(0, scrollY);
  if ((y > last) !== (last > turn)) turn = last;          // сменилось направление
  if (y <= hero.offsetTop + hero.offsetHeight - stage.offsetHeight - head.offsetHeight + 40 || turn - y > 24) head.classList.remove('away');
  else if (y - turn > 24) { head.classList.add('away'); menu(false); }
  last = y;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
burger.onclick = () => menu(!head.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
document.addEventListener('click', e => { if (!head.contains(e.target)) menu(false); });
// переход по меню: близкие разделы – плавно, далёкие – сразу, чтобы не проматывать всю анимацию
const calm = matchMedia('(prefers-reduced-motion:reduce)');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), to = a && document.querySelector(a.getAttribute('href'));
  if (!to) return;
  e.preventDefault(); menu(false);
  const gap = Math.abs(to.getBoundingClientRect().top);
  to.scrollIntoView({ behavior: calm.matches || gap > innerHeight * 2.5 ? 'instant' : 'smooth' });
  if (to.id !== 'top') setTimeout(() => { turn = last = scrollY; head.classList.add('away'); }, 60);
  history.replaceState?.(null, '', a.getAttribute('href'));
});
// адреса в подвале
document.getElementById('foot-shops').innerHTML = window.SHOPS.map(s =>
  `<li><a href="${s.map}" target="_blank" rel="noopener">${s.address}</a><a href="tel:${s.phone.replace(/ /g, '')}">${s.phone}</a></li>`).join('');
}
