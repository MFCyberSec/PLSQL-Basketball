// ============================================================
// ITM Raptors Academy — animations.js
// Lógica de animaciones: SWISH, AIRBALL, count-up, balones
// ============================================================
'use strict';

// ── Historia del equipo ITM Raptors ──────────────────────────
const TEAM_STORY = {
  nombre:   'ITM Raptors Madrid',
  apodo:    'Los Raptors',
  fundado:  2005,
  pabellon: 'Pabellón Mario Flores — ITM Madrid',
  colores:  'Naranja y Negro',
  entrenador: 'Mario Flores',
  lema:     'Cada error es un aprendizaje',
  temporada: '2024-25',
  record:   { victorias: 14, derrotas: 6 },

  historia: [
    { año: 2005, hito: 'Fundación en el parking del ITM con una canasta oxidada' },
    { año: 2007, hito: 'Primer pabellón propio — donado por el Ayuntamiento de Madrid' },
    { año: 2010, hito: 'Primera Liga Universitaria de Madrid disputada' },
    { año: 2014, hito: 'Mario Flores, ex-ACB, se convierte en entrenador jefe' },
    { año: 2018, hito: '🏆 Primer Campeonato Regional FP conseguido' },
    { año: 2022, hito: 'Record histórico: 20 victorias en una temporada' },
    { año: 2024, hito: 'Debut en la Copa Intercentros con 12 jugadores en plantilla' },
  ],

  jugadoresDestacados: [
    { nombre: 'Alejandro Martínez', dorsal: 5,  posicion: 'Base',     logro: 'Capitán y líder asistencias' },
    { nombre: 'Carlos López',       dorsal: 10, posicion: 'Escolta',  logro: 'Máximo anotador 2024-25' },
    { nombre: 'Pablo Fernández',    dorsal: 25, posicion: 'Pivot',    logro: 'Récord rebotes en una temporada' },
  ],

  ultResultados: [
    { rival: 'Alcalá Basket',    resultado: '85-72', local: true,  victoria: true  },
    { rival: 'Leganés Lions',    resultado: '68-79', local: false, victoria: true  },
    { rival: 'Móstoles Hawks',   resultado: '91-88', local: true,  victoria: true  },
    { rival: 'Getafe Giants',    resultado: '77-84', local: false, victoria: true  },
    { rival: 'Alcobendas Stars', resultado: '73-80', local: true,  victoria: false },
    { rival: 'Vallecas Wolves',  resultado: '71-65', local: false, victoria: true  },
  ]
};

// ── Ticker de resultados ──────────────────────────────────────
function buildResultsTicker() {
  const el = document.getElementById('results-ticker');
  if (!el) return;

  const items = TEAM_STORY.ultResultados.map(r => {
    const cls = r.victoria ? 'ticker-win' : 'ticker-loss';
    const tag = r.victoria ? 'V' : 'D';
    const lugar = r.local ? 'vs' : 'en';
    return `<span class="${cls}">[${tag}]</span> ITM Raptors ${lugar} ${r.rival} <strong>${r.resultado}</strong>`;
  });

  el.innerHTML = `<span class="ticker-inner">
    ${items.join('<span class="ticker-sep">◆</span>')}
    <span class="ticker-sep">◆</span>
    TEMPORADA ${TEAM_STORY.temporada} · ${TEAM_STORY.record.victorias}V ${TEAM_STORY.record.derrotas}D
  </span>`;
}

// ── Balones flotantes en fondo ────────────────────────────────
function spawnBgBalls(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  for (let i = 0; i < 6; i++) {
    const ball = document.createElement('div');
    ball.className = 'bg-ball';
    ball.textContent = '🏀';
    container.appendChild(ball);
  }
}

// ── Count-up animado para números ─────────────────────────────
function countUp(el, target, duration = 1200, suffix = '') {
  if (!el) return;
  const start    = performance.now();
  const from     = 0;
  const isFloat  = String(target).includes('.');
  const decimals = isFloat ? String(target).split('.')[1].length : 0;

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = from + (target - from) * eased;
    el.textContent = (isFloat ? current.toFixed(decimals) : Math.floor(current)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(step);
}

// Iniciar count-up en todos los elementos con data-target
function initCountUps() {
  document.querySelectorAll('[data-target]').forEach(el => {
    const target   = parseFloat(el.dataset.target);
    const suffix   = el.dataset.suffix || '';
    const duration = parseInt(el.dataset.duration || 1200);
    // Usar IntersectionObserver para disparar cuando sea visible
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        countUp(el, target, duration, suffix);
        io.disconnect();
      }
    }, { threshold: 0.5 });
    io.observe(el);
  });
}

