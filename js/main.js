(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu do celular
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('menu');
  const header = document.getElementById('bar');
  const toggle = open => {
    nav.classList.toggle('open', open);
    header.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.onclick = () => toggle(burger.getAttribute('aria-expanded') !== 'true');
  $('a', nav).forEach(a => a.onclick = () => toggle(false));
  addEventListener('keydown', e => e.key === 'Escape' && toggle(false));

  // revelar seções ao rolar
  const els = $('.rv');
  if (reduce || !('IntersectionObserver' in window)) els.forEach(e => e.classList.add('on'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    }), { threshold: .12 });
    els.forEach(e => io.observe(e));
  }

  // cabeçalho + paralaxe suave
  const par = $('[data-par]');
  let ticking = false;
  const upd = () => {
    header.classList.toggle('scrolled', scrollY > 40);
    if (!reduce) par.forEach(p => p.style.transform = 'translate3d(0,' + (scrollY * p.dataset.par) + 'px,0)');
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();

  // carrosséis: um card por vez, volta ao início no fim
  const step = c => {
    const card = c.querySelector('.card');
    if (!card) return c.clientWidth * .8;
    const st = getComputedStyle(c);
    return card.getBoundingClientRect().width + parseFloat(st.columnGap || st.gap || 0);
  };
  const maxScroll = c => Math.max(0, c.scrollWidth - c.clientWidth);
  const go = (c, dir) => {
    const max = maxScroll(c);
    if (dir > 0 && c.scrollLeft >= max - 4) return c.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
    if (dir < 0 && c.scrollLeft <= 4) return c.scrollTo({ left: max, behavior: reduce ? 'auto' : 'smooth' });
    const next = Math.min(max, Math.max(0, c.scrollLeft + dir * step(c)));
    c.scrollTo({ left: next, behavior: reduce ? 'auto' : 'smooth' });
  };
  $('.arrows').forEach(a => {
    const car = document.getElementById(a.dataset.for);
    const [prev, next] = $('button', a);
    prev.onclick = () => go(car, -1);
    next.onclick = () => go(car, 1);
  });
  $('.car').forEach(car => {
    if (reduce) return;
    let paused = false, timer = 0, visible = false;
    const pause = (ms = 8000) => { paused = true; clearTimeout(timer); timer = setTimeout(() => { paused = false; }, ms); };
    const hold = () => { paused = true; clearTimeout(timer); };
    const release = () => pause(8000);
    ['pointerdown', 'touchstart'].forEach(ev => car.addEventListener(ev, hold, { passive: true }));
    ['pointerup', 'pointercancel', 'touchend'].forEach(ev => car.addEventListener(ev, release, { passive: true }));
    car.addEventListener('wheel', () => pause(8000), { passive: true });
    car.addEventListener('mouseenter', hold);
    car.addEventListener('mouseleave', release);
    car.addEventListener('focusin', hold);
    car.addEventListener('focusout', release);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(car);
    setInterval(() => { if (!paused && visible) go(car, 1); }, 3500);
  });

  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();
})();
