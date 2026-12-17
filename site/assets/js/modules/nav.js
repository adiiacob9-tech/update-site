const SCROLL_THRESHOLD = 8;

/** Header sticky cu umbră la derulare și meniu mobil accesibil. */
function initNav() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (!header) return;

  // Paginile interne nu au un banner sub antet, deci antetul rămâne opac (data-header-solid).
  const solid = header.hasAttribute('data-header-solid');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', solid || window.scrollY > SCROLL_THRESHOLD);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (!toggle || !nav) return;

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.visually-hidden').textContent = open ? 'Închide meniul' : 'Deschide meniul';
  };

  toggle.addEventListener('click', () => {
    setOpen(!header.classList.contains('is-open'));
  });

  // Închide meniul după alegerea unei secțiuni și la apăsarea Escape.
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}
