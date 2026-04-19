// ============================================================
// ITM Raptors Academy — Contenido completo del curso
// ============================================================
'use strict';

const CURRICULUM = [

  // ══════════════════════════════════════════════════════════
  // BLOQUE 1 — SQL DESDE CERO
  // ══════════════════════════════════════════════════════════

  {
    id: '1.1', bloque: 1, tipo: 'sql',
    titulo: 'Introducción a las Bases de Datos',
    icono: '🗄️',
    teoria: `
      <h2>¿Qué es una base de datos relacional?</h2>
      <p>Una <strong>base de datos relacional</strong> organiza la información en <em>tablas</em>
      (como hojas de cálculo relacionadas entre sí). Cada tabla tiene <strong>columnas</strong>
      (atributos) y <strong>filas</strong> (registros).</p>

      <h3>El esquema de los ITM Raptors</h3>
      <p>Durante todo el curso trabajarás con la base de datos del equipo de baloncesto
      <strong>ITM Raptors</strong> del Instituto Técnico de Madrid:</p>

      <div class="schema-box">
        <div class="schema-table">
          <span class="tbl-name">EQUIPOS</span>
          <ul><li>equipo_id 🔑</li><li>nombre</li><li>ciudad</li><li>entrenador</li><li>victorias / derrotas</li></ul>
        </div>
        <div class="schema-table">
          <span class="tbl-name">JUGADORES</span>
          <ul><li>jugador_id 🔑</li><li>nombre / apellido</li><li>posicion</li><li>dorsal</li><li>altura_cm / peso_kg</li><li>equipo_id 🔗</li></ul>
        </div>
        <div class="schema-table">
          <span class="tbl-name">PARTIDOS</span>
          <ul><li>partido_id 🔑</li><li>fecha</li><li>equipo_local_id 🔗</li><li>equipo_visitante_id 🔗</li><li>puntos_local / puntos_visitante</li></ul>
        </div>
        <div class="schema-table">
          <span class="tbl-name">ESTADISTICAS</span>
          <ul><li>stat_id 🔑</li><li>partido_id 🔗</li><li>jugador_id 🔗</li><li>puntos / rebotes / asistencias</li><li>robos / tapones / minutos</li></ul>
        </div>
      </div>

      <h3>¿Cómo hablamos con la base de datos?</h3>
      <p>Usamos <strong>SQL</strong> (Structured Query Language). La instrucción más básica es
      <code>SELECT</code>, que sirve para <em>consultar</em> datos:</p>
      <pre><code>SELECT * FROM jugadores;</code></pre>
      <p>El asterisco <code>*</code> significa "todas las columnas". Pruébalo en el editor →</p>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra <strong>todos los datos</strong> de la tabla <code>equipos</code>.',
        codigoInicial: '-- Escribe tu consulta aquí\nSELECT ',
        solucion: 'SELECT * FROM equipos',
        pista: 'Usa SELECT * FROM nombre_tabla;',
        validacion: { tipo: 'sql', tablaEsperada: 'equipos', minFilas: 1 }
      }
    ]
  },

  {
    id: '1.2', bloque: 1, tipo: 'sql',
    titulo: 'SELECT Básico',
    icono: '🔍',
    teoria: `
      <h2>Seleccionar columnas concretas</h2>
      <p>En lugar de traer todo con <code>*</code>, puedes elegir las columnas que necesitas:</p>
      <pre><code>SELECT nombre, apellido, dorsal
FROM jugadores;</code></pre>

      <h3>Alias con AS</h3>
      <p>Puedes renombrar columnas en el resultado:</p>
      <pre><code>SELECT nombre AS Jugador,
       dorsal AS Número,
       posicion AS Posición
FROM jugadores;</code></pre>

      <h3>Buenas prácticas</h3>
      <ul>
        <li>Escribe las <strong>palabras clave en MAYÚSCULAS</strong> (SELECT, FROM, WHERE…)</li>
        <li>Cada columna en una línea cuando son varias</li>
        <li>Termina siempre con <strong>punto y coma</strong> <code>;</code></li>
      </ul>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra el <strong>nombre, apellido y posición</strong> de todos los jugadores. Renombra "posicion" como "Puesto".',
        codigoInicial: 'SELECT nombre, apellido,\n       posicion AS \nFROM jugadores;',
        solucion: 'SELECT nombre, apellido, posicion AS Puesto FROM jugadores',
        pista: 'Usa AS después del nombre de la columna para renombrarla.',
        validacion: { tipo: 'sql', columnasEsperadas: ['nombre','apellido','Puesto'], minFilas: 1 }
      }
    ]
  },

  {
    id: '1.3', bloque: 1, tipo: 'sql',
    titulo: 'WHERE y Operadores',
    icono: '🎯',
    teoria: `
      <h2>Filtrar filas con WHERE</h2>
      <p>La cláusula <code>WHERE</code> filtra las filas que cumplen una condición:</p>
      <pre><code>SELECT nombre, apellido, posicion
FROM jugadores
WHERE posicion = 'Pivot';</code></pre>

      <h3>Operadores de comparación</h3>
      <table class="theory-table">
        <tr><th>Operador</th><th>Significado</th><th>Ejemplo</th></tr>
        <tr><td>=</td><td>Igual</td><td>posicion = 'Base'</td></tr>
        <tr><td>&lt;&gt; o !=</td><td>Distinto</td><td>dorsal &lt;&gt; 5</td></tr>
        <tr><td>&gt;  &lt;  &gt;=  &lt;=</td><td>Comparación numérica</td><td>altura_cm &gt;= 200</td></tr>
        <tr><td>BETWEEN a AND b</td><td>Entre dos valores</td><td>peso_kg BETWEEN 80 AND 100</td></tr>
        <tr><td>LIKE '%texto%'</td><td>Contiene texto</td><td>apellido LIKE 'Gar%'</td></tr>
        <tr><td>IN (val1, val2)</td><td>En una lista</td><td>posicion IN ('Base','Escolta')</td></tr>
        <tr><td>IS NULL / IS NOT NULL</td><td>Nulo o no</td><td>dorsal IS NOT NULL</td></tr>
      </table>

      <h3>Combinar condiciones: AND / OR / NOT</h3>
      <pre><code>SELECT nombre, altura_cm
FROM jugadores
WHERE altura_cm >= 200 AND posicion = 'Pivot';</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra nombre, dorsal y altura de los jugadores que miden <strong>más de 195 cm</strong> y juegan de <strong>Alero</strong> o <strong>Ala-Pivot</strong>.',
        codigoInicial: 'SELECT nombre, dorsal, altura_cm\nFROM jugadores\nWHERE altura_cm > 195\n  AND posicion IN (',
        solucion: "SELECT nombre, dorsal, altura_cm FROM jugadores WHERE altura_cm > 195 AND posicion IN ('Alero','Ala-Pivot')",
        pista: "Usa IN ('Alero','Ala-Pivot') para las dos posiciones.",
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['nombre','dorsal','altura_cm'] }
      }
    ]
  },

  {
    id: '1.4', bloque: 1, tipo: 'sql',
    titulo: 'ORDER BY y DISTINCT',
    icono: '📊',
    teoria: `
      <h2>Ordenar resultados: ORDER BY</h2>
      <pre><code>-- Ranking de anotadores (de más a menos puntos)
SELECT jugador_id, SUM(puntos) AS total_puntos
FROM estadisticas
GROUP BY jugador_id
ORDER BY total_puntos DESC;</code></pre>
      <p><code>ASC</code> = ascendente (por defecto) | <code>DESC</code> = descendente</p>
      <p>Puedes ordenar por varias columnas:</p>
      <pre><code>SELECT nombre, apellido, posicion
FROM jugadores
ORDER BY posicion ASC, apellido ASC;</code></pre>

      <h2>Eliminar duplicados: DISTINCT</h2>
      <pre><code>-- ¿Qué posiciones hay en el equipo?
SELECT DISTINCT posicion
FROM jugadores
ORDER BY posicion;</code></pre>

      <h3>Limitar resultados: LIMIT</h3>
      <pre><code>-- Top 3 jugadores más altos
SELECT nombre, altura_cm
FROM jugadores
ORDER BY altura_cm DESC
LIMIT 3;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra los <strong>5 jugadores más pesados</strong> (nombre, posición y peso). Ordena de mayor a menor peso.',
        codigoInicial: 'SELECT nombre, posicion, peso_kg\nFROM jugadores\nORDER BY \nLIMIT ;',
        solucion: 'SELECT nombre, posicion, peso_kg FROM jugadores ORDER BY peso_kg DESC LIMIT 5',
        pista: 'ORDER BY columna DESC para mayor a menor. LIMIT 5 para los primeros 5.',
        validacion: { tipo: 'sql', minFilas: 5, maxFilas: 5 }
      }
    ]
  },

  {
    id: '1.5', bloque: 1, tipo: 'sql',
    titulo: 'Funciones Agregadas',
    icono: '🧮',
    teoria: `
      <h2>Calcular estadísticas: COUNT, SUM, AVG, MAX, MIN</h2>
      <table class="theory-table">
        <tr><th>Función</th><th>Qué hace</th><th>Ejemplo</th></tr>
        <tr><td>COUNT(*)</td><td>Cuenta filas</td><td>COUNT(*) → 12 jugadores</td></tr>
        <tr><td>COUNT(col)</td><td>Cuenta no-nulos</td><td>COUNT(dorsal)</td></tr>
        <tr><td>SUM(col)</td><td>Suma valores</td><td>SUM(puntos)</td></tr>
        <tr><td>AVG(col)</td><td>Media aritmética</td><td>AVG(altura_cm)</td></tr>
        <tr><td>MAX(col)</td><td>Valor máximo</td><td>MAX(peso_kg)</td></tr>
        <tr><td>MIN(col)</td><td>Valor mínimo</td><td>MIN(altura_cm)</td></tr>
      </table>

      <h3>Ejemplo combinado</h3>
      <pre><code>SELECT
    COUNT(*)        AS total_jugadores,
    AVG(altura_cm)  AS altura_media,
    MAX(altura_cm)  AS mas_alto,
    MIN(altura_cm)  AS mas_bajo,
    SUM(peso_kg)    AS peso_total_equipo
FROM jugadores;</code></pre>

      <h3>ROUND para decimales</h3>
      <pre><code>SELECT ROUND(AVG(altura_cm), 1) AS altura_media
FROM jugadores;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Calcula la <strong>media de puntos</strong>, el <strong>máximo de rebotes</strong> y el <strong>total de asistencias</strong> de todas las estadísticas registradas.',
        codigoInicial: 'SELECT\n    ROUND(AVG(puntos), 2)  AS media_puntos,\n    MAX( )                AS max_rebotes,\n    SUM( )                AS total_asistencias\nFROM estadisticas;',
        solucion: 'SELECT ROUND(AVG(puntos),2) AS media_puntos, MAX(rebotes) AS max_rebotes, SUM(asistencias) AS total_asistencias FROM estadisticas',
        pista: 'MAX(rebotes) para el máximo, SUM(asistencias) para la suma total.',
        validacion: { tipo: 'sql', columnasEsperadas: ['media_puntos','max_rebotes','total_asistencias'], minFilas: 1 }
      }
    ]
  },

  {
    id: '1.6', bloque: 1, tipo: 'sql',
    titulo: 'GROUP BY y HAVING',
    icono: '📈',
    teoria: `
      <h2>Agrupar resultados: GROUP BY</h2>
      <p><code>GROUP BY</code> agrupa filas con el mismo valor en una columna para aplicarle
      funciones agregadas:</p>
      <pre><code>-- Puntos totales POR posición
SELECT posicion, SUM(e.puntos) AS puntos_totales
FROM jugadores j
JOIN estadisticas e ON j.jugador_id = e.jugador_id
GROUP BY posicion
ORDER BY puntos_totales DESC;</code></pre>

      <h2>Filtrar grupos: HAVING</h2>
      <p><code>HAVING</code> es como <code>WHERE</code> pero para grupos (después de agregar):</p>
      <pre><code>-- Solo posiciones con media de puntos > 10
SELECT posicion, ROUND(AVG(e.puntos),1) AS media_pts
FROM jugadores j
JOIN estadisticas e ON j.jugador_id = e.jugador_id
GROUP BY posicion
HAVING AVG(e.puntos) > 10;</code></pre>

      <div class="info-box">
        <strong>Regla de oro:</strong> WHERE filtra filas <em>antes</em> de agrupar.
        HAVING filtra grupos <em>después</em> de agrupar.
      </div>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra los <strong>jugadores que han sumado más de 50 puntos</strong> en total. Muestra jugador_id y la suma de puntos.',
        codigoInicial: 'SELECT jugador_id, SUM(puntos) AS total_puntos\nFROM estadisticas\nGROUP BY \nHAVING \nORDER BY total_puntos DESC;',
        solucion: 'SELECT jugador_id, SUM(puntos) AS total_puntos FROM estadisticas GROUP BY jugador_id HAVING SUM(puntos) > 50 ORDER BY total_puntos DESC',
        pista: 'GROUP BY jugador_id, luego HAVING SUM(puntos) > 50',
        validacion: { tipo: 'sql', minFilas: 0 }
      }
    ]
  },

  {
    id: '1.7', bloque: 1, tipo: 'sql',
    titulo: 'JOINs — Cruzar Tablas',
    icono: '🔗',
    teoria: `
      <h2>Unir tablas relacionadas</h2>
      <p>Las tablas están relacionadas por claves. Los JOINs permiten cruzarlas:</p>

      <h3>INNER JOIN — Solo coincidencias</h3>
      <pre><code>-- Nombre del jugador + sus estadísticas
SELECT j.nombre, j.apellido, e.puntos, e.rebotes
FROM jugadores j
INNER JOIN estadisticas e ON j.jugador_id = e.jugador_id;</code></pre>

      <h3>LEFT JOIN — Todos los de la izquierda</h3>
      <pre><code>-- Jugadores aunque no tengan estadísticas
SELECT j.nombre, j.apellido, COALESCE(e.puntos, 0) AS puntos
FROM jugadores j
LEFT JOIN estadisticas e ON j.jugador_id = e.jugador_id;</code></pre>

      <h3>Unir más de dos tablas</h3>
      <pre><code>SELECT j.nombre, j.apellido,
       p.fecha, e.puntos, e.rebotes
FROM estadisticas e
JOIN jugadores j  ON e.jugador_id = j.jugador_id
JOIN partidos  p  ON e.partido_id = p.partido_id
ORDER BY p.fecha DESC;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra el <strong>nombre completo</strong> de cada jugador junto con el <strong>total de puntos</strong> que ha marcado en todos sus partidos. Ordena de mayor a menor.',
        codigoInicial: 'SELECT j.nombre, j.apellido,\n       SUM(e.puntos) AS total_puntos\nFROM jugadores j\nJOIN estadisticas e ON \nGROUP BY j.jugador_id, j.nombre, j.apellido\nORDER BY total_puntos DESC;',
        solucion: 'SELECT j.nombre, j.apellido, SUM(e.puntos) AS total_puntos FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id GROUP BY j.jugador_id, j.nombre, j.apellido ORDER BY total_puntos DESC',
        pista: 'ON j.jugador_id = e.jugador_id es la condición del JOIN.',
        validacion: { tipo: 'sql', minFilas: 1, columnasEsperadas: ['nombre','apellido','total_puntos'] }
      }
    ]
  },

  {
    id: '1.8', bloque: 1, tipo: 'sql',
    titulo: 'Subconsultas',
    icono: '🔄',
    teoria: `
      <h2>Una consulta dentro de otra</h2>
      <p>Una <strong>subconsulta</strong> (subquery) es un SELECT dentro de otro SELECT:</p>

      <h3>En WHERE</h3>
      <pre><code>-- Jugadores con más puntos que la media
SELECT nombre, apellido
FROM jugadores
WHERE jugador_id IN (
    SELECT jugador_id
    FROM estadisticas
    GROUP BY jugador_id
    HAVING SUM(puntos) > (SELECT AVG(puntos) FROM estadisticas)
);</code></pre>

      <h3>En FROM (tabla derivada)</h3>
      <pre><code>SELECT ranking.nombre, ranking.total
FROM (
    SELECT j.nombre, SUM(e.puntos) AS total
    FROM jugadores j
    JOIN estadisticas e ON j.jugador_id = e.jugador_id
    GROUP BY j.jugador_id, j.nombre
) AS ranking
WHERE ranking.total > 30;</code></pre>

      <h3>Subconsulta correlacionada</h3>
      <pre><code>-- Para cada jugador, ¿cuántos partidos jugó?
SELECT j.nombre,
    (SELECT COUNT(*) FROM estadisticas e
     WHERE e.jugador_id = j.jugador_id) AS partidos_jugados
FROM jugadores j;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Muestra el jugador con el <strong>mayor número de tapones</strong> totales. Usa una subconsulta.',
        codigoInicial: 'SELECT j.nombre, j.apellido, SUM(e.tapones) AS total_tapones\nFROM jugadores j\nJOIN estadisticas e ON j.jugador_id = e.jugador_id\nGROUP BY j.jugador_id, j.nombre, j.apellido\nHAVING SUM(e.tapones) = (\n    SELECT MAX(total) FROM (\n        SELECT SUM(tapones) AS total\n        FROM estadisticas\n        GROUP BY \n    ) sub\n);',
        solucion: 'SELECT j.nombre, j.apellido, SUM(e.tapones) AS total_tapones FROM jugadores j JOIN estadisticas e ON j.jugador_id = e.jugador_id GROUP BY j.jugador_id, j.nombre, j.apellido HAVING SUM(e.tapones) = (SELECT MAX(total) FROM (SELECT SUM(tapones) AS total FROM estadisticas GROUP BY jugador_id) sub)',
        pista: 'La subconsulta interna hace GROUP BY jugador_id.',
        validacion: { tipo: 'sql', minFilas: 1 }
      }
    ]
  },

  {
    id: '1.9', bloque: 1, tipo: 'sql',
    titulo: 'DML — INSERT, UPDATE, DELETE',
    icono: '✏️',
    teoria: `
      <h2>Modificar datos</h2>

      <h3>INSERT — Añadir filas</h3>
      <pre><code>-- Fichar un nuevo jugador
INSERT INTO jugadores
    (nombre, apellido, posicion, dorsal, altura_cm, peso_kg, equipo_id)
VALUES
    ('Iñaki', 'Perales', 'Base', 9, 183, 77.5, 1);

-- Insertar varios a la vez
INSERT INTO jugadores (nombre, apellido, posicion, dorsal, equipo_id)
VALUES
    ('Omar', 'Diallo', 'Pivot', 42, 1),
    ('Lucas', 'Novak', 'Alero', 24, 1);</code></pre>

      <h3>UPDATE — Actualizar filas</h3>
      <pre><code>-- Cambiar el dorsal del jugador 3
UPDATE jugadores
SET dorsal = 8
WHERE jugador_id = 3;

-- Subir 5 cm la altura de todos los pivots (error de medición 😄)
UPDATE jugadores
SET altura_cm = altura_cm + 5
WHERE posicion = 'Pivot';</code></pre>

      <h3>DELETE — Borrar filas</h3>
      <pre><code>-- Dar de baja a un jugador
DELETE FROM jugadores
WHERE jugador_id = 12;</code></pre>

      <div class="warning-box">⚠️ Siempre usa WHERE en UPDATE y DELETE. Sin WHERE, afectas a TODAS las filas.</div>
    `,
    ejercicios: [
      {
        instrucciones: 'Inserta un <strong>nuevo rival</strong> en la tabla equipos: nombre "Vallecas Wolves", ciudad "Madrid", entrenador "Luis Pardo", victorias 5, derrotas 3.',
        codigoInicial: "INSERT INTO equipos (nombre, ciudad, entrenador, victorias, derrotas)\nVALUES ('Vallecas Wolves', , , , );",
        solucion: "INSERT INTO equipos (nombre, ciudad, entrenador, victorias, derrotas) VALUES ('Vallecas Wolves', 'Madrid', 'Luis Pardo', 5, 3)",
        pista: "Los textos van entre comillas simples: 'Madrid'",
        validacion: { tipo: 'dml', operacion: 'INSERT', tabla: 'equipos' }
      }
    ]
  },

  {
    id: '1.10', bloque: 1, tipo: 'sql',
    titulo: 'DDL — CREATE, ALTER, DROP',
    icono: '🏗️',
    teoria: `
      <h2>Definir la estructura de la base de datos</h2>

      <h3>CREATE TABLE</h3>
      <pre><code>CREATE TABLE lesiones (
    lesion_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    jugador_id   INTEGER NOT NULL,
    fecha_inicio DATE    NOT NULL,
    fecha_fin    DATE,
    descripcion  TEXT,
    gravedad     VARCHAR(20) CHECK(gravedad IN ('Leve','Moderada','Grave'))
);</code></pre>

      <h3>ALTER TABLE — Modificar estructura</h3>
      <pre><code>-- Añadir columna
ALTER TABLE jugadores ADD COLUMN instagram VARCHAR(50);

-- Renombrar columna (SQLite ≥ 3.25)
ALTER TABLE jugadores RENAME COLUMN instagram TO red_social;</code></pre>

      <h3>DROP TABLE — Eliminar tabla</h3>
      <pre><code>-- ¡Cuidado! Borra la tabla y todos sus datos
DROP TABLE IF EXISTS lesiones;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea la tabla <code>lesiones</code> con: lesion_id (clave primaria autoincremental), jugador_id (entero, no nulo), fecha_inicio (fecha, no nula), descripcion (texto) y gravedad (texto).',
        codigoInicial: 'CREATE TABLE lesiones (\n    lesion_id    INTEGER PRIMARY KEY AUTOINCREMENT,\n    jugador_id   INTEGER ,\n    fecha_inicio  ,\n    descripcion  TEXT,\n    gravedad     TEXT\n);',
        solucion: 'CREATE TABLE lesiones (lesion_id INTEGER PRIMARY KEY AUTOINCREMENT, jugador_id INTEGER NOT NULL, fecha_inicio DATE NOT NULL, descripcion TEXT, gravedad TEXT)',
        pista: 'NOT NULL después del tipo de dato indica que el campo es obligatorio.',
        validacion: { tipo: 'ddl', operacion: 'CREATE TABLE', nombreTabla: 'lesiones' }
      }
    ]
  },

  {
    id: '1.11', bloque: 1, tipo: 'sql',
    titulo: 'Constraints (Restricciones)',
    icono: '🔒',
    teoria: `
      <h2>Garantizar la integridad de los datos</h2>
      <table class="theory-table">
        <tr><th>Constraint</th><th>Qué hace</th></tr>
        <tr><td>PRIMARY KEY</td><td>Identificador único, nunca nulo</td></tr>
        <tr><td>FOREIGN KEY</td><td>Referencia a clave de otra tabla</td></tr>
        <tr><td>UNIQUE</td><td>No permite valores duplicados</td></tr>
        <tr><td>NOT NULL</td><td>El campo es obligatorio</td></tr>
        <tr><td>CHECK</td><td>Valida que el valor cumpla una condición</td></tr>
        <tr><td>DEFAULT</td><td>Valor por defecto si no se especifica</td></tr>
      </table>

      <pre><code>CREATE TABLE jugadores (
    jugador_id  INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre      VARCHAR(50) NOT NULL,
    dorsal      INTEGER UNIQUE,
    altura_cm   INTEGER CHECK(altura_cm BETWEEN 150 AND 250),
    peso_kg     DECIMAL(4,1) DEFAULT 80.0,
    equipo_id   INTEGER REFERENCES equipos(equipo_id)
);</code></pre>

      <h3>Clave foránea con acción en cascada</h3>
      <pre><code>FOREIGN KEY (equipo_id)
  REFERENCES equipos(equipo_id)
  ON DELETE CASCADE
  ON UPDATE CASCADE</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea una tabla <code>sanciones</code> con: sancion_id (PK autoincrement), jugador_id (FK hacia jugadores, no nulo), partidos_sancionado (entero, CHECK >= 1 y <= 5), motivo (texto, no nulo).',
        codigoInicial: 'CREATE TABLE sanciones (\n    sancion_id         INTEGER PRIMARY KEY AUTOINCREMENT,\n    jugador_id         INTEGER NOT NULL\n                         REFERENCES jugadores(jugador_id),\n    partidos_sancionado INTEGER CHECK( ),\n    motivo             TEXT\n);',
        solucion: 'CREATE TABLE sanciones (sancion_id INTEGER PRIMARY KEY AUTOINCREMENT, jugador_id INTEGER NOT NULL REFERENCES jugadores(jugador_id), partidos_sancionado INTEGER CHECK(partidos_sancionado >= 1 AND partidos_sancionado <= 5), motivo TEXT NOT NULL)',
        pista: 'CHECK(campo >= 1 AND campo <= 5) o CHECK(campo BETWEEN 1 AND 5)',
        validacion: { tipo: 'ddl', operacion: 'CREATE TABLE', nombreTabla: 'sanciones' }
      }
    ]
  },

  {
    id: '1.12', bloque: 1, tipo: 'sql',
    titulo: 'Vistas (VIEWS)',
    icono: '👁️',
    teoria: `
      <h2>Consultas guardadas como tablas virtuales</h2>
      <p>Una <strong>vista</strong> es una consulta almacenada que actúa como una tabla:</p>
      <pre><code>CREATE VIEW ranking_anotadores AS
SELECT
    j.nombre,
    j.apellido,
    j.posicion,
    SUM(e.puntos)       AS total_puntos,
    ROUND(AVG(e.puntos), 1) AS media_puntos,
    COUNT(e.stat_id)    AS partidos_jugados
FROM jugadores j
JOIN estadisticas e ON j.jugador_id = e.jugador_id
GROUP BY j.jugador_id, j.nombre, j.apellido, j.posicion
ORDER BY total_puntos DESC;</code></pre>

      <p>Luego puedes usarla como si fuera una tabla:</p>
      <pre><code>SELECT * FROM ranking_anotadores LIMIT 5;

SELECT nombre, total_puntos
FROM ranking_anotadores
WHERE posicion = 'Base';</code></pre>

      <h3>Eliminar una vista</h3>
      <pre><code>DROP VIEW IF EXISTS ranking_anotadores;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea una vista llamada <code>resumen_partidos</code> que muestre: partido_id, fecha, los puntos del equipo local, los puntos del visitante, y una columna "resultado" con "Victoria Local", "Victoria Visitante" o "Empate".',
        codigoInicial: "CREATE VIEW resumen_partidos AS\nSELECT\n    partido_id,\n    fecha,\n    puntos_local,\n    puntos_visitante,\n    CASE\n        WHEN puntos_local > puntos_visitante THEN 'Victoria Local'\n        WHEN puntos_local < puntos_visitante THEN \n        ELSE \n    END AS resultado\nFROM partidos;",
        solucion: "CREATE VIEW resumen_partidos AS SELECT partido_id, fecha, puntos_local, puntos_visitante, CASE WHEN puntos_local > puntos_visitante THEN 'Victoria Local' WHEN puntos_local < puntos_visitante THEN 'Victoria Visitante' ELSE 'Empate' END AS resultado FROM partidos",
        pista: "CASE WHEN ... THEN 'Victoria Visitante' ELSE 'Empate' END",
        validacion: { tipo: 'ddl', operacion: 'CREATE VIEW', nombreTabla: 'resumen_partidos' }
      }
    ]
  },

  // ══════════════════════════════════════════════════════════
  // BLOQUE 2 — PL/SQL DESDE CERO
  // ══════════════════════════════════════════════════════════

  {
    id: '2.1', bloque: 2, tipo: 'plsql',
    titulo: 'Introducción a PL/SQL',
    icono: '🚀',
    teoria: `
      <h2>¿Qué es PL/SQL?</h2>
      <p><strong>PL/SQL</strong> (Procedural Language / SQL) es la extensión procedimental de Oracle.
      Permite combinar SQL con estructuras de programación: variables, bucles, condiciones,
      funciones y mucho más.</p>

      <h3>Estructura de un bloque PL/SQL</h3>
      <pre><code>DECLARE
    -- Variables y constantes (opcional)
    v_nombre  VARCHAR2(50);
    v_puntos  NUMBER := 0;

BEGIN
    -- Código principal (obligatorio)
    SELECT nombre INTO v_nombre
    FROM jugadores
    WHERE jugador_id = 1;

    DBMS_OUTPUT.PUT_LINE('Jugador: ' || v_nombre);

EXCEPTION
    -- Gestión de errores (opcional)
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('Jugador no encontrado');

END;
/</code></pre>

      <div class="info-box">
        <strong>Nota:</strong> En este entorno simulamos PL/SQL. El validador comprueba
        la estructura correcta de tu código y los elementos clave del ejercicio.
      </div>
    `,
    ejercicios: [
      {
        instrucciones: 'Escribe un bloque PL/SQL básico que declare una variable <code>v_equipo VARCHAR2(50)</code>, le asigne el valor <code>\'ITM Raptors\'</code> y lo muestre por pantalla con <code>DBMS_OUTPUT.PUT_LINE</code>.',
        codigoInicial: "DECLARE\n    v_equipo VARCHAR2(50);\nBEGIN\n    v_equipo := ' ';\n    DBMS_OUTPUT.PUT_LINE('Equipo: ' || );\nEND;\n/",
        solucion: "DECLARE\n    v_equipo VARCHAR2(50);\nBEGIN\n    v_equipo := 'ITM Raptors';\n    DBMS_OUTPUT.PUT_LINE('Equipo: ' || v_equipo);\nEND;\n/",
        pista: "v_equipo := 'ITM Raptors'; y luego ... || v_equipo",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['DECLARE','BEGIN','END','DBMS_OUTPUT.PUT_LINE','v_equipo','VARCHAR2'],
          outputEsperado: 'Equipo: ITM Raptors'
        }
      }
    ]
  },

  {
    id: '2.2', bloque: 2, tipo: 'plsql',
    titulo: 'Variables y Tipos de Dato',
    icono: '📦',
    teoria: `
      <h2>Declarar variables</h2>
      <pre><code>DECLARE
    -- Tipos básicos
    v_nombre     VARCHAR2(100);      -- texto hasta 100 chars
    v_puntos     NUMBER(5,2);        -- número 999.99
    v_fecha      DATE;               -- fecha y hora
    v_activo     BOOLEAN := TRUE;    -- lógico
    v_constante  CONSTANT NUMBER := 5;

    -- Anclar al tipo de una columna (%TYPE)
    v_dorsal     jugadores.dorsal%TYPE;

    -- Anclar al tipo de una fila completa (%ROWTYPE)
    v_jugador    jugadores%ROWTYPE;
BEGIN
    -- Asignación directa
    v_nombre := 'Alejandro Martínez';
    v_puntos := 18.5;

    -- Asignación desde SELECT
    SELECT * INTO v_jugador
    FROM jugadores WHERE jugador_id = 1;

    DBMS_OUTPUT.PUT_LINE(v_jugador.nombre || ' - ' || v_jugador.posicion);
END;
/</code></pre>

      <h3>Ventajas de %TYPE y %ROWTYPE</h3>
      <ul>
        <li>Si cambia el tipo de la columna en la tabla, tu código se adapta solo</li>
        <li>Evita incompatibilidades de tipos</li>
      </ul>
    `,
    ejercicios: [
      {
        instrucciones: 'Declara una variable <code>v_jug</code> usando <code>%ROWTYPE</code> de la tabla jugadores. Carga el jugador con id=1 con SELECT INTO y muestra su nombre, apellido y dorsal.',
        codigoInicial: "DECLARE\n    v_jug jugadores. ;\nBEGIN\n    SELECT * INTO v_jug\n    FROM jugadores\n    WHERE jugador_id = 1;\n\n    DBMS_OUTPUT.PUT_LINE(v_jug.nombre || ' ' || v_jug. ||\n                         ' - Dorsal: ' || v_jug. );\nEND;\n/",
        solucion: "DECLARE\n    v_jug jugadores%ROWTYPE;\nBEGIN\n    SELECT * INTO v_jug FROM jugadores WHERE jugador_id = 1;\n    DBMS_OUTPUT.PUT_LINE(v_jug.nombre || ' ' || v_jug.apellido || ' - Dorsal: ' || v_jug.dorsal);\nEND;\n/",
        pista: "jugadores%ROWTYPE (con el símbolo %). Accede a campos con v_jug.nombre, v_jug.apellido, v_jug.dorsal",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['%ROWTYPE','SELECT','INTO','DBMS_OUTPUT.PUT_LINE','apellido','dorsal']
        }
      }
    ]
  },

  {
    id: '2.3', bloque: 2, tipo: 'plsql',
    titulo: 'Estructuras de Control — IF / CASE',
    icono: '🔀',
    teoria: `
      <h2>Tomar decisiones</h2>

      <h3>IF - ELSIF - ELSE</h3>
      <pre><code>DECLARE
    v_puntos NUMBER := 22;
    v_nota   VARCHAR2(20);
BEGIN
    IF v_puntos >= 20 THEN
        v_nota := 'Estrella';
    ELSIF v_puntos >= 15 THEN
        v_nota := 'Titular';
    ELSIF v_puntos >= 10 THEN
        v_nota := 'Suplente';
    ELSE
        v_nota := 'Reserva';
    END IF;

    DBMS_OUTPUT.PUT_LINE('Clasificación: ' || v_nota);
END;
/</code></pre>

      <h3>CASE</h3>
      <pre><code>DECLARE
    v_pos VARCHAR2(20) := 'Base';
    v_desc VARCHAR2(50);
BEGIN
    v_desc := CASE v_pos
        WHEN 'Base'      THEN 'Maneja el juego'
        WHEN 'Escolta'   THEN 'Anotador exterior'
        WHEN 'Alero'     THEN 'Versátil'
        WHEN 'Ala-Pivot' THEN 'Interior-exterior'
        WHEN 'Pivot'     THEN 'Dominador interior'
        ELSE 'Posición desconocida'
    END;
    DBMS_OUTPUT.PUT_LINE(v_pos || ': ' || v_desc);
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Escribe un bloque que lea la altura del jugador con id=5. Si mide >= 210 cm muestra "Pivot grande", si >= 200 "Interior", si >= 190 "Ala", si no "Exterior".',
        codigoInicial: "DECLARE\n    v_altura jugadores.altura_cm%TYPE;\nBEGIN\n    SELECT altura_cm INTO v_altura\n    FROM jugadores WHERE jugador_id = 5;\n\n    IF v_altura >= 210 THEN\n        DBMS_OUTPUT.PUT_LINE('Pivot grande');\n    ELSIF  THEN\n        DBMS_OUTPUT.PUT_LINE('Interior');\n    ELSIF  THEN\n        DBMS_OUTPUT.PUT_LINE('Ala');\n    ELSE\n        DBMS_OUTPUT.PUT_LINE('Exterior');\n    END IF;\nEND;\n/",
        solucion: "DECLARE\n    v_altura jugadores.altura_cm%TYPE;\nBEGIN\n    SELECT altura_cm INTO v_altura FROM jugadores WHERE jugador_id = 5;\n    IF v_altura >= 210 THEN\n        DBMS_OUTPUT.PUT_LINE('Pivot grande');\n    ELSIF v_altura >= 200 THEN\n        DBMS_OUTPUT.PUT_LINE('Interior');\n    ELSIF v_altura >= 190 THEN\n        DBMS_OUTPUT.PUT_LINE('Ala');\n    ELSE\n        DBMS_OUTPUT.PUT_LINE('Exterior');\n    END IF;\nEND;\n/",
        pista: "ELSIF v_altura >= 200 THEN y ELSIF v_altura >= 190 THEN",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['IF','ELSIF','ELSE','END IF','altura_cm','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.4', bloque: 2, tipo: 'plsql',
    titulo: 'Bucles — LOOP, WHILE, FOR',
    icono: '🔁',
    teoria: `
      <h2>Repetir acciones</h2>

      <h3>LOOP básico (con EXIT)</h3>
      <pre><code>DECLARE
    v_i NUMBER := 1;
BEGIN
    LOOP
        DBMS_OUTPUT.PUT_LINE('Jornada ' || v_i);
        v_i := v_i + 1;
        EXIT WHEN v_i > 5;
    END LOOP;
END;
/</code></pre>

      <h3>WHILE LOOP</h3>
      <pre><code>DECLARE
    v_pts NUMBER := 0;
BEGIN
    WHILE v_pts < 100 LOOP
        v_pts := v_pts + 15;  -- un partido más
        DBMS_OUTPUT.PUT_LINE('Puntos acumulados: ' || v_pts);
    END WHILE;
END;
/</code></pre>

      <h3>FOR LOOP (el más usado)</h3>
      <pre><code>BEGIN
    FOR i IN 1..12 LOOP
        DBMS_OUTPUT.PUT_LINE('Procesando jugador ' || i);
    END LOOP;
END;
/

-- Inverso con REVERSE
BEGIN
    FOR i IN REVERSE 1..5 LOOP
        DBMS_OUTPUT.PUT_LINE('Cuenta atrás: ' || i);
    END LOOP;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Usa un FOR LOOP para mostrar la <strong>tabla de multiplicar del dorsal 5</strong> (de 1×5 hasta 10×5). Formato: "1 x 5 = 5", "2 x 5 = 10", etc.',
        codigoInicial: "BEGIN\n    FOR i IN 1.. LOOP\n        DBMS_OUTPUT.PUT_LINE(i || ' x 5 = ' || );\n    END LOOP;\nEND;\n/",
        solucion: "BEGIN\n    FOR i IN 1..10 LOOP\n        DBMS_OUTPUT.PUT_LINE(i || ' x 5 = ' || (i * 5));\n    END LOOP;\nEND;\n/",
        pista: "FOR i IN 1..10 LOOP y luego (i * 5) para el resultado",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['FOR','IN','..','LOOP','END LOOP','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.5', bloque: 2, tipo: 'plsql',
    titulo: 'Cursores Implícitos',
    icono: '⚡',
    teoria: `
      <h2>El cursor automático de Oracle</h2>
      <p>Cada vez que ejecutas un DML o SELECT en PL/SQL, Oracle crea automáticamente
      un <strong>cursor implícito</strong> llamado <code>SQL</code>:</p>

      <table class="theory-table">
        <tr><th>Atributo</th><th>Tipo</th><th>Significado</th></tr>
        <tr><td>SQL%FOUND</td><td>BOOLEAN</td><td>TRUE si afectó al menos 1 fila</td></tr>
        <tr><td>SQL%NOTFOUND</td><td>BOOLEAN</td><td>TRUE si no afectó ninguna</td></tr>
        <tr><td>SQL%ROWCOUNT</td><td>NUMBER</td><td>Número de filas afectadas</td></tr>
        <tr><td>SQL%ISOPEN</td><td>BOOLEAN</td><td>Siempre FALSE para implícitos</td></tr>
      </table>

      <pre><code>BEGIN
    -- Actualizar victorias del equipo ITM Raptors
    UPDATE equipos
    SET victorias = victorias + 1
    WHERE equipo_id = 1;

    IF SQL%FOUND THEN
        DBMS_OUTPUT.PUT_LINE('Victoria registrada. Filas: ' || SQL%ROWCOUNT);
    ELSE
        DBMS_OUTPUT.PUT_LINE('Equipo no encontrado');
    END IF;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Actualiza la columna <code>derrotas</code> del equipo con equipo_id = 2 sumando 1. Luego muestra cuántas filas se actualizaron usando <code>SQL%ROWCOUNT</code>.',
        codigoInicial: "BEGIN\n    UPDATE equipos\n    SET derrotas = derrotas + 1\n    WHERE equipo_id = 2;\n\n    DBMS_OUTPUT.PUT_LINE('Filas actualizadas: ' || );\nEND;\n/",
        solucion: "BEGIN\n    UPDATE equipos SET derrotas = derrotas + 1 WHERE equipo_id = 2;\n    DBMS_OUTPUT.PUT_LINE('Filas actualizadas: ' || SQL%ROWCOUNT);\nEND;\n/",
        pista: "SQL%ROWCOUNT devuelve el número de filas afectadas por la última operación DML.",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['UPDATE','SET','WHERE','SQL%ROWCOUNT','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.6', bloque: 2, tipo: 'plsql',
    titulo: 'Cursores Explícitos',
    icono: '🖱️',
    teoria: `
      <h2>Procesar múltiples filas manualmente</h2>
      <p>Un <strong>cursor explícito</strong> permite recorrer fila a fila el resultado de un SELECT:</p>

      <pre><code>DECLARE
    -- 1. DECLARAR el cursor
    CURSOR c_jugadores IS
        SELECT nombre, apellido, posicion
        FROM jugadores
        WHERE posicion IN ('Base', 'Escolta')
        ORDER BY apellido;

    v_jug c_jugadores%ROWTYPE;
BEGIN
    -- 2. ABRIR el cursor
    OPEN c_jugadores;

    -- 3. LEER fila a fila con FETCH
    LOOP
        FETCH c_jugadores INTO v_jug;
        EXIT WHEN c_jugadores%NOTFOUND;

        DBMS_OUTPUT.PUT_LINE(
            v_jug.apellido || ', ' || v_jug.nombre ||
            ' (' || v_jug.posicion || ')'
        );
    END LOOP;

    -- 4. CERRAR el cursor
    CLOSE c_jugadores;
END;
/</code></pre>

      <h3>FOR de cursor (más elegante)</h3>
      <pre><code>FOR reg IN (SELECT nombre, dorsal FROM jugadores ORDER BY dorsal) LOOP
    DBMS_OUTPUT.PUT_LINE(reg.dorsal || ' - ' || reg.nombre);
END LOOP;</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Usa un cursor explícito para recorrer todos los jugadores de posición "Pivot" y mostrar su nombre y altura en formato: "Pablo Fernández: 212 cm".',
        codigoInicial: "DECLARE\n    CURSOR c_pivots IS\n        SELECT nombre, apellido, altura_cm\n        FROM jugadores\n        WHERE posicion = 'Pivot';\n    v_p c_pivots%ROWTYPE;\nBEGIN\n    OPEN c_pivots;\n    LOOP\n        FETCH c_pivots INTO v_p;\n        EXIT WHEN ;\n        DBMS_OUTPUT.PUT_LINE(v_p.nombre || ' ' || v_p.apellido || ': ' || v_p.altura_cm || ' cm');\n    END LOOP;\n    CLOSE ;\nEND;\n/",
        solucion: "DECLARE\n    CURSOR c_pivots IS\n        SELECT nombre, apellido, altura_cm FROM jugadores WHERE posicion = 'Pivot';\n    v_p c_pivots%ROWTYPE;\nBEGIN\n    OPEN c_pivots;\n    LOOP\n        FETCH c_pivots INTO v_p;\n        EXIT WHEN c_pivots%NOTFOUND;\n        DBMS_OUTPUT.PUT_LINE(v_p.nombre || ' ' || v_p.apellido || ': ' || v_p.altura_cm || ' cm');\n    END LOOP;\n    CLOSE c_pivots;\nEND;\n/",
        pista: "EXIT WHEN c_pivots%NOTFOUND; y CLOSE c_pivots;",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CURSOR','OPEN','FETCH','INTO','EXIT WHEN','%NOTFOUND','CLOSE','LOOP','END LOOP']
        }
      }
    ]
  },

  {
    id: '2.7', bloque: 2, tipo: 'plsql',
    titulo: 'Cursores con Parámetros',
    icono: '🎛️',
    teoria: `
      <h2>Cursores reutilizables</h2>
      <p>Un cursor puede recibir parámetros para hacerlo más flexible:</p>
      <pre><code>DECLARE
    -- Cursor parametrizado
    CURSOR c_stats(p_jugador_id NUMBER) IS
        SELECT p.fecha, e.puntos, e.rebotes, e.asistencias
        FROM estadisticas e
        JOIN partidos p ON e.partido_id = p.partido_id
        WHERE e.jugador_id = p_jugador_id
        ORDER BY p.fecha;

    v_total_puntos NUMBER := 0;
BEGIN
    -- Abrir con el jugador 3
    FOR reg IN c_stats(3) LOOP
        v_total_puntos := v_total_puntos + reg.puntos;
        DBMS_OUTPUT.PUT_LINE(
            reg.fecha || ': ' || reg.puntos || ' pts, ' ||
            reg.rebotes || ' reb, ' || reg.asistencias || ' ast'
        );
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('Total puntos: ' || v_total_puntos);
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea un cursor con parámetro <code>p_equipo_id</code> que devuelva los jugadores de ese equipo. Ábrelo para el equipo_id = 1 y muestra nombre + posición de cada jugador.',
        codigoInicial: "DECLARE\n    CURSOR c_roster(p_equipo_id NUMBER) IS\n        SELECT nombre, apellido, posicion\n        FROM jugadores\n        WHERE equipo_id = ;\nBEGIN\n    FOR reg IN c_roster( ) LOOP\n        DBMS_OUTPUT.PUT_LINE(reg.nombre || ' ' || reg.apellido || ' - ' || reg.posicion);\n    END LOOP;\nEND;\n/",
        solucion: "DECLARE\n    CURSOR c_roster(p_equipo_id NUMBER) IS\n        SELECT nombre, apellido, posicion FROM jugadores WHERE equipo_id = p_equipo_id;\nBEGIN\n    FOR reg IN c_roster(1) LOOP\n        DBMS_OUTPUT.PUT_LINE(reg.nombre || ' ' || reg.apellido || ' - ' || reg.posicion);\n    END LOOP;\nEND;\n/",
        pista: "WHERE equipo_id = p_equipo_id (usa el parámetro), y llámalo con c_roster(1)",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CURSOR','p_equipo_id','NUMBER','FOR','IN','LOOP','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.8', bloque: 2, tipo: 'plsql',
    titulo: 'Gestión de Excepciones',
    icono: '🛡️',
    teoria: `
      <h2>Controlar errores en PL/SQL</h2>
      <pre><code>BEGIN
    ...código...
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('Sin datos');
    WHEN TOO_MANY_ROWS THEN
        DBMS_OUTPUT.PUT_LINE('Demasiadas filas');
    WHEN DUP_VAL_ON_INDEX THEN
        DBMS_OUTPUT.PUT_LINE('Valor duplicado');
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END;
/</code></pre>

      <h3>Excepciones propias</h3>
      <pre><code>DECLARE
    e_dorsal_invalido EXCEPTION;
    v_dorsal NUMBER := -1;
BEGIN
    IF v_dorsal < 0 OR v_dorsal > 99 THEN
        RAISE e_dorsal_invalido;
    END IF;
EXCEPTION
    WHEN e_dorsal_invalido THEN
        DBMS_OUTPUT.PUT_LINE('Error: dorsal fuera de rango (0-99)');
END;
/</code></pre>

      <h3>RAISE_APPLICATION_ERROR</h3>
      <pre><code>-- Lanza un error con número personalizado (-20000 a -20999)
RAISE_APPLICATION_ERROR(-20001, 'El jugador ya está fichado');</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Intenta obtener el jugador con jugador_id = 999 (no existe). Captura la excepción <code>NO_DATA_FOUND</code> y muestra "Jugador no encontrado en el roster de los Raptors".',
        codigoInicial: "DECLARE\n    v_nombre jugadores.nombre%TYPE;\nBEGIN\n    SELECT nombre INTO v_nombre\n    FROM jugadores\n    WHERE jugador_id = 999;\n\n    DBMS_OUTPUT.PUT_LINE('Jugador: ' || v_nombre);\nEXCEPTION\n    WHEN  THEN\n        DBMS_OUTPUT.PUT_LINE(' ');\nEND;\n/",
        solucion: "DECLARE\n    v_nombre jugadores.nombre%TYPE;\nBEGIN\n    SELECT nombre INTO v_nombre FROM jugadores WHERE jugador_id = 999;\n    DBMS_OUTPUT.PUT_LINE('Jugador: ' || v_nombre);\nEXCEPTION\n    WHEN NO_DATA_FOUND THEN\n        DBMS_OUTPUT.PUT_LINE('Jugador no encontrado en el roster de los Raptors');\nEND;\n/",
        pista: "WHEN NO_DATA_FOUND THEN ... — esta excepción se lanza cuando SELECT INTO no devuelve filas.",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['EXCEPTION','WHEN','NO_DATA_FOUND','THEN','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.9', bloque: 2, tipo: 'plsql',
    titulo: 'Procedimientos Almacenados',
    icono: '⚙️',
    teoria: `
      <h2>Bloques reutilizables con nombre</h2>
      <pre><code>CREATE OR REPLACE PROCEDURE registrar_resultado(
    p_partido_id    NUMBER,
    p_puntos_local  NUMBER,
    p_puntos_visit  NUMBER
) AS
    v_ganador VARCHAR2(50);
BEGIN
    UPDATE partidos
    SET puntos_local      = p_puntos_local,
        puntos_visitante  = p_puntos_visit
    WHERE partido_id = p_partido_id;

    IF p_puntos_local > p_puntos_visit THEN
        v_ganador := 'LOCAL';
    ELSIF p_puntos_local < p_puntos_visit THEN
        v_ganador := 'VISITANTE';
    ELSE
        v_ganador := 'EMPATE';
    END IF;

    DBMS_OUTPUT.PUT_LINE('Partido ' || p_partido_id ||
                         ' → Ganador: ' || v_ganador);
    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END registrar_resultado;
/

-- Llamar al procedimiento
BEGIN
    registrar_resultado(1, 78, 65);
END;
/</code></pre>

      <h3>Modos de parámetros</h3>
      <table class="theory-table">
        <tr><th>Modo</th><th>Descripción</th></tr>
        <tr><td>IN</td><td>Solo entrada (por defecto)</td></tr>
        <tr><td>OUT</td><td>Solo salida (retorna valor)</td></tr>
        <tr><td>IN OUT</td><td>Entrada y salida</td></tr>
      </table>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea el procedimiento <code>actualizar_dorsal(p_jugador_id NUMBER, p_nuevo_dorsal NUMBER)</code> que actualice el dorsal del jugador y muestre "Dorsal actualizado: [nombre] → [dorsal]".',
        codigoInicial: "CREATE OR REPLACE PROCEDURE actualizar_dorsal(\n    p_jugador_id   NUMBER,\n    p_nuevo_dorsal NUMBER\n) AS\n    v_nombre jugadores.nombre%TYPE;\nBEGIN\n    UPDATE jugadores\n    SET dorsal = \n    WHERE jugador_id = ;\n\n    SELECT nombre INTO v_nombre\n    FROM jugadores WHERE jugador_id = p_jugador_id;\n\n    DBMS_OUTPUT.PUT_LINE('Dorsal actualizado: ' || v_nombre || ' → ' || );\nEND actualizar_dorsal;\n/",
        solucion: "CREATE OR REPLACE PROCEDURE actualizar_dorsal(p_jugador_id NUMBER, p_nuevo_dorsal NUMBER) AS\n    v_nombre jugadores.nombre%TYPE;\nBEGIN\n    UPDATE jugadores SET dorsal = p_nuevo_dorsal WHERE jugador_id = p_jugador_id;\n    SELECT nombre INTO v_nombre FROM jugadores WHERE jugador_id = p_jugador_id;\n    DBMS_OUTPUT.PUT_LINE('Dorsal actualizado: ' || v_nombre || ' → ' || p_nuevo_dorsal);\nEND actualizar_dorsal;\n/",
        pista: "SET dorsal = p_nuevo_dorsal y WHERE jugador_id = p_jugador_id",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CREATE OR REPLACE PROCEDURE','actualizar_dorsal','UPDATE','SET','WHERE','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.10', bloque: 2, tipo: 'plsql',
    titulo: 'Funciones',
    icono: '🔧',
    teoria: `
      <h2>Funciones: devuelven un valor</h2>
      <pre><code>CREATE OR REPLACE FUNCTION calcular_valoracion(
    p_jugador_id NUMBER
) RETURN NUMBER AS
    v_pts  NUMBER;
    v_reb  NUMBER;
    v_ast  NUMBER;
    v_rob  NUMBER;
    v_tap  NUMBER;
BEGIN
    SELECT NVL(SUM(puntos),0),
           NVL(SUM(rebotes),0),
           NVL(SUM(asistencias),0),
           NVL(SUM(robos),0),
           NVL(SUM(tapones),0)
    INTO v_pts, v_reb, v_ast, v_rob, v_tap
    FROM estadisticas
    WHERE jugador_id = p_jugador_id;

    -- Fórmula PIR (Performance Index Rating)
    RETURN v_pts + v_reb + v_ast + v_rob + v_tap;
EXCEPTION
    WHEN NO_DATA_FOUND THEN RETURN 0;
END calcular_valoracion;
/

-- Usar la función
SELECT nombre,
       calcular_valoracion(jugador_id) AS valoracion
FROM jugadores
ORDER BY valoracion DESC;</code></pre>

      <div class="info-box">Una función siempre debe terminar con <code>RETURN valor;</code></div>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea la función <code>media_puntos_jugador(p_id NUMBER) RETURN NUMBER</code> que devuelva la media de puntos del jugador en todos sus partidos. Usa NVL para evitar nulos.',
        codigoInicial: "CREATE OR REPLACE FUNCTION media_puntos_jugador(\n    p_id NUMBER\n) RETURN NUMBER AS\n    v_media NUMBER;\nBEGIN\n    SELECT NVL(AVG( ), 0) INTO v_media\n    FROM estadisticas\n    WHERE jugador_id = ;\n\n    RETURN ;\nEND media_puntos_jugador;\n/",
        solucion: "CREATE OR REPLACE FUNCTION media_puntos_jugador(p_id NUMBER) RETURN NUMBER AS\n    v_media NUMBER;\nBEGIN\n    SELECT NVL(AVG(puntos), 0) INTO v_media FROM estadisticas WHERE jugador_id = p_id;\n    RETURN v_media;\nEND media_puntos_jugador;\n/",
        pista: "AVG(puntos) dentro de NVL(..., 0), WHERE jugador_id = p_id, RETURN v_media",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CREATE OR REPLACE FUNCTION','media_puntos_jugador','RETURN NUMBER','SELECT','AVG','INTO','RETURN']
        }
      }
    ]
  },

  {
    id: '2.11', bloque: 2, tipo: 'plsql',
    titulo: 'Paquetes (PACKAGES)',
    icono: '📦',
    teoria: `
      <h2>Agrupar procedimientos y funciones</h2>
      <p>Un paquete tiene dos partes: la <strong>especificación</strong> (interfaz pública)
      y el <strong>cuerpo</strong> (implementación):</p>

      <h3>Especificación (SPEC)</h3>
      <pre><code>CREATE OR REPLACE PACKAGE pkg_raptors AS
    -- Constante pública
    C_EQUIPO_ID CONSTANT NUMBER := 1;

    -- Declaraciones públicas
    PROCEDURE registrar_resultado(p_partido_id NUMBER, p_local NUMBER, p_visit NUMBER);
    FUNCTION  calcular_valoracion(p_jugador_id NUMBER) RETURN NUMBER;
    FUNCTION  media_puntos_jugador(p_id NUMBER) RETURN NUMBER;
END pkg_raptors;
/</code></pre>

      <h3>Cuerpo (BODY)</h3>
      <pre><code>CREATE OR REPLACE PACKAGE BODY pkg_raptors AS

    PROCEDURE registrar_resultado(p_partido_id NUMBER, p_local NUMBER, p_visit NUMBER) AS
    BEGIN
        UPDATE partidos SET puntos_local = p_local,
               puntos_visitante = p_visit
        WHERE partido_id = p_partido_id;
        COMMIT;
    END registrar_resultado;

    FUNCTION calcular_valoracion(p_jugador_id NUMBER) RETURN NUMBER AS
        v_total NUMBER;
    BEGIN
        SELECT NVL(SUM(puntos+rebotes+asistencias+robos+tapones),0)
        INTO v_total FROM estadisticas WHERE jugador_id = p_jugador_id;
        RETURN v_total;
    END calcular_valoracion;

    FUNCTION media_puntos_jugador(p_id NUMBER) RETURN NUMBER AS
        v_media NUMBER;
    BEGIN
        SELECT NVL(AVG(puntos),0) INTO v_media
        FROM estadisticas WHERE jugador_id = p_id;
        RETURN v_media;
    END media_puntos_jugador;

END pkg_raptors;
/

-- Uso
BEGIN
    pkg_raptors.registrar_resultado(1, 85, 72);
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Escribe la <strong>especificación</strong> del paquete <code>pkg_estadisticas</code> con: una constante <code>C_TEMPORADA CONSTANT VARCHAR2(10)</code>, un procedimiento <code>mostrar_ranking(p_top NUMBER)</code> y una función <code>total_puntos_equipo(p_equipo_id NUMBER) RETURN NUMBER</code>.',
        codigoInicial: "CREATE OR REPLACE PACKAGE pkg_estadisticas AS\n    C_TEMPORADA CONSTANT VARCHAR2(10) := '2024-25';\n\n    PROCEDURE mostrar_ranking( );\n    FUNCTION  total_puntos_equipo( ) RETURN ;\nEND pkg_estadisticas;\n/",
        solucion: "CREATE OR REPLACE PACKAGE pkg_estadisticas AS\n    C_TEMPORADA CONSTANT VARCHAR2(10) := '2024-25';\n    PROCEDURE mostrar_ranking(p_top NUMBER);\n    FUNCTION total_puntos_equipo(p_equipo_id NUMBER) RETURN NUMBER;\nEND pkg_estadisticas;\n/",
        pista: "PROCEDURE mostrar_ranking(p_top NUMBER); y FUNCTION total_puntos_equipo(p_equipo_id NUMBER) RETURN NUMBER;",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CREATE OR REPLACE PACKAGE','pkg_estadisticas','CONSTANT','PROCEDURE','FUNCTION','RETURN','END']
        }
      }
    ]
  },

  {
    id: '2.12', bloque: 2, tipo: 'plsql',
    titulo: 'Triggers',
    icono: '⚡',
    teoria: `
      <h2>Código que se ejecuta automáticamente</h2>
      <pre><code>CREATE OR REPLACE TRIGGER trg_actualizar_victorias
AFTER UPDATE OF puntos_local, puntos_visitante ON partidos
FOR EACH ROW
DECLARE
    v_equipo_ganador NUMBER;
BEGIN
    -- Determinar ganador
    IF :NEW.puntos_local > :NEW.puntos_visitante THEN
        v_equipo_ganador := :NEW.equipo_local_id;
        -- Sumar victoria al equipo local
        UPDATE equipos SET victorias = victorias + 1
        WHERE equipo_id = :NEW.equipo_local_id;
        -- Sumar derrota al visitante
        UPDATE equipos SET derrotas = derrotas + 1
        WHERE equipo_id = :NEW.equipo_visitante_id;
    ELSIF :NEW.puntos_local < :NEW.puntos_visitante THEN
        UPDATE equipos SET victorias = victorias + 1
        WHERE equipo_id = :NEW.equipo_visitante_id;
        UPDATE equipos SET derrotas = derrotas + 1
        WHERE equipo_id = :NEW.equipo_local_id;
    END IF;
END trg_actualizar_victorias;
/</code></pre>

      <h3>:OLD y :NEW</h3>
      <ul>
        <li><code>:OLD.columna</code> → valor antes del cambio</li>
        <li><code>:NEW.columna</code> → valor después del cambio</li>
      </ul>

      <h3>Tipos de trigger</h3>
      <table class="theory-table">
        <tr><th>Cuándo</th><th>Nivel</th></tr>
        <tr><td>BEFORE / AFTER</td><td>FOR EACH ROW / STATEMENT</td></tr>
        <tr><td>INSERT / UPDATE / DELETE</td><td></td></tr>
      </table>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea el trigger <code>trg_log_fichaje</code> que se dispare <strong>AFTER INSERT</strong> en la tabla <code>jugadores</code> y muestre "Nuevo fichaje: [nombre] [apellido] - [posicion]".',
        codigoInicial: "CREATE OR REPLACE TRIGGER trg_log_fichaje\n     INSERT ON jugadores\nFOR EACH ROW\nBEGIN\n    DBMS_OUTPUT.PUT_LINE('Nuevo fichaje: ' || :NEW. || ' ' || :NEW. || ' - ' || :NEW. );\nEND trg_log_fichaje;\n/",
        solucion: "CREATE OR REPLACE TRIGGER trg_log_fichaje\nAFTER INSERT ON jugadores\nFOR EACH ROW\nBEGIN\n    DBMS_OUTPUT.PUT_LINE('Nuevo fichaje: ' || :NEW.nombre || ' ' || :NEW.apellido || ' - ' || :NEW.posicion);\nEND trg_log_fichaje;\n/",
        pista: "AFTER INSERT ON jugadores — y accede a los nuevos valores con :NEW.nombre, :NEW.apellido, :NEW.posicion",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CREATE OR REPLACE TRIGGER','AFTER INSERT ON','FOR EACH ROW',':NEW.nombre',':NEW.apellido','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.13', bloque: 2, tipo: 'plsql',
    titulo: 'Colecciones',
    icono: '🗃️',
    teoria: `
      <h2>Tres tipos de colecciones en PL/SQL</h2>

      <h3>1. VARRAY (tamaño fijo)</h3>
      <pre><code>DECLARE
    TYPE t_dorsales IS VARRAY(12) OF NUMBER;
    v_convocatoria t_dorsales := t_dorsales(5,7,10,11,14,15,17,20,21,25,33,3);
BEGIN
    FOR i IN 1..v_convocatoria.COUNT LOOP
        DBMS_OUTPUT.PUT_LINE('Dorsal convocado: ' || v_convocatoria(i));
    END LOOP;
END;
/</code></pre>

      <h3>2. Nested Table (tamaño dinámico)</h3>
      <pre><code>DECLARE
    TYPE t_nombres IS TABLE OF VARCHAR2(50);
    v_titulares t_nombres := t_nombres();
BEGIN
    v_titulares.EXTEND(3);
    v_titulares(1) := 'Alejandro Martínez';
    v_titulares(2) := 'Carlos López';
    v_titulares(3) := 'Pablo Fernández';
    DBMS_OUTPUT.PUT_LINE('Titulares: ' || v_titulares.COUNT);
END;
/</code></pre>

      <h3>3. Associative Array (índice por clave)</h3>
      <pre><code>DECLARE
    TYPE t_stats IS TABLE OF NUMBER INDEX BY VARCHAR2(20);
    v_jug t_stats;
BEGIN
    v_jug('puntos')     := 22;
    v_jug('rebotes')    := 8;
    v_jug('asistencias'):= 5;
    DBMS_OUTPUT.PUT_LINE('Puntos: ' || v_jug('puntos'));
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea un Associative Array <code>t_posiciones</code> indexado por VARCHAR2. Guarda cuántos jugadores hay en cada posición (Base: 3, Escolta: 2, Alero: 3, Ala-Pivot: 2, Pivot: 2). Muéstralos todos.',
        codigoInicial: "DECLARE\n    TYPE t_posiciones IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n    v_pos t_posiciones;\nBEGIN\n    v_pos('Base')      := ;\n    v_pos('Escolta')   := ;\n    v_pos('Alero')     := ;\n    v_pos('Ala-Pivot') := ;\n    v_pos('Pivot')     := ;\n\n    DBMS_OUTPUT.PUT_LINE('Base: '      || v_pos('Base'));\n    DBMS_OUTPUT.PUT_LINE('Escolta: '   || v_pos('Escolta'));\n    DBMS_OUTPUT.PUT_LINE('Alero: '     || v_pos('Alero'));\n    DBMS_OUTPUT.PUT_LINE('Ala-Pivot: ' || v_pos('Ala-Pivot'));\n    DBMS_OUTPUT.PUT_LINE('Pivot: '     || v_pos('Pivot'));\nEND;\n/",
        solucion: "DECLARE\n    TYPE t_posiciones IS TABLE OF NUMBER INDEX BY VARCHAR2(20);\n    v_pos t_posiciones;\nBEGIN\n    v_pos('Base') := 3; v_pos('Escolta') := 2; v_pos('Alero') := 3;\n    v_pos('Ala-Pivot') := 2; v_pos('Pivot') := 2;\n    DBMS_OUTPUT.PUT_LINE('Base: ' || v_pos('Base'));\n    DBMS_OUTPUT.PUT_LINE('Escolta: ' || v_pos('Escolta'));\n    DBMS_OUTPUT.PUT_LINE('Alero: ' || v_pos('Alero'));\n    DBMS_OUTPUT.PUT_LINE('Ala-Pivot: ' || v_pos('Ala-Pivot'));\n    DBMS_OUTPUT.PUT_LINE('Pivot: ' || v_pos('Pivot'));\nEND;\n/",
        pista: "v_pos('Base') := 3; etc. Los índices son texto entre comillas simples.",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['TABLE OF NUMBER INDEX BY','VARCHAR2','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.14', bloque: 2, tipo: 'plsql',
    titulo: 'BULK COLLECT y FORALL',
    icono: '🚄',
    teoria: `
      <h2>Operaciones masivas de alta velocidad</h2>
      <p>Recorrer filas una a una con cursores es lento. <strong>BULK COLLECT</strong> y
      <strong>FORALL</strong> procesan miles de filas de una vez:</p>

      <h3>BULK COLLECT — Cargar muchas filas en colección</h3>
      <pre><code>DECLARE
    TYPE t_nombres IS TABLE OF jugadores.nombre%TYPE;
    TYPE t_puntos  IS TABLE OF NUMBER;
    v_nombres t_nombres;
    v_puntos  t_puntos;
BEGIN
    -- Carga TODOS los jugadores de una sola llamada al servidor
    SELECT j.nombre, NVL(SUM(e.puntos),0)
    BULK COLLECT INTO v_nombres, v_puntos
    FROM jugadores j
    LEFT JOIN estadisticas e ON j.jugador_id = e.jugador_id
    GROUP BY j.nombre;

    FOR i IN 1..v_nombres.COUNT LOOP
        DBMS_OUTPUT.PUT_LINE(v_nombres(i) || ': ' || v_puntos(i) || ' pts');
    END LOOP;
END;
/</code></pre>

      <h3>FORALL — DML masivo</h3>
      <pre><code>DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    v_ids t_ids := t_ids(1,2,3,4,5);
BEGIN
    -- Un solo viaje al servidor para 5 UPDATEs
    FORALL i IN v_ids.FIRST..v_ids.LAST
        UPDATE estadisticas
        SET puntos = puntos + 1
        WHERE jugador_id = v_ids(i);

    DBMS_OUTPUT.PUT_LINE('Actualizadas: ' || SQL%ROWCOUNT || ' filas');
    COMMIT;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Usa BULK COLLECT para cargar todos los nombres y dorsales de jugadores en dos colecciones. Luego muéstralos en formato "5 - Alejandro".',
        codigoInicial: "DECLARE\n    TYPE t_nom IS TABLE OF jugadores.nombre%TYPE;\n    TYPE t_dor IS TABLE OF jugadores.dorsal%TYPE;\n    v_nombres t_nom;\n    v_dorsales t_dor;\nBEGIN\n    SELECT nombre, dorsal\n     INTO v_nombres, v_dorsales\n    FROM jugadores\n    ORDER BY dorsal;\n\n    FOR i IN 1..v_nombres.COUNT LOOP\n        DBMS_OUTPUT.PUT_LINE(v_dorsales(i) || ' - ' || v_nombres(i));\n    END LOOP;\nEND;\n/",
        solucion: "DECLARE\n    TYPE t_nom IS TABLE OF jugadores.nombre%TYPE;\n    TYPE t_dor IS TABLE OF jugadores.dorsal%TYPE;\n    v_nombres t_nom;\n    v_dorsales t_dor;\nBEGIN\n    SELECT nombre, dorsal BULK COLLECT INTO v_nombres, v_dorsales FROM jugadores ORDER BY dorsal;\n    FOR i IN 1..v_nombres.COUNT LOOP\n        DBMS_OUTPUT.PUT_LINE(v_dorsales(i) || ' - ' || v_nombres(i));\n    END LOOP;\nEND;\n/",
        pista: "SELECT nombre, dorsal BULK COLLECT INTO v_nombres, v_dorsales — añade BULK COLLECT antes de INTO",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['BULK COLLECT INTO','TABLE OF','COUNT','LOOP','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.15', bloque: 2, tipo: 'plsql',
    titulo: 'SQL Dinámico',
    icono: '💡',
    teoria: `
      <h2>Construir SQL en tiempo de ejecución</h2>

      <h3>EXECUTE IMMEDIATE</h3>
      <pre><code>DECLARE
    v_tabla  VARCHAR2(30) := 'jugadores';
    v_campo  VARCHAR2(30) := 'posicion';
    v_valor  VARCHAR2(20) := 'Base';
    v_sql    VARCHAR2(500);
    v_count  NUMBER;
BEGIN
    v_sql := 'SELECT COUNT(*) FROM ' || v_tabla ||
             ' WHERE ' || v_campo || ' = :1';

    EXECUTE IMMEDIATE v_sql INTO v_count USING v_valor;

    DBMS_OUTPUT.PUT_LINE('Jugadores ' || v_valor || ': ' || v_count);
END;
/</code></pre>

      <div class="warning-box">
        ⚠️ Nunca concatenes valores del usuario directamente en el SQL.
        Usa siempre <strong>bind variables</strong> (:1, :nombre) para evitar SQL Injection.
      </div>

      <h3>Crear tabla dinámicamente</h3>
      <pre><code>BEGIN
    EXECUTE IMMEDIATE
        'CREATE TABLE estadisticas_temp AS
         SELECT * FROM estadisticas WHERE 1=0';
    DBMS_OUTPUT.PUT_LINE('Tabla temporal creada');
EXCEPTION
    WHEN OTHERS THEN
        IF SQLCODE = -955 THEN  -- ORA-00955: ya existe
            DBMS_OUTPUT.PUT_LINE('La tabla ya existe');
        ELSE RAISE;
        END IF;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        instrucciones: 'Usa EXECUTE IMMEDIATE para contar cuántos jugadores hay en una posición pasada como variable. Pruébalo con posición = "Pivot". Usa bind variable (:1) para pasar el valor.',
        codigoInicial: "DECLARE\n    v_posicion VARCHAR2(20) := 'Pivot';\n    v_sql      VARCHAR2(200);\n    v_total    NUMBER;\nBEGIN\n    v_sql := 'SELECT COUNT(*) FROM jugadores WHERE posicion = :1';\n\n    EXECUTE IMMEDIATE  INTO v_total  v_posicion;\n\n    DBMS_OUTPUT.PUT_LINE('Pivots en el roster: ' || v_total);\nEND;\n/",
        solucion: "DECLARE\n    v_posicion VARCHAR2(20) := 'Pivot';\n    v_sql VARCHAR2(200);\n    v_total NUMBER;\nBEGIN\n    v_sql := 'SELECT COUNT(*) FROM jugadores WHERE posicion = :1';\n    EXECUTE IMMEDIATE v_sql INTO v_total USING v_posicion;\n    DBMS_OUTPUT.PUT_LINE('Pivots en el roster: ' || v_total);\nEND;\n/",
        pista: "EXECUTE IMMEDIATE v_sql INTO v_total USING v_posicion;",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['EXECUTE IMMEDIATE','INTO','USING','DBMS_OUTPUT.PUT_LINE']
        }
      }
    ]
  },

  {
    id: '2.16', bloque: 2, tipo: 'plsql',
    titulo: 'Proyecto Final — Sistema ITM Raptors',
    icono: '🏆',
    teoria: `
      <h2>¡Eres el DBA de los ITM Raptors!</h2>
      <p>En este proyecto final integrarás todo lo aprendido para crear el
      <strong>sistema completo de gestión</strong> del equipo:</p>

      <ul>
        <li>📦 Paquete <code>pkg_raptors</code> con toda la lógica del equipo</li>
        <li>⚡ Triggers para actualizar automáticamente estadísticas y rankings</li>
        <li>🔄 Procedimientos para registrar partidos y convocatorias</li>
        <li>🧮 Funciones para calcular valoraciones PIR y medias</li>
        <li>🚄 BULK COLLECT para informes de temporada completa</li>
        <li>💡 SQL Dinámico para informes flexibles</li>
      </ul>

      <h3>El reto final</h3>
      <p>Combina los elementos del paquete <code>pkg_raptors</code> para generar
      el <strong>informe de cierre de temporada</strong>: ranking completo con
      nombre, valoración PIR, media de puntos, partidos jugados y un distintivo
      "⭐ MVP" para el jugador con mayor valoración.</p>
    `,
    ejercicios: [
      {
        instrucciones: 'Crea el paquete <code>pkg_raptors</code> completo: SPEC con la constante de temporada, los procedimientos <code>registrar_resultado</code> y <code>mostrar_informe</code>, y la función <code>calcular_pir(p_id NUMBER) RETURN NUMBER</code>.',
        codigoInicial: "-- ESPECIFICACIÓN\nCREATE OR REPLACE PACKAGE pkg_raptors AS\n    C_TEMPORADA CONSTANT VARCHAR2(10) := '2024-25';\n    PROCEDURE registrar_resultado(p_partido_id NUMBER, p_local NUMBER, p_visit NUMBER);\n    PROCEDURE mostrar_informe;\n    FUNCTION  calcular_pir(p_id NUMBER) RETURN NUMBER;\nEND pkg_raptors;\n/\n\n-- CUERPO\nCREATE OR REPLACE PACKAGE BODY pkg_raptors AS\n\n    FUNCTION calcular_pir(p_id NUMBER) RETURN NUMBER AS\n        v_total NUMBER;\n    BEGIN\n        SELECT NVL(SUM(puntos + rebotes + asistencias + robos + tapones), 0)\n        INTO v_total FROM estadisticas WHERE jugador_id = p_id;\n        RETURN v_total;\n    END calcular_pir;\n\n    PROCEDURE registrar_resultado(p_partido_id NUMBER, p_local NUMBER, p_visit NUMBER) AS\n    BEGIN\n        UPDATE partidos SET puntos_local = p_local, puntos_visitante = p_visit\n        WHERE partido_id = p_partido_id;\n        COMMIT;\n        DBMS_OUTPUT.PUT_LINE('Resultado partido ' || p_partido_id || ' registrado.');\n    END registrar_resultado;\n\n    PROCEDURE mostrar_informe AS\n        v_mvp_nombre VARCHAR2(100);\n        v_mvp_pir    NUMBER := 0;\n    BEGIN\n        DBMS_OUTPUT.PUT_LINE('=== INFORME TEMPORADA ' || C_TEMPORADA || ' ===');\n        FOR rec IN (SELECT j.jugador_id, j.nombre || ' ' || j.apellido AS jugador\n                    FROM jugadores j ORDER BY j.jugador_id) LOOP\n            DECLARE v_pir NUMBER;\n            BEGIN\n                v_pir := calcular_pir(rec.jugador_id);\n                DBMS_OUTPUT.PUT_LINE(rec.jugador || ' - PIR: ' || v_pir);\n                IF v_pir > v_mvp_pir THEN\n                    v_mvp_pir    := v_pir;\n                    v_mvp_nombre := rec.jugador;\n                END IF;\n            END;\n        END LOOP;\n        DBMS_OUTPUT.PUT_LINE('⭐ MVP: ' || v_mvp_nombre || ' (PIR ' || v_mvp_pir || ')');\n    END mostrar_informe;\n\nEND pkg_raptors;\n/\n\n-- Ejecutar el informe\nBEGIN\n    pkg_raptors.mostrar_informe;\nEND;\n/",
        solucion: "-- SPEC y BODY completos del paquete pkg_raptors con calcular_pir, registrar_resultado y mostrar_informe",
        pista: "Este es el proyecto final. Revisa que el BODY implemente todos los subprogramas declarados en la SPEC.",
        validacion: {
          tipo: 'plsql',
          keywordsRequeridas: ['CREATE OR REPLACE PACKAGE','pkg_raptors','PACKAGE BODY','FUNCTION calcular_pir','PROCEDURE registrar_resultado','PROCEDURE mostrar_informe','END pkg_raptors']
        }
      }
    ]
  }

];

// Exportar para uso en otros módulos
if (typeof module !== 'undefined') module.exports = CURRICULUM;
