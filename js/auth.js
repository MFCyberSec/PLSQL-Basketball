// ============================================================
// ITM Raptors Academy — auth.js
// Modo DEMO (localStorage, solo localhost) + Modo SERVIDOR (PHP/MySQL)
// ============================================================
'use strict';

const API_BASE = 'api/';

// Demo solo funciona en localhost — en producción se exige backend PHP
const DEMO_MODE = ['localhost', '127.0.0.1', ''].includes(location.hostname);

// ── Cuentas demo (sin contraseñas en código) ──────────────────
const DEMO_USERS = {
  'admin':  { usuario_id: 0, username: 'admin',  nombre: 'Profe ITM',    email: 'admin@itm.es',  rol: 'admin'  },
  'alumno': { usuario_id: 1, username: 'alumno', nombre: 'Alumno Demo',  email: 'alumno@itm.es', rol: 'alumno' },
};
// Credenciales demo (solo disponibles en localhost)
const _DP = DEMO_MODE ? { admin: 'admin123', alumno: 'alumno123' } : {};

// ── Detectar si hay backend PHP disponible ─────────────────────
let _backendAvailable = null;
async function isBackendAvailable() {
  if (_backendAvailable !== null) return _backendAvailable;
  try {
    const res = await fetch(API_BASE + 'auth.php?action=check', { method: 'GET', credentials: 'same-origin' });
    // Si devuelve JSON (aunque sea error 401) el backend existe
    await res.json();
    _backendAvailable = true;
  } catch {
    _backendAvailable = false;
  }
  return _backendAvailable;
}

// ── Helpers fetch ─────────────────────────────────────────────
async function apiFetch(endpoint, data = null, csrfToken = '') {
  const opts = { credentials: 'same-origin', headers: {} };
  if (data) {
    opts.method = 'POST';
    opts.headers['Content-Type'] = 'application/json';
    if (csrfToken) opts.headers['X-CSRF-Token'] = csrfToken;
    opts.body = JSON.stringify(data);
  } else {
    opts.method = 'GET';
  }
  const res = await fetch(API_BASE + endpoint, opts);
  return res.json();
}

// ── Check session ─────────────────────────────────────────────
async function checkSession() {
  if (await isBackendAvailable()) {
    try {
      const res = await apiFetch('auth.php?action=check');
      if (res.ok) return res.user;
    } catch { /* fallthrough a modo demo */ }
  }
  // Modo demo: leer de localStorage
  const stored = localStorage.getItem('itm_session');
  if (stored) {
    try { return JSON.parse(stored); } catch { return null; }
  }
  return null;
}

// ── Login ─────────────────────────────────────────────────────
async function authLogin(username, password, hp = '', captcha = '', csrfToken = '') {
  if (await isBackendAvailable()) {
    try {
      return await apiFetch(
        'auth.php?action=login',
        { username, password, hp, captcha: captcha !== '' ? parseInt(captcha, 10) : -1 },
        csrfToken
      );
    }
    catch { /* fallthrough a demo */ }
  }
  // Modo demo (sin servidor, solo localhost)
  if (!DEMO_MODE) return { ok: false, msg: 'Servidor no disponible. Contacta con el administrador.' };
  if (hp !== '') return { ok: false, msg: 'Verificación fallida' };
  const uname = username.toLowerCase();
  const u = DEMO_USERS[uname] || Object.values(DEMO_USERS).find(u => u.email === username);
  const key = u ? Object.keys(DEMO_USERS).find(k => DEMO_USERS[k] === u) : null;
  if (!u || !key || _DP[key] !== password) return { ok: false, msg: 'Usuario o contraseña incorrectos' };
  localStorage.setItem('itm_session', JSON.stringify(u));
  return { ok: true, user: u };
}

// ── Register ──────────────────────────────────────────────────
async function authRegister(data, hp = '', captcha = '', csrfToken = '') {
  if (await isBackendAvailable()) {
    try {
      return await apiFetch(
        'auth.php?action=register',
        { ...data, hp, captcha: captcha !== '' ? parseInt(captcha, 10) : -1 },
        csrfToken
      );
    }
    catch { /* fallthrough a demo */ }
  }
  // Modo demo (solo localhost)
  if (!DEMO_MODE) return { ok: false, msg: 'Servidor no disponible. Contacta con el administrador.' };
  if (hp !== '') return { ok: false, msg: 'Verificación fallida' };
  const newUser = {
    usuario_id: Date.now(),
    username:   data.username,
    nombre:     data.nombre,
    email:      data.email,
    rol:        'alumno'
  };
  localStorage.setItem('itm_session', JSON.stringify(newUser));
  return { ok: true, user: newUser };
}

// ── Logout ────────────────────────────────────────────────────
async function doLogout() {
  localStorage.removeItem('itm_session');
  if (await isBackendAvailable()) {
    try { await apiFetch('auth.php?action=logout'); } catch { /* no pasa nada */ }
  }
  window.location.href = 'index.html';
}

// ── Guard: redirige al login si no hay sesión ─────────────────
async function requireAuth() {
  const user = await checkSession();
  if (!user) { window.location.href = 'index.html'; return null; }
  return user;
}

