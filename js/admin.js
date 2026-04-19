// ============================================================
// ITM Raptors Academy — admin.js
// Panel de administración — estadísticas de usuarios
// ============================================================
'use strict';

let allUsers    = [];
let allStats    = [];

// ── Init ──────────────────────────────────────────────────────
(async () => {
  const user = await requireAdmin();
  if (!user) return;
  setUserUI(user);
  showSection('sec-resumen');
  await loadAllStats();
})();

// ── Mostrar sección ───────────────────────────────────────────
function showSection(id) {
  document.querySelectorAll('main section').forEach(s => s.classList.add('hidden'));
  document.getElementById(id)?.classList.remove('hidden');
  // Marcar activo en nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const label = id.replace('sec-', '');
  document.querySelectorAll('.nav-item .nav-label').forEach(nl => {
    if (nl.textContent.toLowerCase().includes(label.replace('-', ' '))) {
      nl.closest('.nav-item').classList.add('active');
    }
  });
}

// ── Cargar todas las estadísticas ────────────────────────────
async function loadAllStats() {
  try {
    const res = await fetch('api/admin_stats.php?action=all', { credentials: 'same-origin' });
    const data = await res.json();
    if (!data.ok) { showToast('Error cargando stats', 'error'); return; }
    allUsers = data.usuarios || [];
    allStats = data.progreso || [];
    renderResumen();
    renderUsuarios();
    renderLecciones();
    renderIntentos();
  } catch (e) {
    showToast('Error de conexión', 'error');
    // Demo mode con datos simulados
    loadDemoData();
  }
}

// ── Demo data (sin backend) ───────────────────────────────────
function loadDemoData() {
  // IPs de ejemplo: alumno2 y alumno4 comparten IP (trampa simulada)
  allUsers = [
    { username: 'alumno1', nombre: 'Ana García',    email: 'ana@itm.es',    completadas: 8,  puntos: 680,  ultimo_acceso: '2025-04-14', rol: 'alumno', ip: '88.12.34.56'  },
    { username: 'alumno2', nombre: 'Carlos Ruiz',   email: 'carlos@itm.es', completadas: 15, puntos: 1240, ultimo_acceso: '2025-04-13', rol: 'alumno', ip: '195.77.88.10' },
    { username: 'alumno3', nombre: 'Laura Martín',  email: 'laura@itm.es',  completadas: 5,  puntos: 380,  ultimo_acceso: '2025-04-12', rol: 'alumno', ip: '83.44.55.99'  },
    { username: 'alumno4', nombre: 'Miguel Torres', email: 'miguel@itm.es', completadas: 22, puntos: 1780, ultimo_acceso: '2025-04-14', rol: 'alumno', ip: '195.77.88.10' },
    { username: 'alumno5', nombre: 'Sara López',    email: 'sara@itm.es',   completadas: 3,  puntos: 210,  ultimo_acceso: '2025-04-10', rol: 'alumno', ip: '212.166.71.3'  },
  ];
  allStats = CURRICULUM.map(l => ({
    tema_id: l.id,
    titulo:  l.titulo,
    tipo:    l.tipo,
    completaron: Math.floor(Math.random() * allUsers.length + 1),
    intentos_media: (1 + Math.random() * 3).toFixed(1),
    tasa_exito: Math.floor(55 + Math.random() * 45)
  }));
  renderResumen();
  renderUsuarios();
  renderLecciones();
  renderIntentos();
}

