/* =========================================================
   Nuru Digital Literacy & ICT Club — shared script
   1) Responsive nav toggle (all pages)
   2) Footer year (all pages)
   3) Contact form: dynamic field + live validation (contact.html)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initNavToggle();
  setFooterYear();
  initContactForm();
});

/* ---------- 1. Mobile nav toggle ---------- */
function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.primary-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the menu automatically when a link is picked (mobile)
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- 2. Footer year ---------- */
function setFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- 3. Contact form ---------- */
function initContactForm() {
  const form = document.getElementById('joinForm');
  if (!form) return;

  const fields = {
    fullName: {
      el: form.elements.fullName,
      validate: v => v.trim().length >= 3 ? '' : 'Enter your full name (at least 3 characters).'
    },
    email: {
      el: form.elements.email,
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.'
    },
    phone: {
      el: form.elements.phone,
      validate: v => {
        if (v.trim() === '') return ''; // optional field
        return /^(?:\+254|0)7\d{8}$/.test(v.trim().replace(/\s+/g, ''))
          ? '' : 'Use a Kenyan number, e.g. 07XXXXXXXX or +2547XXXXXXXX.';
      }
    },
    program: {
      el: form.elements.program,
      validate: v => v ? '' : 'Please select a program.'
    },
    otherProgram: {
      el: form.elements.otherProgram,
      validate: v => {
        if (form.elements.program.value !== 'other') return '';
        return v.trim().length > 0 ? '' : 'Tell us which program you have in mind.';
      }
    },
    message: {
      el: form.elements.message,
      validate: v => v.trim().length >= 10 ? '' : 'Message should be at least 10 characters.'
    }
  };

  // Show/hide the "other program" field based on the select (form manipulation)
  const otherWrap = document.getElementById('otherProgramWrap');
  form.elements.program.addEventListener('change', () => {
    const isOther = form.elements.program.value === 'other';
    otherWrap.classList.toggle('show', isOther);
    fields.otherProgram.el.required = isOther;
    if (!isOther) clearFieldError('otherProgram', fields);
  });

  // Live character counter for the message field
  const counter = document.getElementById('msgCount');
  form.elements.message.addEventListener('input', () => {
    const len = form.elements.message.value.length;
    counter.textContent = `${len} / 500`;
    counter.style.color = len > 500 ? '#B3261E' : '';
  });

  // Validate each field as the user leaves it
  Object.keys(fields).forEach(name => {
    const { el } = fields[name];
    if (!el) return;
    el.addEventListener('blur', () => validateField(name, fields));
    el.addEventListener('input', () => {
      // clear error as soon as it's fixed, without being naggy while typing
      if (el.closest('.field')?.classList.contains('invalid')) {
        validateField(name, fields);
      }
    });
  });

  const status = document.getElementById('formStatus');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let firstInvalid = null;
    let allValid = true;

    Object.keys(fields).forEach(name => {
      const ok = validateField(name, fields);
      if (!ok && !firstInvalid) firstInvalid = fields[name].el;
      allValid = allValid && ok;
    });

    if (!allValid) {
      status.textContent = 'Please fix the highlighted fields before submitting.';
      status.dataset.state = 'error';
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulate a successful submission (no backend on this static site)
    status.textContent = '';
    status.removeAttribute('data-state');

    const name = form.elements.fullName.value.trim().split(' ')[0];
    const successPanel = document.getElementById('successPanel');
    document.getElementById('successName').textContent = name;

    form.hidden = true;
    successPanel.classList.add('show');
    successPanel.focus();

    form.reset();
    counter.textContent = '0 / 500';
    otherWrap.classList.remove('show');
  });

  // "Send another message" resets the view
  const resetBtn = document.getElementById('sendAnother');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.getElementById('successPanel').classList.remove('show');
      form.hidden = false;
      form.elements.fullName.focus();
    });
  }
}

function validateField(name, fields) {
  const { el, validate } = fields[name];
  if (!el) return true;
  const wrapper = el.closest('.field');
  const errorEl = wrapper ? wrapper.querySelector('.error-msg') : null;
  const message = validate(el.value);

  if (wrapper) {
    wrapper.classList.toggle('invalid', Boolean(message));
    wrapper.classList.toggle('valid', !message && el.value.trim() !== '');
  }
  if (errorEl) errorEl.textContent = message;

  return !message;
}

function clearFieldError(name, fields) {
  const { el } = fields[name];
  const wrapper = el?.closest('.field');
  if (!wrapper) return;
  wrapper.classList.remove('invalid', 'valid');
  const errorEl = wrapper.querySelector('.error-msg');
  if (errorEl) errorEl.textContent = '';
}
