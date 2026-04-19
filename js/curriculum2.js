// ============================================================
// ITM Raptors Academy — curriculum2.js
// Contenido adicional: ejercicios extra + lecciones nuevas
// Se carga DESPUÉS de curriculum.js y extiende el array CURRICULUM
// ============================================================
'use strict';

// ── Ejercicios extra para lecciones existentes ─────────────────
// (se añaden al array ejercicios de cada lección ya existente)

const EXTRA_EJERCICIOS = {

  '1.3': [
    {
      nivel: 'medio',
      instrucciones: 'Muestra los jugadores cuyo <strong>apellido empieza por "M", "G" o "R"</strong>. Usa LIKE con OR. Columnas: nombre, apellido, posicion.',
      codigoInicial: "SELECT nombre, apellido, posicion\nFROM jugadores\nWHERE apellido LIKE 'M%'\n   OR apellido LIKE \n   OR apellido LIKE ;",
      solucion: "SELECT nombre, apellido, posicion FROM jugadores WHERE apellido LIKE 'M%' OR apellido LIKE 'G%' OR apellido LIKE 'R%'",
      pista: "LIKE 'G%' para apellidos que empiezan por G. Combina con OR.",
      validacion: { tipo: 'sql', minFilas: 1 }
    },
    {
      nivel: 'dificil',
      instrucciones: 'Muestra los jugadores cuyo <strong>dorsal está entre 10 y 25</strong> Y que NO son Base ni Escolta. Ordena por dorsal.',
      codigoInicial: "SELECT nombre, dorsal, posicion\nFROM jugadores\nWHERE dorsal BETWEEN  AND \n  AND posicion NOT IN ( );\n",
      solucion: "SELECT nombre, dorsal, posicion FROM jugadores WHERE dorsal BETWEEN 10 AND 25 AND posicion NOT IN ('Base','Escolta') ORDER BY dorsal",
      pista: "NOT IN ('Base','Escolta') excluye esas posiciones. BETWEEN 10 AND 25 para el rango.",
      validacion: { tipo: 'sql', minFilas: 1 }
    }
  ],

  '1.5': [
    {
      nivel: 'medio',
      instrucciones: 'Para cada jugador (jugador_id), muestra el <strong>número de partidos jugados</strong>, los <strong>puntos totales</strong> y la <strong>media de minutos</strong> (redondeada a 1 decimal). Solo jugadores con más de 10 partidos.',
      codigoInicial: "SELECT jugador_id,\n       COUNT(*)            AS partidos,\n       SUM(puntos)         AS total_pts,\n       ROUND(AVG( ), 1) AS media_min\nFROM estadisticas\nGROUP BY jugador_id\nHAVING COUNT(*) > ;\n",
      solucion: "SELECT jugador_id, COUNT(*) AS partidos, SUM(puntos) AS total_pts, ROUND(AVG(minutos),1) AS media_min FROM estadisticas GROUP BY jugador_id HAVING COUNT(*) > 10",
      pista: "AVG(minutos) para la media de minutos, HAVING COUNT(*) > 10 para el filtro.",
      validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['partidos','total_pts','media_min'] }
    },
    {
      nivel: 'dificil',
      instrucciones: 'Muestra el <strong>MVP de cada partido</strong>: el jugador con más puntos en ese partido. Columnas: partido_id, jugador_id, puntos. Tip: usa una subconsulta en WHERE.',
      codigoInicial: "SELECT partido_id, jugador_id, puntos\nFROM estadisticas e1\nWHERE puntos = (\n    SELECT MAX(puntos)\n    FROM estadisticas e2\n    WHERE e2.partido_id = \n)\nORDER BY partido_id;",
      solucion: "SELECT partido_id, jugador_id, puntos FROM estadisticas e1 WHERE puntos = (SELECT MAX(puntos) FROM estadisticas e2 WHERE e2.partido_id = e1.partido_id) ORDER BY partido_id",
      pista: "La subconsulta correlacionada usa e2.partido_id = e1.partido_id para comparar dentro del mismo partido.",
      validacion: { tipo: 'sql', minFilas: 1 }
    }
  ],

  '1.6': [
    {
      nivel: 'medio',
      instrucciones: 'Muestra la <strong>jornada</strong> de cada partido, los <strong>puntos totales de ambos equipos</strong> (puntos_local + puntos_visitante) y si fue un partido <strong>"Ajustado"</strong> (diferencia ≤ 5) o <strong>"Claro"</strong>. Ordena por jornada.',
      codigoInicial: "SELECT jornada,\n       puntos_local + puntos_visitante AS puntos_totales,\n       CASE\n           WHEN ABS(puntos_local - puntos_visitante) <=  THEN 'Ajustado'\n           ELSE \n       END AS tipo_partido\nFROM partidos\nORDER BY jornada;",
      solucion: "SELECT jornada, puntos_local + puntos_visitante AS puntos_totales, CASE WHEN ABS(puntos_local - puntos_visitante) <= 5 THEN 'Ajustado' ELSE 'Claro' END AS tipo_partido FROM partidos ORDER BY jornada",
      pista: "ABS() para el valor absoluto de la diferencia. CASE WHEN ... <= 5 THEN 'Ajustado' ELSE 'Claro' END",
      validacion: { tipo: 'sql', minFilas: 1 }
    }
  ],

  '1.7': [
    {
      nivel: 'medio',
      instrucciones: 'Muestra los <strong>5 jugadores con más rebotes totales</strong>, incluyendo su nombre completo (de la tabla jugadores). Usa JOIN + GROUP BY + ORDER BY + LIMIT.',
      codigoInicial: "SELECT j.nombre, j.apellido,\n       SUM(e.rebotes) AS total_rebotes\nFROM  j\nJOIN estadisticas e ON \nGROUP BY j.jugador_id, j.nombre, j.apellido\nORDER BY total_rebotes DESC\nLIMIT ;",
      solucion: "SELECT j.nombre, j.apellido, SUM(e.rebotes) AS total_rebotes FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id GROUP BY j.jugador_id, j.nombre, j.apellido ORDER BY total_rebotes DESC LIMIT 5",
      pista: "FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id. LIMIT 5 al final.",
      validacion: { tipo: 'sql', minFilas: 5, maxFilas: 5 }
    },
    {
      nivel: 'dificil',
      instrucciones: 'Muestra cada partido con el <strong>nombre del equipo local</strong>, el <strong>nombre del equipo visitante</strong>, puntos de cada uno y el <strong>nombre del equipo ganador</strong>. Necesitas hacer JOIN con equipos dos veces (alias diferentes).',
      codigoInicial: "SELECT\n    el.nombre  AS local,\n    ev.nombre  AS visitante,\n    p.puntos_local,\n    p.puntos_visitante,\n    CASE\n        WHEN p.puntos_local > p.puntos_visitante THEN el.nombre\n        WHEN p.puntos_local < p.puntos_visitante THEN ev.nombre\n        ELSE 'Empate'\n    END AS ganador\nFROM partidos p\nJOIN equipos el ON p.equipo_local_id     = \nJOIN equipos ev ON p.equipo_visitante_id = \nORDER BY p.fecha;",
      solucion: "SELECT el.nombre AS local, ev.nombre AS visitante, p.puntos_local, p.puntos_visitante, CASE WHEN p.puntos_local > p.puntos_visitante THEN el.nombre WHEN p.puntos_local < p.puntos_visitante THEN ev.nombre ELSE 'Empate' END AS ganador FROM partidos p JOIN equipos el ON p.equipo_local_id = el.equipo_id JOIN equipos ev ON p.equipo_visitante_id = ev.equipo_id ORDER BY p.fecha",
      pista: "Dos JOIN sobre la misma tabla equipos con alias distintos: el (equipo local) y ev (equipo visitante).",
      validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['local','visitante','ganador'] }
    }
  ],

  '2.6': [
    {
      nivel: 'medio',
      instrucciones: 'Usa un FOR de cursor para recorrer todos los partidos y mostrar: "Jornada X — Local DD pts vs Visitante DD pts". Usa el cursor implícito dentro del FOR (sin OPEN/FETCH/CLOSE).',
      codigoInicial: "BEGIN\n    FOR rec IN (\n        SELECT jornada, puntos_local, puntos_visitante\n        FROM partidos\n        ORDER BY jornada\n    ) LOOP\n        DBMS_OUTPUT.PUT_LINE(\n            'Jornada ' || rec. ||\n            ' — Local ' || rec. || ' pts' ||\n            ' vs Visitante ' || rec. || ' pts'\n        );\n    END LOOP;\nEND;\n/",
      solucion: "BEGIN\n    FOR rec IN (SELECT jornada, puntos_local, puntos_visitante FROM partidos ORDER BY jornada) LOOP\n        DBMS_OUTPUT.PUT_LINE('Jornada ' || rec.jornada || ' — Local ' || rec.puntos_local || ' pts vs Visitante ' || rec.puntos_visitante || ' pts');\n    END LOOP;\nEND;\n/",
      pista: "FOR rec IN (SELECT ...) LOOP — sin OPEN ni CLOSE. Accede con rec.jornada, rec.puntos_local, etc.",
      validacion: { tipo: 'plsql', keywordsRequeridas: ['FOR','IN','LOOP','END LOOP','DBMS_OUTPUT.PUT_LINE','jornada','puntos_local','puntos_visitante'] }
    }
  ],

  '2.9': [
    {
      nivel: 'medio',
      instrucciones: 'Crea el procedimiento <code>registrar_estadistica(p_partido_id, p_jugador_id, p_puntos, p_rebotes, p_asistencias NUMBER)</code> que inserte una fila en estadisticas y muestre "Estadística registrada: [jugador] — [puntos] pts".',
      codigoInicial: "CREATE OR REPLACE PROCEDURE registrar_estadistica(\n    p_partido_id  NUMBER,\n    p_jugador_id  NUMBER,\n    p_puntos      NUMBER,\n    p_rebotes     NUMBER,\n    p_asistencias NUMBER\n) AS\n    v_nombre VARCHAR2(100);\nBEGIN\n    INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias)\n    VALUES ( , , , , );\n\n    SELECT nombre || ' ' || apellido INTO v_nombre\n    FROM jugadores WHERE jugador_id = p_jugador_id;\n\n    DBMS_OUTPUT.PUT_LINE('Estadística registrada: ' || v_nombre || ' — ' || p_puntos || ' pts');\n    COMMIT;\nEND registrar_estadistica;\n/",
      solucion: "CREATE OR REPLACE PROCEDURE registrar_estadistica(p_partido_id NUMBER, p_jugador_id NUMBER, p_puntos NUMBER, p_rebotes NUMBER, p_asistencias NUMBER) AS\n    v_nombre VARCHAR2(100);\nBEGIN\n    INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias) VALUES (p_partido_id, p_jugador_id, p_puntos, p_rebotes, p_asistencias);\n    SELECT nombre || ' ' || apellido INTO v_nombre FROM jugadores WHERE jugador_id = p_jugador_id;\n    DBMS_OUTPUT.PUT_LINE('Estadística registrada: ' || v_nombre || ' — ' || p_puntos || ' pts');\n    COMMIT;\nEND registrar_estadistica;\n/",
      pista: "VALUES (p_partido_id, p_jugador_id, p_puntos, p_rebotes, p_asistencias) — usa los parámetros directamente.",
      validacion: { tipo: 'plsql', keywordsRequeridas: ['CREATE OR REPLACE PROCEDURE','registrar_estadistica','INSERT INTO','VALUES','COMMIT','DBMS_OUTPUT.PUT_LINE'] }
    }
  ],

  '2.10': [
    {
      nivel: 'medio',
      instrucciones: 'Crea la función <code>clasificacion_jugador(p_id NUMBER) RETURN VARCHAR2</code> que devuelva "Estrella" (>150 puntos totales), "Titular" (>80), "Suplente" (>30) o "Reserva".',
      codigoInicial: "CREATE OR REPLACE FUNCTION clasificacion_jugador(\n    p_id NUMBER\n) RETURN VARCHAR2 AS\n    v_total NUMBER;\nBEGIN\n    SELECT NVL(SUM(puntos), 0) INTO v_total\n    FROM estadisticas WHERE jugador_id = p_id;\n\n    IF v_total >  THEN RETURN 'Estrella';\n    ELSIF v_total >  THEN RETURN 'Titular';\n    ELSIF v_total >  THEN RETURN 'Suplente';\n    ELSE RETURN ;\n    END IF;\nEND clasificacion_jugador;\n/",
      solucion: "CREATE OR REPLACE FUNCTION clasificacion_jugador(p_id NUMBER) RETURN VARCHAR2 AS\n    v_total NUMBER;\nBEGIN\n    SELECT NVL(SUM(puntos), 0) INTO v_total FROM estadisticas WHERE jugador_id = p_id;\n    IF v_total > 150 THEN RETURN 'Estrella';\n    ELSIF v_total > 80 THEN RETURN 'Titular';\n    ELSIF v_total > 30 THEN RETURN 'Suplente';\n    ELSE RETURN 'Reserva';\n    END IF;\nEND clasificacion_jugador;\n/",
      pista: "IF v_total > 150 THEN RETURN 'Estrella'; ELSIF v_total > 80 THEN RETURN 'Titular'; etc.",
      validacion: { tipo: 'plsql', keywordsRequeridas: ['CREATE OR REPLACE FUNCTION','RETURN VARCHAR2','IF','ELSIF','RETURN','END IF'] }
    }
  ]
};

