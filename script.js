const sections = document.querySelectorAll('[data-section]');
const progress = document.getElementById('progress');
sections.forEach(() => progress.appendChild(document.createElement('i')));
const dots = progress.querySelectorAll('i');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const index = Array.from(sections).indexOf(entry.target);
      if (entry.isIntersecting) dots[index].classList.add('active');
    });
  }, { threshold: 0.25 });
  sections.forEach((section) => observer.observe(section));
}

const form = document.getElementById('recruitForm');
const sectionC = document.getElementById('section-c');
const sectionD = document.getElementById('section-d');
const studentPanel = document.getElementById('studentPanel');
const professionalPanel = document.getElementById('professionalPanel');
const fieldOtherWrap = document.getElementById('fieldOtherWrap');

function setVisible(element, visible) {
  element.hidden = !visible;
}

form.addEventListener('change', (event) => {
  if (event.target.name === 'applicantType') {
    const value = event.target.value;
    setVisible(sectionC, value === 'Green Professional');
    setVisible(sectionD, value === 'Field Agent' || value === 'Reseller');
  }
  if (event.target.name === 'field') {
    setVisible(fieldOtherWrap, event.target.value === 'Other');
  }
  if (event.target.name === 'status') {
    studentPanel.classList.toggle('show', event.target.value === 'Student');
    professionalPanel.classList.toggle('show', event.target.value === 'Professional');
  }
});

function collectData(formElement) {
  const data = {};
  const formData = new FormData(formElement);
  for (const [key, value] of formData.entries()) {
    if (data[key] !== undefined) {
      data[key] = Array.isArray(data[key]) ? [...data[key], value] : [data[key], value];
    } else {
      data[key] = value;
    }
  }
  return data;
}

const GOOGLE_SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxyEtKEwJ0tMEV8_f_28qFkLnoyXVfl7gtwmFI_Reqmy3nyPsEHFq6aJbVhUPQPYSBp/exec';

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = document.getElementById('formMsg');
  const button = document.getElementById('submitBtn');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  button.disabled = true;
  message.textContent = 'Submitting...';
  message.className = 'form-msg';
  const data = collectData(form);
  const referenceNumber = `LTG-REC-${Date.now().toString().slice(-8)}`;
  data.referenceNumber = referenceNumber;
  data.submittedAt = new Date().toISOString();
  data.formType = 'recruitment';

  try {
    if (GOOGLE_SHEET_ENDPOINT.includes('PASTE_YOUR_WEB_APP_URL_HERE')) {
      throw new Error('Google Sheet endpoint not configured yet.');
    }
    await fetch(GOOGLE_SHEET_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    });
    form.hidden = true;
    document.getElementById('refNumber').textContent = `Reference: ${referenceNumber}`;
    document.getElementById('successPanel').hidden = false;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  } catch (error) {
    console.error('Submission error:', error);
    message.textContent = 'Something went wrong saving your application - please try again.';
    message.className = 'form-msg error';
    button.disabled = false;
  }
});

