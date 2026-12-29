const root = document.documentElement;
const $ = id => document.getElementById(id);
const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const stored = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

/* ── Idioma ── */
let lang = 'es';
function setLang(l) {
  lang = l;
  root.lang = l;
  document.querySelectorAll('[data-k]').forEach(el => {
    // Los textos salen de js/i18n.js; algunos incluyen <strong>.
    const v = T[l][el.dataset.k];
    if (v) el.innerHTML = v;
  });
  document.querySelectorAll('[data-aria]').forEach(el => el.setAttribute('aria-label', T[l][el.dataset.aria]));
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('cvLink').href = `assets/CV_Carlos_Llanes_${l.toUpperCase()}.pdf`;
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  setLang(b.dataset.lang);
  store('lang', b.dataset.lang);
}));
if (stored('lang') === 'en') setLang('en');

/* ── Tema ── */
function setTheme(t) {
  root.dataset.theme = t;
  $('themeColor').content = t === 'dark' ? '#14566a' : '#62bfd8';
}
setTheme(root.dataset.theme);
$('themeBtn').addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  store('theme', t);
});

/* ── Menú móvil ── */
function setMenu(open) {
  $('menu').classList.toggle('open', open);
  $('menuBtn').setAttribute('aria-expanded', open);
}
$('menuBtn').addEventListener('click', () => setMenu(!$('menu').classList.contains('open')));
$('menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('.bar')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('menu').classList.contains('open')) { setMenu(false); $('menuBtn').focus(); }
});

/* ── Sección actual en la navegación ── */
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  const a = document.querySelector(`.menu a[href="#${e.target.id}"]`);
  if (!a) return;
  if (e.isIntersecting) a.setAttribute('aria-current', 'true');
  else a.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

/* ── Formulario (Formspree) ── */
$('contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = $('formSubmitBtn'), status = $('formStatus');
  const data = new FormData(f);
  if (!data.get('subject').trim()) data.set('subject', lang === 'es' ? 'Contacto desde el portafolio' : 'Contact from portfolio');
  btn.disabled = true;
  btn.textContent = T[lang]['contact.form.sending'];
  status.textContent = '';
  let ok = false;
  try {
    ok = (await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data })).ok;
  } catch (err) { /* sin conexión: se muestra el mensaje de error */ }
  if (ok) f.reset();
  status.textContent = T[lang][ok ? 'contact.form.success' : 'contact.form.error'];
  status.classList.toggle('error', !ok);
  btn.disabled = false;
  btn.textContent = T[lang]['contact.form.send'];
});
