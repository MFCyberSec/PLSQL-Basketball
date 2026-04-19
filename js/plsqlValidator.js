// ============================================================
// ITM Raptors Academy — plsqlValidator.js
// Valida ejercicios PL/SQL sin ejecutarlos (no hay motor Oracle)
// Comprueba estructura, keywords requeridas y muestra output simulado
// ============================================================
'use strict';

// ── Validar un ejercicio PL/SQL ───────────────────────────────
function validatePLSQL(code, validacion) {
  const upper = code.toUpperCase().replace(/--[^\n]*/g, '');   // sin comentarios inline
  const norm  = code.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').toUpperCase();

  // ── 1. Estructura básica de bloque ───────────────────────────
  const hasBegin = /\bBEGIN\b/.test(upper);
  const hasEnd   = /\bEND\b/.test(upper);

  if (!hasBegin || !hasEnd) {
    return {
      ok: false,
      msg: 'El bloque PL/SQL debe tener al menos BEGIN … END.'
    };
  }

  // ── 2. Equilibrio BEGIN/END ───────────────────────────────────
  const begins = (upper.match(/\bBEGIN\b/g) || []).length;
  const ends   = (upper.match(/\bEND\b/g)   || []).length;
  if (ends < begins) {
    return { ok: false, msg: `Faltan ${begins - ends} END para cerrar los bloques abiertos.` };
  }

  // ── 3. Keywords requeridas ────────────────────────────────────
  if (validacion.keywordsRequeridas) {
    for (const kw of validacion.keywordsRequeridas) {
      const pat = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(pat, 'i').test(code)) {
        return {
          ok: false,
          msg: `Falta el elemento <code>${kw}</code> en tu código.`
        };
      }
    }
  }

  // ── 4. Detectar errores comunes ───────────────────────────────
  const warnings = [];

  // Olvidó el /  al final
  if (!/\/\s*$/.test(code.trim())) {
    warnings.push('Recuerda terminar el bloque con <code>/</code> en Oracle SQL*Plus.');
  }
  // DBMS_OUTPUT sin PUT_LINE
  if (/DBMS_OUTPUT(?!\.PUT_LINE)/i.test(code)) {
    warnings.push('Usa <code>DBMS_OUTPUT.PUT_LINE()</code>, no solo DBMS_OUTPUT.');
  }
  // Cursor abierto sin cerrar (heurístico)
  const opens  = (upper.match(/\bOPEN\b/g)  || []).length;
  const closes = (upper.match(/\bCLOSE\b/g) || []).length;
  if (opens > closes && !/FOR\s+\w+\s+IN\s+/i.test(code)) {
    warnings.push('Parece que hay un cursor OPEN sin su CLOSE correspondiente.');
  }

  // ── 5. Simular output ─────────────────────────────────────────
  const simOutput = simulatePLSQLOutput(code, validacion);

  return {
    ok: true,
    msg: '¡Código PL/SQL correcto!',
    warnings,
    simulatedOutput: simOutput
  };
}

// ── Simular el output de DBMS_OUTPUT.PUT_LINE ─────────────────
function simulatePLSQLOutput(code, validacion) {
  const lines = [];

  // Extraer cadenas literales de PUT_LINE
  const putLineReg = /DBMS_OUTPUT\.PUT_LINE\s*\(\s*'([^']*)'/gi;
  let   match;
  while ((match = putLineReg.exec(code)) !== null) {
    lines.push(match[1]);
  }

  // Si hay output esperado en la validación, mostrarlo
  if (validacion.outputEsperado && !lines.length) {
    lines.push(validacion.outputEsperado);
  }

  // Mensajes de éxito de procedimientos/funciones
  if (/CREATE\s+OR\s+REPLACE\s+PROCEDURE/i.test(code)) {
    lines.push('Procedimiento compilado y creado correctamente.');
  }
  if (/CREATE\s+OR\s+REPLACE\s+FUNCTION/i.test(code)) {
    lines.push('Función compilada y creada correctamente.');
  }
  if (/CREATE\s+OR\s+REPLACE\s+PACKAGE\s+BODY/i.test(code)) {
    lines.push('Package body compilado y creado correctamente.');
  } else if (/CREATE\s+OR\s+REPLACE\s+PACKAGE/i.test(code)) {
    lines.push('Package spec creado correctamente.');
  }
  if (/CREATE\s+OR\s+REPLACE\s+TRIGGER/i.test(code)) {
    lines.push('Trigger compilado y creado correctamente.');
  }

  return lines;
}

// ── Renderizar resultado PL/SQL en el output ──────────────────
function renderPLSQLResult(result, outputBody, outDot, outLabel) {
  outputBody.innerHTML = '';

  if (!result.ok) {
    outDot.className     = 'output-dot red';
    outLabel.textContent = 'Error';
    const el = document.createElement('div');
    el.className = 'out-error';
    el.innerHTML = '❌ ' + result.msg;
    outputBody.appendChild(el);
    return;
  }

  outDot.className     = 'output-dot green';
  outLabel.textContent = 'OK';

  // Warnings
  for (const w of (result.warnings || [])) {
    const el = document.createElement('div');
    el.className = 'out-info';
    el.innerHTML = '⚠️ ' + w;
    outputBody.appendChild(el);
  }

  // Simulated output
  if (result.simulatedOutput?.length) {
    const header = document.createElement('div');
    header.className = 'out-info';
    header.textContent = '📤 Output simulado:';
    outputBody.appendChild(header);

    for (const line of result.simulatedOutput) {
      const el = document.createElement('div');
      el.className = 'out-success';
      el.textContent = line;
      outputBody.appendChild(el);
    }
  }

  // Success message
  const ok = document.createElement('div');
  ok.className = 'out-success';
  ok.innerHTML = '✅ ' + result.msg;
  outputBody.appendChild(ok);
}
