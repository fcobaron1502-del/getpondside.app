{
// Paste the address of the release sign-up form here. Every "Notify me" button then opens it.
const SIGNUP_URL = 'https://forms.gle/6MeSobmmCdVMQHGQ9';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const pic = (n, c = '') => `<img src="img/${n}.webp" alt="" class="${c}" draggable="false">`;

/* Loonie, built from the app's own layers */
function dress(el, kind) {
  const day = kind === 'day-chick';
  el.innerHTML = `<svg class="rings" viewBox="0 0 300 50" aria-hidden="true"><ellipse cx="150" cy="25" rx="140" ry="17"/><ellipse cx="150" cy="25" rx="140" ry="17"/></svg>
  <span class="refl">${pic(kind + '-body')}${pic(kind + '-head')}</span>
  <span class="clip"><span class="bird"><span class="bob">${pic(kind + '-body')}<span class="wing">${pic(kind + '-wing')}</span>
  <span class="head">${pic(kind + '-head')}${pic(kind + '-open', 'eo')}${kind.includes('chick') ? pic(kind + '-shut', 'es') : ''}${day ? pic('day-chick-side', 'side') + pic('day-chick-worry', 'worry') : ''}</span>
  ${pic('fish', 'fish')}</span></span></span>`;
}
document.querySelectorAll('.loon[data-kind]').forEach(e => dress(e, e.dataset.kind));

/* tip, go under, come up with a fish */
const timers = new Map();
function dive(el, up) {
  (timers.get(el) || []).forEach(clearTimeout);
  el.classList.remove('fishy');
  const surface = () => { delete el.dataset.pose; el.classList.add('fishy'); up?.(); };
  const rest = () => el.classList.remove('fishy');
  if (still.matches) { surface(); timers.set(el, [setTimeout(rest, 3000)]); return; }
  el.dataset.pose = 'tip';
  timers.set(el, [setTimeout(() => el.dataset.pose = 'under', 380), setTimeout(surface, 1500), setTimeout(rest, 4500)]);
}

/* The light on the pond */
const hello = {
  dawn: 'Hi, I’m Loonie. I seem to be between families.',
  day: 'The pond’s still here, and so are we.',
  sunset: 'Tell me how your money’s really going, and I’ll stay.',
  night: 'Don’t ask me how it works, I’m a bird.'
};
let front;
function light(l) {
  root.dataset.light = l;
  document.querySelectorAll('#lights button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  let img = $('scenes').querySelector(`[data-l=${l}]`);
  if (!img) {
    img = new Image(); img.alt = ''; img.dataset.l = l; img.src = `img/${l}-scene.webp`;
    $('scenes').append(img);
  }
  const old = front; front = img;
  const show = () => {
    if (front !== img) return;
    for (const i of $('scenes').children) i.className = i === old && old !== img ? 'under' : '';
    $('scenes').append(img); img.offsetWidth; img.className = 'on';
  };
  img.decode().then(show, show);
  document.querySelectorAll('.reeds').forEach(r => r.style.backgroundImage = `url(img/${l}-reeds.webp)`);
  dress($('heroLoon'), l === 'night' || l === 'sunset' ? l + '-chick' : 'day-chick');
  $('heroLine').textContent = hello[l];
}
light(root.dataset.light);
$('lights').addEventListener('click', e => { if (e.target.dataset.l) light(e.target.dataset.l); });
$('heroLoon').addEventListener('click', () => {
  const el = $('heroLoon');
  if (el.dataset.pose) return;
  $('heroLine').textContent = 'Noted. We’re very official now.';
  dive(el);
});

/* A pretend week */
const BUDGET = 320, START = 227;
const budgets = [['Groceries', 112, 71], ['Eating out', 48, 26], ['Transport', 64, 46], ['Fun', 48, 36], ['Shopping', 48, 48]];
const buys = [
  ['Groceries', 58, 0, 1, 'We saw that one coming. Look at us being adults.'],
  ['Coffee', 5, 1, 0, 'I’m not judging, but the pond might be.'],
  ['Bus fare', 7, 2, 1, 'Nice, we saw that one coming.'],
  ['Concert tickets', 85, 3, 0, 'So the fun budget had a fun week.'],
  ['Winter boots', 120, 4, 1, 'Noted. We’re very official now.'],
  ['Pizza night', 22, 1, 0, 'Got it, thanks for telling me.']
];
let spent, logged, run = 0;
dress($('demoLoon'), 'day-chick');
$('buys').innerHTML = buys.map((b, i) => `<button type="button" data-i="${i}"><span>${b[0]}</span><span>$${b[1]}</span><small>${b[3] ? 'Planned' : 'Impulse'}</small></button>`).join('');
function draw() {
  const left = START - spent.reduce((a, b) => a + b, 0), over = left < 0;
  $('left').textContent = '$' + Math.abs(left);
  $('of').textContent = over ? `over our $${BUDGET} week` : `of $${BUDGET}, until Sunday`;
  $('bars').innerHTML = budgets.map(([n, total, had], i) => {
    const l = had - spent[i], p = Math.max(0, l / total * 100);
    return `<div><span>${n}</span>${l > 0 ? `<b>$${l}</b>` : `<span class="out">${l ? '<span class="sr">Over by </span><span aria-hidden="true">−</span>$' + -l : '$0'}</span>`}<i><u style="width:${p}%;background:${p < 60 ? 'var(--low)' : 'var(--water)'}"></u></i></div>`;
  }).join('');
  $('demoLoon').dataset.eyes = over ? 'worry' : '';
  document.querySelector('.chop').classList.toggle('on', over);
  return over;
}
function reset() {
  run++; spent = [0, 0, 0, 0, 0]; logged = 0;
  (timers.get($('demoLoon')) || []).forEach(clearTimeout);
  delete $('demoLoon').dataset.pose; $('demoLoon').classList.remove('fishy');
  $('pop').classList.remove('on');
  $('line').textContent = 'Look at us. Responsible.';
  $('buys').querySelectorAll('button').forEach(b => b.disabled = false);
  draw();
}
reset();
$('again').addEventListener('click', reset);
$('buys').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const [, cost, spot, , line] = buys[b.dataset.i];
  b.disabled = true; spent[spot] += cost;
  const over = draw(), mine = run, n = ++logged;
  // same ranges as the app: 7 to 13 for the first log, 3 to 7 after that
  const pts = n === 1 ? 7 + Math.floor(Math.random() * 7) : 3 + Math.floor(Math.random() * 5);
  $('pop').classList.remove('on');
  $('line').textContent = over ? 'I’m a little worried about the pond this week.' : line;
  dive($('demoLoon'), () => {
    if (mine !== run) return;
    $('pop').textContent = '+' + pts; $('pop').classList.add('on');
    setTimeout(() => { if (mine === run && n === logged) $('pop').classList.remove('on'); }, 3000);
  });
});

/* Weekly review */
const opts = document.querySelectorAll('.opt');
opts.forEach(o => o.addEventListener('click', () => {
  opts.forEach(x => x.setAttribute('aria-pressed', x === o));
  $('rnote').textContent = o.dataset.r;
}));

/* Treasures */
$('dock').innerHTML = [1, 2, 3, 4, 5]
  .map(i => `<figure><img src="img/mystery-${i}.webp" alt="" loading="lazy" width="450" height="450"><figcaption aria-hidden="true">???</figcaption></figure>`).join('');

/* Release sign-up */
if (SIGNUP_URL) document.querySelectorAll('[data-signup]').forEach(a => { a.href = SIGNUP_URL; a.target = '_blank'; a.rel = 'noopener'; });
else $('signup').addEventListener('click', e => {
  e.preventDefault();
  $('signupNote').textContent = 'Sign-ups aren’t open yet. Please check back soon.';
});

/* Load the big background pictures shortly before they scroll into view */
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('near'); near.unobserve(e.target); } }), { rootMargin: '900px' });
document.querySelectorAll('.week,.peek,.join').forEach(e => near.observe(e));
}
