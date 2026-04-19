// ============================================================
// ITM Raptors Academy — leccion.js
// Lógica de la página de lección + editor CodeMirror
// ============================================================
'use strict';

let currentUser  = null;
let userProgress = {};
let currentLesson = null;
let currentExIdx  = 0;
let editor        = null;
let dbReady       = false;
let intentos      = 0;

// ── Init ──────────────────────────────────────────────────────
(async () => {
  currentUser = await requireAuth();
  if (!currentUser) return;
  setUserUI(currentUser);
  userProgress = await loadProgress();

  // Init pixel player (progreso disponible ya)
  if (typeof updatePixelPlayer === 'function') {
    const completadas = CURRICULUM.filter(l =>
      userProgress[l.id]?.completado === true || userProgress[l.id]?.completado === 1
    ).length;
    updatePixelPlayer(completadas, currentUser.nombre || currentUser.username);
  }

  // Leer id de lección de la URL
  const params = new URLSearchParams(window.location.search);
  const id     = params.get('id') || CURRICULUM[0].id;

  // Inicializar SQL.js en segundo plano
  initSQLjs().then(ok => {
    dbReady = ok;
    // Quitar el loader del ball una vez listo
    const loader = document.getElementById('init-loader');
    if (loader) loader.remove();
    clearOutput();
  });

  // Cargar lección
  loadLesson(id);
  buildSidebarNav(id);
})();

// ── Cargar lección ────────────────────────────────────────────
function loadLesson(id) {
  const leccion = CURRICULUM.find(l => l.id === id);
  if (!leccion) { showToast('Lección no encontrada', 'error'); return; }
  currentLesson = leccion;
  currentExIdx  = 0;
  intentos      = 0;

  // Topbar
  document.getElementById('topbar-title').textContent = `${leccion.id} — ${leccion.titulo}`;
  const badge = document.getElementById('topbar-badge');
  badge.textContent = leccion.tipo.toUpperCase();
  badge.classList.remove('hidden');

  // Completado badge
  const isComp = isCompleted(id);
  document.getElementById('completado-badge').classList.toggle('hidden', !isComp);

  // Teoría
  document.getElementById('theory-panel').innerHTML = leccion.teoria;

  // Ejercicio 0 (también renderiza los tabs)
  loadExercise(0);

  // Actualizar URL sin recargar
  history.replaceState({}, '', `leccion.html?id=${id}`);
}

// ── Renderizar tabs de ejercicios ─────────────────────────────
function renderExerciseTabs() {
  const tabsEl = document.getElementById('exercise-tabs');
  if (!tabsEl || !currentLesson) return;

  const nivelColors = {
    facil:   { bg: '#D1FAE5', color: '#065F46', label: '🟢 Fácil'   },
    medio:   { bg: '#FEF3C7', color: '#92400E', label: '🟡 Medio'   },
    dificil: { bg: '#FEE2E2', color: '#991B1B', label: '🔴 Difícil' }
  };

  tabsEl.innerHTML = '<span style="font-size:.75rem;font-weight:700;color:var(--text-muted);margin-right:.25rem">Ejercicio:</span>';

  currentLesson.ejercicios.forEach((ex, i) => {
    const nivel = ex.nivel || 'facil';
    const nc    = nivelColors[nivel] || nivelColors.facil;
    const btn   = document.createElement('button');
    const isCompleted = userProgress[`${currentLesson.id}_ex${i}`]?.completado;

    btn.style.cssText = `
      padding:.28rem .7rem;border-radius:99px;border:2px solid transparent;
      font-size:.75rem;font-weight:700;cursor:pointer;transition:all .15s;
      background:${i === currentExIdx ? nc.bg : 'var(--border)'};
      color:${i === currentExIdx ? nc.color : 'var(--text-muted)'};
      border-color:${i === currentExIdx ? nc.color : 'transparent'};
    `;
    btn.innerHTML = `${isCompleted ? '✅ ' : ''}${nc.label}`;
    btn.title = `Ejercicio ${i + 1} — ${nivel}`;
    btn.onclick = () => loadExercise(i);
    tabsEl.appendChild(btn);
  });
}

