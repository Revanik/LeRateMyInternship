/* One scroll-controlled scene. No scroll interception or perpetual animation loop. */
(() => {
  const hero = document.querySelector('.home-page .hero');
  if (!hero) return;
  const scene = hero.querySelector('.company-scene');
  const portrait = hero.querySelector('.portrait');
  const jaw = hero.querySelector('.portrait-jaw');
  const slots = [...hero.querySelectorAll('.company-slot')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compactHeight = window.matchMedia('(max-height: 500px)');
  let frame = 0;
  let geometry;
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => 1 - Math.pow(1 - clamp(value), 3);

  function measure() {
    const rect = scene.getBoundingClientRect();
    const mobile = window.innerWidth <= 760;
    const headerHeight = document.querySelector('.site-header').getBoundingClientRect().height;
    geometry = {
      start: hero.getBoundingClientRect().top + window.scrollY - headerHeight,
      distance: Math.max(1, hero.offsetHeight - hero.querySelector('.hero-stage').offsetHeight),
      spread: Math.min(rect.width * (mobile ? .34 : .31), 350),
      rise: rect.height * (mobile ? .32 : .29),
      mobile
    };
  }

  function render() {
    frame = 0;
    if (!hero.classList.contains('scroll-enabled')) return;
    const progress = clamp((window.scrollY - geometry.start) / geometry.distance);
    const opening = ease(progress / .25);
    jaw.style.transform = 'translateY(' + (-44 + opening * 44) + 'px)';
    portrait.style.setProperty('--portrait-scale', String(1 - ease(progress / .65) * (geometry.mobile ? .39 : .08)));
    // Three balanced pairs, kept upright so the marks stay clean and readable.
    const points = [[-1, -1], [1, -1], [-1.12, 0], [1.12, 0], [-1, 1], [1, 1]];
    slots.forEach((slot, index) => {
      const travel = ease((progress - .22 - index * .025) / .40);
      const [x, y] = points[index];
      const visible = travel > .01;
      slot.style.transform = 'translate(' + x * geometry.spread * travel + 'px,' + y * geometry.rise * travel + 'px) scale(' + (.15 + .85 * travel) + ')';
      slot.style.opacity = String(clamp(travel * 2));
      // Hidden/in-flight links never intercept clicks or keyboard focus.
      slot.inert = travel < .98;
      slot.setAttribute('aria-hidden', String(!visible || travel < .98));
    });
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  function configure() {
    const animated = !reduced.matches && !compactHeight.matches;
    hero.classList.toggle('scroll-enabled', animated);
    if (animated) { measure(); render(); }
    else {
      slots.forEach((slot) => {
        slot.removeAttribute('style');
        slot.removeAttribute('aria-hidden');
        slot.inert = false;
      });
      jaw.removeAttribute('style');
      portrait.removeAttribute('style');
    }
  }

  configure();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', configure);
  window.addEventListener('pageshow', configure);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) configure(); });
  reduced.addEventListener('change', configure);
  compactHeight.addEventListener('change', configure);
  document.fonts?.ready.then(configure);
})();
