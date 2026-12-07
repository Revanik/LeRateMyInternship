(() => {
  const header = document.querySelector('.site-header');
  const toggle = header?.querySelector('.menu-toggle');
  const nav = header?.querySelector('.nav-links');
  if (!toggle || !nav) return;
  const mobile = window.matchMedia('(max-width: 760px)');
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
    nav.inert = mobile.matches && !open;
  };
  const sync = () => { toggle.hidden = !mobile.matches; setOpen(false); };
  header.classList.add('nav-enhanced');
  sync();
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false); toggle.focus();
    }
  });
  document.addEventListener('click', (event) => { if (!header.contains(event.target)) setOpen(false); });
  mobile.addEventListener('change', sync);
  nav.querySelectorAll('a').forEach((link) => {
    if (link.pathname === window.location.pathname && !link.hash) link.setAttribute('aria-current', 'page');
  });
})();
