/**
 * La apăsarea unui număr de telefon (link tel:) deschide o fereastră cu
 * două opțiuni: apel sau mesaj SMS. Fereastra este un <dialog> nativ, deci
 * se închide cu Escape sau cu click pe fundal.
 */
const PHONE_LINK = 'a[href^="tel:"]';

let dialog = null;

function buildDialog() {
  const el = document.createElement('dialog');
  el.className = 'phone-chooser';
  el.setAttribute('aria-labelledby', 'phone-chooser-title');
  el.innerHTML = `
    <div class="phone-chooser__panel">
      <h2 id="phone-chooser-title" class="phone-chooser__title">Cum vrei să ne contactezi?</h2>
      <p class="phone-chooser__number" data-number></p>
      <div class="phone-chooser__actions">
        <a class="btn btn--primary" data-action="call">Sună</a>
        <a class="btn btn--secondary" data-action="sms">Trimite mesaj</a>
      </div>
      <button type="button" class="phone-chooser__cancel" data-close>Anulează</button>
    </div>`;

  el.addEventListener('click', (event) => {
    if (event.target === el || event.target.closest('[data-close]') || event.target.closest('[data-action]')) {
      el.close();
    }
  });

  document.body.append(el);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && el.open) el.close();
  });
  return el;
}

function openChooser(href) {
  dialog ??= buildDialog();
  const number = href.replace(/^tel:/, '');
  dialog.querySelector('[data-number]').textContent = number.replace(/^\+40(\d{3})(\d{3})(\d{3})$/, '0$1 $2 $3');
  dialog.querySelector('[data-action="call"]').href = `tel:${number}`;
  dialog.querySelector('[data-action="sms"]').href = `sms:${number}`;
  dialog.showModal();
}

function initPhoneChooser() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest(PHONE_LINK);
    if (!link) return;
    event.preventDefault();
    openChooser(link.getAttribute('href'));
  });
}
