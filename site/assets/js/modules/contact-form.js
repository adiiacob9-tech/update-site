const ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';

const MESSAGES = {
  sending: 'Se trimite mesajul...',
  success: 'Mulțumim! Mesajul a fost trimis. Te vom contacta în cel mai scurt timp.',
  error: 'Mesajul nu a putut fi trimis. Încearcă din nou sau scrie-ne direct la office@yce-concept.ro.',
  notConfigured: 'Formularul nu este configurat încă. Scrie-ne direct la office@yce-concept.ro.',
};

const FIELD_MESSAGES = {
  email: 'Adresa trebuie să fie de forma nume@domeniu.extensie (ex. adi@yahoo.com, off@shop.ro).',
  phone: 'Introdu un număr valid, format din 10 cifre (ex. 0720 781 667).',
  consent: 'Bifează caseta pentru a trimite mesajul.',
};

/* Spațiile, liniuțele, punctele și parantezele sunt ignorate la verificare. */
const PHONE_NATIONAL = /^0\d{9}$/;

/* Setează eroarea de validare a telefonului; un câmp gol rămâne tratat de atributul required. */
function validatePhone(field) {
  const digits = field.value.replace(/[\s.\-()]/g, '');
  const isValid = !digits || PHONE_NATIONAL.test(digits);
  field.setCustomValidity(isValid ? '' : FIELD_MESSAGES.phone);
}

const REQUIRED_MESSAGE = 'Acest câmp este obligatoriu.';

/* Containerul vizual al unui câmp: rândul de formular sau eticheta de acord. */
const fieldContainer = (field) => field.closest('.form__field') || field.closest('.form__consent');

/* Mesajul de eroare stă în interiorul casetei de câmp, ca să nu strice grila rândurilor. */
const findError = (container) => {
  const error = container.classList.contains('form__field')
    ? container.querySelector(':scope > .form__error')
    : container.nextElementSibling;
  return error && error.classList.contains('form__error') ? error : null;
};

function showFieldError(field, shouldFocus) {
  const container = fieldContainer(field);
  let error = findError(container);
  if (!error) {
    error = document.createElement('p');
    error.className = 'form__error';
    error.setAttribute('role', 'alert');
    if (container.classList.contains('form__field')) container.append(error);
    else container.after(error);
  }
  error.textContent = field.validity.valueMissing && field.type !== 'checkbox'
    ? REQUIRED_MESSAGE
    : FIELD_MESSAGES[field.name] || REQUIRED_MESSAGE;

  container.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');
  container.classList.remove('is-shake');
  void container.offsetWidth; // repornește animația de scuturare
  container.classList.add('is-shake');
  if (shouldFocus) field.focus();
}

function clearFieldError(field) {
  const container = fieldContainer(field);
  if (!container || !container.classList.contains('is-invalid')) return;
  container.classList.remove('is-invalid', 'is-shake');
  field.removeAttribute('aria-invalid');
  const error = findError(container);
  if (error) error.remove();
}

/**
 * Trimite formularul de contact prin REST API-ul EmailJS.
 * Câmpul "website" este o capcană pentru roboți: dacă e completat, mesajul nu se trimite.
 */
function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('button[type="submit"]');

  const setStatus = (text, state) => {
    status.textContent = text;
    status.dataset.state = state;
  };

  form.addEventListener('input', (event) => {
    if (event.target.name === 'phone') validatePhone(event.target);
    clearFieldError(event.target);
  });
  form.addEventListener('change', (event) => clearFieldError(event.target));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    validatePhone(form.elements.phone);
    const invalidFields = [...form.querySelectorAll('[required]')].filter((field) => !field.checkValidity());
    if (invalidFields.length) {
      invalidFields.forEach((field, index) => showFieldError(field, index === 0));
      return;
    }

    if (form.elements.website.value) {
      setStatus(MESSAGES.success, 'success');
      form.reset();
      return;
    }

    if (Object.values(EMAILJS).some((value) => value.startsWith('REPLACE_'))) {
      setStatus(MESSAGES.notConfigured, 'error');
      return;
    }

    const data = new FormData(form);
    const payload = {
      service_id: EMAILJS.serviceId,
      template_id: EMAILJS.templateId,
      user_id: EMAILJS.publicKey,
      template_params: {
        from_name: data.get('name'),
        reply_to: data.get('email'),
        phone: data.get('phone'),
        message: data.get('message'),
      },
    };

    submit.disabled = true;
    setStatus(MESSAGES.sending, 'pending');

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`EmailJS ${response.status}`);
      setStatus(MESSAGES.success, 'success');
      form.reset();
    } catch {
      setStatus(MESSAGES.error, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}
