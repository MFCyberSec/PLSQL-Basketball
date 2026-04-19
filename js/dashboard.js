// ============================================================
// ITM Raptors Academy — dashboard.js
// ============================================================
'use strict';

let currentUser  = null;
let userProgress = {};

// ── Init ──────────────────────────────────────────────────────
(async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;
  setUserUI(currentUser);
  userProgress = await loadProgress();
  renderSidebar();
  renderStats();
  renderLessonsGrid();
})();

// ── Sidebar con lecciones ─────────────────────────────────────
const BLOQUE_LABELS = { 1: 'SQL', 2: 'PL/SQL', 3: 'Maestría' };
function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;

  let html = '';
  html += `<div class="nav-item" onclick="location.href='dashboard.html'">
             <span class="nav-icon">🏠</span><span class="nav-label">Inicio</span></div>`;

  let bloque = 0;
  for (const leccion of CURRICULUM) {
    if (leccion.bloque !== bloque) {
      bloque = leccion.bloque;
      const label = BLOQUE_LABELS[bloque] || 'Bloque ' + bloque;
      html += `<div class="nav-bloque">Bloque ${bloque} — ${label}</div>`;
    }
    const done = isCompleted(leccion.id);
    html += `<div class="nav-item ${done ? 'completed' : ''}" onclick="goLesson('${leccion.id}')">
               <span class="nav-icon">${leccion.icono}</span>
               <span class="nav-label">${leccion.id} ${leccion.titulo}</span>
               ${done ? '<span class="nav-check">✓</span>' : ''}
             </div>`;
  }
  nav.innerHTML = html;
}

// ── Stats cards ───────────────────────────────────────────────
function renderStats() {
  const total     = CURRICULUM.length;
  const completed = CURRICULUM.filter(l => isCompleted(l.id)).length;
  const pct       = Math.round(completed / total * 100);
  const puntos    = calcPuntos();

  document.getElementById('stat-completadas').textContent = completed;
  document.getElementById('stat-progreso').textContent    = pct + '%';
  document.getElementById('stat-puntos').textContent      = puntos;

  // Racha: días consecutivos con actividad
  const racha = calcRacha();
  document.getElementById('stat-racha').textContent = racha;

  // Barra de progreso
  document.getElementById('progreso-bar').style.width = pct + '%';
  document.getElementById('progreso-txt').textContent = `${completed} / ${total} lecciones`;

  // Contadores por bloque
  const b1 = CURRICULUM.filter(l => l.bloque === 1);
  const b2 = CURRICULUM.filter(l => l.bloque === 2);
  const b3 = CURRICULUM.filter(l => l.bloque === 3);
  const b1c = b1.filter(l => isCompleted(l.id)).length;
  const b2c = b2.filter(l => isCompleted(l.id)).length;
  const b3c = b3.filter(l => isCompleted(l.id)).length;
  document.getElementById('b1-prog').textContent = `${b1c}/${b1.length}`;
  document.getElementById('b2-prog').textContent = `${b2c}/${b2.length}`;
  const b3el = document.getElementById('b3-prog');
  if (b3el) b3el.textContent = `${b3c}/${b3.length}`;

  // Actualizar pixel player con progreso real
  if (typeof updatePixelPlayer === 'function') {
    updatePixelPlayer(completed, currentUser.nombre || currentUser.username);
  }

  // Disparar logros tras un momento para que las animaciones estén listas
  setTimeout(() => {
    if (typeof checkAchievements === 'function') {
      checkAchievements({
        completadas:  completed,
        bloque1Done:  b1c === b1.length && b1.length > 0,
        bloque2Done:  b2c === b2.length && b2.length > 0,
        bloque3Done:  b3c === b3.length && b3.length > 0
      });
    }
  }, 1000);
}

// ── Grids de lecciones ────────────────────────────────────────
function renderLessonsGrid() {
  const g1 = document.getElementById('grid-b1');
  const g2 = document.getElementById('grid-b2');
  const g3 = document.getElementById('grid-b3');
  if (g1) g1.innerHTML = '';
  if (g2) g2.innerHTML = '';
  if (g3) g3.innerHTML = '';

  for (const leccion of CURRICULUM) {
    const done   = isCompleted(leccion.id);
    const target = leccion.bloque === 1 ? g1 :
                   leccion.bloque === 2 ? g2 : g3;
    if (!target) continue;

    // Badge color por bloque
    const badgeClass = leccion.tipo === 'sql' ? 'badge-blue' :
                       leccion.bloque === 3    ? 'badge-purple' : 'badge-orange';

    const card = document.createElement('div');
    card.className = `lesson-card ${done ? 'completed' : ''}`;
    card.onclick   = () => goLesson(leccion.id);
    card.innerHTML = `
      <div class="lesson-icon">${leccion.icono}</div>
      <div class="lesson-info">
        <div class="lesson-id">${leccion.id}</div>
        <div class="lesson-name">${leccion.titulo}</div>
        <div class="lesson-meta">
          <span class="badge ${badgeClass}">
            ${leccion.bloque === 3 ? 'EXPERT' : leccion.tipo.toUpperCase()}
          </span>
          <span class="lesson-status">${done ? '✅' : ''}</span>
        </div>
      </div>`;
    target.appendChild(card);
  }
}

// ── Helpers ───────────────────────────────────────────────────
function isCompleted(id) {
  return userProgress[id]?.completado === true ||
         userProgress[id]?.completado === 1;
}

function calcPuntos() {
  return Object.values(userProgress)
    .reduce((sum, p) => sum + (p.puntuacion || 0), 0);
}

function calcRacha() {
  // Contar días únicos con actividad registrada
  const fechas = Object.values(userProgress)
    .filter(p => p.fecha_ultimo_intento)
    .map(p => p.fecha_ultimo_intento.split('T')[0])
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort()
    .reverse();

  if (!fechas.length) return 0;

  const hoy   = new Date().toISOString().split('T')[0];
  let   racha = 0;
  let   fecha = new Date(hoy);

  for (const f of fechas) {
    const diff = Math.round((fecha - new Date(f)) / 86400000);
    if (diff <= 1) { racha++; fecha = new Date(f); }
    else break;
  }
  return racha;
}

// ── Navegar a lección ─────────────────────────────────────────
function goLesson(id) {
  window.location.href = `leccion.html?id=${id}`;
}