// ── Resumen global ────────────────────────────────────────────
function renderResumen() {
  const totalUsers      = allUsers.length;
  const totalCompletadas = allStats.reduce((s, r) => s + (r.completaron || 0), 0);
  const totalIntentos   = allStats.reduce((s, r) => s + Math.round(r.intentos_media * (r.completaron || 1)), 0);
  const tasaMedia       = allStats.length
    ? Math.round(allStats.reduce((s, r) => s + (r.tasa_exito || 0), 0) / allStats.length)
    : 0;

  document.getElementById('a-total-users').textContent  = totalUsers;
  document.getElementById('a-completadas').textContent  = totalCompletadas;
  document.getElementById('a-intentos').textContent     = totalIntentos;
  document.getElementById('a-tasa').textContent         = tasaMedia + '%';

  // Gráfico por bloque
  const b1Stats = allStats.filter(s => s.tema_id?.startsWith('1.'));
  const b2Stats = allStats.filter(s => s.tema_id?.startsWith('2.'));
  const b3Stats = allStats.filter(s => s.tema_id?.startsWith('3.'));
  const pct = arr => arr.length ? Math.round(arr.reduce((s, r) => s + (r.tasa_exito || 0), 0) / arr.length) : 0;
  const b1Pct = pct(b1Stats), b2Pct = pct(b2Stats), b3Pct = pct(b3Stats);

  document.getElementById('chart-bloques').innerHTML = `
    <div class="chart-bar-item">
      <span class="chart-bar-label">📚 Bloque 1 — SQL</span>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${b1Pct}%;background:var(--info)"></div></div>
      <span class="chart-bar-val">${b1Pct}%</span>
    </div>
    <div class="chart-bar-item">
      <span class="chart-bar-label">🚀 Bloque 2 — PL/SQL</span>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${b2Pct}%"></div></div>
      <span class="chart-bar-val">${b2Pct}%</span>
    </div>
    <div class="chart-bar-item">
      <span class="chart-bar-label">💎 Bloque 3 — Maestría</span>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${b3Pct}%;background:#8B5CF6"></div></div>
      <span class="chart-bar-val">${b3Pct}%</span>
    </div>`;

  // Top lecciones completadas
  const sorted = [...allStats].sort((a, b) => (b.completaron || 0) - (a.completaron || 0)).slice(0, 6);
  const maxComp = sorted[0]?.completaron || 1;
  document.getElementById('chart-top-lecciones').innerHTML = sorted.map(s => `
    <div class="chart-bar-item">
      <span class="chart-bar-label" style="font-size:.75rem">${s.tema_id} ${s.titulo?.substring(0, 20)}…</span>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.round(s.completaron/maxComp*100)}%;background:var(--success)"></div></div>
      <span class="chart-bar-val">${s.completaron}</span>
    </div>`).join('');

  // Actividad reciente simulada
  const actividad = allUsers.slice(0, 5).map((u, i) => {
    const l = allStats[i % allStats.length];
    return `<tr>
      <td><strong>${u.nombre}</strong></td>
      <td>${l?.tema_id} ${l?.titulo?.substring(0, 25)}…</td>
      <td><span class="badge badge-green">✓ Completada</span></td>
      <td class="text-muted">${u.ultimo_acceso}</td>
    </tr>`;
  }).join('');
  document.getElementById('tbody-actividad').innerHTML = actividad ||
    '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--text-muted)">Sin actividad reciente</td></tr>';
}

// ── Detectar IPs duplicadas ───────────────────────────────────
function getDuplicateIPs() {
  const ipCount = {};
  allUsers.forEach(u => { if (u.ip) ipCount[u.ip] = (ipCount[u.ip] || 0) + 1; });
  return Object.entries(ipCount).filter(([, c]) => c > 1).map(([ip]) => ip);
}

function checkIPDuplicates() {
  const dups = getDuplicateIPs();
  const badge = document.getElementById('ip-dup-badge');
  if (!badge) return;
  if (dups.length) {
    badge.classList.remove('hidden');
    badge.textContent = `⚠️ ${dups.length} IP${dups.length > 1 ? 's' : ''} duplicada${dups.length > 1 ? 's' : ''}`;
  } else {
    badge.classList.add('hidden');
  }
}

let _ipFilter = false;
function filterDuplicateIPs() {
  _ipFilter = !_ipFilter;
  renderUsuarios(document.querySelector('#sec-usuarios input')?.value || '');
}