// ── Cargar ejercicio ──────────────────────────────────────────
function loadExercise(idx) {
  if (!currentLesson || !currentLesson.ejercicios[idx]) return;

  currentExIdx = idx;
  intentos = parseInt(userProgress[`${currentLesson.id}_ex${idx}`]?.intentos || 0);

  const ex = currentLesson.ejercicios[idx];

  // Instrucciones
  document.getElementById('exercise-instructions').innerHTML = ex.instrucciones;

  // Re-renderizar tabs para marcar el activo
  renderExerciseTabs();

  // Actualizar contador de intentos
  updateIntentosLabel();

  // Editor CodeMirror
  if (!editor) {
    editor = CodeMirror.fromTextArea(document.getElementById('code-editor'), {
      mode:           'text/x-sql',
      theme:          'dracula',
      lineNumbers:    true,
      matchBrackets:  true,
      autoCloseBrackets: true,
      indentWithTabs: false,
      tabSize:        4,
      lineWrapping:   false,
      extraKeys: {
        'Ctrl-Enter': runCode,
        'Cmd-Enter':  runCode
      }
    });
    editor.setSize('100%', '100%');
  }
  editor.setValue(ex.codigoInicial);
  editor.clearHistory();

  // Output limpio
  clearOutput();
}

// ── Reset editor al código inicial ───────────────────────────
function resetEditor() {
  if (!currentLesson) return;
  const ex = currentLesson.ejercicios[currentExIdx];
  editor.setValue(ex.codigoInicial);
  clearOutput();
}

// ── Ejecutar código ───────────────────────────────────────────
async function runCode() {
  if (!currentLesson) return;
  const code = editor.getValue().trim();
  if (!code) return;

  const outBody  = document.getElementById('output-body');
  const outDot   = document.getElementById('out-dot');
  const outLabel = document.getElementById('out-label');
  const outTime  = document.getElementById('out-time');

  outBody.innerHTML  = '<span style="opacity:.5">Ejecutando…</span>';
  outDot.className   = 'output-dot orange';
  outLabel.textContent = 'Ejecutando…';

  if (currentLesson.tipo === 'sql') {
    if (!dbReady) {
      outBody.innerHTML = '<span class="out-info">⏳ Inicializando base de datos, espera un momento…</span>';
      const ok = await initSQLjs();
      dbReady = ok;
      if (!ok) {
        outBody.innerHTML = '<span class="out-error">❌ Error al cargar SQL.js. Comprueba tu conexión.</span>';
        return;
      }
    }
    try {
      const results = runSQL(code);
      renderSQLResults(results, outBody, outDot, outLabel, outTime);
    } catch (e) {
      outBody.innerHTML = `<span class="out-error">❌ ${e.message}</span>`;
      outDot.className = 'output-dot red';
      outLabel.textContent = 'Error';
    }
  } else {
    // PL/SQL — validación + simulación
    const result = validatePLSQL(code, currentLesson.ejercicios[currentExIdx].validacion);
    renderPLSQLResult(result, outBody, outDot, outLabel);
    outTime.textContent = '';
  }
}

