'use strict';

const TOTAL       = 23;
const STORAGE_KEY = 'mila_bday_clicks';
const QUOTE_KEY   = 'mila_bday_quote_idx';

const QUOTES = [
  { text: "Keep going no matter what. Better days are ahead.", author: "Coldplay - Up&Up" },
  { text: "You can rise from nothing. Build your own path forward.", author: "The Weeknd - Starboy" },
  { text: "Even when things fall apart. You can still stay calm.", author: "Cigarettes After Sex - Apocalypse" },
  { text: "Stand strong for what you believe. Don't let the world shake you.", author: "Dewa 19 - Laskar Cinta" },
  { text: "The hard nights will pass. You'll find your strength again.", author: "LANY  Malibu Nights" },
  { text: "Time keeps moving forward. So should you.", author: "Coldplay - Clocks" },
  { text: "Moments can feel overwhelming. But they will pass in time.", author: "Cigarettes After Sex - Heavenly" },
  { text: "Remember how far you've come. Don't doubt your progress now.", author: "The Weeknd - Reminder" },
  { text: "Even when life feels incomplete. You still have to keep going.", author: "Dewa 19 - Separuh Nafas" },
  { text: "Don't be afraid to start. Every step is part of growth.", author: "Coldplay - Adventure of a Lifetime" },
  { text: "You keep moving forward every day. Even when it feels heavy.", author: "LANY  Thru These Tears" },
  { text: "Escape your limits. Create your own world.", author: "Coldplay - Paradise" },
  { text: "Life won't always go your way. But you learn as you grow.", author: "LANY - Good Girls" },
  { text: "Keep searching for direction. You'll find your way eventually.", author: "The Weeknd - Blinding Lights" },
  { text: "Life is a constant battle. Strength is built through the struggle.", author: "Dewa 19 - Hidup Adalah Perjuangan" },
  { text: "When you try your best. That effort already matters.", author: "Coldplay - Fix You" },
  { text: "Even in darkness. There is still light above.", author: "Coldplay - A Sky Full of Stars" },
];

const greetingTag   = document.getElementById('greeting-tag');
const dateSub       = document.getElementById('date-sub');
const cakeBtn       = document.getElementById('cake-btn');
const cakeEmoji     = document.getElementById('cake-emoji');
const cakeBtnLabel  = document.getElementById('cake-btn-label');
const candlesTrack  = document.getElementById('candles-track');
const clickCount    = document.getElementById('click-count');
const revealCard    = document.getElementById('reveal-card');
const showQuoteBtn  = document.getElementById('show-quote-btn');
const resetBtn      = document.getElementById('reset-btn');
const quoteOverlay  = document.getElementById('quote-overlay');
const quoteClose    = document.getElementById('quote-close');
const quoteText     = document.getElementById('quote-text');
const quoteAuthor   = document.getElementById('quote-author');
const confettiCanvas= document.getElementById('confetti-canvas');

let clicks = 0;

function setGreeting() {
  const h = new Date().getHours();
  const word = h < 12 ? 'Good morning'
             : h < 18 ? 'Good afternoon'
             :           'Good evening';
  greetingTag.textContent = `${word}, Mila!`;
}

function setDateLine() {
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateSub.textContent = new Date().toLocaleDateString('en-US', opts);
}

function buildCandles(litCount) {
  candlesTrack.innerHTML = '';
  for (let i = 0; i < TOTAL; i++) {
    const dot = document.createElement('div');
    dot.className = 'candle-dot' + (i < litCount ? ' lit' : '');
    dot.id = 'dot-' + i;
    candlesTrack.appendChild(dot);
  }
}

function lightNextCandle(index) {
  const dot = document.getElementById('dot-' + index);
  if (dot) dot.classList.add('lit');
}

function pickQuote() {
  let idx = sessionStorage.getItem(QUOTE_KEY);
  if (idx === null) {
    idx = Math.floor(Math.random() * QUOTES.length);
    sessionStorage.setItem(QUOTE_KEY, String(idx));
  }
  return QUOTES[parseInt(idx, 10)];
}

function openQuoteModal() {
  const q = pickQuote();
  quoteText.textContent   = '\u201C' + q.text + '\u201D';
  quoteAuthor.textContent = '\u2014 ' + q.author;
  quoteOverlay.classList.add('visible');
  quoteClose.focus();
}