// ── Guard: redirige si no es admin ────────────────────────────
async function requireAdmin() {
  const user = await requireAuth();
  if (!user) return null;
  if (user.rol !== 'admin') { window.location.href = 'dashboard.html'; return null; }
  return user;
}

// ── Capturar IP pública del cliente ──────────────────────────
async function fetchClientIP() {
  // Intentar desde el backend primero (más preciso, sin CORS)
  if (await isBackendAvailable()) {
    try {
      const res = await apiFetch('auth.php?action=ip');
      if (res.ip) return res.ip;
    } catch { /* fallthrough */ }
  }
  // Fallback: API pública ipify
  try {
    const res = await fetch('https://api.ipify.org?format=json',
      { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    const { ip } = await res.json();
    return ip;
  } catch { return null; }
}

// Guardar IP en la sesión actual y devolverla
async function ensureIPInSession() {
  try {
    const stored = JSON.parse(localStorage.getItem('itm_session') || '{}');
    if (stored.ip) return stored.ip;
    const ip = await fetchClientIP();
    if (ip) {
      stored.ip = ip;
      localStorage.setItem('itm_session', JSON.stringify(stored));
    }
    return ip;
  } catch { return null; }
}

// ── Actualizar UI con datos de usuario ───────────────────────
function setUserUI(user) {
  const avatar   = document.getElementById('user-avatar');
  const name     = document.getElementById('user-name');
  const role     = document.getElementById('user-role');
  const adminBtn = document.getElementById('btn-admin');

  if (avatar) avatar.textContent = (user.nombre || user.username || '?')[0].toUpperCase();
  if (name)   name.textContent   = user.nombre || user.username;
  if (role)   role.textContent   = user.rol === 'admin' ? '⚙️ Administrador' : '🎓 Alumno';
  if (adminBtn && user.rol === 'admin') adminBtn.classList.remove('hidden');

  // Pixel player — init con nombre (el progreso lo actualiza cada página)
  if (typeof initPixelPlayer === 'function') {
    initPixelPlayer(user.nombre || user.username);
  }

  // Chip en la topbar (id="topbar-user-chip")
  _renderUserChip(user);
  // Obtener IP en segundo plano y actualizar el chip cuando llegue
  ensureIPInSession().then(ip => { if (ip) _renderUserChip(user, ip); });
}

function _renderUserChip(user, ip) {
  const chip = document.getElementById('topbar-user-chip');
  if (!chip) return;
  const letra    = (user.nombre || user.username || '?')[0].toUpperCase();
  const nombre   = user.nombre || user.username || '?';
  const esAdmin  = user.rol === 'admin';
  const ipStr    = ip || user.ip || (JSON.parse(localStorage.getItem('itm_session') || '{}').ip) || '…';
  chip.innerHTML = `
    <div class="chip-avatar">${letra}</div>
    <span class="chip-name" title="${nombre}">${nombre}</span>
    <span class="chip-role ${esAdmin ? 'admin' : ''}">${esAdmin ? 'admin' : 'alumno'}</span>
    <span class="chip-ip" title="IP: ${ipStr}">🌐 ${ipStr}</span>
  `;
}

// ── Progress API ──────────────────────────────────────────────
async function saveProgress(temaId, ejercicioIdx, data) {
  // Guardar siempre en localStorage (funciona en demo y con servidor)
  const key = 'itm_progress_' + (JSON.parse(localStorage.getItem('itm_session') || '{}').usuario_id || 'demo');
  const prog = JSON.parse(localStorage.getItem(key) || '{}');
  prog[temaId] = { ...prog[temaId], ...data,
    completado: data.completado === 1 || data.completado === true,
    fecha_ultimo_intento: new Date().toISOString()
  };
  localStorage.setItem(key, JSON.stringify(prog));

  // Intentar también en servidor
  if (await isBackendAvailable()) {
    try { await apiFetch('progress.php?action=save', { temaId, ejercicioIdx, ...data }); }
    catch { /* sin servidor, no pasa nada */ }
  }
  return { ok: true };
}

async function loadProgress() {
  // Intentar desde servidor primero
  if (await isBackendAvailable()) {
    try {
      const res = await apiFetch('progress.php?action=load');
      if (res.ok) {
        // Sincronizar también a localStorage
        const uid = JSON.parse(localStorage.getItem('itm_session') || '{}').usuario_id || 'demo';
        localStorage.setItem('itm_progress_' + uid, JSON.stringify(res.progreso));
        return res.progreso;
      }
    } catch { /* fallthrough */ }
  }
  // Modo demo: leer de localStorage
  const uid = JSON.parse(localStorage.getItem('itm_session') || '{}').usuario_id || 'demo';
  return JSON.parse(localStorage.getItem('itm_progress_' + uid) || '{}');
}

// ── Sidebar toggle (móvil) ────────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('open');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
}

// ── Toast notifications ───────────────────────────────────────
function showToast(msg, type = 'default', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️', default: '🏀' };
  toast.innerHTML = `<span>${icons[type] || '🏀'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}