// ── Nuevas lecciones SQL (1.13 → 1.20) ────────────────────────

const NUEVAS_LECCIONES_SQL = [

  {
    id: '1.13', bloque: 1, tipo: 'sql',
    titulo: 'Funciones de Cadena',
    icono: '🔤',
    teoria: `
      <h2>Manipular texto en SQL</h2>
      <table class="theory-table">
        <tr><th>Función</th><th>Qué hace</th><th>Ejemplo</th></tr>
        <tr><td>UPPER(s)</td><td>Convierte a mayúsculas</td><td>UPPER('raptors') → RAPTORS</td></tr>
        <tr><td>LOWER(s)</td><td>Convierte a minúsculas</td><td>LOWER('ITM') → itm</td></tr>
        <tr><td>LENGTH(s)</td><td>Longitud en caracteres</td><td>LENGTH('Raptors') → 7</td></tr>
        <tr><td>SUBSTR(s,i,n)</td><td>Subcadena desde posición i, n chars</td><td>SUBSTR('Raptors',1,3) → Rap</td></tr>
        <tr><td>INSTR(s,sub)</td><td>Posición de subcadena</td><td>INSTR('ITM Madrid','Madrid') → 5</td></tr>
        <tr><td>TRIM(s)</td><td>Elimina espacios al inicio y final</td><td>TRIM('  hola  ') → hola</td></tr>
        <tr><td>REPLACE(s,old,new)</td><td>Reemplaza texto</td><td>REPLACE('Base','B','C') → Case</td></tr>
        <tr><td>|| (concatenar)</td><td>Une cadenas</td><td>'ITM ' || 'Raptors' → ITM Raptors</td></tr>
      </table>

      <h3>Ejemplo con jugadores</h3>
      <pre><code>SELECT
    nombre || ' ' || UPPER(apellido)  AS nombre_completo,
    LENGTH(nombre)                    AS longitud_nombre,
    SUBSTR(posicion, 1, 3)            AS pos_abrev,
    REPLACE(posicion, 'Ala-', '')     AS pos_simple
FROM jugadores
ORDER BY apellido;</code></pre>

      <div class="info-box">
        En Oracle también tienes <code>LPAD</code>, <code>RPAD</code>, <code>INITCAP</code>.<br>
        <code>INITCAP('alejandro martínez')</code> → <em>Alejandro Martínez</em>
      </div>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Muestra todos los jugadores con el nombre en <strong>mayúsculas</strong> y el apellido en <strong>minúsculas</strong>. Alias: "NOMBRE" y "apellido".',
        codigoInicial: "SELECT UPPER( ) AS NOMBRE,\n       LOWER( ) AS apellido\nFROM jugadores\nORDER BY apellido;",
        solucion: "SELECT UPPER(nombre) AS NOMBRE, LOWER(apellido) AS apellido FROM jugadores ORDER BY apellido",
        pista: "UPPER(nombre) y LOWER(apellido) dentro del SELECT.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['NOMBRE','apellido'] }
      },
      {
        nivel: 'medio',
        instrucciones: 'Muestra el nombre completo de cada jugador (nombre + espacio + apellido) y la <strong>longitud total</strong> de ese nombre completo. Ordena de nombre más largo a más corto.',
        codigoInicial: "SELECT nombre || ' ' || apellido          AS nombre_completo,\n       LENGTH(nombre || ' ' || apellido)  AS longitud\nFROM jugadores\nORDER BY  DESC;",
        solucion: "SELECT nombre || ' ' || apellido AS nombre_completo, LENGTH(nombre || ' ' || apellido) AS longitud FROM jugadores ORDER BY longitud DESC",
        pista: "ORDER BY longitud DESC — ordena por el alias de la columna calculada.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['nombre_completo','longitud'] }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Crea un "código de dorsalero": las <strong>3 primeras letras del apellido en mayúsculas</strong> + "<strong>_</strong>" + el <strong>dorsal</strong>. Ej: "MAR_5". Alias: codigo. Ordena por dorsal.',
        codigoInicial: "SELECT nombre, apellido, dorsal,\n       SUBSTR(UPPER(apellido), 1, 3) || '_' || dorsal AS codigo\nFROM jugadores\nORDER BY ;",
        solucion: "SELECT nombre, apellido, dorsal, SUBSTR(UPPER(apellido), 1, 3) || '_' || dorsal AS codigo FROM jugadores ORDER BY dorsal",
        pista: "SUBSTR(UPPER(apellido), 1, 3) toma las 3 primeras letras en mayúsculas. Concatena con '_' y dorsal.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['codigo'] }
      }
    ]
  },

  {
    id: '1.14', bloque: 1, tipo: 'sql',
    titulo: 'Funciones Numéricas',
    icono: '🔢',
    teoria: `
      <h2>Cálculos matemáticos en SQL</h2>
      <table class="theory-table">
        <tr><th>Función</th><th>Qué hace</th><th>Ejemplo</th></tr>
        <tr><td>ROUND(n, d)</td><td>Redondea a d decimales</td><td>ROUND(18.567, 1) → 18.6</td></tr>
        <tr><td>CEIL(n)</td><td>Redondea hacia arriba</td><td>CEIL(18.1) → 19</td></tr>
        <tr><td>FLOOR(n)</td><td>Redondea hacia abajo</td><td>FLOOR(18.9) → 18</td></tr>
        <tr><td>ABS(n)</td><td>Valor absoluto</td><td>ABS(-5) → 5</td></tr>
        <tr><td>MOD(a, b)</td><td>Resto de la división</td><td>MOD(25, 4) → 1</td></tr>
        <tr><td>POWER(b, e)</td><td>b elevado a e</td><td>POWER(2, 10) → 1024</td></tr>
        <tr><td>SQRT(n)</td><td>Raíz cuadrada</td><td>SQRT(144) → 12</td></tr>
      </table>

      <h3>Cálculo del IMC de los jugadores</h3>
      <pre><code>SELECT nombre,
    peso_kg,
    altura_cm,
    -- IMC = peso / (altura en metros)²
    ROUND(
        peso_kg / POWER(altura_cm / 100.0, 2)
    , 1) AS imc
FROM jugadores
ORDER BY imc;</code></pre>

      <h3>Operadores aritméticos</h3>
      <pre><code>SELECT nombre,
    puntos + rebotes + asistencias AS contribucion,
    ROUND(puntos * 100.0 / NULLIF(minutos, 0), 1) AS pts_por_min
FROM estadisticas e
JOIN jugadores j ON e.jugador_id = j.jugador_id;</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Calcula el <strong>IMC</strong> (Índice de Masa Corporal) de cada jugador: <code>peso_kg / (altura_cm/100.0)²</code>. Muestra nombre, peso, altura e IMC redondeado a 2 decimales. Ordena de menor a mayor IMC.',
        codigoInicial: "SELECT nombre,\n       peso_kg,\n       altura_cm,\n       ROUND(peso_kg / POWER(altura_cm / 100.0, ), ) AS imc\nFROM jugadores\nORDER BY imc;",
        solucion: "SELECT nombre, peso_kg, altura_cm, ROUND(peso_kg / POWER(altura_cm / 100.0, 2), 2) AS imc FROM jugadores ORDER BY imc",
        pista: "POWER(altura_cm / 100.0, 2) eleva al cuadrado. ROUND(..., 2) redondea a 2 decimales.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['imc'] }
      },
      {
        nivel: 'medio',
        instrucciones: 'Para cada jugador muestra: nombre, <strong>puntos totales</strong>, <strong>minutos totales</strong>, y <strong>puntos por minuto</strong> (redondeado a 2 decimales). Excluye jugadores con 0 minutos.',
        codigoInicial: "SELECT j.nombre,\n       SUM(e.puntos)   AS total_puntos,\n       SUM(e.minutos)  AS total_minutos,\n       ROUND(CAST(SUM(e.puntos) AS REAL) / SUM(e.minutos), 2) AS pts_por_min\nFROM jugadores j\nJOIN estadisticas e ON j.jugador_id = e.jugador_id\nGROUP BY j.jugador_id, j.nombre\nHAVING SUM(e.minutos) > \nORDER BY pts_por_min DESC;",
        solucion: "SELECT j.nombre, SUM(e.puntos) AS total_puntos, SUM(e.minutos) AS total_minutos, ROUND(CAST(SUM(e.puntos) AS REAL) / SUM(e.minutos), 2) AS pts_por_min FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id GROUP BY j.jugador_id, j.nombre HAVING SUM(e.minutos) > 0 ORDER BY pts_por_min DESC",
        pista: "HAVING SUM(e.minutos) > 0 para excluir los que no jugaron. CAST(...AS REAL) para división decimal.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['pts_por_min'] }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Muestra los partidos donde la diferencia de puntos fue <strong>impar</strong> (usa MOD). Columnas: partido_id, fecha, puntos_local, puntos_visitante, diferencia. Ordena por diferencia descendente.',
        codigoInicial: "SELECT partido_id, fecha,\n       puntos_local, puntos_visitante,\n       ABS(puntos_local - puntos_visitante) AS diferencia\nFROM partidos\nWHERE MOD(ABS(puntos_local - puntos_visitante), ) = 1\nORDER BY diferencia DESC;",
        solucion: "SELECT partido_id, fecha, puntos_local, puntos_visitante, ABS(puntos_local - puntos_visitante) AS diferencia FROM partidos WHERE MOD(ABS(puntos_local - puntos_visitante), 2) = 1 ORDER BY diferencia DESC",
        pista: "MOD(valor, 2) = 1 indica que es impar. ABS() para el valor absoluto de la diferencia.",
        validacion: { tipo: 'sql', minFilas: 0 }
      }
    ]
  },

  {
    id: '1.15', bloque: 1, tipo: 'sql',
    titulo: 'Funciones de Fecha',
    icono: '📅',
    teoria: `
      <h2>Trabajar con fechas en SQL</h2>

      <h3>Oracle SQL (para producción)</h3>
      <table class="theory-table">
        <tr><th>Función Oracle</th><th>Descripción</th></tr>
        <tr><td>SYSDATE</td><td>Fecha y hora actuales del servidor</td></tr>
        <tr><td>TO_DATE('01/10/2024','DD/MM/YYYY')</td><td>Texto → fecha</td></tr>
        <tr><td>TO_CHAR(fecha,'DD/MM/YYYY')</td><td>Fecha → texto formateado</td></tr>
        <tr><td>ADD_MONTHS(fecha, n)</td><td>Suma n meses</td></tr>
        <tr><td>MONTHS_BETWEEN(f1,f2)</td><td>Meses entre dos fechas</td></tr>
        <tr><td>TRUNC(SYSDATE,'MM')</td><td>Primer día del mes</td></tr>
        <tr><td>EXTRACT(YEAR FROM fecha)</td><td>Extrae año, mes o día</td></tr>
      </table>

      <h3>SQLite (lo que usa este editor)</h3>
      <pre><code>-- Fecha actual
SELECT DATE('now');

-- Calcular edad en años
SELECT nombre,
    fecha_nac,
    (CAST(strftime('%Y','now') AS INT) -
     CAST(strftime('%Y', fecha_nac) AS INT)) AS edad_aprox
FROM jugadores;

-- Días desde el último partido
SELECT MAX(fecha) AS ultimo_partido,
    CAST(julianday('now') - julianday(MAX(fecha)) AS INT) AS dias_desde
FROM partidos;</code></pre>

      <div class="info-box">
        En Oracle usarías <code>FLOOR(MONTHS_BETWEEN(SYSDATE, fecha_nac)/12)</code> para la edad exacta.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Muestra nombre, fecha_nac y la <strong>edad aproximada</strong> de cada jugador (año actual - año de nacimiento). Alias: "edad". Ordena del más joven al más mayor.',
        codigoInicial: "SELECT nombre, fecha_nac,\n    (CAST(strftime('%Y','now') AS INT) -\n     CAST(strftime('%Y', fecha_nac) AS INT)) AS edad\nFROM jugadores\nORDER BY edad ;",
        solucion: "SELECT nombre, fecha_nac, (CAST(strftime('%Y','now') AS INT) - CAST(strftime('%Y', fecha_nac) AS INT)) AS edad FROM jugadores ORDER BY edad ASC",
        pista: "ORDER BY edad ASC para del más joven (menor número) al más mayor.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['edad'] }
      },
      {
        nivel: 'medio',
        instrucciones: 'Muestra los partidos del <strong>mes de noviembre de 2024</strong>. Usa <code>strftime(\'%Y-%m\', fecha)</code> para extraer año-mes. Columnas: partido_id, fecha, jornada.',
        codigoInicial: "SELECT partido_id, fecha, jornada\nFROM partidos\nWHERE strftime('%Y-%m', fecha) = \nORDER BY fecha;",
        solucion: "SELECT partido_id, fecha, jornada FROM partidos WHERE strftime('%Y-%m', fecha) = '2024-11' ORDER BY fecha",
        pista: "strftime('%Y-%m', fecha) = '2024-11' filtra solo noviembre de 2024.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Muestra cuántos partidos se jugaron <strong>por mes</strong>. Columnas: mes (formato YYYY-MM), num_partidos. Ordena cronológicamente.',
        codigoInicial: "SELECT strftime('%Y-%m', fecha) AS mes,\n       COUNT(*)              AS num_partidos\nFROM partidos\nGROUP BY \nORDER BY mes;",
        solucion: "SELECT strftime('%Y-%m', fecha) AS mes, COUNT(*) AS num_partidos FROM partidos GROUP BY strftime('%Y-%m', fecha) ORDER BY mes",
        pista: "GROUP BY strftime('%Y-%m', fecha) agrupa por el mismo mes calculado.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['mes','num_partidos'] }
      }
    ]
  },

  {
    id: '1.16', bloque: 1, tipo: 'sql',
    titulo: 'NVL, COALESCE y CASE',
    icono: '❓',
    teoria: `
      <h2>Manejar valores nulos y condicionales</h2>

      <h3>NVL (Oracle) / COALESCE (estándar SQL)</h3>
      <pre><code>-- NVL: si es NULL devuelve el segundo parámetro (Oracle)
SELECT nombre, NVL(dorsal, 0) AS dorsal FROM jugadores;

-- COALESCE: devuelve el primer valor no nulo (SQL estándar)
SELECT nombre, COALESCE(dorsal, 0) AS dorsal FROM jugadores;

-- NVL2 (solo Oracle): NVL2(expr, si_no_nulo, si_nulo)
SELECT nombre, NVL2(dorsal, 'Tiene dorsal', 'Sin asignar') FROM jugadores;</code></pre>

      <h3>DECODE (Oracle) — alternativa a CASE</h3>
      <pre><code>-- DECODE(expresión, val1, res1, val2, res2, ..., default)
SELECT nombre,
    DECODE(posicion,
        'Base',      'Armador',
        'Escolta',   'Tirador',
        'Alero',     'Versátil',
        'Posición desconocida'
    ) AS rol
FROM jugadores;</code></pre>

      <h3>CASE (SQL estándar — funciona en SQLite y Oracle)</h3>
      <pre><code>SELECT nombre, altura_cm,
    CASE
        WHEN altura_cm >= 210 THEN 'Grande'
        WHEN altura_cm >= 195 THEN 'Medio'
        ELSE 'Pequeño'
    END AS talla
FROM jugadores;</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Muestra nombre y dorsal de todos los jugadores. Si el dorsal es NULL muestra <strong>99</strong> usando COALESCE. Alias: "dorsal_mostrar".',
        codigoInicial: "SELECT nombre,\n       COALESCE(dorsal, ) AS dorsal_mostrar\nFROM jugadores\nORDER BY dorsal_mostrar;",
        solucion: "SELECT nombre, COALESCE(dorsal, 99) AS dorsal_mostrar FROM jugadores ORDER BY dorsal_mostrar",
        pista: "COALESCE(dorsal, 99) — si dorsal es NULL devuelve 99.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'medio',
        instrucciones: 'Clasifica a cada jugador según su altura con CASE: ≥210 → "Pivot grande", ≥200 → "Interior", ≥190 → "Ala", < 190 → "Exterior". Muestra nombre, altura y clasificación.',
        codigoInicial: "SELECT nombre, altura_cm,\n    CASE\n        WHEN altura_cm >= 210 THEN 'Pivot grande'\n        WHEN altura_cm >=  THEN 'Interior'\n        WHEN altura_cm >=  THEN 'Ala'\n        ELSE \n    END AS clasificacion\nFROM jugadores\nORDER BY altura_cm DESC;",
        solucion: "SELECT nombre, altura_cm, CASE WHEN altura_cm >= 210 THEN 'Pivot grande' WHEN altura_cm >= 200 THEN 'Interior' WHEN altura_cm >= 190 THEN 'Ala' ELSE 'Exterior' END AS clasificacion FROM jugadores ORDER BY altura_cm DESC",
        pista: "WHEN altura_cm >= 200 THEN 'Interior', WHEN altura_cm >= 190 THEN 'Ala', ELSE 'Exterior'.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['clasificacion'] }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Muestra cada partido con el resultado formateado como: <strong>"85-72 Victoria Local"</strong> o <strong>"68-79 Victoria Visitante"</strong>. Usa CASE y concatenación. Alias: "resultado_texto".',
        codigoInicial: "SELECT partido_id, fecha,\n    puntos_local || '-' || puntos_visitante || ' ' ||\n    CASE\n        WHEN puntos_local > puntos_visitante THEN \n        WHEN puntos_local < puntos_visitante THEN \n        ELSE 'Empate'\n    END AS resultado_texto\nFROM partidos\nORDER BY fecha;",
        solucion: "SELECT partido_id, fecha, puntos_local || '-' || puntos_visitante || ' ' || CASE WHEN puntos_local > puntos_visitante THEN 'Victoria Local' WHEN puntos_local < puntos_visitante THEN 'Victoria Visitante' ELSE 'Empate' END AS resultado_texto FROM partidos ORDER BY fecha",
        pista: "THEN 'Victoria Local' y THEN 'Victoria Visitante'. El formato es puntos_local || '-' || puntos_visitante || ' ' || CASE...",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['resultado_texto'] }
      }
    ]
  },

  {
    id: '1.17', bloque: 1, tipo: 'sql',
    titulo: 'UNION, INTERSECT, EXCEPT',
    icono: '⚗️',
    teoria: `
      <h2>Operaciones de conjunto</h2>
      <p>Combinan los resultados de dos o más consultas SELECT.</p>

      <div class="info-box">Las consultas deben tener el <strong>mismo número de columnas</strong> y tipos compatibles.</div>

      <h3>UNION — Une sin duplicados</h3>
      <pre><code>-- Todos los IDs de equipo que aparecen como local O visitante
SELECT equipo_local_id     AS equipo_id FROM partidos
UNION
SELECT equipo_visitante_id AS equipo_id FROM partidos
ORDER BY equipo_id;</code></pre>

      <h3>UNION ALL — Une CON duplicados (más rápido)</h3>
      <pre><code>SELECT equipo_local_id AS equipo_id FROM partidos
UNION ALL
SELECT equipo_visitante_id FROM partidos;</code></pre>

      <h3>INTERSECT — Solo los que están en ambas</h3>
      <pre><code>-- Equipos que han jugado como local Y como visitante
SELECT equipo_local_id     AS equipo_id FROM partidos
INTERSECT
SELECT equipo_visitante_id AS equipo_id FROM partidos;</code></pre>

      <h3>EXCEPT / MINUS — En la primera pero no en la segunda</h3>
      <pre><code>-- Oracle usa MINUS; SQLite y estándar SQL usan EXCEPT
SELECT equipo_id FROM equipos
EXCEPT
SELECT equipo_local_id FROM partidos;  -- equipos que nunca jugaron de local</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Usando UNION, muestra una lista única de todos los <strong>equipo_id</strong> que han participado en partidos, ya sea como local o como visitante. Ordena el resultado.',
        codigoInicial: "SELECT equipo_local_id     AS equipo_id FROM partidos\n\nSELECT equipo_visitante_id AS equipo_id FROM partidos\nORDER BY equipo_id;",
        solucion: "SELECT equipo_local_id AS equipo_id FROM partidos UNION SELECT equipo_visitante_id AS equipo_id FROM partidos ORDER BY equipo_id",
        pista: "Escribe UNION entre los dos SELECT. UNION elimina duplicados automáticamente.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'medio',
        instrucciones: 'Con INTERSECT, muestra los <strong>equipo_id que han jugado tanto como local como como visitante</strong>. Luego muestra el nombre del equipo haciendo JOIN con la tabla equipos.',
        codigoInicial: "SELECT e.nombre\nFROM equipos e\nWHERE e.equipo_id IN (\n    SELECT equipo_local_id     FROM partidos\n    \n    SELECT equipo_visitante_id FROM partidos\n)\nORDER BY e.nombre;",
        solucion: "SELECT e.nombre FROM equipos e WHERE e.equipo_id IN (SELECT equipo_local_id FROM partidos INTERSECT SELECT equipo_visitante_id FROM partidos) ORDER BY e.nombre",
        pista: "INTERSECT entre los dos SELECT dentro del IN (...). Devuelve solo los que aparecen en ambas.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Con EXCEPT, muestra los <strong>equipos que NUNCA han jugado como equipo local</strong> (están en equipos pero no en equipo_local_id de partidos). Muestra nombre y ciudad.',
        codigoInicial: "SELECT nombre, ciudad\nFROM equipos\nWHERE equipo_id IN (\n    SELECT equipo_id FROM equipos\n    \n    SELECT equipo_local_id FROM partidos\n)\nORDER BY nombre;",
        solucion: "SELECT nombre, ciudad FROM equipos WHERE equipo_id IN (SELECT equipo_id FROM equipos EXCEPT SELECT equipo_local_id FROM partidos) ORDER BY nombre",
        pista: "EXCEPT entre todos los equipo_id de equipos y los que aparecen como local en partidos.",
        validacion: { tipo: 'sql', minFilas: 0 }
      }
    ]
  },

  {
    id: '1.18', bloque: 1, tipo: 'sql',
    titulo: 'EXISTS y NOT EXISTS',
    icono: '🔎',
    teoria: `
      <h2>Comprobar existencia con subconsultas</h2>
      <p><code>EXISTS</code> devuelve TRUE si la subconsulta devuelve al menos una fila.</p>
      <p>Es más eficiente que <code>IN</code> cuando la tabla interna es grande.</p>

      <h3>EXISTS</h3>
      <pre><code>-- Jugadores que tienen al menos una estadística registrada
SELECT j.nombre, j.apellido
FROM jugadores j
WHERE EXISTS (
    SELECT 1 FROM estadisticas e
    WHERE e.jugador_id = j.jugador_id
);</code></pre>

      <h3>NOT EXISTS</h3>
      <pre><code>-- Jugadores que NUNCA han jugado un partido
SELECT j.nombre, j.apellido
FROM jugadores j
WHERE NOT EXISTS (
    SELECT 1 FROM estadisticas e
    WHERE e.jugador_id = j.jugador_id
);</code></pre>

      <h3>EXISTS vs IN — ¿cuándo usar cada uno?</h3>
      <table class="theory-table">
        <tr><th></th><th>EXISTS</th><th>IN</th></tr>
        <tr><td>Rendimiento con tablas grandes</td><td>✅ Mejor</td><td>⚠️ Puede ser lento</td></tr>
        <tr><td>Valores NULL en la subconsulta</td><td>✅ Los ignora bien</td><td>⚠️ Puede dar sorpresas</td></tr>
        <tr><td>Legibilidad</td><td>Media</td><td>Alta</td></tr>
      </table>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Muestra los jugadores que <strong>SÍ tienen estadísticas</strong> registradas. Usa EXISTS con subconsulta correlacionada.',
        codigoInicial: "SELECT j.nombre, j.apellido, j.posicion\nFROM jugadores j\nWHERE  (\n    SELECT 1 FROM estadisticas e\n    WHERE e.jugador_id = j.jugador_id\n)\nORDER BY j.apellido;",
        solucion: "SELECT j.nombre, j.apellido, j.posicion FROM jugadores j WHERE EXISTS (SELECT 1 FROM estadisticas e WHERE e.jugador_id = j.jugador_id) ORDER BY j.apellido",
        pista: "WHERE EXISTS ( SELECT 1 FROM estadisticas e WHERE e.jugador_id = j.jugador_id )",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'medio',
        instrucciones: 'Muestra los partidos donde <strong>algún jugador anotó más de 25 puntos</strong>. Usa EXISTS. Columnas: partido_id, fecha, puntos_local, puntos_visitante.',
        codigoInicial: "SELECT p.partido_id, p.fecha, p.puntos_local, p.puntos_visitante\nFROM partidos p\nWHERE EXISTS (\n    SELECT 1 FROM estadisticas e\n    WHERE e.partido_id = p.partido_id\n      AND e.puntos > \n)\nORDER BY p.fecha;",
        solucion: "SELECT p.partido_id, p.fecha, p.puntos_local, p.puntos_visitante FROM partidos p WHERE EXISTS (SELECT 1 FROM estadisticas e WHERE e.partido_id = p.partido_id AND e.puntos > 25) ORDER BY p.fecha",
        pista: "AND e.puntos > 25 dentro de la subconsulta EXISTS.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Muestra los equipos <strong>que NO tienen partidos registrados</strong> (ni como local ni como visitante). Usa NOT EXISTS dos veces.',
        codigoInicial: "SELECT e.nombre, e.ciudad\nFROM equipos e\nWHERE NOT EXISTS (\n    SELECT 1 FROM partidos p\n    WHERE p.equipo_local_id = e.equipo_id\n)\nAND NOT EXISTS (\n    SELECT 1 FROM partidos p\n    WHERE p. = e.equipo_id\n)\nORDER BY e.nombre;",
        solucion: "SELECT e.nombre, e.ciudad FROM equipos e WHERE NOT EXISTS (SELECT 1 FROM partidos p WHERE p.equipo_local_id = e.equipo_id) AND NOT EXISTS (SELECT 1 FROM partidos p WHERE p.equipo_visitante_id = e.equipo_id) ORDER BY e.nombre",
        pista: "Segundo NOT EXISTS: WHERE p.equipo_visitante_id = e.equipo_id",
        validacion: { tipo: 'sql', minFilas: 0 }
      }
    ]
  },

  {
    id: '1.19', bloque: 1, tipo: 'sql',
    titulo: 'Self JOIN — Tabla consigo misma',
    icono: '🔁',
    teoria: `
      <h2>Unir una tabla con sí misma</h2>
      <p>Un <strong>Self JOIN</strong> une la misma tabla dos veces con aliases distintos.
      Útil para comparar filas de la misma tabla entre sí.</p>

      <h3>Ejemplo: jugadores más altos que otro jugador concreto</h3>
      <pre><code>-- Jugadores más altos que Alejandro Martínez
SELECT j2.nombre, j2.apellido, j2.altura_cm
FROM jugadores j1
JOIN jugadores j2 ON j2.altura_cm > j1.altura_cm
WHERE j1.nombre = 'Alejandro'
  AND j1.apellido = 'Martínez'
ORDER BY j2.altura_cm;</code></pre>

      <h3>Ejemplo: comparar jugadores de la misma posición</h3>
      <pre><code>-- Pares de jugadores que comparten posición
SELECT j1.nombre AS jugador1,
       j2.nombre AS jugador2,
       j1.posicion
FROM jugadores j1
JOIN jugadores j2
  ON j1.posicion   = j2.posicion
 AND j1.jugador_id < j2.jugador_id  -- evitar duplicados
ORDER BY j1.posicion, j1.nombre;</code></pre>

      <div class="info-box">
        El truco <code>j1.jugador_id &lt; j2.jugador_id</code> evita que aparezcan
        los pares duplicados (A-B y B-A).
      </div>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Muestra todos los <strong>pares de jugadores que comparten posición</strong>. Columnas: jugador1 (nombre), jugador2 (nombre), posicion. Evita duplicados con j1.jugador_id < j2.jugador_id.',
        codigoInicial: "SELECT j1.nombre AS jugador1,\n       j2.nombre AS jugador2,\n       j1.posicion\nFROM jugadores j1\nJOIN jugadores j2\n  ON j1.posicion   = j2.posicion\n AND j1.jugador_id  j2.jugador_id\nORDER BY j1.posicion, j1.nombre;",
        solucion: "SELECT j1.nombre AS jugador1, j2.nombre AS jugador2, j1.posicion FROM jugadores j1 JOIN jugadores j2 ON j1.posicion = j2.posicion AND j1.jugador_id < j2.jugador_id ORDER BY j1.posicion, j1.nombre",
        pista: "AND j1.jugador_id < j2.jugador_id (signo menor que) para evitar pares duplicados.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'medio',
        instrucciones: 'Muestra los jugadores que son <strong>más bajos que Pablo Fernández</strong> (jugador_id = 5). Columnas: nombre, apellido, altura_cm. Usa Self JOIN.',
        codigoInicial: "SELECT j2.nombre, j2.apellido, j2.altura_cm\nFROM jugadores j1\nJOIN jugadores j2 ON j2.altura_cm < j1.altura_cm\nWHERE j1.jugador_id = \nORDER BY j2.altura_cm DESC;",
        solucion: "SELECT j2.nombre, j2.apellido, j2.altura_cm FROM jugadores j1 JOIN jugadores j2 ON j2.altura_cm < j1.altura_cm WHERE j1.jugador_id = 5 ORDER BY j2.altura_cm DESC",
        pista: "WHERE j1.jugador_id = 5 fija a Pablo como referencia. j2.altura_cm < j1.altura_cm busca los más bajos.",
        validacion: { tipo: 'sql', minFilas: 1 }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Muestra los <strong>pares de partidos jugados en la misma sede</strong>. Columnas: partido1 (partido_id), partido2 (partido_id), sede. Solo pares con p1.partido_id < p2.partido_id.',
        codigoInicial: "SELECT p1.partido_id AS partido1,\n       p2.partido_id AS partido2,\n       p1.sede\nFROM partidos p1\nJOIN partidos p2\n  ON p1.sede = \n AND p1.partido_id  p2.partido_id\nORDER BY p1.sede, p1.partido_id;",
        solucion: "SELECT p1.partido_id AS partido1, p2.partido_id AS partido2, p1.sede FROM partidos p1 JOIN partidos p2 ON p1.sede = p2.sede AND p1.partido_id < p2.partido_id ORDER BY p1.sede, p1.partido_id",
        pista: "ON p1.sede = p2.sede AND p1.partido_id < p2.partido_id",
        validacion: { tipo: 'sql', minFilas: 1 }
      }
    ]
  },

  {
    id: '1.20', bloque: 1, tipo: 'sql',
    titulo: 'Funciones Analíticas (Ventana)',
    icono: '📊',
    teoria: `
      <h2>Funciones de ventana: análisis sin agrupar</h2>
      <p>Las funciones analíticas calculan valores sobre un conjunto de filas relacionadas
      <strong>sin eliminar filas</strong> del resultado (a diferencia de GROUP BY).</p>

      <h3>Sintaxis base: OVER ()</h3>
      <pre><code>función() OVER (
    [PARTITION BY columna]   -- grupos independientes
    [ORDER BY columna]       -- orden dentro del grupo
)</code></pre>

      <h3>Funciones de ranking</h3>
      <pre><code>SELECT nombre, posicion,
    SUM(e.puntos) OVER (PARTITION BY j.posicion) AS puntos_posicion,
    ROW_NUMBER() OVER (ORDER BY SUM(e.puntos) DESC) AS fila,
    RANK()        OVER (ORDER BY SUM(e.puntos) DESC) AS ranking,
    DENSE_RANK()  OVER (ORDER BY SUM(e.puntos) DESC) AS ranking_denso
FROM jugadores j
JOIN estadisticas e ON j.jugador_id = e.jugador_id
GROUP BY j.jugador_id, j.nombre, j.posicion;</code></pre>

      <h3>Diferencia entre RANK y DENSE_RANK</h3>
      <table class="theory-table">
        <tr><th>Puntos</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr>
        <tr><td>300</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>280</td><td>2</td><td>2</td><td>2</td></tr>
        <tr><td>280</td><td>3</td><td>2</td><td>2</td></tr>
        <tr><td>250</td><td>4</td><td>4 ← salta</td><td>3 ← no salta</td></tr>
      </table>

      <h3>LAG y LEAD — comparar con fila anterior/siguiente</h3>
      <pre><code>SELECT jornada, puntos_local,
    LAG(puntos_local)  OVER (ORDER BY jornada) AS pts_jornada_anterior,
    LEAD(puntos_local) OVER (ORDER BY jornada) AS pts_jornada_siguiente
FROM partidos
WHERE equipo_local_id = 1;</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Muestra el <strong>ranking de anotadores</strong> usando ROW_NUMBER(). Columnas: nombre, total_puntos, posicion_ranking. Usa JOIN con jugadores para el nombre.',
        codigoInicial: "SELECT j.nombre,\n       SUM(e.puntos) AS total_puntos,\n       ROW_NUMBER() OVER (ORDER BY SUM(e.puntos) DESC) AS posicion_ranking\nFROM jugadores j\nJOIN estadisticas e ON j.jugador_id = e.jugador_id\nGROUP BY j.jugador_id, \nORDER BY posicion_ranking;",
        solucion: "SELECT j.nombre, SUM(e.puntos) AS total_puntos, ROW_NUMBER() OVER (ORDER BY SUM(e.puntos) DESC) AS posicion_ranking FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id GROUP BY j.jugador_id, j.nombre ORDER BY posicion_ranking",
        pista: "GROUP BY j.jugador_id, j.nombre — necesitas incluir todas las columnas no agregadas.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['total_puntos','posicion_ranking'] }
      },
      {
        nivel: 'medio',
        instrucciones: 'Muestra el <strong>ranking por posición</strong>: para cada jugador su nombre, posición, puntos totales y su ranking DENTRO de su posición (PARTITION BY posicion). Alias: rk_posicion.',
        codigoInicial: "SELECT j.nombre, j.posicion,\n       SUM(e.puntos) AS total_puntos,\n       RANK() OVER (\n           PARTITION BY \n           ORDER BY SUM(e.puntos) DESC\n       ) AS rk_posicion\nFROM jugadores j\nJOIN estadisticas e ON j.jugador_id = e.jugador_id\nGROUP BY j.jugador_id, j.nombre, j.posicion\nORDER BY j.posicion, rk_posicion;",
        solucion: "SELECT j.nombre, j.posicion, SUM(e.puntos) AS total_puntos, RANK() OVER (PARTITION BY j.posicion ORDER BY SUM(e.puntos) DESC) AS rk_posicion FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id GROUP BY j.jugador_id, j.nombre, j.posicion ORDER BY j.posicion, rk_posicion",
        pista: "PARTITION BY j.posicion — cada posición tiene su propio ranking independiente.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['rk_posicion'] }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Para los partidos del equipo ITM Raptors como local (equipo_local_id = 1), muestra jornada, puntos_local y los <strong>puntos de la jornada anterior</strong> usando LAG. Alias: pts_anterior. Ordena por jornada.',
        codigoInicial: "SELECT jornada,\n       puntos_local,\n       LAG(puntos_local) OVER (ORDER BY ) AS pts_anterior\nFROM partidos\nWHERE equipo_local_id = 1\nORDER BY jornada;",
        solucion: "SELECT jornada, puntos_local, LAG(puntos_local) OVER (ORDER BY jornada) AS pts_anterior FROM partidos WHERE equipo_local_id = 1 ORDER BY jornada",
        pista: "LAG(puntos_local) OVER (ORDER BY jornada) — la primera fila tendrá NULL porque no hay jornada anterior.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['pts_anterior'] }
      }
    ]
  }
];

