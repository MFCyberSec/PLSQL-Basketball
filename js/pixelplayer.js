// ============================================================
// ITM Raptors Academy — pixelplayer.js
// Jugador pixelado en el sidebar: niveles, XP y animaciones
// ============================================================
'use strict';

// ── Sistema de niveles ────────────────────────────────────────
const PLAYER_LEVELS = [
  { lv: 1, min:  0, max:  4,  nombre: 'Recluta',   emoji: '🏅',
    jersey: '#94A3B8', shorts: '#475569', shoes: '#0F172A', xpColor: '#94A3B8' },
  { lv: 2, min:  5, max: 14,  nombre: 'Jugador',   emoji: '⭐',
    jersey: '#3B82F6', shorts: '#1D4ED8', shoes: '#0F172A', xpColor: '#3B82F6' },
  { lv: 3, min: 15, max: 24,  nombre: 'Titular',   emoji: '🔥',
    jersey: '#E8520A', shorts: '#7C2D12', shoes: '#1C0606', xpColor: '#E8520A' },
  { lv: 4, min: 25, max: 39,  nombre: 'MVP',       emoji: '👑',
    jersey: '#EAB308', shorts: '#92400E', shoes: '#1C0A00', xpColor: '#EAB308' },
  { lv: 5, min: 40, max: 54,  nombre: 'All-Star',  emoji: '💎',
    jersey: '#8B5CF6', shorts: '#4C1D95', shoes: '#1A0C3A', xpColor: '#8B5CF6' },
  { lv: 6, min: 55, max: 999, nombre: 'Leyenda',   emoji: '🏆',
    jersey: '#10B981', shorts: '#064E3B', shoes: '#022C22', xpColor: '#10B981' },
];

// ── Sprite base 10×14 ─────────────────────────────────────────
// 0=transparent 1=skin 2=dark(pelo/ojos) 3=jersey 4=shorts
// 5=shoes       6=blanco(stripes)        7=oro(corona)
const SPRITE_BASE = [
  [0,0,2,2,2,2,2,2,0,0],  //  0  pelo/cabeza top
  [0,2,1,1,1,1,1,1,2,0],  //  1  cabeza
  [0,2,1,2,1,1,2,1,2,0],  //  2  ojos
  [0,2,1,1,1,1,1,1,2,0],  //  3  cara
  [0,0,3,3,3,3,3,3,0,0],  //  4  camiseta cuello
  [3,3,3,6,3,3,6,3,3,3],  //  5  camiseta + rayas blancas
  [3,1,3,3,3,3,3,3,1,3],  //  6  brazos (skin en cols 1,8)
  [3,3,3,3,3,3,3,3,3,3],  //  7  camiseta baja
  [0,4,4,4,4,4,4,4,4,0],  //  8  pantalón
  [0,4,4,4,4,4,4,4,4,0],  //  9  pantalón
  [0,0,1,0,0,0,0,1,0,0],  // 10  piernas
  [0,0,1,0,0,0,0,1,0,0],  // 11  piernas
  [0,5,5,0,0,0,0,5,5,0],  // 12  zapatillas
  [0,5,5,0,0,0,0,5,5,0],  // 13  zapatillas
];

// Corona (2 filas extra encima para nivel 4+)
const CROWN_ROWS = [
  [0,0,7,0,7,7,0,7,0,0],  // puntas corona
  [0,7,7,7,7,7,7,7,7,0],  // base corona
];

// Balón 3×3 (se dibuja a la derecha para nivel 2+)
// 8=naranja-balón  9=raya oscura
const BALL_SPRITE = [
  [8,8,8],
  [8,9,8],
  [8,8,8],
];

const SCALE = 4; // px por pixel del sprite

// ── Helpers ───────────────────────────────────────────────────
function getLevelData(n) {
  return PLAYER_LEVELS.find(l => n >= l.min && n <= l.max)
      || PLAYER_LEVELS[PLAYER_LEVELS.length - 1];
}
function getXPPercent(n) {
  const lv = getLevelData(n);
  if (lv.max >= 999) return 100;
  return Math.round((n - lv.min) / (lv.max - lv.min + 1) * 100);
}

