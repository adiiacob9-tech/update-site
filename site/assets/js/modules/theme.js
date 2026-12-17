const STORAGE_KEY = 'yce-theme';

/** Aplică tema pe <html> și sincronizează butonul de comutare. */
function applyTheme(theme, toggle) {
  document.documentElement.dataset.theme = theme;
  const isNight = theme === 'night';
  toggle.setAttribute('aria-pressed', String(isNight));
  toggle.setAttribute('aria-label', isNight ? 'Activează tema light' : 'Activează tema night');
}

function initTheme() {
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  applyTheme(document.documentElement.dataset.theme === 'night' ? 'night' : 'light', toggle);

  let hasManualChoice = false;
  try {
    hasManualChoice = ['light', 'night'].includes(localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    /* localStorage indisponibil: tema urmează dispozitivul. */
  }

  // Dacă utilizatorul nu a ales manual, urmărim tema dispozitivului (day/dark) în timp real.
  const systemDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  if (systemDark && !hasManualChoice) {
    systemDark.addEventListener('change', (e) => applyTheme(e.matches ? 'night' : 'light', toggle));
  }

  toggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'night' ? 'light' : 'night';
    applyTheme(next, toggle);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      /* Preferința rămâne doar pentru sesiunea curentă. */
    }
  });
}