// ── Nuevas lecciones PL/SQL (2.17 → 2.19) ─────────────────────

const NUEVAS_LECCIONES_PLSQL = [

  {
    id: '2.17', bloque: 2, tipo: 'plsql',
    titulo: 'Tipos RECORD',
    icono: '🗂️',
    teoria: `
      <h2>Crear estructuras de datos propias</h2>
      <p>Un <strong>RECORD</strong> es un tipo compuesto que agrupa varios campos,
      similar a un struct en otros lenguajes.</p>

      <h3>Definir y usar un RECORD</h3>
      <pre><code>DECLARE
    -- Definir el tipo
    TYPE t_estadistica_jugador IS RECORD (
        jugador_id  NUMBER,
        nombre      VARCHAR2(100),
        total_pts   NUMBER,
        total_reb   NUMBER,
        partidos    NUMBER
    );

    -- Declarar una variable del tipo
    v_stats t_estadistica_jugador;
BEGIN
    v_stats.jugador_id := 1;
    v_stats.nombre     := 'Alejandro Martínez';
    v_stats.total_pts  := 387;
    v_stats.total_reb  := 58;
    v_stats.partidos   := 20;

    DBMS_OUTPUT.PUT_LINE(
        v_stats.nombre || ': ' ||
        v_stats.total_pts || ' pts en ' ||
        v_stats.partidos || ' partidos'
    );
END;
/</code></pre>

      <h3>RECORD con colecciones — array de registros</h3>
      <pre><code>DECLARE
    TYPE t_jugador_rec IS RECORD (
        nombre   VARCHAR2(50),
        posicion VARCHAR2(20),
        dorsal   NUMBER
    );
    TYPE t_roster IS TABLE OF t_jugador_rec INDEX BY PLS_INTEGER;
    v_equipo t_roster;
BEGIN
    v_equipo(1).nombre   := 'Alejandro';
    v_equipo(1).posicion := 'Base';
    v_equipo(1).dorsal   := 5;

    v_equipo(2).nombre   := 'Pablo';
    v_equipo(2).posicion := 'Pivot';
    v_equipo(2).dorsal   := 25;

    FOR i IN 1..v_equipo.COUNT LOOP
        DBMS_OUTPUT.PUT_LINE(
            v_equipo(i).dorsal || ' - ' ||
            v_equipo(i).nombre || ' (' ||
            v_equipo(i).posicion || ')'
        );
    END LOOP;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: 'Define un tipo RECORD <code>t_partido_res</code> con: jornada NUMBER, pts_local NUMBER, pts_visit NUMBER, resultado VARCHAR2(20). Declara una variable, asígnale datos del partido 1 (jornada 1, 85-72, "Victoria") y muéstralo.',
        codigoInicial: "DECLARE\n    TYPE t_partido_res IS RECORD (\n        jornada   NUMBER,\n        pts_local NUMBER,\n        pts_visit NUMBER,\n        resultado VARCHAR2(20)\n    );\n    v_p t_partido_res;\nBEGIN\n    v_p.jornada   := ;\n    v_p.pts_local := ;\n    v_p.pts_visit := ;\n    v_p.resultado := 'Victoria';\n\n    DBMS_OUTPUT.PUT_LINE(\n        'Jornada ' || v_p. ||\n        ': ' || v_p. || '-' || v_p. ||\n        ' (' || v_p. || ')'\n    );\nEND;\n/",
        solucion: "DECLARE\n    TYPE t_partido_res IS RECORD (jornada NUMBER, pts_local NUMBER, pts_visit NUMBER, resultado VARCHAR2(20));\n    v_p t_partido_res;\nBEGIN\n    v_p.jornada := 1; v_p.pts_local := 85; v_p.pts_visit := 72; v_p.resultado := 'Victoria';\n    DBMS_OUTPUT.PUT_LINE('Jornada ' || v_p.jornada || ': ' || v_p.pts_local || '-' || v_p.pts_visit || ' (' || v_p.resultado || ')');\nEND;\n/",
        pista: "Asigna v_p.jornada := 1; v_p.pts_local := 85; v_p.pts_visit := 72. Muéstralo con v_p.jornada, v_p.pts_local, etc.",
        validacion: { tipo: 'plsql', keywordsRequeridas: ['TYPE','IS RECORD','t_partido_res','DBMS_OUTPUT.PUT_LINE','v_p.'] }
      },
      {
        nivel: 'medio',
        instrucciones: 'Crea un array de RECORDs: tipo <code>t_conv</code> con nombre VARCHAR2(50) y dorsal NUMBER. Crea una Nested Table de ese tipo. Carga 5 jugadores manualmente y muéstralos en un FOR LOOP.',
        codigoInicial: "DECLARE\n    TYPE t_conv IS RECORD (\n        nombre VARCHAR2(50),\n        dorsal NUMBER\n    );\n    TYPE t_lista IS TABLE OF t_conv;\n    v_convocados t_lista := t_lista();\nBEGIN\n    v_convocados.EXTEND(5);\n    v_convocados(1).nombre := 'Alejandro'; v_convocados(1).dorsal := 5;\n    v_convocados(2).nombre := 'Carlos';    v_convocados(2).dorsal := 10;\n    v_convocados(3).nombre := 'Miguel';    v_convocados(3).dorsal := 15;\n    v_convocados(4).nombre := 'Rodrigo';   v_convocados(4).dorsal := 20;\n    v_convocados(5).nombre := 'Pablo';     v_convocados(5).dorsal := 25;\n\n    FOR i IN 1.. LOOP\n        DBMS_OUTPUT.PUT_LINE(v_convocados(i). || ' - ' || v_convocados(i). );\n    END LOOP;\nEND;\n/",
        solucion: "DECLARE\n    TYPE t_conv IS RECORD (nombre VARCHAR2(50), dorsal NUMBER);\n    TYPE t_lista IS TABLE OF t_conv;\n    v_convocados t_lista := t_lista();\nBEGIN\n    v_convocados.EXTEND(5);\n    v_convocados(1).nombre := 'Alejandro'; v_convocados(1).dorsal := 5;\n    v_convocados(2).nombre := 'Carlos'; v_convocados(2).dorsal := 10;\n    v_convocados(3).nombre := 'Miguel'; v_convocados(3).dorsal := 15;\n    v_convocados(4).nombre := 'Rodrigo'; v_convocados(4).dorsal := 20;\n    v_convocados(5).nombre := 'Pablo'; v_convocados(5).dorsal := 25;\n    FOR i IN 1..v_convocados.COUNT LOOP\n        DBMS_OUTPUT.PUT_LINE(v_convocados(i).dorsal || ' - ' || v_convocados(i).nombre);\n    END LOOP;\nEND;\n/",
        pista: "FOR i IN 1..v_convocados.COUNT LOOP. Accede con v_convocados(i).dorsal y v_convocados(i).nombre.",
        validacion: { tipo: 'plsql', keywordsRequeridas: ['TYPE','IS RECORD','TABLE OF','EXTEND','COUNT','LOOP','DBMS_OUTPUT.PUT_LINE'] }
      }
    ]
  },

  {
    id: '2.18', bloque: 2, tipo: 'plsql',
    titulo: 'PRAGMA y Transacciones',
    icono: '⚙️',
    teoria: `
      <h2>Directivas del compilador: PRAGMA</h2>
      <p>Un <strong>PRAGMA</strong> es una directiva que se procesa en tiempo de compilación
      (antes de ejecutar el código).</p>

      <h3>PRAGMA EXCEPTION_INIT — asociar código de error a excepción</h3>
      <pre><code>DECLARE
    -- ORA-00001: unique constraint violated
    e_duplicado EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_duplicado, -1);
BEGIN
    INSERT INTO jugadores (jugador_id, nombre, apellido, dorsal)
    VALUES (1, 'Test', 'Test', 5);  -- jugador_id=1 ya existe
EXCEPTION
    WHEN e_duplicado THEN
        DBMS_OUTPUT.PUT_LINE('Error: dorsal o ID duplicado');
END;
/</code></pre>

      <h3>PRAGMA AUTONOMOUS_TRANSACTION — transacción independiente</h3>
      <pre><code>-- Un procedimiento con AUTONOMOUS_TRANSACTION puede hacer
-- COMMIT sin afectar a la transacción padre
CREATE OR REPLACE PROCEDURE log_accion(p_msg VARCHAR2) AS
    PRAGMA AUTONOMOUS_TRANSACTION;
BEGIN
    INSERT INTO audit_log (mensaje, fecha)
    VALUES (p_msg, SYSDATE);
    COMMIT;  -- solo afecta a esta transacción autónoma
END log_accion;
/</code></pre>

      <h3>Gestión de transacciones</h3>
      <pre><code>BEGIN
    -- Punto de guardado
    SAVEPOINT antes_del_fichaje;

    INSERT INTO jugadores (...) VALUES (...);
    UPDATE equipos SET plantilla = plantilla + 1 WHERE ...;

    IF condicion_error THEN
        ROLLBACK TO antes_del_fichaje;  -- vuelve al savepoint
        DBMS_OUTPUT.PUT_LINE('Fichaje cancelado');
    ELSE
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Fichaje confirmado');
    END IF;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: 'Escribe un bloque que use <code>SAVEPOINT</code>. Inserta un jugador ficticio, crea un savepoint <code>sp1</code>, luego haz un segundo INSERT y finalmente ejecuta <code>ROLLBACK TO sp1</code>. Muestra un mensaje en cada paso.',
        codigoInicial: "BEGIN\n    INSERT INTO jugadores (nombre, apellido, posicion, dorsal, equipo_id)\n    VALUES ('Test1', 'Jugador', 'Base', 99, 1);\n    DBMS_OUTPUT.PUT_LINE('Primer INSERT realizado');\n\n    SAVEPOINT ;\n\n    INSERT INTO jugadores (nombre, apellido, posicion, dorsal, equipo_id)\n    VALUES ('Test2', 'Borrar', 'Escolta', 98, 1);\n    DBMS_OUTPUT.PUT_LINE('Segundo INSERT realizado');\n\n    ROLLBACK TO ;\n    DBMS_OUTPUT.PUT_LINE('Rollback al savepoint — Test2 eliminado');\n\n    COMMIT;\nEND;\n/",
        solucion: "BEGIN\n    INSERT INTO jugadores (nombre, apellido, posicion, dorsal, equipo_id) VALUES ('Test1', 'Jugador', 'Base', 99, 1);\n    DBMS_OUTPUT.PUT_LINE('Primer INSERT realizado');\n    SAVEPOINT sp1;\n    INSERT INTO jugadores (nombre, apellido, posicion, dorsal, equipo_id) VALUES ('Test2', 'Borrar', 'Escolta', 98, 1);\n    DBMS_OUTPUT.PUT_LINE('Segundo INSERT realizado');\n    ROLLBACK TO sp1;\n    DBMS_OUTPUT.PUT_LINE('Rollback al savepoint — Test2 eliminado');\n    COMMIT;\nEND;\n/",
        pista: "SAVEPOINT sp1; y luego ROLLBACK TO sp1; — el nombre del savepoint tiene que coincidir.",
        validacion: { tipo: 'plsql', keywordsRequeridas: ['SAVEPOINT','ROLLBACK TO','COMMIT','INSERT INTO','DBMS_OUTPUT.PUT_LINE'] }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Crea el procedimiento <code>log_error(p_codigo NUMBER, p_mensaje VARCHAR2)</code> con <code>PRAGMA AUTONOMOUS_TRANSACTION</code> que inserte en una tabla ficticia <code>errores_log</code> y haga COMMIT sin afectar la transacción principal.',
        codigoInicial: "CREATE OR REPLACE PROCEDURE log_error(\n    p_codigo  NUMBER,\n    p_mensaje VARCHAR2\n) AS\n    PRAGMA ;\nBEGIN\n    INSERT INTO errores_log (codigo, mensaje, fecha)\n    VALUES (p_codigo, p_mensaje, SYSDATE);\n    ;\n    DBMS_OUTPUT.PUT_LINE('Log registrado: ' || p_codigo || ' - ' || p_mensaje);\nEND log_error;\n/",
        solucion: "CREATE OR REPLACE PROCEDURE log_error(p_codigo NUMBER, p_mensaje VARCHAR2) AS\n    PRAGMA AUTONOMOUS_TRANSACTION;\nBEGIN\n    INSERT INTO errores_log (codigo, mensaje, fecha) VALUES (p_codigo, p_mensaje, SYSDATE);\n    COMMIT;\n    DBMS_OUTPUT.PUT_LINE('Log registrado: ' || p_codigo || ' - ' || p_mensaje);\nEND log_error;\n/",
        pista: "PRAGMA AUTONOMOUS_TRANSACTION; (sin parámetros). Termina siempre con COMMIT o ROLLBACK.",
        validacion: { tipo: 'plsql', keywordsRequeridas: ['PRAGMA AUTONOMOUS_TRANSACTION','INSERT INTO','COMMIT','DBMS_OUTPUT.PUT_LINE'] }
      }
    ]
  },

  {
    id: '2.19', bloque: 2, tipo: 'plsql',
    titulo: 'Reto: Informe de Temporada',
    icono: '🏆',
    teoria: `
      <h2>Reto intermedio — Pon a prueba lo aprendido</h2>
      <p>Este reto combina: <strong>cursores, colecciones, funciones, RECORD, excepciones
      y BULK COLLECT</strong> para generar un informe completo de la temporada de los Raptors.</p>

      <h3>Conceptos que vas a combinar</h3>
      <ul>
        <li>🔄 Cursor con parámetros para filtrar por bloque (SQL o PL/SQL)</li>
        <li>📦 RECORD para agrupar datos del jugador</li>
        <li>🚄 BULK COLLECT para carga masiva eficiente</li>
        <li>🔧 Función que calcula la valoración PIR</li>
        <li>🛡️ EXCEPTION para manejar errores de datos</li>
        <li>📊 Formato de informe con separadores visuales</li>
      </ul>

      <h3>Estructura de un informe típico</h3>
      <pre><code>BEGIN
    DBMS_OUTPUT.PUT_LINE('================================');
    DBMS_OUTPUT.PUT_LINE('  TEMPORADA 2024-25 — RAPTORS  ');
    DBMS_OUTPUT.PUT_LINE('================================');

    FOR rec IN (SELECT j.nombre, SUM(e.puntos) AS pts
                FROM jugadores j
                JOIN estadisticas e ON j.jugador_id = e.jugador_id
                GROUP BY j.jugador_id, j.nombre
                ORDER BY pts DESC) LOOP

        DBMS_OUTPUT.PUT_LINE(
            RPAD(rec.nombre, 25) || ' | ' ||
            LPAD(rec.pts, 5) || ' pts'
        );
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('================================');
END;
/</code></pre>

      <div class="info-box">
        <strong>Tip:</strong> <code>RPAD(texto, n)</code> rellena con espacios a la derecha hasta n chars.
        <code>LPAD(texto, n)</code> rellena por la izquierda. Muy útil para alinear columnas en texto.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: 'Genera el <strong>informe de la plantilla</strong>: recorre todos los jugadores con un FOR de cursor, muestra dorsal, nombre completo y posición alineados. Añade una cabecera y un pie con el total de jugadores.',
        codigoInicial: "DECLARE\n    v_total NUMBER := 0;\nBEGIN\n    DBMS_OUTPUT.PUT_LINE('=== PLANTILLA ITM RAPTORS 2024-25 ===');\n    DBMS_OUTPUT.PUT_LINE('Dorsal | Jugador               | Posición');\n    DBMS_OUTPUT.PUT_LINE('-------+----------------------+----------');\n\n    FOR rec IN (\n        SELECT dorsal, nombre, apellido, posicion\n        FROM jugadores\n        ORDER BY dorsal\n    ) LOOP\n        v_total := v_total + 1;\n        DBMS_OUTPUT.PUT_LINE(\n            LPAD(rec.dorsal, 6) || ' | ' ||\n            RPAD(rec.nombre || ' ' || rec.apellido, 20) || ' | ' ||\n            rec.\n        );\n    END LOOP;\n\n    DBMS_OUTPUT.PUT_LINE('Total jugadores: ' || );\nEND;\n/",
        solucion: "DECLARE\n    v_total NUMBER := 0;\nBEGIN\n    DBMS_OUTPUT.PUT_LINE('=== PLANTILLA ITM RAPTORS 2024-25 ===');\n    DBMS_OUTPUT.PUT_LINE('Dorsal | Jugador               | Posición');\n    DBMS_OUTPUT.PUT_LINE('-------+----------------------+----------');\n    FOR rec IN (SELECT dorsal, nombre, apellido, posicion FROM jugadores ORDER BY dorsal) LOOP\n        v_total := v_total + 1;\n        DBMS_OUTPUT.PUT_LINE(LPAD(rec.dorsal, 6) || ' | ' || RPAD(rec.nombre || ' ' || rec.apellido, 20) || ' | ' || rec.posicion);\n    END LOOP;\n    DBMS_OUTPUT.PUT_LINE('Total jugadores: ' || v_total);\nEND;\n/",
        pista: "rec.posicion al final de la línea de datos. v_total en el pie del informe.",
        validacion: { tipo: 'plsql', keywordsRequeridas: ['FOR','IN','LOOP','DBMS_OUTPUT.PUT_LINE','LPAD','RPAD','v_total'] }
      },
      {
        nivel: 'dificil',
        instrucciones: 'Genera el <strong>informe estadístico completo</strong> usando BULK COLLECT: carga jugador_id y SUM(puntos) de estadisticas en dos colecciones. Recórrelas y muestra el TOP 5 (los de mayor puntuación) con formato "1. Nombre — 387 pts ⭐ MVP" para el primero.',
        codigoInicial: "DECLARE\n    TYPE t_ids  IS TABLE OF NUMBER;\n    TYPE t_pts  IS TABLE OF NUMBER;\n    v_ids  t_ids;\n    v_pts  t_pts;\n    v_nombre VARCHAR2(100);\n    v_mvp_pts NUMBER := 0;\nBEGIN\n    SELECT jugador_id, SUM(puntos)\n    BULK COLLECT INTO v_ids, v_pts\n    FROM estadisticas\n    GROUP BY jugador_id\n    ORDER BY SUM(puntos) DESC;\n\n    -- Obtener puntos máximos\n    IF v_pts.COUNT > 0 THEN v_mvp_pts := v_pts(1); END IF;\n\n    FOR i IN 1..LEAST(5, v_ids.COUNT) LOOP\n        SELECT nombre || ' ' || apellido INTO v_nombre\n        FROM jugadores WHERE jugador_id = v_ids(i);\n\n        DBMS_OUTPUT.PUT_LINE(\n            i || '. ' || v_nombre || ' — ' || v_pts(i) || ' pts' ||\n            CASE WHEN v_pts(i) =  THEN ' ⭐ MVP' ELSE '' END\n        );\n    END LOOP;\nEND;\n/",
        solucion: "DECLARE\n    TYPE t_ids IS TABLE OF NUMBER;\n    TYPE t_pts IS TABLE OF NUMBER;\n    v_ids t_ids; v_pts t_pts;\n    v_nombre VARCHAR2(100); v_mvp_pts NUMBER := 0;\nBEGIN\n    SELECT jugador_id, SUM(puntos) BULK COLLECT INTO v_ids, v_pts FROM estadisticas GROUP BY jugador_id ORDER BY SUM(puntos) DESC;\n    IF v_pts.COUNT > 0 THEN v_mvp_pts := v_pts(1); END IF;\n    FOR i IN 1..LEAST(5, v_ids.COUNT) LOOP\n        SELECT nombre || ' ' || apellido INTO v_nombre FROM jugadores WHERE jugador_id = v_ids(i);\n        DBMS_OUTPUT.PUT_LINE(i || '. ' || v_nombre || ' — ' || v_pts(i) || ' pts' || CASE WHEN v_pts(i) = v_mvp_pts THEN ' ⭐ MVP' ELSE '' END);\n    END LOOP;\nEND;\n/",
        pista: "CASE WHEN v_pts(i) = v_mvp_pts THEN ' ⭐ MVP' ELSE '' END — compara con la puntuación máxima.",
        validacion: { tipo: 'plsql', keywordsRequeridas: ['BULK COLLECT INTO','LEAST','LOOP','DBMS_OUTPUT.PUT_LINE','CASE WHEN'] }
      }
    ]
  }
];

// ── Merge: añadir ejercicios extra a lecciones existentes ──────
for (const [id, ejercicios] of Object.entries(EXTRA_EJERCICIOS)) {
  const leccion = CURRICULUM.find(l => l.id === id);
  if (leccion) {
    // Añadir nivel 'facil' a ejercicio original si no lo tiene
    if (!leccion.ejercicios[0].nivel) leccion.ejercicios[0].nivel = 'facil';
    leccion.ejercicios.push(...ejercicios);
  }
}

// Añadir nivel 'facil' a todos los ejercicios originales que no lo tengan
CURRICULUM.forEach(l => {
  l.ejercicios.forEach(e => { if (!e.nivel) e.nivel = 'facil'; });
});

// ── Merge: añadir nuevas lecciones al final ────────────────────
CURRICULUM.push(...NUEVAS_LECCIONES_SQL, ...NUEVAS_LECCIONES_PLSQL);