// ── Dibujar sprite en canvas ──────────────────────────────────
function drawPixelPlayer(canvas, completadas) {
  const lv       = getLevelData(completadas);
  const hasCrown = lv.lv >= 4;
  const hasBall  = lv.lv >= 2;

  const sprite   = hasCrown ? [...CROWN_ROWS, ...SPRITE_BASE] : SPRITE_BASE;
  const SH       = sprite.length;
  const SW       = 10;
  const ballCols = hasBall ? 4 : 0;

  canvas.width  = (SW + ballCols) * SCALE;
  canvas.height = SH * SCALE;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;

  const C = {
    1: '#F4C59A',     // piel
    2: '#3D1F0E',     // oscuro (pelo, ojos)
    3: lv.jersey,     // camiseta
    4: lv.shorts,     // pantalón
    5: lv.shoes,      // zapatillas
    6: '#FFFFFF',     // blanco (rayas)
    7: '#FFD700',     // dorado (corona)
    8: '#F97316',     // naranja balón
    9: '#7C2D12',     // raya balón
  };

  sprite.forEach((row, y) => {
    row.forEach((c, x) => {
      if (!c || !C[c]) return;
      ctx.fillStyle = C[c];
      ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
    });
  });

  // Balón a la derecha
  if (hasBall) {
    const bx = SW + 1;
    const by = (hasCrown ? CROWN_ROWS.length : 0) + 5;
    BALL_SPRITE.forEach((row, dy) => {
      row.forEach((c, dx) => {
        if (!C[c]) return;
        ctx.fillStyle = C[c];
        ctx.fillRect((bx + dx) * SCALE, (by + dy) * SCALE, SCALE, SCALE);
      });
    });
  }
}

// ── Init & Update ─────────────────────────────────────────────
let _ppLastLevel = 0;

function updatePixelPlayer(completadas, username) {
  const canvas = document.getElementById('pixel-player-canvas');
  if (!canvas) return;

  const lv  = getLevelData(completadas);
  const xp  = getXPPercent(completadas);

  drawPixelPlayer(canvas, completadas);

  const el = id => document.getElementById(id);

  if (el('pp-name'))    el('pp-name').textContent    = username || '?';
  if (el('pp-level'))   el('pp-level').textContent   = `${lv.emoji} ${lv.nombre}`;
  if (el('pp-xp-fill')) {
    el('pp-xp-fill').style.width      = xp + '%';
    el('pp-xp-fill').style.background = lv.xpColor;
  }
  if (el('pp-next')) {
    const toNext = lv.max >= 999 ? 0 : lv.max + 1 - completadas;
    el('pp-next').textContent = lv.max >= 999
      ? '🏆 Nivel máximo'
      : `${toNext} lección${toNext !== 1 ? 'es' : ''} para Lv.${lv.lv + 1}`;
  }

  const card = document.getElementById('pixel-player-card');
  if (card) {
    card.className = card.className.replace(/\bpp-lv-\d\b/g, '').trim();
    card.classList.add(`pp-lv-${lv.lv}`);
    card.style.setProperty('--lv-color', lv.xpColor);

    // Efecto level-up
    if (_ppLastLevel > 0 && lv.lv > _ppLastLevel) {
      card.classList.add('pp-levelup');
      card.addEventListener('animationend', () => card.classList.remove('pp-levelup'), { once: true });
      // Mensaje flotante
      _showLevelUpMsg(lv);
    }
  }
  _ppLastLevel = lv.lv;
}

// Carga inicial (sin progreso aún)
function initPixelPlayer(username) {
  const canvas = document.getElementById('pixel-player-canvas');
  if (!canvas) return;
  drawPixelPlayer(canvas, 0);
  const nameEl = document.getElementById('pp-name');
  if (nameEl) nameEl.textContent = username || '?';
}

// Mensaje flotante de level-up en el card
function _showLevelUpMsg(lv) {
  const card = document.getElementById('pixel-player-card');
  if (!card) return;
  const msg = document.createElement('div');
  msg.className  = 'pp-lvup-msg';
  msg.textContent = `▲ ${lv.emoji} ¡Nivel ${lv.lv}!`;
  card.appendChild(msg);
  msg.addEventListener('animationend', () => msg.remove(), { once: true });
}
