const BACK_TO_TOP_THRESHOLD = 400;

/** Afișează butonul „sus” după o derulare și readuce pagina în vârf la apăsare. */
function initBackToTop() {
  const button = document.querySelector('[data-back-to-top]');
  if (!button) return;

  const onScroll = () => {
    const visible = window.scrollY > BACK_TO_TOP_THRESHOLD;
    button.classList.toggle('is-visible', visible);
    button.tabIndex = visible ? 0 : -1;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