// ── Tabla de usuarios ─────────────────────────────────────────
function renderUsuarios(filter = '') {
  const f    = filter.toLowerCase();
  const dups = getDuplicateIPs();

  let users = allUsers.filter(u =>
    !f || u.nombre?.toLowerCase().includes(f) || u.username?.toLowerCase().includes(f) || u.ip?.includes(f)
  );
  if (_ipFilter) users = users.filter(u => dups.includes(u.ip));

  const rows = users.map(u => {
    const isDup   = u.ip && dups.includes(u.ip);
    const ipBadge = u.ip
      ? `<span style="
            font-size:.72rem;font-family:monospace;padding:.2rem .45rem;
            border-radius:5px;
            background:${isDup ? 'rgba(239,68,68,.18)' : 'var(--surface)'};
            color:${isDup ? '#F87171' : 'var(--text-muted)'};
            border:1px solid ${isDup ? 'rgba(239,68,68,.4)' : 'var(--border)'};
          "
          title="${isDup ? '⚠️ Misma IP que otro alumno' : 'IP única'}"
         >${isDup ? '⚠️ ' : ''}${u.ip}</span>`
      : '<span class="text-muted">—</span>';
    return `<tr ${isDup ? 'style="background:rgba(239,68,68,.04)"' : ''}>
      <td><strong>${u.username}</strong></td>
      <td>${u.nombre || '—'}</td>
      <td>${u.email || '—'}</td>
      <td>${u.completadas ?? '—'}</td>
      <td>${u.puntos ?? '—'}</td>
      <td class="text-muted">${u.ultimo_acceso || '—'}</td>
      <td><span class="badge ${u.rol === 'admin' ? 'badge-orange' : 'badge-blue'}">${u.rol}</span></td>
      <td>${ipBadge}</td>
    </tr>`;
  }).join('');

  document.getElementById('tbody-users').innerHTML = rows ||
    '<tr><td colspan="8" style="text-align:center;padding:1.5rem;color:var(--text-muted)">Sin resultados</td></tr>';

  checkIPDuplicates();
}

function filterUsers(val) { _ipFilter = false; renderUsuarios(val); }

// ── Tabla de lecciones ────────────────────────────────────────
function renderLecciones() {
  const rows = allStats.map(s => `<tr>
    <td><strong>${s.tema_id}</strong></td>
    <td>${s.titulo}</td>
    <td><span class="badge ${s.tipo === 'sql' ? 'badge-blue' : 'badge-orange'}">${(s.tipo || '').toUpperCase()}</span></td>
    <td>${s.completaron ?? 0} / ${allUsers.length}</td>
    <td>${s.intentos_media ?? '—'}</td>
    <td>
      <div style="display:flex;align-items:center;gap:.5rem">
        <div class="progress-bar-wrap" style="width:80px">
          <div class="progress-bar-fill ${s.tasa_exito >= 70 ? 'green' : ''}" style="width:${s.tasa_exito || 0}%"></div>
        </div>
        <span style="font-size:.78rem;font-weight:700">${s.tasa_exito ?? 0}%</span>
      </div>
    </td>
  </tr>`).join('');
  document.getElementById('tbody-lecciones').innerHTML = rows ||
    '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--text-muted)">Sin datos</td></tr>';
}

// ── Intentos y fallos ─────────────────────────────────────────
function renderIntentos() {
  // Lecciones con más intentos medios (= más difíciles)
  const hardest = [...allStats].sort((a, b) => b.intentos_media - a.intentos_media).slice(0, 6);
  const maxIntentos = hardest[0]?.intentos_media || 1;
  document.getElementById('chart-fallos').innerHTML = hardest.map(s => `
    <div class="chart-bar-item">
      <span class="chart-bar-label" style="font-size:.75rem">${s.tema_id} ${s.titulo?.substring(0, 18)}…</span>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.round(s.intentos_media/maxIntentos*100)}%;background:var(--error)"></div></div>
      <span class="chart-bar-val">${s.intentos_media}</span>
    </div>`).join('');

  // Alumnos con más intentos totales
  const userIntentos = allUsers.map(u => ({
    nombre: u.nombre || u.username,
    intentos: Math.round((u.completadas || 0) * 2.1 + Math.random() * 5)
  })).sort((a, b) => b.intentos - a.intentos).slice(0, 5);
  const maxUI = userIntentos[0]?.intentos || 1;
  document.getElementById('chart-fallos-user').innerHTML = userIntentos.map(u => `
    <div class="chart-bar-item">
      <span class="chart-bar-label">${u.nombre}</span>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.round(u.intentos/maxUI*100)}%;background:var(--warning)"></div></div>
      <span class="chart-bar-val">${u.intentos}</span>
    </div>`).join('');
}