// ── Verificar respuesta ───────────────────────────────────────
async function checkAnswer() {
  if (!currentLesson) return;
  const code = editor.getValue().trim();
  if (!code) { showToast('Escribe tu código primero', 'info'); return; }

  intentos++;
  updateIntentosLabel();

  const ex         = currentLesson.ejercicios[currentExIdx];
  const outBody    = document.getElementById('output-body');
  const outDot     = document.getElementById('out-dot');
  const outLabel   = document.getElementById('out-label');

  let result;
  if (currentLesson.tipo === 'sql') {
    if (!dbReady) {
      showToast('Base de datos cargando, espera…', 'info');
      return;
    }
    result = verifySQLExercise(code, ex.validacion);
    renderSQLResults(runSQL(code), outBody, outDot, outLabel, document.getElementById('out-time'));
  } else {
    result = validatePLSQL(code, ex.validacion);
    renderPLSQLResult(result, outBody, outDot, outLabel);
  }

  if (result.ok) {
    const puntos = Math.max(100 - (intentos - 1) * 15, 40);
    await markCompleted(puntos, code);

    // 🏀 Animación SWISH + puntos flotantes
    if (typeof showSwish === 'function') showSwish(puntos);
    if (typeof floatPoints === 'function') {
      floatPoints(document.getElementById('btn-check'), puntos);
    }
    // 🔥 Combo
    if (typeof registerCombo === 'function') registerCombo();

    // 🏆 Comprobar logros
    if (typeof checkAchievements === 'function') {
      const allCompleted = CURRICULUM.filter(l =>
        userProgress[l.id]?.completado === true ||
        userProgress[l.id]?.completado === 1
      ).length;
      const b1 = CURRICULUM.filter(l => l.bloque === 1);
      const b2 = CURRICULUM.filter(l => l.bloque === 2);
      const b3 = CURRICULUM.filter(l => l.bloque === 3);
      setTimeout(() => checkAchievements({
        completadas:  allCompleted,
        intentos:     intentos,
        puntos:       puntos,
        bloque1Done:  b1.every(l => userProgress[l.id]?.completado),
        bloque2Done:  b2.every(l => userProgress[l.id]?.completado),
        bloque3Done:  b3.every(l => userProgress[l.id]?.completado),
      }), 2600); // Esperar a que SWISH termine
    }

    // Level-up si termina un bloque completo
    if (typeof showLevelUp === 'function') {
      const bl = currentLesson.bloque;
      const bLessons = CURRICULUM.filter(l => l.bloque === bl);
      const bDone = bLessons.every(l => userProgress[l.id]?.completado);
      if (bDone) {
        const bNames = { 1:'SQL Master', 2:'PL/SQL Master', 3:'Oracle Legend' };
        setTimeout(() => showLevelUp(bl, bNames[bl] || 'Bloque '+bl), 3200);
      }
    }

    openModal('modal-ok');
    document.getElementById('ok-title').textContent = currentLesson.titulo;
    document.getElementById('ok-msg').textContent   =
      `+${puntos} puntos · ${intentos} intento${intentos !== 1 ? 's' : ''}`;
    document.getElementById('completado-badge').classList.remove('hidden');
    showToast('¡Lección completada! 🎉', 'success');
  } else {
    // ⛶ Animación AIRBALL en fallo
    if (typeof showAirball === 'function') {
      showAirball(typeof result.msg === 'string' ? result.msg : null);
    }
    showToast(typeof result.msg === 'string' ? result.msg : 'Revisa tu código', 'error');
  }
}

// ── Marcar lección como completada ───────────────────────────
async function markCompleted(puntos, code) {
  // Guardar progreso por ejercicio
  const exKey = `${currentLesson.id}_ex${currentExIdx}`;
  userProgress[exKey] = {
    completado: true,
    intentos,
    puntuacion: puntos,
    ultima_respuesta: code,
    fecha_ultimo_intento: new Date().toISOString()
  };
  // Si todos los ejercicios están completados, marcar la lección como completada
  const allDone = currentLesson.ejercicios.every((_, i) =>
    userProgress[`${currentLesson.id}_ex${i}`]?.completado
  );
  if (allDone) {
    userProgress[currentLesson.id] = { completado: true, puntuacion: puntos };
  }
  await saveProgress(currentLesson.id, currentExIdx, {
    completado: 1,
    intentos,
    puntuacion: puntos,
    ultima_respuesta: code
  });
  renderExerciseTabs();
  updateSidebarItem(currentLesson.id, allDone);

  // Actualizar pixel player tras completar
  if (typeof updatePixelPlayer === 'function') {
    const completadas = CURRICULUM.filter(l =>
      userProgress[l.id]?.completado === true || userProgress[l.id]?.completado === 1
    ).length;
    updatePixelPlayer(completadas, currentUser?.nombre || currentUser?.username);
  }
}