// ── SWISH — celebración al acertar ───────────────────────────
function showSwish(puntos) {
  // Remover overlay anterior si existe
  document.querySelectorAll('.swish-overlay').forEach(e => e.remove());

  const overlay = document.createElement('div');
  overlay.className = 'swish-overlay';
  overlay.innerHTML = `
    <div class="swish-ball">🏀</div>
    <div class="swish-hoop">🏀</div>
    <div class="swish-text">¡SWISH!</div>
    <div class="swish-pts">+${puntos} PTS</div>
  `;
  document.body.appendChild(overlay);

  // Lanzar confetti naranja
  launchBasketballConfetti();

  setTimeout(() => overlay.remove(), 2400);
}

// ── AIRBALL — feedback al fallar ─────────────────────────────
function showAirball(mensaje) {
  document.querySelectorAll('.airball-overlay').forEach(e => e.remove());

  const overlay = document.createElement('div');
  overlay.className = 'airball-overlay';
  overlay.innerHTML = `
    <div class="airball-text">⛶ AIRBALL</div>
    <div class="airball-sub">${mensaje || 'Revisa tu código e inténtalo de nuevo'}</div>
  `;
  document.body.appendChild(overlay);

  // Shake en el panel del editor
  const panel = document.getElementById('output-card') || document.body;
  panel.classList.add('shake');
  panel.addEventListener('animationend', () => panel.classList.remove('shake'), { once: true });

  setTimeout(() => overlay.remove(), 1600);
}

// ── Confetti con balones ──────────────────────────────────────
function launchBasketballConfetti() {
  const wrap = document.getElementById('confetti-wrap');
  if (!wrap) return;
  wrap.classList.remove('hidden');
  wrap.innerHTML = '';

  const emojis  = ['🏀', '🏆', '⭐', '🔥'];
  const colors  = ['#E8520A','#FF7A3D','#FCD34D','#6EE7B7'];

  for (let i = 0; i < 55; i++) {
    const piece = document.createElement('div');
    const isEmoji = Math.random() > .55;
    piece.style.cssText = `
      position: absolute;
      left: ${Math.random() * 100}%;
      top: -10px;
      font-size: ${isEmoji ? 1.4 + Math.random() * .8 : .5}rem;
      animation: confettiFall ${1.2 + Math.random() * 1}s ease-out ${Math.random() * .6}s forwards;
      pointer-events: none;
      ${isEmoji ? '' : `width:8px;height:8px;border-radius:2px;background:${colors[Math.floor(Math.random()*colors.length)]};transform:rotate(${Math.random()*360}deg)`}
    `;
    piece.textContent = isEmoji ? emojis[Math.floor(Math.random() * emojis.length)] : '';
    wrap.appendChild(piece);
  }
  setTimeout(() => { wrap.innerHTML = ''; wrap.classList.add('hidden'); }, 2600);
}

