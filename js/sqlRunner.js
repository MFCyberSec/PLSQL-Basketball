// ============================================================
// ITM Raptors Academy — sqlRunner.js
// Ejecuta SQL en el navegador usando SQL.js (SQLite WASM)
// ============================================================
'use strict';

let _db   = null;
let _SQL  = null;
let _ready = false;

// ── Inicializar SQL.js ────────────────────────────────────────
async function initSQLjs() {
  if (_ready) return true;
  try {
    _SQL = await initSqlJs({
      locateFile: file =>
        `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
    });
    _db    = await initDatabase(_SQL);   // dbInit.js
    _ready = true;
    return true;
  } catch (e) {
    console.error('SQL.js init error:', e);
    return false;
  }
}

// ── Ejecutar una sentencia SQL ────────────────────────────────
function runSQL(sql) {
  if (!_ready || !_db) throw new Error('Base de datos no inicializada');

  const results = [];
  const stmts   = sql.trim().split(';').map(s => s.trim()).filter(Boolean);

  for (const stmt of stmts) {
    try {
      const res = _db.exec(stmt);
      if (res.length > 0) {
        results.push({ type: 'select', data: res[0] });
      } else {
        // DML / DDL — obtener rowcount
        const rc = _db.getRowsModified();
        const op = stmt.trimStart().split(/\s+/)[0].toUpperCase();
        results.push({ type: 'dml', operation: op, rowsModified: rc });
      }
    } catch (e) {
      results.push({ type: 'error', message: e.message });
    }
  }
  return results;
}

// ── Renderizar resultados en el área de output ────────────────
function renderSQLResults(results, outputBody, outDot, outLabel, outTime) {
  outputBody.innerHTML = '';
  const t0 = Date.now();

  let hasError = false;
  let totalRows = 0;

  for (const r of results) {
    if (r.type === 'error') {
      hasError = true;
      const el = document.createElement('div');
      el.className = 'out-error';
      el.textContent = '❌ Error: ' + r.message;
      outputBody.appendChild(el);

    } else if (r.type === 'select') {
      totalRows += r.data.values.length;
      const wrap = document.createElement('div');
      wrap.className = 'result-table-wrap';

      const tbl = document.createElement('table');
      tbl.className = 'result-table';

      // Cabecera
      const thead = document.createElement('thead');
      const hrow  = document.createElement('tr');
      r.data.columns.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col;
        hrow.appendChild(th);
      });
      thead.appendChild(hrow);
      tbl.appendChild(thead);

      // Filas
      const tbody = document.createElement('tbody');
      r.data.values.slice(0, 200).forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(cell => {
          const td = document.createElement('td');
          td.textContent = cell === null ? 'NULL' : cell;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      wrap.appendChild(tbl);

      const count = document.createElement('div');
      count.className = 'result-count';
      count.textContent = `${r.data.values.length} fila${r.data.values.length !== 1 ? 's' : ''}`;
      wrap.appendChild(count);
      outputBody.appendChild(wrap);

    } else if (r.type === 'dml') {
      const el = document.createElement('div');
      el.className = 'out-success';
      el.textContent = `✅ ${r.operation} ejecutado — ${r.rowsModified} fila${r.rowsModified !== 1 ? 's' : ''} afectada${r.rowsModified !== 1 ? 's' : ''}`;
      outputBody.appendChild(el);
    }
  }

  const ms = Date.now() - t0;
  if (outTime)  outTime.textContent  = ms + 'ms';
  if (outDot)   outDot.className     = 'output-dot ' + (hasError ? 'red' : 'green');
  if (outLabel) outLabel.textContent = hasError ? 'Error' : `${totalRows} fila${totalRows !== 1 ? 's' : ''}`;
}

// ── Verificar ejercicio SQL ───────────────────────────────────
function verifySQLExercise(userSQL, validacion) {
  try {
    const results = runSQL(userSQL);

    // Comprobar si hay error en la ejecución
    const errResult = results.find(r => r.type === 'error');
    if (errResult) return { ok: false, msg: 'Error SQL: ' + errResult.message };

    const { tipo } = validacion;

    if (tipo === 'sql') {
      // Debe haber resultado SELECT
      const selResult = results.find(r => r.type === 'select');
      if (!selResult) return { ok: false, msg: 'La consulta no devuelve filas. ¿Has usado SELECT?' };

      // Comprobar mínimo de filas
      if (validacion.minFilas !== undefined && selResult.data.values.length < validacion.minFilas) {
        return { ok: false, msg: `Se esperaban al menos ${validacion.minFilas} fila(s), obtuviste ${selResult.data.values.length}.` };
      }
      if (validacion.maxFilas !== undefined && selResult.data.values.length > validacion.maxFilas) {
        return { ok: false, msg: `Se esperaban máximo ${validacion.maxFilas} fila(s), obtuviste ${selResult.data.values.length}.` };
      }

      // Comprobar columnas esperadas (case-insensitive)
      if (validacion.columnasEsperadas) {
        const cols = selResult.data.columns.map(c => c.toLowerCase());
        for (const esperada of validacion.columnasEsperadas) {
          if (!cols.includes(esperada.toLowerCase())) {
            return { ok: false, msg: `Falta la columna "${esperada}" en tu resultado.` };
          }
        }
      }

      return { ok: true, msg: `¡Correcto! ${selResult.data.values.length} fila(s) devueltas.` };

    } else if (tipo === 'dml') {
      const dmlResult = results.find(r => r.type === 'dml');
      if (!dmlResult) return { ok: false, msg: 'No se detectó operación DML.' };
      if (validacion.operacion && dmlResult.operation !== validacion.operacion) {
        return { ok: false, msg: `Se esperaba ${validacion.operacion}, se usó ${dmlResult.operation}.` };
      }
      return { ok: true, msg: `¡Correcto! ${dmlResult.operation} ejecutado con éxito.` };

    } else if (tipo === 'ddl') {
      // Verificar que la tabla/vista fue creada
      if (validacion.nombreTabla) {
        try {
          const tableName = validacion.nombreTabla;
          // Validar que el nombre solo contiene caracteres seguros antes de interpolarlo
          if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
            return { ok: false, msg: 'Nombre de tabla no válido en la validación.' };
          }
          const check = _db.exec(
            `SELECT name FROM sqlite_master WHERE type IN ('table','view') AND LOWER(name)=LOWER('${tableName}')`
          );
          if (!check.length || !check[0].values.length) {
            return { ok: false, msg: `No se encontró la tabla/vista "${tableName}".` };
          }
        } catch { /* no pasa nada */ }
      }
      return { ok: true, msg: '¡Correcto! Estructura creada con éxito.' };
    }

    return { ok: true, msg: '¡Correcto!' };

  } catch (e) {
    return { ok: false, msg: 'Error: ' + e.message };
  }
}

// ── Reset DB (para poder repetir DDL/DML sin acumulación) ─────
async function resetDB() {
  if (!_SQL) return;
  _db = await initDatabase(_SQL);
}
