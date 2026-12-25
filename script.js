'use strict';
const TELEGRAM = 'https://t.me/BattleZoneGlobal';

/* Edit tournaments here. Also update the FAQ and fee table in index.html. */
const tournaments = [
  { name: 'ERANGEL SOLO',     map: 'Erangel', mode: 'Solo', fee: 50,  kill: 45, img: 'erangel' },
  { name: 'ERANGEL SOLO PRO', map: 'Erangel', mode: 'Solo', fee: 80,  kill: 75, img: 'erangel-pro' },
  { name: 'LIVIK SOLO 50',    map: 'Livik',   mode: 'Solo', fee: 50,  kill: 45, img: 'livik' },
  { name: 'LIVIK SOLO 80',    map: 'Livik',   mode: 'Solo', fee: 80,  kill: 75, img: 'livik' },
  { name: 'LIVIK SOLO',       map: 'Livik',   mode: 'Solo', fee: 120, kill: 115, img: 'livik' }
];

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/* Point every [data-tg] element at Telegram */
function linkTelegram(root = document) {
  $$('[data-tg]', root).forEach(a => {
    a.href = TELEGRAM;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
}

const money = t => `<div class="money"><div>Entry fee<b>₹${t.fee}</b></div><div>Per kill reward<b>₹${t.kill}</b></div></div>`;
const badges = t => `<span class="badge">${t.map}</span><span class="badge">${t.mode}</span>`;

/* Tournament cards */
$('#cards').innerHTML = tournaments.map((t, i) => `
  <article class="card reveal">
    <div class="thumb ${t.map.toLowerCase()}">
      <span class="num">TOURNAMENT 0${i + 1}</span>
      <img src="assets/${t.img}.jpg" alt="${t.map} map" loading="lazy" onerror="this.remove()">
      <strong>${t.map.toUpperCase()}</strong>
    </div>
    <div class="card-body">
      <h3>${t.name}</h3>${badges(t)}${money(t)}
      <a class="btn" data-tg>BOOK YOUR SLOT</a>
      <button class="link" data-details="${i}" aria-label="View details for ${t.name}">View details</button>
    </div>
  </article>`).join('');
linkTelegram();

/* Modal (native dialog: Escape key and focus handling built in) */
const modal = $('#modal');
function openModal(html) {
  $('#modalBody').innerHTML = html;
  linkTelegram(modal);
  modal.showModal();
}
$('.close', modal).addEventListener('click', () => modal.close());
modal.addEventListener('click', e => {
  const r = modal.getBoundingClientRect();
  const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (e.target === modal && outside) modal.close();
});

$('#cards').addEventListener('click', e => {
  const button = e.target.closest('[data-details]');
  if (!button) return;
  const t = tournaments[button.dataset.details];
  openModal(`<h3 id="modalTitle">${t.name}</h3>${badges(t)}${money(t)}
    <h4>How to book</h4><ol><li>Open our Telegram.</li><li>Send the tournament name and your player details.</li><li>Check the match time, payment terms and refund policy before paying.</li><li>Wait for the team to confirm your slot.</li></ol>
    <h4>Rules</h4><ul><li>Follow the announced match and scoring rules.</li><li>Give correct player information.</li><li>Follow room joining instructions.</li><li>Report disputes to tournament support.</li></ul>
    <a class="btn" data-tg>BOOK ON TELEGRAM</a>`);
});

/* Privacy policy: replace with your real policy before launch */
$('#privacyBtn').addEventListener('click', () => openModal(`<h3 id="modalTitle">Privacy Policy (draft)</h3>
  <p>This website has no forms, accounts or payment collection and sets no cookies of its own. It loads fonts from Google Fonts, which receives your IP address.</p>
  <p>Details you send on Telegram are also subject to Telegram's privacy policy. We use them to manage your booking. To ask for deletion, message us on Telegram.</p>`));

/* Mobile menu */
const burger = $('.burger');
const menu = $('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* FAQ: keep one answer open at a time */
$$('#faq details').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) $$('#faq details').forEach(other => { if (other !== d) other.open = false; });
}));

/* Back to top */
const topButton = $('#top');
addEventListener('scroll', () => topButton.classList.toggle('show', scrollY > 600), { passive: true });
topButton.addEventListener('click', () => scrollTo({ top: 0 }));

/* Scroll reveal and particles (skipped for reduced motion) */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.remove('hidden');
    observer.unobserve(entry.target);
  }), { threshold: 0.1 });
  $$('.reveal').forEach(el => { el.classList.add('hidden'); observer.observe(el); });
}

if (!calm) {
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  const dots = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 2 + 1 }));
  let visible = true;
  const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FF7A2499';
    dots.forEach(d => {
      d.y = d.y < 0 ? 1 : d.y - d.s * 0.0004;
      ctx.fillRect(d.x * canvas.width, d.y * canvas.height, d.s, d.s);
    });
    if (visible) requestAnimationFrame(draw);
  };
  addEventListener('resize', resize);
  resize();
  draw();
  /* pause when the hero is off screen */
  new IntersectionObserver(([e]) => {
    const was = visible;
    visible = e.isIntersecting;
    if (visible && !was) draw();
  }).observe(canvas);
}