function closeQuoteModal() {
  quoteOverlay.classList.remove('visible');
  showQuoteBtn.focus();
}

quoteOverlay.addEventListener('click', (e) => {
  if (e.target === quoteOverlay) closeQuoteModal();
});

quoteClose.addEventListener('click', closeQuoteModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && quoteOverlay.classList.contains('visible')) {
    closeQuoteModal();
  }
});

showQuoteBtn.addEventListener('click', openQuoteModal);

function showReveal() {
  revealCard.classList.add('visible');
  resetBtn.style.display  = 'inline-block';
  cakeBtn.disabled         = true;
  cakeBtnLabel.textContent = 'All 23 candles lit! 🕯️';
  cakeEmoji.textContent    = '✨';
  launchConfetti();
}

function updateUI(count) {
  clickCount.textContent = count;

  if (count < TOTAL) {
    cakeBtnLabel.textContent = count === 0
      ? 'Tap to celebrate'
      : count + ' candle' + (count === 1 ? '' : 's') + ' lit!';
  }

  if (count >= TOTAL) showReveal();
}

cakeBtn.addEventListener('click', () => {
  if (clicks >= TOTAL) return;

  lightNextCandle(clicks);
  clicks++;
  localStorage.setItem(STORAGE_KEY, clicks);
  updateUI(clicks);
  spawnMiniConfetti();
});

function resetCandles() {
  clicks = 0;
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(QUOTE_KEY);

  revealCard.classList.remove('visible');
  closeQuoteModal();

  resetBtn.style.display   = 'none';
  cakeBtn.disabled          = false;
  cakeEmoji.textContent     = '🎂';
  cakeBtnLabel.textContent  = 'Tap to celebrate';

  buildCandles(0);
  updateUI(0);
}

resetBtn.addEventListener('click', resetCandles);

const ctx = confettiCanvas.getContext('2d');
let particles = [];
let animId    = null;

const CONFETTI_COLORS = [
  '#5eead4', '#2dd4bf', '#99f6e4',
  '#c084fc', '#a855f7', '#e9d5ff',
  '#f9a8d4', '#ec4899', '#fce7f3',
  '#ffffff',
];

function resizeCanvas() {
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createParticle(x, y, big) {
  return {
    x,
    y,
    vx:      (Math.random() - 0.5) * (big ? 8 : 4),
    vy:     -(Math.random() * (big ? 14 : 6) + (big ? 4 : 2)),
    size:    Math.random() * (big ? 10 : 5) + (big ? 4 : 2),
    color:   CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    rot:     Math.random() * 360,
    rotV:    (Math.random() - 0.5) * 8,
    gravity: big ? 0.35 : 0.20,
    life:    1,
    decay:   Math.random() * 0.015 + (big ? 0.007 : 0.015),
    shape:   Math.random() > 0.5 ? 'rect' : 'circle',
  };
}

function launchConfetti() {
  for (let i = 0; i < 200; i++) {
    particles.push(createParticle(
      Math.random() * confettiCanvas.width,
      Math.random() * confettiCanvas.height * 0.4,
      true
    ));
  }
  if (!animId) animLoop();
}

function spawnMiniConfetti() {
  const r  = cakeBtn.getBoundingClientRect();
  const cx = r.left + r.width  / 2;
  const cy = r.top  + r.height / 4;
  for (let i = 0; i < 16; i++) {
    particles.push(createParticle(cx, cy, false));
  }
  if (!animId) animLoop();
}

function animLoop() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  particles.forEach(p => {
    p.x   += p.vx;
    p.y   += p.vy;
    p.vy  += p.gravity;
    p.rot += p.rotV;
    p.life -= p.decay;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot * Math.PI / 180);
    ctx.fillStyle = p.color;

    if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  particles = particles.filter(p => p.life > 0 && p.y < confettiCanvas.height + 40);

  if (particles.length > 0) {
    animId = requestAnimationFrame(animLoop);
  } else {
    animId = null;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

function init() {
  setGreeting();
  setDateLine();

  const stored = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
  clicks = Math.min(stored, TOTAL);

  buildCandles(clicks);
  updateUI(clicks);

  if (clicks >= TOTAL) showReveal();
}

init();