// ── Flotar puntos sobre el botón ──────────────────────────────
function floatPoints(anchor, pts) {
  if (!anchor) return;
  const rect = anchor.getBoundingClientRect();
  const el   = document.createElement('div');
  el.className = 'float-pts';
  el.textContent = `+${pts} pts`;
  el.style.cssText = `
    left: ${rect.left + rect.width / 2}px;
    top:  ${rect.top + window.scrollY}px;
    transform: translateX(-50%);
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}

// ── Stagger de tarjetas al cargar ─────────────────────────────
function staggerCards(selector, delay = 60) {
  const cards = document.querySelectorAll(selector);
  cards.forEach((card, i) => {
    card.style.opacity  = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = `opacity .35s ease, transform .35s cubic-bezier(.22,1,.36,1)`;
    card.style.transitionDelay = `${i * delay}ms`;
    // Forzar reflow
    void card.offsetHeight;
    requestAnimationFrame(() => {
      card.style.opacity   = '1';
      card.style.transform = 'translateY(0)';
    });
  });
}

// ── Jersey numbers en lesson cards ───────────────────────────
function addJerseyNumbers() {
  const cards = document.querySelectorAll('.lesson-card');
  cards.forEach((card, i) => {
    if (!card.querySelector('.lesson-jersey')) {
      const jersey = document.createElement('div');
      jersey.className = 'lesson-jersey';
      jersey.textContent = (i + 1);
      card.appendChild(jersey);
    }
  });

  // Mouse tracking para el efecto radial
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  });
}

// ── Barra de progreso con balón rodando ───────────────────────
function animateProgressBall(barId, pct) {
  const bar = document.getElementById(barId);
  if (!bar) return;
  const wrap = bar.closest('.progress-bar-wrap');
  if (!wrap) return;

  // Añadir balón si no existe
  let ball = wrap.parentElement.querySelector('.progress-ball-icon');
  if (!ball) {
    const withBall = document.createElement('div');
    withBall.className = 'progress-with-ball';
    wrap.parentNode.insertBefore(withBall, wrap);
    withBall.appendChild(wrap);
    ball = document.createElement('div');
    ball.className = 'progress-ball-icon';
    ball.textContent = '🏀';
    withBall.appendChild(ball);
  }

  // Animar la posición del balón
  setTimeout(() => {
    const wrapW = wrap.offsetWidth;
    const ballX = Math.min(pct / 100 * wrapW - 8, wrapW - 20);
    ball.style.left = Math.max(0, ballX) + 'px';
    // Si llega al 100%, celebrar brevemente
    if (pct >= 100) ball.style.animation = 'spinBall .3s linear infinite';
  }, 600);
}

// ── Scoreboard en el header del dashboard ────────────────────
function updateScoreboard(wins, losses) {
  const wEl = document.getElementById('sb-wins');
  const lEl = document.getElementById('sb-losses');
  if (wEl) countUp(wEl, wins,   800);
  if (lEl) countUp(lEl, losses, 800);
}

// ── Spinner de carga con balón ────────────────────────────────
function showBallLoader(containerId, msg = 'Cargando…') {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="ball-loader">
      <div class="ball-emoji">🏀</div>
      <div class="ball-shadow"></div>
      <p>${msg}</p>
    </div>
  `;
}

// ── Sistema de logros (Achievements) ─────────────────────────
const ACHIEVEMENTS = [
  { id: 'primera_leccion', emoji: '🩸', titulo: '¡Primera sangre!',     desc: 'Tu primera lección completada' },
  { id: 'cinco',           emoji: '🔥', titulo: '¡Calentando motores!', desc: '5 lecciones completadas'       },
  { id: 'diez',            emoji: '⚡', titulo: '¡En racha!',           desc: '10 lecciones completadas'      },
  { id: 'veinte',          emoji: '🏅', titulo: '¡Titular indiscutible!',desc: '20 lecciones completadas'     },
  { id: 'treinta',         emoji: '🌟', titulo: '¡MVP del equipo!',      desc: '30 lecciones completadas'     },
  { id: 'cincuenta',       emoji: '👑', titulo: '¡Leyenda Raptors!',     desc: '50 lecciones completadas'     },
  { id: 'bloque1_done',    emoji: '📚', titulo: '¡SQL Master!',          desc: 'Bloque 1 SQL completado 100%' },
  { id: 'bloque2_done',    emoji: '🚀', titulo: '¡PL/SQL Master!',       desc: 'Bloque 2 PL/SQL completado'   },
  { id: 'bloque3_done',    emoji: '💎', titulo: '¡Oracle Legend!',       desc: 'Maestría PL/SQL completada'   },
  { id: 'perfecto',        emoji: '🎯', titulo: '¡Tiro perfecto!',       desc: 'Lección al primer intento'    },
  { id: 'cien_puntos',     emoji: '💯', titulo: '¡Máxima puntuación!',   desc: '100 puntos sin fallar'        },
  { id: 'velocista',       emoji: '⚡', titulo: '¡Velocista!',           desc: '3 lecciones en el mismo día'  },
];

// Cola de logros pendientes para no solapar
let _achievementQueue = [];
let _achievementShowing = false;

function showAchievement({ emoji, titulo, desc }) {
  _achievementQueue.push({ emoji, titulo, desc });
  _drainAchievementQueue();
}