// ── Navegación entre lecciones ────────────────────────────────
function goLesson(delta) {
  if (!currentLesson) return;
  const idx  = CURRICULUM.findIndex(l => l.id === currentLesson.id);
  const next = CURRICULUM[idx + delta];
  if (!next) {
    if (delta > 0) showToast('¡Has llegado al final del curso! 🏆', 'success');
    return;
  }
  loadLesson(next.id);
  updateSidebarActive(next.id);
  window.scrollTo(0, 0);
}

// ── Modal helpers ─────────────────────────────────────────────
function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function showHint() {
  const ex = currentLesson?.ejercicios[currentExIdx];
  if (!ex) return;
  document.getElementById('hint-text').innerHTML = ex.pista || 'Sin pista disponible.';
  openModal('modal-hint');
}

function showSolution() {
  const ex = currentLesson?.ejercicios[currentExIdx];
  if (!ex) return;
  document.getElementById('sol-text').textContent = ex.solucion;
  openModal('modal-sol');
}

function loadSolution() {
  const ex = currentLesson?.ejercicios[currentExIdx];
  if (ex) editor.setValue(ex.solucion);
  closeModal('modal-sol');
}

// ── Confetti ──────────────────────────────────────────────────
function launchConfetti() {
  const wrap = document.getElementById('confetti-wrap');
  wrap.classList.remove('hidden');
  wrap.innerHTML = '';
  const colors = ['#E8520A','#10B981','#3B82F6','#F59E0B','#8B5CF6','#EC4899'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      top: -10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-delay: ${Math.random() * .8}s;
      animation-duration: ${1.2 + Math.random() * .8}s;
      transform: rotate(${Math.random() * 360}deg);
    `;
    wrap.appendChild(piece);
  }
  setTimeout(() => wrap.classList.add('hidden'), 2500);
}

// ── Helpers UI ────────────────────────────────────────────────
function clearOutput() {
  const outBody = document.getElementById('output-body');
  if (outBody) outBody.innerHTML = '<span style="opacity:.4">// El resultado aparecerá aquí…</span>';
  const outDot = document.getElementById('out-dot');
  if (outDot) outDot.className = 'output-dot';
  const outLabel = document.getElementById('out-label');
  if (outLabel) outLabel.textContent = 'Listo';
}

function updateIntentosLabel() {
  const el = document.getElementById('intentos-label');
  if (el) el.textContent = intentos > 0 ? `${intentos} intento${intentos !== 1 ? 's' : ''}` : '';
}

function isCompleted(id) {
  return userProgress[id]?.completado === true || userProgress[id]?.completado === 1;
}

// ── Sidebar nav ───────────────────────────────────────────────
function buildSidebarNav(activeId) {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  let html = '';
  let bloque = 0;
  for (const l of CURRICULUM) {
    if (l.bloque !== bloque) {
      bloque = l.bloque;
      const bloqueLabel = bloque === 1 ? 'SQL' : bloque === 3 ? 'Maestría PL/SQL' : 'PL/SQL';
      html += `<div class="nav-bloque">Bloque ${bloque} — ${bloqueLabel}</div>`;
    }
    const done   = isCompleted(l.id);
    const active = l.id === activeId;
    html += `<div class="nav-item ${active ? 'active' : ''} ${done ? 'done' : ''}"
                  id="nav-${l.id.replace('.', '_')}"
                  onclick="loadLesson('${l.id}');updateSidebarActive('${l.id}')">
               <span class="nav-icon">${l.icono}</span>
               <span class="nav-label">${l.id} ${l.titulo}</span>
               ${done ? '<span class="nav-check">✓</span>' : ''}
             </div>`;
  }
  nav.innerHTML = html;
}

function updateSidebarActive(id) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const el = document.getElementById(`nav-${id.replace('.', '_')}`);
  if (el) el.classList.add('active');
}

function updateSidebarItem(id, allDone = false) {
  const el = document.getElementById(`nav-${id.replace('.', '_')}`);
  if (el && allDone && !el.querySelector('.nav-check')) {
    el.insertAdjacentHTML('beforeend', '<span class="nav-check">✓</span>');
  }
}

// Cerrar modales con Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    ['modal-hint','modal-sol','modal-ok'].forEach(closeModal);
  }
});
