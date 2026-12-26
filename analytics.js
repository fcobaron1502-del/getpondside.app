/* Google Analytics for this website. Nothing loads from Google until the visitor taps Allow. */
{
const ID = 'G-N7RWYPP54R';
const box = document.getElementById('count');
const store = {
  get() { try { return localStorage.getItem('count-visits'); } catch { return null; } },
  set(v) { try { localStorage.setItem('count-visits', v); } catch {} }
};
let on = false, from = null;

function start() {
  window['ga-disable-' + ID] = false;
  if (on) return;
  on = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.append(s);
}

function stop() {
  window['ga-disable-' + ID] = true;
  document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => n.startsWith('_ga')).forEach(n => {
    for (const d of ['', '; domain=' + location.hostname]) document.cookie = n + '=; path=/; max-age=0' + d;
  });
}

function show(focus) {
  box.hidden = false;
  if (focus) box.querySelector('button').focus();
}

box.addEventListener('click', e => {
  const b = e.target.closest('[data-count]');
  if (!b) return;
  store.set(b.dataset.count);
  b.dataset.count === 'yes' ? start() : stop();
  box.hidden = true;
  if (from) from.focus({ preventScroll: true });
  from = null;
});
document.querySelectorAll('[data-count-open]').forEach(b => b.addEventListener('click', () => { from = b; show(true); }));

/* Count taps on "Notify me", and which button it was */
const place = a => a.closest('nav') ? 'menu' : a.closest('.hero') ? 'top' : a.closest('.private') ? 'privacy' : a.closest('.join') ? 'end' : 'other';
document.querySelectorAll('[data-signup]').forEach(a => a.addEventListener('click', () => {
  if (on && store.get() !== 'no') gtag('event', 'notify_click', { button: place(a) });
}));

const choice = store.get();
if (choice === 'yes') start();
else if (choice !== 'no') {
  /* Ask once they have started reading, so the first screen stays clear */
  const ask = () => { if (scrollY > 260) { removeEventListener('scroll', ask); if (!store.get() && box.hidden) show(); } };
  addEventListener('scroll', ask, { passive: true });
  ask();
}
}