function _drainAchievementQueue() {
  if (_achievementShowing || !_achievementQueue.length) return;
  _achievementShowing = true;

  const { emoji, titulo, desc } = _achievementQueue.shift();

  // Eliminar el anterior si existe
  document.querySelectorAll('.achievement-popup').forEach(e => e.remove());

  const el = document.createElement('div');
  el.className = 'achievement-popup';
  el.innerHTML = `
    <div class="ach-shine"></div>
    <div class="ach-emoji">${emoji}</div>
    <div class="ach-body">
      <div class="ach-label">🏆 LOGRO DESBLOQUEADO</div>
      <div class="ach-title">${titulo}</div>
      <div class="ach-desc">${desc}</div>
    </div>
    <button class="ach-close" onclick="this.closest('.achievement-popup').remove()">✕</button>
  `;
  document.body.appendChild(el);

  // Sonido visual: parpadeo del borde
  setTimeout(() => el.classList.add('ach-flash'), 300);

  // Auto-dismiss
  setTimeout(() => {
    el.classList.add('ach-exit');
    el.addEventListener('animationend', () => {
      el.remove();
      _achievementShowing = false;
      setTimeout(_drainAchievementQueue, 400);
    }, { once: true });
  }, 4000);
}

// Comprobar logros según progreso actual
function checkAchievements({ completadas = 0, intentos = 1, puntos = 0,
                              bloque1Done = false, bloque2Done = false,
                              bloque3Done = false } = {}) {
  const granted = _getGrantedAchievements();

  const check = (id, condition) => {
    if (condition && !granted.includes(id)) {
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (ach) {
        showAchievement(ach);
        _grantAchievement(id);
      }
    }
  };

  check('primera_leccion', completadas >= 1);
  check('cinco',           completadas >= 5);
  check('diez',            completadas >= 10);
  check('veinte',          completadas >= 20);
  check('treinta',         completadas >= 30);
  check('cincuenta',       completadas >= 50);
  check('bloque1_done',    bloque1Done);
  check('bloque2_done',    bloque2Done);
  check('bloque3_done',    bloque3Done);
  check('perfecto',        intentos === 1);
  check('cien_puntos',     puntos >= 100);
}

function _getGrantedAchievements() {
  try { return JSON.parse(localStorage.getItem('itm_achievements') || '[]'); }
  catch { return []; }
}

function _grantAchievement(id) {
  const list = _getGrantedAchievements();
  if (!list.includes(id)) {
    list.push(id);
    try { localStorage.setItem('itm_achievements', JSON.stringify(list)); } catch {}
  }
}

// ── Animación nivel completo (bloque) ─────────────────────────
function showLevelUp(bloque, nombre) {
  document.querySelectorAll('.levelup-overlay').forEach(e => e.remove());

  const overlay = document.createElement('div');
  overlay.className = 'levelup-overlay';
  overlay.innerHTML = `
    <div class="lu-bg-ball">🏀</div>
    <div class="lu-content">
      <div class="lu-label">BLOQUE ${bloque} COMPLETADO</div>
      <div class="lu-title">${nombre}</div>
      <div class="lu-stars">⭐⭐⭐</div>
      <div class="lu-sub">¡Eres historia de los Raptors!</div>
    </div>
  `;
  document.body.appendChild(overlay);
  launchBasketballConfetti();
  setTimeout(() => overlay.classList.add('lu-exit'), 3800);
  setTimeout(() => overlay.remove(), 4500);
}

// ── Combo rápido ──────────────────────────────────────────────
let _comboCount = 0;
let _comboTimer = null;

function registerCombo() {
  _comboCount++;
  clearTimeout(_comboTimer);
  _comboTimer = setTimeout(() => { _comboCount = 0; }, 90000); // reset en 90s

  if (_comboCount >= 3) {
    _showCombo(_comboCount);
  }
}

function _showCombo(n) {
  document.querySelectorAll('.combo-pop').forEach(e => e.remove());
  const el = document.createElement('div');
  el.className = 'combo-pop';
  el.innerHTML = `<span>🔥 x${n} COMBO</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

// ── Inicialización global ─────────────────────────────────────
function initAnimations() {
  // Count-ups automáticos
  initCountUps();
  // Ticker de resultados
  buildResultsTicker();
  // Jersey numbers
  addJerseyNumbers();
  // Stagger de cards si existen
  setTimeout(() => staggerCards('.lesson-card', 50), 100);
}

// Auto-init cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}
