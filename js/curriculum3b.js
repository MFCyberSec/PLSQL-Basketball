// ============================================================
// ITM Raptors Academy — curriculum3b.js
// Bloque 3 ampliado — Cobertura total PL/SQL Oracle
// Se carga DESPUÉS de curriculum3.js
// PASO 2: Utilidades prácticas (3.13–3.17)
// PASO 3: Expert Oracle (3.18–3.22)
// PASO 4: Arquitectura avanzada (3.23–3.26)
// ============================================================
'use strict';

const LECCIONES_B3_EXTRA = [

  // ══════════════════════════════════════════════════════════
  // PASO 2 — Utilidades prácticas
  // ══════════════════════════════════════════════════════════

  // ── 3.13 UTL_FILE — Ficheros externos ──────────────────────
  {
    id: '3.13', bloque: 3, tipo: 'plsql',
    titulo: 'UTL_FILE — Lectura y escritura de ficheros',
    icono: '📁',
    teoria: `
      <h2>📁 3.13 — UTL_FILE</h2>
      <p>El paquete <code>UTL_FILE</code> permite a PL/SQL leer y escribir
      ficheros en el servidor de base de datos. Es esencial para:</p>
      <ul>
        <li>Exportar informes a CSV o TXT</li>
        <li>Importar datos de ficheros de texto</li>
        <li>Generar logs en disco</li>
        <li>Comunicarse con procesos del SO</li>
      </ul>

      <h3>Configuración previa — DIRECTORY</h3>
      <pre><code>-- Un DBA debe crear el objeto DIRECTORY que apunta a una carpeta del servidor
CREATE OR REPLACE DIRECTORY DIR_RAPTORS AS '/home/oracle/raptors/';
GRANT READ, WRITE ON DIRECTORY DIR_RAPTORS TO raptors_user;</code></pre>

      <h3>Escribir un fichero</h3>
      <pre><code>DECLARE
    v_file UTL_FILE.FILE_TYPE;
BEGIN
    -- OPEN: nombre_directorio, nombre_fichero, modo ('W'=write, 'A'=append, 'R'=read)
    v_file := UTL_FILE.FOPEN('DIR_RAPTORS', 'informe_jugadores.txt', 'W', 32767);

    -- Escribir líneas
    UTL_FILE.PUT_LINE(v_file, '=== PLANTILLA ITM RAPTORS 2024-25 ===');
    UTL_FILE.PUT_LINE(v_file, 'Generado: ' || TO_CHAR(SYSDATE,'DD/MM/YYYY HH24:MI'));
    UTL_FILE.PUT_LINE(v_file, '');

    FOR r IN (SELECT dorsal, nombre, posicion, puntos_por_partido
              FROM jugadores WHERE equipo_id = 1 ORDER BY dorsal) LOOP
        UTL_FILE.PUT_LINE(v_file,
            LPAD(r.dorsal,3) || '  ' ||
            RPAD(r.nombre,25) ||
            RPAD(r.posicion,12) ||
            r.puntos_por_partido || ' pts/partido'
        );
    END LOOP;

    -- Cerrar siempre en un bloque EXCEPTION para evitar handles abiertos
    UTL_FILE.FCLOSE(v_file);
    DBMS_OUTPUT.PUT_LINE('Fichero generado correctamente');
EXCEPTION
    WHEN UTL_FILE.INVALID_PATH THEN
        DBMS_OUTPUT.PUT_LINE('ERROR: Directorio no accesible');
        IF UTL_FILE.IS_OPEN(v_file) THEN UTL_FILE.FCLOSE(v_file); END IF;
    WHEN UTL_FILE.WRITE_ERROR THEN
        DBMS_OUTPUT.PUT_LINE('ERROR: No se pudo escribir');
        IF UTL_FILE.IS_OPEN(v_file) THEN UTL_FILE.FCLOSE(v_file); END IF;
    WHEN OTHERS THEN
        IF UTL_FILE.IS_OPEN(v_file) THEN UTL_FILE.FCLOSE(v_file); END IF;
        RAISE;
END;
/</code></pre>

      <h3>Leer un fichero línea a línea</h3>
      <pre><code>DECLARE
    v_file  UTL_FILE.FILE_TYPE;
    v_linea VARCHAR2(4000);
    v_count NUMBER := 0;
BEGIN
    v_file := UTL_FILE.FOPEN('DIR_RAPTORS', 'datos_entrada.csv', 'R');
    BEGIN
        LOOP
            UTL_FILE.GET_LINE(v_file, v_linea);  -- lanza NO_DATA_FOUND al EOF
            v_count := v_count + 1;
            -- Procesar línea
            DBMS_OUTPUT.PUT_LINE(v_count || ': ' || v_linea);
        END LOOP;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN NULL;  -- Fin de fichero
    END;
    UTL_FILE.FCLOSE(v_file);
    DBMS_OUTPUT.PUT_LINE('Líneas leídas: ' || v_count);
END;
/</code></pre>

      <h3>Operaciones adicionales</h3>
      <pre><code>-- Copiar fichero
UTL_FILE.FCOPY('DIR_RAPTORS', 'informe.txt', 'DIR_BACKUP', 'informe_bak.txt');

-- Renombrar
UTL_FILE.FRENAME('DIR_RAPTORS', 'temp.txt', 'DIR_RAPTORS', 'final.txt');

-- Borrar
UTL_FILE.FREMOVE('DIR_RAPTORS', 'temp.txt');

-- Verificar existencia
DECLARE v_exists BOOLEAN; v_size NUMBER; v_block NUMBER;
BEGIN
    UTL_FILE.FGETATTR('DIR_RAPTORS','informe.txt', v_exists, v_size, v_block);
    IF v_exists THEN DBMS_OUTPUT.PUT_LINE('Tamaño: ' || v_size); END IF;
END;</code></pre>

      <div class="teoria-box teoria-naranja">
        <strong>Importante:</strong> UTL_FILE trabaja sobre ficheros del SERVIDOR
        donde corre la BD, no en el cliente. Para leer/escribir en el cliente
        se necesita el driver JDBC/ODBC o herramientas externas.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Exportar plantilla a CSV</strong><br>
          Escribe un procedimiento <code>exportar_plantilla_csv</code> que:
          <ol>
            <li>Abra el fichero <code>'plantilla.csv'</code> en el directorio <code>'DIR_RAPTORS'</code> en modo escritura</li>
            <li>Escriba una cabecera: <code>DORSAL,NOMBRE,POSICION,PUNTOS_PP</code></li>
            <li>Itere con un cursor FOR los jugadores del equipo 1 y escriba cada fila en formato CSV con columnas separadas por comas</li>
            <li>Cierre el fichero</li>
            <li>Gestione la excepción <code>UTL_FILE.INVALID_PATH</code> mostrando un mensaje</li>
          </ol>
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE exportar_plantilla_csv AS
    v_file UTL_FILE.FILE_TYPE;
BEGIN
    -- Abrir fichero

    -- Cabecera
    UTL_FILE.PUT_LINE(v_file, 'DORSAL,NOMBRE,POSICION,PUNTOS_PP');

    -- Iterar jugadores equipo 1
    FOR r IN (SELECT dorsal, nombre, posicion, puntos_por_partido
              FROM jugadores WHERE equipo_id = 1 ORDER BY dorsal) LOOP
        -- Escribir fila CSV
        NULL;
    END LOOP;

    -- Cerrar
    UTL_FILE.FCLOSE(v_file);
    DBMS_OUTPUT.PUT_LINE('CSV generado');
EXCEPTION
    WHEN UTL_FILE.INVALID_PATH THEN
        DBMS_OUTPUT.PUT_LINE('Error: directorio no válido');
    WHEN OTHERS THEN
        IF UTL_FILE.IS_OPEN(v_file) THEN UTL_FILE.FCLOSE(v_file); END IF;
        RAISE;
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE exportar_plantilla_csv AS
    v_file UTL_FILE.FILE_TYPE;
BEGIN
    v_file := UTL_FILE.FOPEN('DIR_RAPTORS', 'plantilla.csv', 'W', 32767);

    UTL_FILE.PUT_LINE(v_file, 'DORSAL,NOMBRE,POSICION,PUNTOS_PP');

    FOR r IN (SELECT dorsal, nombre, posicion, puntos_por_partido
              FROM jugadores WHERE equipo_id = 1 ORDER BY dorsal) LOOP
        UTL_FILE.PUT_LINE(v_file,
            r.dorsal || ',' || r.nombre || ',' ||
            r.posicion || ',' || r.puntos_por_partido
        );
    END LOOP;

    UTL_FILE.FCLOSE(v_file);
    DBMS_OUTPUT.PUT_LINE('CSV generado correctamente');
EXCEPTION
    WHEN UTL_FILE.INVALID_PATH THEN
        DBMS_OUTPUT.PUT_LINE('Error: directorio DIR_RAPTORS no válido o no existe');
    WHEN OTHERS THEN
        IF UTL_FILE.IS_OPEN(v_file) THEN UTL_FILE.FCLOSE(v_file); END IF;
        RAISE;
END;
/`,
        pista: "UTL_FILE.FOPEN('DIRECTORIO','fichero.txt','W') para escribir. UTL_FILE.PUT_LINE(v_file, texto) escribe una línea. Concatena con || y separa campos con ','.",
        validacion: { keywords: ['UTL_FILE','FOPEN','PUT_LINE','FCLOSE','IS_OPEN','INVALID_PATH'], minLength: 280 }
      }
    ]
  },

  // ── 3.14 Pipelined y Table Functions ───────────────────────
  {
    id: '3.14', bloque: 3, tipo: 'plsql',
    titulo: 'Pipelined Functions y Table Functions',
    icono: '🔧',
    teoria: `
      <h2>🔧 3.14 — Pipelined Functions y Table Functions</h2>

      <h3>¿Qué problema resuelven?</h3>
      <p>Las <strong>Table Functions</strong> y <strong>Pipelined Functions</strong>
      permiten usar una función PL/SQL como si fuera una tabla en el FROM de una SELECT.
      Son ideales para cálculos complejos, transformaciones de datos y ETL.</p>

      <h3>Table Function básica — retorna colección completa</h3>
      <pre><code>-- 1. Definir tipos
CREATE OR REPLACE TYPE t_stat_row AS OBJECT (
    nombre    VARCHAR2(60),
    posicion  VARCHAR2(20),
    total_pts NUMBER,
    partidos  NUMBER,
    media     NUMBER(5,1)
);
CREATE OR REPLACE TYPE t_stat_tab AS TABLE OF t_stat_row;

-- 2. Función que devuelve la colección
CREATE OR REPLACE FUNCTION stats_equipo (p_equipo_id NUMBER)
RETURN t_stat_tab AS
    v_result t_stat_tab := t_stat_tab();
BEGIN
    FOR r IN (
        SELECT j.nombre, j.posicion,
               SUM(es.puntos)  AS total_pts,
               COUNT(*)        AS partidos,
               ROUND(AVG(es.puntos),1) AS media
        FROM   jugadores j JOIN estadisticas es ON es.jugador_id = j.jugador_id
        WHERE  j.equipo_id = p_equipo_id
        GROUP  BY j.nombre, j.posicion
    ) LOOP
        v_result.EXTEND;
        v_result(v_result.LAST) :=
            t_stat_row(r.nombre, r.posicion, r.total_pts, r.partidos, r.media);
    END LOOP;
    RETURN v_result;
END;
/

-- Usar en SQL como si fuera una tabla
SELECT * FROM TABLE(stats_equipo(1))
ORDER BY total_pts DESC;</code></pre>

      <h3>Pipelined Function — streaming (más eficiente)</h3>
      <p>La versión pipelined usa <code>PIPE ROW</code> para ir emitiendo filas
      una a una sin acumular todo en memoria. <strong>Más eficiente</strong>
      para grandes volúmenes.</p>

      <pre><code>CREATE OR REPLACE FUNCTION stats_equipo_pipe (p_equipo_id NUMBER)
RETURN t_stat_tab PIPELINED AS     -- ← PIPELINED
BEGIN
    FOR r IN (
        SELECT j.nombre, j.posicion,
               SUM(es.puntos) AS total_pts, COUNT(*) AS partidos,
               ROUND(AVG(es.puntos),1) AS media
        FROM   jugadores j JOIN estadisticas es ON es.jugador_id = j.jugador_id
        WHERE  j.equipo_id = p_equipo_id
        GROUP  BY j.nombre, j.posicion
    ) LOOP
        PIPE ROW(t_stat_row(    -- ← PIPE ROW emite fila inmediatamente
            r.nombre, r.posicion, r.total_pts, r.partidos, r.media
        ));
    END LOOP;
    RETURN;   -- ← Sin valor de retorno en pipelined
END;
/

-- Mismo uso en SQL
SELECT nombre, media FROM TABLE(stats_equipo_pipe(1))
WHERE  media > 10
ORDER  BY media DESC;</code></pre>

      <h3>Comparativa</h3>
      <table class="teoria-tabla">
        <tr><th>Característica</th><th>Table Function</th><th>Pipelined Function</th></tr>
        <tr><td>Memoria</td><td>Carga todo antes de devolver</td><td>Emite fila a fila (streaming)</td></tr>
        <tr><td>Rendimiento</td><td>Más lenta con muchas filas</td><td>Mucho más eficiente</td></tr>
        <tr><td>Uso en SELECT</td><td>TABLE(func())</td><td>TABLE(func())</td></tr>
        <tr><td>RETURN</td><td>RETURN colección;</td><td>PIPE ROW(); RETURN;</td></tr>
      </table>

      <div class="teoria-box teoria-verde">
        <strong>Caso de uso estrella:</strong> Pipelined functions para informes
        complejos que mezclan lógica PL/SQL con SQL. Oracle puede paralelizar
        su ejecución con <code>PARALLEL_ENABLE</code>.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Pipelined Function de clasificación</strong><br>
          Crea los tipos necesarios y una función pipelined
          <code>clasificacion_equipos</code> (sin parámetros) que devuelva
          para cada equipo: <code>nombre</code>, <code>victorias</code>,
          <code>derrotas</code> y <code>pct_victorias</code> (porcentaje redondeado a 1 decimal).<br>
          Ordénalo internamente por victorias DESC.<br>
          Úsala en una SELECT: <code>SELECT * FROM TABLE(clasificacion_equipos())</code>
        `,
        codigoInicial: `-- 1. Tipo fila
CREATE OR REPLACE TYPE t_clasif_row AS OBJECT (
    nombre        VARCHAR2(40),
    victorias     NUMBER,
    derrotas      NUMBER,
    pct_victorias NUMBER(5,1)
);
CREATE OR REPLACE TYPE t_clasif_tab AS TABLE OF t_clasif_row;
/

-- 2. Función pipelined
CREATE OR REPLACE FUNCTION clasificacion_equipos
RETURN t_clasif_tab PIPELINED AS
BEGIN
    FOR r IN (SELECT nombre, victorias, derrotas
              FROM   equipos ORDER BY victorias DESC) LOOP
        PIPE ROW(t_clasif_row(
            r.nombre,
            r.victorias,
            r.derrotas,
            -- calcula el porcentaje aquí
            NULL
        ));
    END LOOP;
    RETURN;
END;
/

-- 3. Uso
SELECT * FROM TABLE(clasificacion_equipos());`,
        solucion: `CREATE OR REPLACE TYPE t_clasif_row AS OBJECT (
    nombre        VARCHAR2(40),
    victorias     NUMBER,
    derrotas      NUMBER,
    pct_victorias NUMBER(5,1)
);
/
CREATE OR REPLACE TYPE t_clasif_tab AS TABLE OF t_clasif_row;
/

CREATE OR REPLACE FUNCTION clasificacion_equipos
RETURN t_clasif_tab PIPELINED AS
BEGIN
    FOR r IN (SELECT nombre, victorias, derrotas
              FROM   equipos ORDER BY victorias DESC) LOOP
        PIPE ROW(t_clasif_row(
            r.nombre,
            r.victorias,
            r.derrotas,
            ROUND(r.victorias / NULLIF(r.victorias + r.derrotas, 0) * 100, 1)
        ));
    END LOOP;
    RETURN;
END;
/

SELECT * FROM TABLE(clasificacion_equipos());`,
        pista: 'PIPELINED va en la declaración RETURN t_tab PIPELINED. PIPE ROW(t_row(...)) emite cada fila. El RETURN final va sin valor. Usa NULLIF para evitar división por cero.',
        validacion: { keywords: ['PIPELINED','PIPE ROW','RETURN t_clasif_tab','TABLE OF','CREATE OR REPLACE TYPE'], minLength: 280 }
      }
    ]
  },

  // ── 3.15 DETERMINISTIC, RESULT_CACHE y NOCOPY ──────────────
  {
    id: '3.15', bloque: 3, tipo: 'plsql',
    titulo: 'DETERMINISTIC, RESULT_CACHE y NOCOPY',
    icono: '⚡',
    teoria: `
      <h2>⚡ 3.15 — Optimización de Funciones y Parámetros</h2>

      <h3>DETERMINISTIC — función pura sin efectos secundarios</h3>
      <p>Indica que la función siempre devuelve el mismo resultado con los mismos parámetros.
      Oracle puede usarla en índices basados en función y optimizar su ejecución en SQL.</p>

      <pre><code>-- SIN DETERMINISTIC: Oracle la ejecuta N veces aunque los parámetros sean iguales
CREATE OR REPLACE FUNCTION calcular_rating (p_pts NUMBER, p_reb NUMBER)
RETURN NUMBER AS
BEGIN
    RETURN ROUND(p_pts * 1.0 + p_reb * 0.5, 1);
END;

-- CON DETERMINISTIC: Oracle puede cachear el resultado
CREATE OR REPLACE FUNCTION calcular_rating (p_pts NUMBER, p_reb NUMBER)
RETURN NUMBER DETERMINISTIC AS     -- ← añadir solo si no hay efectos secundarios
BEGIN
    RETURN ROUND(p_pts * 1.0 + p_reb * 0.5, 1);
END;

-- Ahora se puede usar en índice basado en función
CREATE INDEX idx_rating
    ON estadisticas (calcular_rating(puntos, rebotes));

-- Y en la consulta aprovecha el índice
SELECT * FROM estadisticas
WHERE calcular_rating(puntos, rebotes) > 20;</code></pre>

      <h3>RESULT_CACHE — caché entre sesiones (Oracle 11g+)</h3>
      <p>Guarda el resultado en la memoria compartida del servidor. Todas las sesiones
      que llamen la función con los mismos parámetros reutilizan el resultado sin
      volver a ejecutarla.</p>
      <pre><code>CREATE OR REPLACE FUNCTION get_nombre_equipo (p_id NUMBER)
RETURN VARCHAR2 RESULT_CACHE AS    -- ← caché automática
    v_nombre VARCHAR2(40);
BEGIN
    -- Consulta costosa que se hace una sola vez por equipo_id
    SELECT nombre INTO v_nombre FROM equipos WHERE equipo_id = p_id;
    RETURN v_nombre;
END;
/

-- Oracle invalida la caché automáticamente si la tabla equipos se modifica</code></pre>

      <h3>NOCOPY — pasar colecciones por referencia</h3>
      <p>Por defecto, los parámetros OUT e IN OUT se copian al entrar y salir.
      Con colecciones grandes, esto consume mucha memoria. <code>NOCOPY</code>
      pasa por referencia evitando la copia.</p>
      <pre><code>CREATE OR REPLACE PROCEDURE procesar_coleccion (
    p_datos IN OUT NOCOPY t_nums   -- ← sin copia
) AS
BEGIN
    FOR i IN p_datos.FIRST..p_datos.LAST LOOP
        p_datos(i) := p_datos(i) * 2;
    END LOOP;
END;

-- Sin NOCOPY: si la colección tiene 100.000 elementos, se copia 2 veces
-- Con NOCOPY: acceso directo, sin copia → 10x más rápido con colecciones grandes</code></pre>

      <h3>PARALLEL_ENABLE — pipelined para paralelismo</h3>
      <pre><code>CREATE OR REPLACE FUNCTION generar_stats (p_id NUMBER)
RETURN t_stat_tab PIPELINED
PARALLEL_ENABLE    -- Oracle puede ejecutar instancias paralelas
AS
BEGIN
    -- ...
    RETURN;
END;</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>Cuándo usar cada uno:</strong><br>
        • <strong>DETERMINISTIC</strong>: función matemática o de lookup sin lecturas de BD que cambien<br>
        • <strong>RESULT_CACHE</strong>: consulta costosa de datos de referencia que cambian poco<br>
        • <strong>NOCOPY</strong>: siempre con parámetros OUT/IN OUT de colecciones grandes
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Función DETERMINISTIC para cálculo de rating</strong><br>
          Crea la función <code>rating_jugador(p_pts NUMBER, p_reb NUMBER, p_ast NUMBER)</code>
          marcada como <code>DETERMINISTIC</code> que calcule:<br>
          <code>rating = (pts × 1.0) + (reb × 0.7) + (ast × 0.5)</code><br>
          Redondeada a 1 decimal.<br>
          Luego crea un índice basado en función sobre <code>estadisticas</code>
          usando <code>rating_jugador(puntos, rebotes, asistencias)</code>.<br>
          Finalmente haz una consulta que use ese índice (WHERE rating > 25).
        `,
        codigoInicial: `-- 1. Función DETERMINISTIC
CREATE OR REPLACE FUNCTION rating_jugador (
    p_pts NUMBER, p_reb NUMBER, p_ast NUMBER
) RETURN NUMBER -- añade DETERMINISTIC
AS
BEGIN
    -- Cálculo
    RETURN NULL; -- completa
END;
/

-- 2. Índice basado en función
CREATE INDEX idx_rating_jug
    ON estadisticas (-- usa la función aquí
    );

-- 3. Consulta que aprovecha el índice
SELECT estadistica_id, puntos, rebotes, asistencias,
       rating_jugador(puntos, rebotes, asistencias) AS rating
FROM   estadisticas
WHERE  rating_jugador(puntos, rebotes, asistencias) > 25
ORDER  BY rating DESC;`,
        solucion: `CREATE OR REPLACE FUNCTION rating_jugador (
    p_pts NUMBER, p_reb NUMBER, p_ast NUMBER
) RETURN NUMBER DETERMINISTIC AS
BEGIN
    RETURN ROUND((p_pts * 1.0) + (p_reb * 0.7) + (p_ast * 0.5), 1);
END;
/

CREATE INDEX idx_rating_jug
    ON estadisticas (rating_jugador(puntos, rebotes, asistencias));

SELECT estadistica_id, puntos, rebotes, asistencias,
       rating_jugador(puntos, rebotes, asistencias) AS rating
FROM   estadisticas
WHERE  rating_jugador(puntos, rebotes, asistencias) > 25
ORDER  BY rating DESC;`,
        pista: 'DETERMINISTIC va antes de AS en la cabecera. El índice de función lleva directamente la llamada: ON tabla (funcion(col1, col2)). Oracle lo usa automáticamente en el WHERE.',
        validacion: { keywords: ['DETERMINISTIC','CREATE INDEX','rating_jugador','ROUND','WHERE'], minLength: 200 }
      }
    ]
  },

  // ── 3.16 UTL_HTTP y UTL_MAIL ────────────────────────────────
  {
    id: '3.16', bloque: 3, tipo: 'plsql',
    titulo: 'UTL_HTTP y UTL_MAIL — Integración exterior',
    icono: '🌐',
    teoria: `
      <h2>🌐 3.16 — UTL_HTTP y UTL_MAIL</h2>

      <h3>UTL_HTTP — llamadas HTTP/REST desde PL/SQL</h3>
      <p>Permite hacer peticiones HTTP GET/POST desde dentro de Oracle.
      Útil para consumir APIs REST, enviar webhooks y notificaciones.</p>

      <pre><code>-- Configuración de red: el DBA debe permitir las conexiones
-- EXEC DBMS_NETWORK_ACL_ADMIN.CREATE_ACL(...) -- solo DBA

-- GET simple
DECLARE
    v_req  UTL_HTTP.REQ;
    v_resp UTL_HTTP.RESP;
    v_body VARCHAR2(4000);
    v_buf  VARCHAR2(4000);
BEGIN
    -- Establecer timeout
    UTL_HTTP.SET_TRANSFER_TIMEOUT(30);

    v_req  := UTL_HTTP.BEGIN_REQUEST('https://api.ejemplo.com/jugadores/1');
    UTL_HTTP.SET_HEADER(v_req, 'Accept', 'application/json');
    UTL_HTTP.SET_HEADER(v_req, 'Authorization', 'Bearer mi_token');

    v_resp := UTL_HTTP.GET_RESPONSE(v_req);
    DBMS_OUTPUT.PUT_LINE('Status: ' || v_resp.status_code);

    -- Leer cuerpo de la respuesta
    BEGIN
        LOOP
            UTL_HTTP.READ_LINE(v_resp, v_buf, FALSE);
            v_body := v_body || v_buf;
        END LOOP;
    EXCEPTION
        WHEN UTL_HTTP.END_OF_BODY THEN NULL;
    END;

    UTL_HTTP.END_RESPONSE(v_resp);
    DBMS_OUTPUT.PUT_LINE('Respuesta: ' || SUBSTR(v_body,1,200));
EXCEPTION
    WHEN UTL_HTTP.REQUEST_FAILED THEN
        DBMS_OUTPUT.PUT_LINE('Error HTTP: ' || UTL_HTTP.GET_DETAILED_SQLerrm);
END;
/</code></pre>

      <h3>POST con JSON</h3>
      <pre><code>DECLARE
    v_req  UTL_HTTP.REQ;
    v_resp UTL_HTTP.RESP;
    v_json VARCHAR2(500);
BEGIN
    v_json := '{"equipo":"ITM Raptors","resultado":"W","puntos":85}';

    v_req := UTL_HTTP.BEGIN_REQUEST(
        'https://api.stats-liga.com/resultados', 'POST', 'HTTP/1.1');
    UTL_HTTP.SET_HEADER(v_req, 'Content-Type', 'application/json');
    UTL_HTTP.SET_HEADER(v_req, 'Content-Length', LENGTH(v_json));
    UTL_HTTP.WRITE_TEXT(v_req, v_json);

    v_resp := UTL_HTTP.GET_RESPONSE(v_req);
    DBMS_OUTPUT.PUT_LINE('HTTP ' || v_resp.status_code);
    UTL_HTTP.END_RESPONSE(v_resp);
END;
/</code></pre>

      <h3>UTL_MAIL — enviar emails</h3>
      <pre><code>-- UTL_MAIL requiere configurar SMTP_OUT_SERVER
-- ALTER SYSTEM SET SMTP_OUT_SERVER='smtp.gmail.com:587' SCOPE=BOTH;

-- Email simple
BEGIN
    UTL_MAIL.SEND(
        sender     => 'raptors@itm-madrid.es',
        recipients => 'entrenador@itm-madrid.es',
        subject    => 'Informe jornada 15 disponible',
        message    => 'El informe de la jornada 15 ya está disponible en el sistema.',
        mime_type  => 'text/plain; charset=UTF-8'
    );
    DBMS_OUTPUT.PUT_LINE('Email enviado correctamente');
END;
/

-- Email HTML
BEGIN
    UTL_MAIL.SEND(
        sender     => 'raptors@itm-madrid.es',
        recipients => 'directiva@itm-madrid.es;aficion@itm-madrid.es',
        cc         => 'admin@itm-madrid.es',
        subject    => '🏀 Resultados ITM Raptors — Jornada 15',
        message    => '<h1>ITM Raptors 95 - 88 Alcalá Basket</h1>
                       <p>Gran victoria del equipo. ¡Arriba Raptors!</p>',
        mime_type  => 'text/html; charset=UTF-8'
    );
END;
/</code></pre>

      <h3>UTL_SMTP — control completo del envío</h3>
      <pre><code>DECLARE
    v_conn UTL_SMTP.CONNECTION;
BEGIN
    v_conn := UTL_SMTP.OPEN_CONNECTION('smtp.itm-madrid.es', 25);
    UTL_SMTP.HELO(v_conn, 'itm-madrid.es');
    UTL_SMTP.MAIL(v_conn, 'noreply@itm-madrid.es');
    UTL_SMTP.RCPT(v_conn, 'destino@ejemplo.com');
    UTL_SMTP.DATA(v_conn,
        'From: ITM Raptors <noreply@itm-madrid.es>' || UTL_TCP.CRLF ||
        'To: destino@ejemplo.com'                   || UTL_TCP.CRLF ||
        'Subject: Alerta del sistema'               || UTL_TCP.CRLF ||
        UTL_TCP.CRLF ||
        'Mensaje del sistema ITM Raptors Academy.');
    UTL_SMTP.QUIT(v_conn);
END;
/</code></pre>

      <div class="teoria-box teoria-naranja">
        <strong>ACLs de red:</strong> En Oracle 11g+ el DBA debe conceder
        permisos de red con <code>DBMS_NETWORK_ACL_ADMIN.APPEND_HOST_ACE</code>
        antes de que UTL_HTTP o UTL_SMTP puedan conectar a hosts externos.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Procedimiento de notificación por email</strong><br>
          Crea el procedimiento <code>notificar_victoria</code> que reciba
          <code>p_rival VARCHAR2</code>, <code>p_pts_local NUMBER</code>,
          <code>p_pts_visit NUMBER</code>.<br>
          El procedimiento debe:<br>
          1. Construir un asunto: <code>'🏀 Victoria: ITM Raptors [pts_l] - [pts_v] [rival]'</code><br>
          2. Construir un mensaje HTML con el resultado<br>
          3. Llamar a <code>UTL_MAIL.SEND</code> al destinatario <code>'aficion@itm-madrid.es'</code><br>
          4. Gestionar la excepción <code>WHEN OTHERS</code> logueando el error sin relanzarlo
          (la notificación no debe fallar el proceso principal)
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE notificar_victoria (
    p_rival     IN VARCHAR2,
    p_pts_local IN NUMBER,
    p_pts_visit IN NUMBER
) AS
    v_asunto  VARCHAR2(200);
    v_mensaje VARCHAR2(4000);
BEGIN
    -- Construir asunto
    v_asunto := '🏀 Victoria: ITM Raptors ' || -- completa

    -- Construir mensaje HTML
    v_mensaje := '<h2>¡Victoria de los Raptors!</h2>' || -- completa

    -- Enviar email
    UTL_MAIL.SEND(
        sender     => 'raptors@itm-madrid.es',
        recipients => 'aficion@itm-madrid.es',
        subject    => v_asunto,
        message    => v_mensaje,
        mime_type  => 'text/html; charset=UTF-8'
    );
    DBMS_OUTPUT.PUT_LINE('Notificación enviada');
EXCEPTION
    WHEN OTHERS THEN
        -- Log sin relanzar
        DBMS_OUTPUT.PUT_LINE('Aviso: email no enviado - ' || SQLERRM);
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE notificar_victoria (
    p_rival     IN VARCHAR2,
    p_pts_local IN NUMBER,
    p_pts_visit IN NUMBER
) AS
    v_asunto  VARCHAR2(200);
    v_mensaje VARCHAR2(4000);
BEGIN
    v_asunto := '🏀 Victoria: ITM Raptors '
             || p_pts_local || ' - ' || p_pts_visit || ' ' || p_rival;

    v_mensaje := '<h2>¡Victoria de los Raptors!</h2>'
              || '<p><strong>ITM Raptors ' || p_pts_local
              || ' - ' || p_pts_visit || ' ' || p_rival || '</strong></p>'
              || '<p>¡Seguimos en racha! Arriba Raptors 🏆</p>';

    UTL_MAIL.SEND(
        sender     => 'raptors@itm-madrid.es',
        recipients => 'aficion@itm-madrid.es',
        subject    => v_asunto,
        message    => v_mensaje,
        mime_type  => 'text/html; charset=UTF-8'
    );
    DBMS_OUTPUT.PUT_LINE('Notificación enviada: ' || v_asunto);
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Aviso: email no enviado - ' || SQLERRM);
END;
/`,
        pista: 'Concatena con || para construir el asunto y el mensaje. UTL_MAIL.SEND no necesita gestión de conexión, es todo automático. El EXCEPTION sin RAISE permite que el proceso continúe.',
        validacion: { keywords: ['UTL_MAIL','SEND','recipients','subject','message','mime_type','EXCEPTION','WHEN OTHERS'], minLength: 280 }
      }
    ]
  },

  // ── 3.17 Flashback Queries ──────────────────────────────────
  {
    id: '3.17', bloque: 3, tipo: 'plsql',
    titulo: 'Flashback Queries — Consultas en el tiempo',
    icono: '⏪',
    teoria: `
      <h2>⏪ 3.17 — Flashback Queries en PL/SQL</h2>
      <p>Oracle conserva versiones anteriores de los datos en el <strong>Undo Tablespace</strong>.
      Las Flashback Queries permiten consultar datos como estaban en un momento pasado.</p>

      <h3>AS OF TIMESTAMP — ver datos en un momento pasado</h3>
      <pre><code>-- ¿Cómo estaba este jugador hace 1 hora?
SELECT nombre, puntos_por_partido
FROM   jugadores AS OF TIMESTAMP (SYSTIMESTAMP - INTERVAL '1' HOUR)
WHERE  jugador_id = 1;

-- Usar en PL/SQL
DECLARE
    v_pts_antes jugadores.puntos_por_partido%TYPE;
    v_pts_ahora jugadores.puntos_por_partido%TYPE;
BEGIN
    SELECT puntos_por_partido INTO v_pts_antes
    FROM   jugadores AS OF TIMESTAMP (SYSTIMESTAMP - INTERVAL '30' MINUTE)
    WHERE  jugador_id = 1;

    SELECT puntos_por_partido INTO v_pts_ahora
    FROM   jugadores
    WHERE  jugador_id = 1;

    DBMS_OUTPUT.PUT_LINE('Hace 30 min: ' || v_pts_antes);
    DBMS_OUTPUT.PUT_LINE('Ahora:       ' || v_pts_ahora);
    DBMS_OUTPUT.PUT_LINE('Diferencia:  ' || (v_pts_ahora - v_pts_antes));
END;
/</code></pre>

      <h3>AS OF SCN — usar número de cambio del sistema</h3>
      <pre><code>-- Obtener el SCN actual
DECLARE
    v_scn NUMBER := DBMS_FLASHBACK.GET_SYSTEM_CHANGE_NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('SCN actual: ' || v_scn);
    -- Guardar este SCN para un Flashback posterior
    UPDATE config_sistema SET valor = v_scn
    WHERE  clave = 'SCN_ANTES_CARGA';
    COMMIT;
END;
/

-- Más tarde, consultar con ese SCN
SELECT * FROM jugadores AS OF SCN 15000042
WHERE  equipo_id = 1;</code></pre>

      <h3>VERSIONS BETWEEN — ver historial de cambios</h3>
      <pre><code>-- Ver todos los valores que tuvo una fila en un período
SELECT versions_starttime, versions_endtime,
       versions_operation,   -- I=Insert, U=Update, D=Delete
       nombre, puntos_por_partido
FROM   jugadores VERSIONS BETWEEN
       TIMESTAMP (SYSTIMESTAMP - INTERVAL '2' HOUR)
       AND SYSTIMESTAMP
WHERE  jugador_id = 1
ORDER  BY versions_starttime;</code></pre>

      <h3>Flashback para recuperar datos borrados accidentalmente</h3>
      <pre><code>-- Patrón de recuperación de emergencia en PL/SQL
CREATE OR REPLACE PROCEDURE recuperar_jugadores_borrados (
    p_minutos_atras NUMBER DEFAULT 10
) AS
    v_count NUMBER := 0;
BEGIN
    -- Insertar desde el pasado lo que no existe en el presente
    INSERT INTO jugadores
    SELECT * FROM jugadores
        AS OF TIMESTAMP (SYSTIMESTAMP - INTERVAL '' MINUTE(3))
        -- Sustitución de variable bind (Oracle 12c)
    WHERE jugador_id NOT IN (SELECT jugador_id FROM jugadores);

    -- En versiones anteriores se pasa como literal
    v_count := SQL%ROWCOUNT;
    DBMS_OUTPUT.PUT_LINE('Recuperados: ' || v_count || ' jugadores');
    COMMIT;
END;
/</code></pre>

      <h3>Flashback Table — restaurar tabla entera</h3>
      <pre><code>-- Habilitar Row Movement (necesario para Flashback Table)
ALTER TABLE jugadores ENABLE ROW MOVEMENT;

-- Restaurar la tabla al estado de hace 1 hora
FLASHBACK TABLE jugadores
    TO TIMESTAMP (SYSTIMESTAMP - INTERVAL '1' HOUR);

-- O a un timestamp específico
FLASHBACK TABLE jugadores
    TO TIMESTAMP TO_TIMESTAMP('2025-01-15 09:00:00','YYYY-MM-DD HH24:MI:SS');</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>Límite de Flashback:</strong> Depende del tamaño del Undo Tablespace
        y el parámetro <code>UNDO_RETENTION</code>. Normalmente entre 15 minutos
        y varias horas. Para retención más larga usar Flashback Archive (FDA).
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Auditoría de cambios con Flashback</strong><br>
          Escribe el procedimiento <code>auditar_cambios_jugador</code> que reciba
          <code>p_jugador_id NUMBER</code> y <code>p_horas NUMBER DEFAULT 1</code>.<br>
          Debe comparar el estado actual con el estado hace <code>p_horas</code> horas
          y mostrar si los puntos_por_partido cambiaron. Muestra:
          <code>'CAMBIO DETECTADO: X → Y (diferencia: Z)'</code>
          o <code>'SIN CAMBIOS en las últimas N horas'</code>.<br>
          Maneja la excepción si la fila no existía en ese momento pasado.
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE auditar_cambios_jugador (
    p_jugador_id IN NUMBER,
    p_horas      IN NUMBER DEFAULT 1
) AS
    v_pts_ahora  jugadores.puntos_por_partido%TYPE;
    v_pts_antes  jugadores.puntos_por_partido%TYPE;
BEGIN
    -- Valor actual
    SELECT puntos_por_partido INTO v_pts_ahora
    FROM jugadores WHERE jugador_id = p_jugador_id;

    -- Valor hace p_horas horas (AS OF TIMESTAMP)
    SELECT puntos_por_partido INTO v_pts_antes
    FROM   jugadores AS OF TIMESTAMP
           (SYSTIMESTAMP - -- usa NUMTODSINTERVAL
           )
    WHERE  jugador_id = p_jugador_id;

    -- Comparar y mostrar
    IF v_pts_ahora != v_pts_antes THEN
        DBMS_OUTPUT.PUT_LINE('CAMBIO DETECTADO: ' || v_pts_antes || ' → ' || v_pts_ahora);
    ELSE
        DBMS_OUTPUT.PUT_LINE('SIN CAMBIOS en las últimas ' || p_horas || ' horas');
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('Jugador no existía hace ' || p_horas || ' horas');
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE auditar_cambios_jugador (
    p_jugador_id IN NUMBER,
    p_horas      IN NUMBER DEFAULT 1
) AS
    v_pts_ahora  jugadores.puntos_por_partido%TYPE;
    v_pts_antes  jugadores.puntos_por_partido%TYPE;
BEGIN
    SELECT puntos_por_partido INTO v_pts_ahora
    FROM jugadores WHERE jugador_id = p_jugador_id;

    SELECT puntos_por_partido INTO v_pts_antes
    FROM   jugadores AS OF TIMESTAMP
           (SYSTIMESTAMP - NUMTODSINTERVAL(p_horas, 'HOUR'))
    WHERE  jugador_id = p_jugador_id;

    IF v_pts_ahora != NVL(v_pts_antes, -1) THEN
        DBMS_OUTPUT.PUT_LINE('CAMBIO DETECTADO: '
            || v_pts_antes || ' → ' || v_pts_ahora
            || ' (diferencia: ' || (v_pts_ahora - NVL(v_pts_antes,0)) || ')');
    ELSE
        DBMS_OUTPUT.PUT_LINE('SIN CAMBIOS en las últimas ' || p_horas || ' horas');
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        DBMS_OUTPUT.PUT_LINE('Jugador no existía hace ' || p_horas || ' horas (sin datos Flashback)');
END;
/`,
        pista: "Usa NUMTODSINTERVAL(p_horas, 'HOUR') para convertir número de horas a un INTERVAL. AS OF TIMESTAMP (SYSTIMESTAMP - NUMTODSINTERVAL(...)).",
        validacion: { keywords: ['AS OF TIMESTAMP','NUMTODSINTERVAL','EXCEPTION','NO_DATA_FOUND','DBMS_OUTPUT','SYSTIMESTAMP'], minLength: 260 }
      }
    ]
  },

  // ══════════════════════════════════════════════════════════
  // PASO 3 — Oracle Expert
  // ══════════════════════════════════════════════════════════

  // ── 3.18 WITH FUNCTION ─────────────────────────────────────
  {
    id: '3.18', bloque: 3, tipo: 'plsql',
    titulo: 'WITH FUNCTION — PL/SQL inline en SQL',
    icono: '🔀',
    teoria: `
      <h2>🔀 3.18 — WITH FUNCTION (Oracle 12c+)</h2>
      <p>Permite definir funciones PL/SQL directamente dentro de una sentencia SQL,
      sin necesidad de crear objetos en la base de datos. Ideal para lógica compleja
      de una sola consulta o para testing rápido.</p>

      <h3>Sintaxis básica</h3>
      <pre><code>WITH
    FUNCTION calcular_bono (p_pts NUMBER, p_reb NUMBER) RETURN NUMBER IS
    BEGIN
        RETURN CASE
            WHEN p_pts > 20 AND p_reb > 8 THEN p_pts * 0.15
            WHEN p_pts > 15              THEN p_pts * 0.10
            ELSE p_pts * 0.05
        END;
    END;
-- Usa la función en la SELECT
SELECT j.nombre,
       es.puntos,
       es.rebotes,
       calcular_bono(es.puntos, es.rebotes) AS bono
FROM   jugadores j
JOIN   estadisticas es ON es.jugador_id = j.jugador_id
WHERE  j.equipo_id = 1
ORDER  BY bono DESC;</code></pre>

      <h3>Múltiples funciones en una WITH</h3>
      <pre><code>WITH
    FUNCTION rating (p_pts NUMBER, p_reb NUMBER, p_ast NUMBER)
    RETURN NUMBER IS
    BEGIN
        RETURN ROUND(p_pts + p_reb * 0.7 + p_ast * 0.5, 1);
    END;

    FUNCTION categoria (p_rating NUMBER) RETURN VARCHAR2 IS
    BEGIN
        RETURN CASE
            WHEN p_rating >= 30 THEN 'ESTRELLA'
            WHEN p_rating >= 20 THEN 'TITULAR'
            WHEN p_rating >= 10 THEN 'RESERVA'
            ELSE                     'DESARROLLO'
        END;
    END;

SELECT j.nombre,
       SUM(es.puntos)    AS total_pts,
       ROUND(AVG(rating(es.puntos, es.rebotes, es.asistencias)),1) AS rating_medio,
       categoria(AVG(rating(es.puntos, es.rebotes, es.asistencias))) AS nivel
FROM   jugadores j
JOIN   estadisticas es ON es.jugador_id = j.jugador_id
GROUP  BY j.nombre
ORDER  BY rating_medio DESC;</code></pre>

      <h3>WITH FUNCTION vs función almacenada</h3>
      <table class="teoria-tabla">
        <tr><th>Aspecto</th><th>WITH FUNCTION</th><th>Función almacenada</th></tr>
        <tr><td>Persistencia</td><td>Solo en esa sentencia</td><td>Permanente en BD</td></tr>
        <tr><td>Rendimiento</td><td>Sin caché entre llamadas</td><td>DETERMINISTIC/RESULT_CACHE</td></tr>
        <tr><td>Uso ideal</td><td>Análisis, reporting ad-hoc</td><td>Lógica de negocio reutilizable</td></tr>
        <tr><td>Gestión</td><td>Sin DDL, sin permisos</td><td>Requiere CREATE, GRANT</td></tr>
      </table>

      <div class="teoria-box teoria-verde">
        <strong>Ejecutar WITH FUNCTION desde PL/SQL:</strong>
        Usa EXECUTE IMMEDIATE o cursores REF. Las WITH FUNCTION no pueden ejecutarse
        directamente en bloques PL/SQL sin SQL dinámico.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Informe de rendimiento con WITH FUNCTION</strong><br>
          Escribe una consulta SQL completa usando <code>WITH FUNCTION</code> que:
          <ol>
            <li>Defina la función <code>nivel_jugador(p_pts NUMBER)</code> que devuelva
            <code>'MVP'</code> si pts > 20, <code>'TITULAR'</code> si > 12, o <code>'SUPLENTE'</code></li>
            <li>Use esa función en una SELECT que muestre para cada jugador del equipo 1:
            nombre, media de puntos (de estadisticas), y su nivel</li>
            <li>Ordene por media de puntos descendente</li>
          </ol>
        `,
        codigoInicial: `WITH
    FUNCTION nivel_jugador (p_pts NUMBER) RETURN VARCHAR2 IS
    BEGIN
        -- Lógica de niveles
        RETURN NULL; -- completa
    END;
-- SELECT principal usando la función
SELECT j.nombre,
       ROUND(AVG(es.puntos), 1) AS media_pts,
       nivel_jugador(AVG(es.puntos)) AS nivel
FROM   jugadores j
JOIN   estadisticas es ON es.jugador_id = j.jugador_id
WHERE  j.equipo_id = 1
GROUP  BY j.nombre
ORDER  BY media_pts DESC;`,
        solucion: `WITH
    FUNCTION nivel_jugador (p_pts NUMBER) RETURN VARCHAR2 IS
    BEGIN
        RETURN CASE
            WHEN p_pts > 20 THEN 'MVP'
            WHEN p_pts > 12 THEN 'TITULAR'
            ELSE                 'SUPLENTE'
        END;
    END;
SELECT j.nombre,
       ROUND(AVG(es.puntos), 1) AS media_pts,
       nivel_jugador(AVG(es.puntos)) AS nivel
FROM   jugadores j
JOIN   estadisticas es ON es.jugador_id = j.jugador_id
WHERE  j.equipo_id = 1
GROUP  BY j.nombre
ORDER  BY media_pts DESC;`,
        pista: "WITH FUNCTION...END; va antes del SELECT principal. La función se llama igual que cualquier función en la SELECT. Puedes usarla en SELECT, WHERE u ORDER BY.",
        validacion: { keywords: ['WITH','FUNCTION','RETURN VARCHAR2','CASE','WHEN','END','AVG','GROUP BY'], minLength: 200 }
      }
    ]
  },

  // ── 3.19 Herencia y Polimorfismo completo ──────────────────
  {
    id: '3.19', bloque: 3, tipo: 'plsql',
    titulo: 'Herencia y Polimorfismo — OOP Completo',
    icono: '🧬',
    teoria: `
      <h2>🧬 3.19 — Herencia y Polimorfismo en Oracle</h2>
      <p>Extensión de la lección 3.2. Oracle implementa herencia de tipos objeto
      con <code>UNDER</code>, tipos abstractos con <code>NOT INSTANTIABLE</code>
      y polimorfismo real.</p>

      <h3>Tipo base abstracto</h3>
      <pre><code>-- NOT INSTANTIABLE = clase abstracta (no se puede instanciar directamente)
CREATE OR REPLACE TYPE t_persona AS OBJECT (
    nombre VARCHAR2(60),
    dni    VARCHAR2(9),
    email  VARCHAR2(80),

    -- Método abstracto (subclases DEBEN sobreescribirlo)
    NOT INSTANTIABLE MEMBER FUNCTION descripcion RETURN VARCHAR2,
    -- Método concreto (heredado tal cual)
    MEMBER FUNCTION tiene_email RETURN BOOLEAN
) NOT INSTANTIABLE NOT FINAL;    -- NOT FINAL = permite herencia
/

CREATE OR REPLACE TYPE BODY t_persona AS
    MEMBER FUNCTION tiene_email RETURN BOOLEAN IS
    BEGIN RETURN email IS NOT NULL; END;
END;
/</code></pre>

      <h3>Subclases con UNDER</h3>
      <pre><code>-- Jugador hereda de Persona
CREATE OR REPLACE TYPE t_jugador_obj UNDER t_persona (
    dorsal   NUMBER(2),
    posicion VARCHAR2(20),
    puntos   NUMBER(5,1),

    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2,
    MEMBER FUNCTION es_base RETURN BOOLEAN
) NOT FINAL;
/

CREATE OR REPLACE TYPE BODY t_jugador_obj AS
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN '#' || dorsal || ' ' || nombre || ' (' || posicion || ') — '
            || puntos || ' pts/p';
    END;

    MEMBER FUNCTION es_base RETURN BOOLEAN IS
    BEGIN RETURN posicion = 'Base'; END;
END;
/

-- Entrenador también hereda de Persona
CREATE OR REPLACE TYPE t_entrenador_obj UNDER t_persona (
    licencia  VARCHAR2(20),
    titulos   NUMBER DEFAULT 0,

    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2
);
/
CREATE OR REPLACE TYPE BODY t_entrenador_obj AS
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN 'Entrenador: ' || nombre || ' (Lic.' || licencia || ')';
    END;
END;
/</code></pre>

      <h3>Polimorfismo — TREAT y IS OF</h3>
      <pre><code>-- Colección de personas (jugadores + entrenadores mezclados)
CREATE OR REPLACE TYPE t_personas_tab AS TABLE OF t_persona;
/

DECLARE
    v_plantilla t_personas_tab := t_personas_tab(
        t_jugador_obj('Alejandro', '12345678A', 'ale@itm.es', 5, 'Base', 18.5),
        t_entrenador_obj('Mario Flores', '87654321B', 'mario@itm.es', 'ACB-001', 3),
        t_jugador_obj('Carlos', '11111111C', 'carlos@itm.es', 10, 'Escolta', 22.1)
    );
BEGIN
    FOR i IN 1..v_plantilla.COUNT LOOP
        -- Polimorfismo: descripcion() llama a la versión correcta
        DBMS_OUTPUT.PUT_LINE(v_plantilla(i).descripcion());

        -- IS OF: comprobar el tipo en runtime
        IF v_plantilla(i) IS OF (t_jugador_obj) THEN
            -- TREAT: hacer cast explícito al subtipo
            DBMS_OUTPUT.PUT_LINE('  → Jugador #'
                || TREAT(v_plantilla(i) AS t_jugador_obj).dorsal);
        END IF;
    END LOOP;
END;
/</code></pre>

      <h3>MAP y ORDER — comparar objetos</h3>
      <pre><code>-- MAP: devuelve un escalar para comparar (mejor rendimiento)
CREATE OR REPLACE TYPE t_jugador_ord UNDER t_persona (
    dorsal NUMBER(2),
    puntos NUMBER(5,1),

    MAP MEMBER FUNCTION orden RETURN NUMBER,   -- para ordenar
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2
);
/
CREATE OR REPLACE TYPE BODY t_jugador_ord AS
    MAP MEMBER FUNCTION orden RETURN NUMBER IS
    BEGIN RETURN puntos; END;  -- ordena por puntos
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN RETURN nombre || ' — ' || puntos || ' pts'; END;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Jerarquía de tipos de partido</strong><br>
          Crea la jerarquía:<br>
          1. Tipo base <code>t_evento</code> (NOT INSTANTIABLE NOT FINAL) con:
          <code>fecha DATE</code>, <code>lugar VARCHAR2(80)</code>,
          método abstracto <code>descripcion() RETURN VARCHAR2</code><br>
          2. Subtipo <code>t_partido_liga UNDER t_evento</code> con:
          <code>local VARCHAR2(40)</code>, <code>visitante VARCHAR2(40)</code>,
          <code>pts_l NUMBER</code>, <code>pts_v NUMBER</code>,
          OVERRIDING descripcion() que devuelva <code>'LIGA: local pts_l-pts_v visitante'</code><br>
          3. Subtipo <code>t_entrenamiento UNDER t_evento</code> con:
          <code>equipo VARCHAR2(40)</code>, <code>duracion_min NUMBER</code>,
          OVERRIDING descripcion() → <code>'ENTRENO: equipo (N min)'</code><br>
          Prueba con un bloque PL/SQL que cree uno de cada y llame a descripcion().
        `,
        codigoInicial: `-- 1. Tipo base abstracto
CREATE OR REPLACE TYPE t_evento AS OBJECT (
    fecha  DATE,
    lugar  VARCHAR2(80),
    NOT INSTANTIABLE MEMBER FUNCTION descripcion RETURN VARCHAR2
) NOT INSTANTIABLE NOT FINAL;
/

-- 2. Partido de liga
CREATE OR REPLACE TYPE t_partido_liga UNDER t_evento (
    local     VARCHAR2(40),
    visitante VARCHAR2(40),
    pts_l     NUMBER,
    pts_v     NUMBER,
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2
);
/
CREATE OR REPLACE TYPE BODY t_partido_liga AS
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN -- completa;
    END;
END;
/

-- 3. Entrenamiento
CREATE OR REPLACE TYPE t_entrenamiento UNDER t_evento (
    equipo       VARCHAR2(40),
    duracion_min NUMBER,
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2
);
/
CREATE OR REPLACE TYPE BODY t_entrenamiento AS
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN -- completa;
    END;
END;
/

-- Prueba
DECLARE
    v_p t_partido_liga;
    v_e t_entrenamiento;
BEGIN
    v_p := t_partido_liga(SYSDATE,'Pabellón ITM','ITM Raptors','Alcalá Basket',85,72);
    v_e := t_entrenamiento(SYSDATE,'Pabellón ITM','ITM Raptors',90);
    DBMS_OUTPUT.PUT_LINE(v_p.descripcion());
    DBMS_OUTPUT.PUT_LINE(v_e.descripcion());
END;
/`,
        solucion: `CREATE OR REPLACE TYPE t_evento AS OBJECT (
    fecha  DATE,
    lugar  VARCHAR2(80),
    NOT INSTANTIABLE MEMBER FUNCTION descripcion RETURN VARCHAR2
) NOT INSTANTIABLE NOT FINAL;
/

CREATE OR REPLACE TYPE t_partido_liga UNDER t_evento (
    local     VARCHAR2(40),
    visitante VARCHAR2(40),
    pts_l     NUMBER,
    pts_v     NUMBER,
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2
);
/
CREATE OR REPLACE TYPE BODY t_partido_liga AS
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN 'LIGA: ' || local || ' ' || pts_l || '-' || pts_v || ' ' || visitante;
    END;
END;
/

CREATE OR REPLACE TYPE t_entrenamiento UNDER t_evento (
    equipo       VARCHAR2(40),
    duracion_min NUMBER,
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2
);
/
CREATE OR REPLACE TYPE BODY t_entrenamiento AS
    OVERRIDING MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN 'ENTRENO: ' || equipo || ' (' || duracion_min || ' min)';
    END;
END;
/

DECLARE
    v_p t_partido_liga;
    v_e t_entrenamiento;
BEGIN
    v_p := t_partido_liga(SYSDATE, 'Pabellón ITM',
                          'ITM Raptors', 'Alcalá Basket', 85, 72);
    v_e := t_entrenamiento(SYSDATE, 'Pabellón ITM', 'ITM Raptors', 90);
    DBMS_OUTPUT.PUT_LINE(v_p.descripcion());
    DBMS_OUTPUT.PUT_LINE(v_e.descripcion());
END;
/`,
        pista: 'NOT INSTANTIABLE NOT FINAL en el tipo base. OVERRIDING MEMBER FUNCTION en subtipos. El constructor toma los campos del padre primero, luego los propios.',
        validacion: { keywords: ['NOT INSTANTIABLE','NOT FINAL','UNDER','OVERRIDING','TYPE BODY','DBMS_OUTPUT'], minLength: 400 }
      }
    ]
  },

  // ── 3.20 DBMS_CRYPTO ───────────────────────────────────────
  {
    id: '3.20', bloque: 3, tipo: 'plsql',
    titulo: 'DBMS_CRYPTO — Cifrado y Hashing',
    icono: '🔐',
    teoria: `
      <h2>🔐 3.20 — DBMS_CRYPTO</h2>
      <p>El paquete <code>DBMS_CRYPTO</code> proporciona funciones criptográficas
      nativas en Oracle: cifrado simétrico AES, hash SHA-1/SHA-256/SHA-512
      y generación de números aleatorios criptográficamente seguros.</p>

      <h3>Hash — almacenar contraseñas de forma segura</h3>
      <pre><code>-- HASH con SHA-256
DECLARE
    v_pwd_raw  RAW(200);
    v_hash     RAW(32);   -- SHA-256 produce 32 bytes
    v_hash_hex VARCHAR2(64);
BEGIN
    -- Convertir texto a RAW
    v_pwd_raw := UTL_I18N.STRING_TO_RAW('MiContraseña123!', 'AL32UTF8');

    -- Calcular hash SHA-256
    v_hash := DBMS_CRYPTO.HASH(
        src  => v_pwd_raw,
        typ  => DBMS_CRYPTO.HASH_SH256   -- SHA-256
    );

    -- Convertir a hexadecimal para guardar
    v_hash_hex := RAWTOHEX(v_hash);
    DBMS_OUTPUT.PUT_LINE('SHA-256: ' || v_hash_hex);

    -- Verificar contraseña
    IF v_hash = DBMS_CRYPTO.HASH(
        UTL_I18N.STRING_TO_RAW('MiContraseña123!','AL32UTF8'),
        DBMS_CRYPTO.HASH_SH256) THEN
        DBMS_OUTPUT.PUT_LINE('Contraseña correcta');
    END IF;
END;
/</code></pre>

      <h3>Cifrado AES — datos sensibles</h3>
      <pre><code>DECLARE
    -- Clave AES-256: 32 bytes (256 bits)
    v_key     RAW(32) := DBMS_CRYPTO.RANDOMBYTES(32);  -- aleatoria y segura
    v_datos   RAW(2000);
    v_cifrado RAW(2000);
    v_descifr RAW(2000);
    v_texto   VARCHAR2(200) := 'DNI: 12345678A — Sueldo: 35000€';
BEGIN
    v_datos := UTL_I18N.STRING_TO_RAW(v_texto, 'AL32UTF8');

    -- Cifrar AES-256 CBC con padding
    v_cifrado := DBMS_CRYPTO.ENCRYPT(
        src  => v_datos,
        typ  => DBMS_CRYPTO.ENCRYPT_AES256 +
                DBMS_CRYPTO.CHAIN_CBC      +
                DBMS_CRYPTO.PAD_PKCS5,
        key  => v_key
    );
    DBMS_OUTPUT.PUT_LINE('Cifrado (hex): ' || RAWTOHEX(v_cifrado));

    -- Descifrar
    v_descifr := DBMS_CRYPTO.DECRYPT(
        src  => v_cifrado,
        typ  => DBMS_CRYPTO.ENCRYPT_AES256 +
                DBMS_CRYPTO.CHAIN_CBC      +
                DBMS_CRYPTO.PAD_PKCS5,
        key  => v_key
    );
    DBMS_OUTPUT.PUT_LINE('Descifrado: '
        || UTL_I18N.RAW_TO_CHAR(v_descifr, 'AL32UTF8'));
END;
/</code></pre>

      <h3>MAC — integridad del mensaje</h3>
      <pre><code>-- HMAC-SHA256: verificar que los datos no fueron alterados
DECLARE
    v_key    RAW(32) := UTL_I18N.STRING_TO_RAW('clave_secreta_itm_raptors', 'AL32UTF8');
    v_datos  RAW(2000) := UTL_I18N.STRING_TO_RAW('Resultado: 85-72', 'AL32UTF8');
    v_mac    RAW(32);
BEGIN
    v_mac := DBMS_CRYPTO.MAC(
        src  => v_datos,
        typ  => DBMS_CRYPTO.HMAC_SH256,
        key  => v_key
    );
    DBMS_OUTPUT.PUT_LINE('HMAC-SHA256: ' || RAWTOHEX(v_mac));
END;
/</code></pre>

      <div class="teoria-box teoria-naranja">
        <strong>Gestión de claves:</strong> Nunca guardes la clave de cifrado en la
        misma tabla que los datos cifrados. Usa Oracle Wallet o un gestor externo
        de claves (HSM) en producción.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Cifrar y descifrar datos sensibles</strong><br>
          Escribe un bloque PL/SQL que:
          <ol>
            <li>Genere una clave aleatoria de 32 bytes con <code>DBMS_CRYPTO.RANDOMBYTES</code></li>
            <li>Cifre el texto <code>'Contrato: Mario Flores – Sueldo 42.000€ temporada 2024-25'</code>
            usando AES-256 + CBC + PKCS5</li>
            <li>Muestre el texto cifrado en hexadecimal</li>
            <li>Descifre con la misma clave y muestre el texto original</li>
          </ol>
        `,
        codigoInicial: `DECLARE
    v_key     RAW(32);
    v_datos   RAW(2000);
    v_cifrado RAW(2000);
    v_desc    RAW(2000);
    v_texto   VARCHAR2(200) := 'Contrato: Mario Flores – Sueldo 42.000€ temporada 2024-25';
BEGIN
    -- 1. Generar clave aleatoria
    v_key := -- DBMS_CRYPTO...

    -- 2. Convertir texto a RAW
    v_datos := UTL_I18N.STRING_TO_RAW(v_texto, 'AL32UTF8');

    -- 3. Cifrar
    v_cifrado := DBMS_CRYPTO.ENCRYPT(
        src => v_datos,
        typ => -- AES256 + CBC + PKCS5
        key => v_key
    );
    DBMS_OUTPUT.PUT_LINE('Cifrado: ' || SUBSTR(RAWTOHEX(v_cifrado),1,40) || '...');

    -- 4. Descifrar
    v_desc := DBMS_CRYPTO.DECRYPT(
        src => -- cifrado
        typ => -- mismo tipo
        key => -- misma clave
    );
    DBMS_OUTPUT.PUT_LINE('Original: ' || UTL_I18N.RAW_TO_CHAR(v_desc,'AL32UTF8'));
END;
/`,
        solucion: `DECLARE
    v_key     RAW(32);
    v_datos   RAW(2000);
    v_cifrado RAW(2000);
    v_desc    RAW(2000);
    v_texto   VARCHAR2(200) := 'Contrato: Mario Flores – Sueldo 42.000€ temporada 2024-25';
    c_tipo    PLS_INTEGER   := DBMS_CRYPTO.ENCRYPT_AES256
                             + DBMS_CRYPTO.CHAIN_CBC
                             + DBMS_CRYPTO.PAD_PKCS5;
BEGIN
    v_key   := DBMS_CRYPTO.RANDOMBYTES(32);
    v_datos := UTL_I18N.STRING_TO_RAW(v_texto, 'AL32UTF8');

    v_cifrado := DBMS_CRYPTO.ENCRYPT(
        src => v_datos,
        typ => c_tipo,
        key => v_key
    );
    DBMS_OUTPUT.PUT_LINE('Cifrado: ' || SUBSTR(RAWTOHEX(v_cifrado),1,40) || '...');

    v_desc := DBMS_CRYPTO.DECRYPT(
        src => v_cifrado,
        typ => c_tipo,
        key => v_key
    );
    DBMS_OUTPUT.PUT_LINE('Original: ' || UTL_I18N.RAW_TO_CHAR(v_desc, 'AL32UTF8'));
END;
/`,
        pista: 'El tipo de cifrado es la suma: ENCRYPT_AES256 + CHAIN_CBC + PAD_PKCS5. ENCRYPT y DECRYPT usan los mismos parámetros typ y key. La clave debe ser exactamente 32 bytes para AES-256.',
        validacion: { keywords: ['DBMS_CRYPTO','RANDOMBYTES','ENCRYPT','DECRYPT','AES256','CHAIN_CBC','PAD_PKCS5','UTL_I18N'], minLength: 280 }
      }
    ]
  },

  // ── 3.21 Compilación Condicional ───────────────────────────
  {
    id: '3.21', bloque: 3, tipo: 'plsql',
    titulo: 'Compilación Condicional — $$IF y Directivas',
    icono: '🎛️',
    teoria: `
      <h2>🎛️ 3.21 — Compilación Condicional en PL/SQL</h2>
      <p>Permite incluir o excluir bloques de código en <strong>tiempo de compilación</strong>
      según flags o la versión de Oracle. Útil para código portable entre versiones
      y para activar/desactivar depuración sin tocar la lógica.</p>

      <h3>Sintaxis básica — $$IF / $$ELSIF / $$ELSE / $$END</h3>
      <pre><code>-- Los identificadores que empiezan con $$ son de compilación condicional
CREATE OR REPLACE PROCEDURE info_sistema AS
BEGIN
    $$IF $$PLSQL_LINE > 0 $$THEN
        DBMS_OUTPUT.PUT_LINE('Línea compilada: ' || $$PLSQL_LINE);
    $$END IF;

    -- PLSQL_CCFLAGS es la versión de la BD (como número)
    $$IF DBMS_DB_VERSION.VERSION >= 19 $$THEN
        DBMS_OUTPUT.PUT_LINE('Oracle 19c o superior');
    $$ELSIF DBMS_DB_VERSION.VERSION >= 12 $$THEN
        DBMS_OUTPUT.PUT_LINE('Oracle 12c-18c');
    $$ELSE
        DBMS_OUTPUT.PUT_LINE('Oracle 11g o anterior');
    $$END IF;
END;
/</code></pre>

      <h3>Flags personalizados para debug</h3>
      <pre><code>-- Compilar con flag de debug activado
ALTER PROCEDURE calcular_ranking
    COMPILE PLSQL_CCFLAGS='debug:true';

-- O al crear el procedimiento
CREATE OR REPLACE PROCEDURE calcular_ranking AS
BEGIN
    $$IF $$debug $$THEN
        DBMS_OUTPUT.PUT_LINE('DEBUG: iniciando calcular_ranking');
        DBMS_OUTPUT.PUT_LINE('DEBUG: SYSDATE = ' || SYSDATE);
    $$END IF;

    -- Lógica principal
    UPDATE equipos SET victorias = victorias + 1 WHERE equipo_id = 1;

    $$IF $$debug $$THEN
        DBMS_OUTPUT.PUT_LINE('DEBUG: UPDATE afectó ' || SQL%ROWCOUNT || ' filas');
    $$END IF;
    COMMIT;
END;
/

-- Compilar SIN debug (el código de debug no existe en el binario)
ALTER PROCEDURE calcular_ranking
    COMPILE PLSQL_CCFLAGS='debug:false';</code></pre>

      <h3>Macros de compilación $$PLSQL_*</h3>
      <pre><code>-- Variables predefinidas de compilación condicional
$$PLSQL_LINE      -- número de línea actual
$$PLSQL_UNIT      -- nombre de la unidad compilada
$$PLSQL_OWNER     -- propietario
$$PLSQL_TYPE      -- tipo (PROCEDURE, FUNCTION, PACKAGE...)

CREATE OR REPLACE FUNCTION version_info RETURN VARCHAR2 AS
BEGIN
    RETURN 'Unidad: '     || $$PLSQL_UNIT
        || ' | Línea: '   || $$PLSQL_LINE
        || ' | Dueño: '   || $$PLSQL_OWNER;
END;
/</code></pre>

      <h3>Código portable entre versiones Oracle</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE cargar_datos AS
BEGIN
    $$IF DBMS_DB_VERSION.VERSION >= 12 $$THEN
        -- Oracle 12c+: FETCH FIRST N ROWS ONLY
        FOR r IN (SELECT * FROM jugadores
                  ORDER BY puntos_por_partido DESC
                  FETCH FIRST 5 ROWS ONLY) LOOP
            DBMS_OUTPUT.PUT_LINE(r.nombre);
        END LOOP;
    $$ELSE
        -- Oracle 11g: usar ROWNUM
        FOR r IN (SELECT * FROM
                  (SELECT * FROM jugadores ORDER BY puntos_por_partido DESC)
                  WHERE ROWNUM <= 5) LOOP
            DBMS_OUTPUT.PUT_LINE(r.nombre);
        END LOOP;
    $$END IF;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Procedimiento con debug condicional</strong><br>
          Crea el procedimiento <code>actualizar_estadisticas_cc</code> que actualice
          los puntos de un jugador. Usa compilación condicional para que cuando
          el flag <code>$$debug</code> sea <code>true</code>, imprima con DBMS_OUTPUT:
          <ol>
            <li>Al inicio: <code>'DEBUG [nombre_procedimiento]: jugador_id=X'</code></li>
            <li>Tras el UPDATE: <code>'DEBUG: filas actualizadas=N'</code></li>
          </ol>
          También muestra la versión de Oracle usando <code>DBMS_DB_VERSION.VERSION</code>
          solo si la versión es >= 12.
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE actualizar_estadisticas_cc (
    p_jugador_id IN NUMBER,
    p_puntos     IN NUMBER
) AS
BEGIN
    -- Debug de inicio (compilación condicional)
    $$IF $$debug $$THEN
        DBMS_OUTPUT.PUT_LINE('DEBUG [' || -- nombre proc || ']: jugador=' || p_jugador_id);
    $$END IF;

    UPDATE estadisticas
    SET    puntos = p_puntos
    WHERE  jugador_id = p_jugador_id;

    -- Debug post-update
    $$IF -- condición debug $$THEN
        DBMS_OUTPUT.PUT_LINE('DEBUG: filas=' || SQL%ROWCOUNT);
    $$END IF;

    -- Versión Oracle >= 12
    $$IF -- condición versión $$THEN
        DBMS_OUTPUT.PUT_LINE('Oracle ' || DBMS_DB_VERSION.VERSION || ' detectado');
    $$END IF;

    ROLLBACK;
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE actualizar_estadisticas_cc (
    p_jugador_id IN NUMBER,
    p_puntos     IN NUMBER
) AS
BEGIN
    $$IF $$debug $$THEN
        DBMS_OUTPUT.PUT_LINE('DEBUG [' || $$PLSQL_UNIT
            || ']: jugador_id=' || p_jugador_id);
    $$END IF;

    UPDATE estadisticas
    SET    puntos = p_puntos
    WHERE  jugador_id = p_jugador_id;

    $$IF $$debug $$THEN
        DBMS_OUTPUT.PUT_LINE('DEBUG: filas actualizadas=' || SQL%ROWCOUNT);
    $$END IF;

    $$IF DBMS_DB_VERSION.VERSION >= 12 $$THEN
        DBMS_OUTPUT.PUT_LINE('Oracle ' || DBMS_DB_VERSION.VERSION
            || ' — funcionalidades 12c+ disponibles');
    $$END IF;

    ROLLBACK;
END;
/`,
        pista: "$$IF $$debug $$THEN ... $$END IF; $$PLSQL_UNIT devuelve el nombre del procedimiento. DBMS_DB_VERSION.VERSION es un NUMBER que puedes comparar con >= 12.",
        validacion: { keywords: ['$$IF','$$debug','$$THEN','$$END','$$PLSQL_UNIT','DBMS_DB_VERSION','SQL%ROWCOUNT'], minLength: 220 }
      }
    ]
  },

  // ── 3.22 ACCESSIBLE BY ─────────────────────────────────────
  {
    id: '3.22', bloque: 3, tipo: 'plsql',
    titulo: 'ACCESSIBLE BY — Control de acceso a paquetes',
    icono: '🛡️',
    teoria: `
      <h2>🛡️ 3.22 — ACCESSIBLE BY (Oracle 12c+)</h2>
      <p>La cláusula <code>ACCESSIBLE BY</code> restringe qué unidades de programa
      pueden llamar a un paquete, procedimiento o función. Es la versión PL/SQL
      del principio "mínimo privilegio" a nivel de código.</p>

      <h3>Sintaxis básica</h3>
      <pre><code>-- Solo pkg_raptors_master puede llamar a este paquete interno
CREATE OR REPLACE PACKAGE pkg_estadisticas_internas
ACCESSIBLE BY (pkg_raptors_master)    -- ← restricción de acceso
AS
    PROCEDURE calcular_media_interna (p_equipo NUMBER);
    FUNCTION  get_top_scorer (p_partidos NUMBER) RETURN NUMBER;
END;
/

-- Si otro paquete intenta llamarlo:
-- ORA-06552: PL/SQL: Compilation unit analysis terminated
-- ORA-06553: PLS-904: insufficient privilege to access object PKG_ESTADISTICAS_INTERNAS</code></pre>

      <h3>Múltiples llamadores permitidos</h3>
      <pre><code>CREATE OR REPLACE PACKAGE pkg_operaciones_sensibles
ACCESSIBLE BY (
    PACKAGE  pkg_admin,
    PACKAGE  pkg_raptors_master,
    PROCEDURE sp_cierre_temporada    -- procedimiento específico
)
AS
    PROCEDURE borrar_estadisticas_viejas (p_dias NUMBER);
    PROCEDURE resetear_temporada;
END;
/</code></pre>

      <h3>ACCESSIBLE BY en funciones y procedimientos</h3>
      <pre><code>-- Solo el trigger puede llamar a esta función
CREATE OR REPLACE FUNCTION calcular_bonus_trigger (
    p_jugador_id NUMBER,
    p_puntos     NUMBER
) RETURN NUMBER
ACCESSIBLE BY (TRIGGER trg_after_partido)   -- solo un trigger específico
AS
BEGIN
    RETURN CASE WHEN p_puntos > 25 THEN p_puntos * 0.2 ELSE 0 END;
END;
/</code></pre>

      <h3>Arquitectura en capas con ACCESSIBLE BY</h3>
      <pre><code>-- Capa de API pública (cualquiera puede llamar)
CREATE OR REPLACE PACKAGE pkg_api_publica AS
    FUNCTION  get_plantilla (p_equipo NUMBER) RETURN SYS_REFCURSOR;
    PROCEDURE registrar_resultado (p_local NUMBER, p_visit NUMBER,
                                   p_pts_l NUMBER, p_pts_v NUMBER);
END;
/

-- Capa de servicios (solo la API puede llamar)
CREATE OR REPLACE PACKAGE pkg_servicios
ACCESSIBLE BY (PACKAGE pkg_api_publica)
AS
    PROCEDURE validar_resultado (p_pts_l NUMBER, p_pts_v NUMBER);
    FUNCTION  calcular_ganador (p_pts_l NUMBER, p_pts_v NUMBER) RETURN NUMBER;
END;
/

-- Capa de datos (solo servicios puede llamar)
CREATE OR REPLACE PACKAGE pkg_datos
ACCESSIBLE BY (PACKAGE pkg_servicios)
AS
    PROCEDURE insertar_partido (p_local NUMBER, p_visit NUMBER,
                                p_pts_l NUMBER, p_pts_v NUMBER);
    FUNCTION  get_partidos_equipo (p_id NUMBER) RETURN SYS_REFCURSOR;
END;
/</code></pre>

      <div class="teoria-box teoria-verde">
        <strong>Beneficio arquitectónico:</strong> Con ACCESSIBLE BY implementas
        una arquitectura en capas (API → Servicios → Datos) donde cada capa
        solo es accesible desde la capa superior, como en aplicaciones bien diseñadas.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Arquitectura en capas con ACCESSIBLE BY</strong><br>
          Crea tres paquetes con la arquitectura de capas del club:<br>
          1. <code>pkg_api_raptors</code> — público, sin restricciones, con
          procedimiento <code>fichar_jugador(nombre VARCHAR2, dorsal NUMBER)</code>
          que llame al paquete de servicios<br>
          2. <code>pkg_srv_raptors</code> — accesible SOLO desde <code>pkg_api_raptors</code>,
          con procedimiento <code>validar_ficha(nombre VARCHAR2, dorsal NUMBER)</code>
          que valide que el dorsal esté entre 1 y 99<br>
          3. Crea la especificación e implementación de ambos paquetes.<br>
          En la implementación de <code>pkg_api_raptors.fichar_jugador</code>,
          llama a <code>pkg_srv_raptors.validar_ficha</code>.
        `,
        codigoInicial: `-- 1. Paquete de servicios (acceso restringido)
CREATE OR REPLACE PACKAGE pkg_srv_raptors
ACCESSIBLE BY (-- solo pkg_api_raptors)
AS
    PROCEDURE validar_ficha (p_nombre VARCHAR2, p_dorsal NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY pkg_srv_raptors AS
    PROCEDURE validar_ficha (p_nombre VARCHAR2, p_dorsal NUMBER) IS
    BEGIN
        IF p_dorsal < 1 OR p_dorsal > 99 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Dorsal inválido: ' || p_dorsal);
        END IF;
        DBMS_OUTPUT.PUT_LINE('Ficha validada: ' || p_nombre || ' #' || p_dorsal);
    END;
END;
/

-- 2. API pública
CREATE OR REPLACE PACKAGE pkg_api_raptors AS
    PROCEDURE fichar_jugador (p_nombre VARCHAR2, p_dorsal NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY pkg_api_raptors AS
    PROCEDURE fichar_jugador (p_nombre VARCHAR2, p_dorsal NUMBER) IS
    BEGIN
        -- Llama a la capa de servicios
        NULL; -- completa
        DBMS_OUTPUT.PUT_LINE('Jugador fichado: ' || p_nombre);
    END;
END;
/

-- Test
BEGIN pkg_api_raptors.fichar_jugador('Nuevo Fichaje', 44); END;
/`,
        solucion: `CREATE OR REPLACE PACKAGE pkg_srv_raptors
ACCESSIBLE BY (PACKAGE pkg_api_raptors)
AS
    PROCEDURE validar_ficha (p_nombre VARCHAR2, p_dorsal NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY pkg_srv_raptors AS
    PROCEDURE validar_ficha (p_nombre VARCHAR2, p_dorsal NUMBER) IS
    BEGIN
        IF p_dorsal < 1 OR p_dorsal > 99 THEN
            RAISE_APPLICATION_ERROR(-20001, 'Dorsal inválido: ' || p_dorsal);
        END IF;
        DBMS_OUTPUT.PUT_LINE('Ficha validada: ' || p_nombre || ' #' || p_dorsal);
    END;
END;
/

CREATE OR REPLACE PACKAGE pkg_api_raptors AS
    PROCEDURE fichar_jugador (p_nombre VARCHAR2, p_dorsal NUMBER);
END;
/
CREATE OR REPLACE PACKAGE BODY pkg_api_raptors AS
    PROCEDURE fichar_jugador (p_nombre VARCHAR2, p_dorsal NUMBER) IS
    BEGIN
        pkg_srv_raptors.validar_ficha(p_nombre, p_dorsal);
        DBMS_OUTPUT.PUT_LINE('Jugador fichado: ' || p_nombre || ' #' || p_dorsal);
    END;
END;
/

BEGIN pkg_api_raptors.fichar_jugador('Nuevo Fichaje', 44); END;
/`,
        pista: "ACCESSIBLE BY (PACKAGE nombre_paquete) va después del nombre del paquete y antes de AS. En el BODY llama pkg_srv_raptors.validar_ficha(p_nombre, p_dorsal).",
        validacion: { keywords: ['ACCESSIBLE BY','PACKAGE pkg_api_raptors','RAISE_APPLICATION_ERROR','DBMS_OUTPUT','pkg_srv_raptors.validar_ficha'], minLength: 300 }
      }
    ]
  },

  // ══════════════════════════════════════════════════════════
  // PASO 4 — Arquitectura avanzada y proyecto final
  // ══════════════════════════════════════════════════════════

  // ── 3.23 XMLType ───────────────────────────────────────────
  {
    id: '3.23', bloque: 3, tipo: 'plsql',
    titulo: 'XMLType — Manejo de XML en Oracle',
    icono: '📄',
    teoria: `
      <h2>📄 3.23 — XMLType y Manejo XML en Oracle</h2>
      <p>Muchos sistemas legacy y servicios web usan XML. Oracle tiene soporte nativo
      con el tipo <code>XMLType</code> y funciones SQL/XML estándar.</p>

      <h3>Crear y almacenar XML</h3>
      <pre><code>-- Tabla con columna XMLType
CREATE TABLE fichas_xml (
    ficha_id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    equipo_id NUMBER,
    datos    XMLTYPE
);

-- Insertar XML literal
INSERT INTO fichas_xml (equipo_id, datos) VALUES (
    1,
    XMLTYPE('<equipo id="1">
        <nombre>ITM Raptors Madrid</nombre>
        <entrenador>Mario Flores</entrenador>
        <jugadores>
            <jugador dorsal="5"><nombre>Alejandro</nombre><pts>18.5</pts></jugador>
            <jugador dorsal="10"><nombre>Carlos</nombre><pts>22.1</pts></jugador>
        </jugadores>
    </equipo>')
);</code></pre>

      <h3>Generar XML desde datos relacionales</h3>
      <pre><code>-- XMLElement y XMLForest
SELECT XMLElement("equipo",
           XMLForest(nombre AS "nombre", ciudad AS "ciudad",
                     victorias AS "victorias"),
           XMLElement("jugadores",
               (SELECT XMLAgg(
                    XMLElement("jugador",
                        XMLAttributes(dorsal AS "dorsal"),
                        XMLElement("nombre", j.nombre),
                        XMLElement("pts", j.puntos_por_partido)
                    )
               )
               FROM jugadores j WHERE j.equipo_id = e.equipo_id)
       ) AS xml_equipo
FROM equipos e WHERE equipo_id = 1;</code></pre>

      <h3>Consultar XML con XMLQUERY y XMLTABLE</h3>
      <pre><code>-- XMLQUERY: extraer valor con XPath
SELECT XMLQUERY('//equipo/nombre/text()'
                PASSING datos RETURNING CONTENT).getStringVal() AS nombre
FROM fichas_xml WHERE equipo_id = 1;

-- XMLTABLE: descomponer XML en filas y columnas
SELECT x.dorsal, x.nombre_j, x.pts
FROM fichas_xml f,
     XMLTABLE('//jugadores/jugador'
         PASSING f.datos
         COLUMNS
             dorsal   NUMBER         PATH '@dorsal',
             nombre_j VARCHAR2(60)   PATH 'nombre',
             pts      NUMBER(5,1)    PATH 'pts'
     ) x
WHERE f.equipo_id = 1;</code></pre>

      <h3>XMLType en PL/SQL</h3>
      <pre><code>DECLARE
    v_xml    XMLTYPE;
    v_nombre VARCHAR2(60);
BEGIN
    SELECT datos INTO v_xml FROM fichas_xml WHERE equipo_id = 1;

    -- Extraer con extract() + getStringVal()
    v_nombre := v_xml.extract('//nombre/text()').getStringVal();
    DBMS_OUTPUT.PUT_LINE('Nombre: ' || v_nombre);

    -- Transformar con XSLT
    -- v_xml_out := v_xml.transform(XMLTYPE('<xsl:stylesheet...'));
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Generar XML del partido</strong><br>
          Escribe una consulta SQL (con FROM dual si es necesario) que use
          <code>XMLElement</code> y <code>XMLForest</code> para generar un XML
          con la estructura:<br>
          <code>&lt;partido&gt;&lt;local&gt;...&lt;/local&gt;&lt;visitante&gt;...&lt;/visitante&gt;
          &lt;puntos_local&gt;...&lt;/puntos_local&gt;&lt;puntos_visitante&gt;...&lt;/puntos_visitante&gt;
          &lt;fecha&gt;...&lt;/fecha&gt;&lt;/partido&gt;</code><br>
          Para el partido con <code>partido_id = 1</code>.
          Muestra el resultado con <code>.getClobVal()</code>.
        `,
        codigoInicial: `SELECT XMLElement("partido",
           XMLForest(
               -- Añade los campos: local, visitante, puntos_local, puntos_visitante, fecha
               -- necesitas hacer JOIN con equipos para obtener los nombres
           )
       ).getClobVal() AS xml_partido
FROM   partidos p
JOIN   equipos  el ON el.equipo_id = p.equipo_local_id
JOIN   equipos  ev ON ev.equipo_id = p.equipo_visitante_id
WHERE  p.partido_id = 1;`,
        solucion: `SELECT XMLElement("partido",
           XMLForest(
               el.nombre           AS "local",
               ev.nombre           AS "visitante",
               p.puntos_local      AS "puntos_local",
               p.puntos_visitante  AS "puntos_visitante",
               TO_CHAR(p.fecha,'DD/MM/YYYY') AS "fecha"
           )
       ).getClobVal() AS xml_partido
FROM   partidos p
JOIN   equipos  el ON el.equipo_id = p.equipo_local_id
JOIN   equipos  ev ON ev.equipo_id = p.equipo_visitante_id
WHERE  p.partido_id = 1;`,
        pista: "XMLForest genera hijos con el alias como tag. getClobVal() o getStringVal() extraen el texto. Los alias en XMLForest se ponen con AS \"nombre_tag\" (con comillas dobles).",
        validacion: { keywords: ['XMLElement','XMLForest','getClobVal','JOIN equipos','partido_id'], minLength: 150 }
      }
    ]
  },

  // ── 3.24 DBMS_ALERT y DBMS_PIPE ────────────────────────────
  {
    id: '3.24', bloque: 3, tipo: 'plsql',
    titulo: 'DBMS_ALERT y DBMS_PIPE — Comunicación entre sesiones',
    icono: '📡',
    teoria: `
      <h2>📡 3.24 — DBMS_ALERT y DBMS_PIPE</h2>
      <p>Mecanismos nativos de Oracle para comunicación asíncrona entre sesiones de BD,
      sin necesidad de middleware externo. Útiles para notificaciones en tiempo real,
      coordinación de procesos batch y mensajería ligera.</p>

      <h3>DBMS_ALERT — notificaciones asíncronas</h3>
      <p>Un proceso publica una alerta, otro proceso la recibe. Se basa en COMMIT:
      la alerta solo se recibe cuando el emisor hace COMMIT.</p>
      <pre><code>-- === SESIÓN EMISORA ===
BEGIN
    -- Registrar la alerta con un nombre
    DBMS_ALERT.REGISTER('NUEVA_JORNADA');

    -- Procesar jornada 16...
    UPDATE partidos SET jornada = 16 WHERE ...;
    COMMIT;  -- ← La alerta se envía en el COMMIT

    -- Señalar la alerta con un mensaje
    DBMS_ALERT.SIGNAL('NUEVA_JORNADA', 'Jornada 16 completada — 8 partidos');
    COMMIT;
END;
/

-- === SESIÓN RECEPTORA ===
DECLARE
    v_mensaje VARCHAR2(1800);
    v_estado  INTEGER;
BEGIN
    DBMS_ALERT.REGISTER('NUEVA_JORNADA');

    -- Esperar máximo 60 segundos (0=infinito)
    DBMS_ALERT.WAITONE('NUEVA_JORNADA', v_mensaje, v_estado, 60);

    IF v_estado = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Alerta recibida: ' || v_mensaje);
    ELSE
        DBMS_OUTPUT.PUT_LINE('Timeout — sin alerta en 60 segundos');
    END IF;

    DBMS_ALERT.REMOVE('NUEVA_JORNADA');
END;
/</code></pre>

      <h3>DBMS_PIPE — tuberías bidireccionales</h3>
      <p>Las pipes son canales de comunicación en memoria compartida. No requieren COMMIT.
      Más rápidas que ALERT para mensajes frecuentes.</p>
      <pre><code>-- === PROCESO PRODUCTOR ===
DECLARE
    v_status INTEGER;
BEGIN
    -- Empaquetar mensaje en la pipe
    DBMS_PIPE.PACK_MESSAGE('ITM_RAPTORS');  -- campo 1
    DBMS_PIPE.PACK_MESSAGE(85);             -- campo 2 (puntos)
    DBMS_PIPE.PACK_MESSAGE(SYSDATE);        -- campo 3 (fecha)

    -- Enviar a la pipe 'RESULTADOS' (timeout 10s)
    v_status := DBMS_PIPE.SEND_MESSAGE('RESULTADOS_PIPE', 10);
    IF v_status = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Mensaje enviado');
    END IF;
END;
/

-- === PROCESO CONSUMIDOR ===
DECLARE
    v_status  INTEGER;
    v_equipo  VARCHAR2(40);
    v_puntos  NUMBER;
    v_fecha   DATE;
BEGIN
    -- Esperar mensaje (timeout 30s)
    v_status := DBMS_PIPE.RECEIVE_MESSAGE('RESULTADOS_PIPE', 30);

    IF v_status = 0 THEN
        -- Desempaquetar en el mismo orden
        DBMS_PIPE.UNPACK_MESSAGE(v_equipo);
        DBMS_PIPE.UNPACK_MESSAGE(v_puntos);
        DBMS_PIPE.UNPACK_MESSAGE(v_fecha);
        DBMS_OUTPUT.PUT_LINE(v_equipo || ': ' || v_puntos || ' pts — ' || v_fecha);
    ELSE
        DBMS_OUTPUT.PUT_LINE('Timeout sin mensaje');
    END IF;
END;
/</code></pre>

      <h3>Comparativa ALERT vs PIPE</h3>
      <table class="teoria-tabla">
        <tr><th>Característica</th><th>DBMS_ALERT</th><th>DBMS_PIPE</th></tr>
        <tr><td>Requiere COMMIT</td><td>✅ Sí</td><td>❌ No</td></tr>
        <tr><td>Persistencia</td><td>Hasta ser leída</td><td>En memoria (volátil)</td></tr>
        <tr><td>Dirección</td><td>Broadcast</td><td>Punto a punto</td></tr>
        <tr><td>Mejor para</td><td>Notificaciones de negocio</td><td>Coordinación de procesos</td></tr>
      </table>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Sistema de notificación de resultados con DBMS_ALERT</strong><br>
          Crea el procedimiento <code>publicar_resultado</code> que:
          <ol>
            <li>Reciba <code>p_jornada NUMBER</code>, <code>p_local VARCHAR2</code>,
            <code>p_visitante VARCHAR2</code>, <code>p_pts_l NUMBER</code>, <code>p_pts_v NUMBER</code></li>
            <li>Registre la alerta <code>'RESULTADO_JORNADA'</code></li>
            <li>Construya un mensaje: <code>'J[jornada]: local pts_l - pts_v visitante'</code></li>
            <li>Señale la alerta con <code>DBMS_ALERT.SIGNAL</code></li>
            <li>Haga COMMIT</li>
          </ol>
          Luego crea el bloque receptor <code>escuchar_resultado</code> que espere
          la alerta 30 segundos y muestre el mensaje o un timeout.
        `,
        codigoInicial: `-- Publicador
CREATE OR REPLACE PROCEDURE publicar_resultado (
    p_jornada  NUMBER,
    p_local    VARCHAR2,
    p_visitante VARCHAR2,
    p_pts_l    NUMBER,
    p_pts_v    NUMBER
) AS
    v_msg VARCHAR2(200);
BEGIN
    DBMS_ALERT.REGISTER('RESULTADO_JORNADA');
    v_msg := 'J' || p_jornada || ': ' || -- completa el mensaje
    DBMS_ALERT.SIGNAL('RESULTADO_JORNADA', v_msg);
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Alerta enviada: ' || v_msg);
END;
/

-- Receptor (bloque anónimo)
DECLARE
    v_msg    VARCHAR2(1800);
    v_estado INTEGER;
BEGIN
    DBMS_ALERT.REGISTER('RESULTADO_JORNADA');
    -- Esperar 30 segundos
    DBMS_ALERT.WAITONE(-- completa);

    IF -- estado OK THEN
        DBMS_OUTPUT.PUT_LINE('Resultado: ' || v_msg);
    ELSE
        DBMS_OUTPUT.PUT_LINE('Sin resultado en 30 segundos');
    END IF;
    DBMS_ALERT.REMOVE('RESULTADO_JORNADA');
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE publicar_resultado (
    p_jornada   NUMBER,
    p_local     VARCHAR2,
    p_visitante VARCHAR2,
    p_pts_l     NUMBER,
    p_pts_v     NUMBER
) AS
    v_msg VARCHAR2(200);
BEGIN
    DBMS_ALERT.REGISTER('RESULTADO_JORNADA');
    v_msg := 'J' || p_jornada || ': '
          || p_local || ' ' || p_pts_l
          || ' - ' || p_pts_v || ' ' || p_visitante;
    DBMS_ALERT.SIGNAL('RESULTADO_JORNADA', v_msg);
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Alerta enviada: ' || v_msg);
END;
/

DECLARE
    v_msg    VARCHAR2(1800);
    v_estado INTEGER;
BEGIN
    DBMS_ALERT.REGISTER('RESULTADO_JORNADA');
    DBMS_ALERT.WAITONE('RESULTADO_JORNADA', v_msg, v_estado, 30);
    IF v_estado = 0 THEN
        DBMS_OUTPUT.PUT_LINE('Resultado recibido: ' || v_msg);
    ELSE
        DBMS_OUTPUT.PUT_LINE('Sin resultado en 30 segundos (timeout)');
    END IF;
    DBMS_ALERT.REMOVE('RESULTADO_JORNADA');
END;
/`,
        pista: 'DBMS_ALERT.SIGNAL(nombre_alerta, mensaje) + COMMIT envía la alerta. WAITONE(alerta, v_msg, v_estado, timeout) la recibe. v_estado=0 significa alerta recibida, 1=timeout.',
        validacion: { keywords: ['DBMS_ALERT','REGISTER','SIGNAL','WAITONE','COMMIT','REMOVE'], minLength: 260 }
      }
    ]
  },

  // ── 3.25 Proyecto Final 100% ────────────────────────────────
  {
    id: '3.25', bloque: 3, tipo: 'plsql',
    titulo: 'Proyecto 100% — Sistema Oracle Completo ITM Raptors',
    icono: '🏆',
    teoria: `
      <h2>🏆 3.25 — Proyecto Final: Sistema Oracle Completo</h2>
      <p>El proyecto definitivo que integra <strong>todo lo aprendido</strong>
      en los tres bloques. Has llegado al nivel de
      <strong>Oracle PL/SQL Developer experto</strong>.</p>

      <div class="teoria-box teoria-naranja">
        <strong>Lo que dominas tras completar este curso:</strong>
        51 + 17 = <strong>68 lecciones</strong>, cobertura completa de Oracle SQL y PL/SQL
        desde SELECT básico hasta arquitectura en capas con ACCESSIBLE BY, cifrado,
        pipelined functions, flashback, XMLType, DBMS_ALERT y compilación condicional.
      </div>

      <h3>Checklist de maestría</h3>
      <table class="teoria-tabla">
        <tr><th>Área</th><th>Temas clave dominados</th></tr>
        <tr><td>🔵 SQL</td><td>SELECT avanzado, JOINs, Window Functions, DML, DDL, Vistas, Índices</td></tr>
        <tr><td>🟠 PL/SQL Base</td><td>Bloques, variables, cursores, excepciones, subprogramas, paquetes, triggers</td></tr>
        <tr><td>🟡 PL/SQL Medio</td><td>Colecciones, BULK, SQL dinámico, RECORD, PRAGMA, REF CURSOR</td></tr>
        <tr><td>🔴 PL/SQL Avanzado</td><td>OOP, Compound Triggers, LOBs, Scheduler, Seguridad, JSON, Catálogo</td></tr>
        <tr><td>💎 PL/SQL Expert</td><td>UTL_FILE, Pipelined, DETERMINISTIC, UTL_HTTP/MAIL, Flashback, WITH FUNCTION, Herencia, DBMS_CRYPTO, Compilación Condicional, ACCESSIBLE BY, XML, DBMS_ALERT, MERGE, FOR UPDATE, FORALL SAVE</td></tr>
      </table>

      <h3>Arquitectura de referencia — Sistema ITM Raptors</h3>
      <pre><code>┌─────────────────────────────────────────────────────┐
│                  CLIENTE / APP                       │
│         (Java, Python, PHP, APEX...)                 │
└───────────────────────┬─────────────────────────────┘
                        │ Llama solo a pkg_api
┌───────────────────────▼─────────────────────────────┐
│   pkg_api_raptors (ACCESO PÚBLICO)                   │
│   • get_plantilla()  • registrar_resultado()         │
│   • fichar_jugador() • generar_informe()             │
└──────────────┬────────────────────────┬─────────────┘
               │ ACCESSIBLE BY          │
┌──────────────▼──────────┐  ┌─────────▼─────────────┐
│ pkg_servicios            │  │ pkg_notificaciones     │
│ • validar()              │  │ • alertar_resultado()  │
│ • calcular_rating()      │  │ • email_informe()      │
│ • pipelined stats        │  │ (UTL_MAIL+DBMS_ALERT)  │
└──────────────┬──────────┘  └────────────────────────┘
               │ ACCESSIBLE BY
┌──────────────▼──────────────────────────────────────┐
│ pkg_datos (SOLO accesible desde pkg_servicios)       │
│ • DML con RETURNING INTO y MERGE                     │
│ • Flashback para auditoría                           │
│ • Cursores FOR UPDATE + WHERE CURRENT OF             │
│ • BULK con SAVE EXCEPTIONS                           │
│ • CLOB/XML para documentos                           │
└─────────────────────────────────────────────────────┘</code></pre>

      <h3>Puntos de integración avanzada</h3>
      <pre><code>-- Función pipelined para stats de API
CREATE OR REPLACE FUNCTION api_stats_tiempo_real
RETURN t_stat_tab PIPELINED
ACCESSIBLE BY (PACKAGE pkg_api_raptors)
PARALLEL_ENABLE AS
BEGIN
    FOR r IN (SELECT ...) LOOP
        PIPE ROW(t_stat_row(...));
    END LOOP;
    RETURN;
END;

-- Job que genera y envía informe cifrado por email
DBMS_SCHEDULER.CREATE_JOB(
    job_name   => 'JOB_INFORME_SEMANAL',
    job_type   => 'STORED_PROCEDURE',
    job_action => 'PKG_API_RAPTORS.ENVIAR_INFORME_SEMANAL',
    repeat_interval => 'FREQ=WEEKLY; BYDAY=MON; BYHOUR=7'
);</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Reto integrador — Pipeline completo</strong><br>
          Implementa el procedimiento <code>pipeline_jornada_completa</code> que
          integre al menos 6 tecnologías distintas aprendidas en el curso:<br>
          1. <strong>MERGE</strong>: actualiza o inserta en <code>partidos</code><br>
          2. <strong>RETURNING INTO BULK COLLECT</strong>: recoge IDs afectados<br>
          3. <strong>FORALL SAVE EXCEPTIONS</strong>: actualiza estadísticas en bulk<br>
          4. <strong>CLOB/TO_CLOB</strong>: genera informe de texto<br>
          5. <strong>DBMS_ALERT.SIGNAL</strong>: notifica que la jornada está lista<br>
          6. <strong>EXCEPTION con log_error + ROLLBACK</strong>: manejo robusto<br>
          No existe solución única: se evalúa que estén presentes las 6 tecnologías correctamente integradas.
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE pipeline_jornada_completa (
    p_jornada   IN NUMBER,
    p_local_id  IN NUMBER,
    p_visit_id  IN NUMBER,
    p_pts_l     IN NUMBER,
    p_pts_v     IN NUMBER
) AS
    TYPE t_ids IS TABLE OF NUMBER;
    v_ids      t_ids;
    v_informe  VARCHAR2(4000);
    e_bulk     EXCEPTION;
    PRAGMA     EXCEPTION_INIT(e_bulk, -24381);
BEGIN
    -- 1. MERGE del resultado

    -- 2. RETURNING INTO BULK COLLECT (simula: recoge jugadores activos)

    -- 3. FORALL SAVE EXCEPTIONS (actualiza algo en bulk)

    -- 4. Generar CLOB con TO_CLOB

    -- 5. Notificar con DBMS_ALERT.SIGNAL + COMMIT

    DBMS_OUTPUT.PUT_LINE('Jornada ' || p_jornada || ' procesada');
EXCEPTION
    WHEN OTHERS THEN
        -- 6. log_error + ROLLBACK
        NULL;
END pipeline_jornada_completa;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE pipeline_jornada_completa (
    p_jornada  IN NUMBER,
    p_local_id IN NUMBER,
    p_visit_id IN NUMBER,
    p_pts_l    IN NUMBER,
    p_pts_v    IN NUMBER
) AS
    TYPE t_ids IS TABLE OF NUMBER;
    v_ids       t_ids;
    v_informe   VARCHAR2(4000);
    v_pts_arr   t_ids := t_ids(p_pts_l, p_pts_v);
    v_stat_ids  t_ids := t_ids(1, 2);  -- IDs de estadísticas a actualizar
    e_bulk      EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_bulk, -24381);
BEGIN
    -- 1. MERGE: insertar o actualizar el partido
    MERGE INTO partidos dst
    USING (SELECT p_jornada AS jorn, p_local_id AS lid,
                  p_visit_id AS vid, p_pts_l AS pl, p_pts_v AS pv
           FROM DUAL) src
    ON (dst.equipo_local_id = src.lid AND dst.equipo_visitante_id = src.vid
        AND TRUNC(dst.fecha) = TRUNC(SYSDATE))
    WHEN MATCHED THEN
        UPDATE SET dst.puntos_local = src.pl, dst.puntos_visitante = src.pv
    WHEN NOT MATCHED THEN
        INSERT (equipo_local_id, equipo_visitante_id, puntos_local,
                puntos_visitante, fecha)
        VALUES (src.lid, src.vid, src.pl, src.pv, SYSDATE);

    -- 2. RETURNING INTO BULK COLLECT
    UPDATE jugadores SET puntos_por_partido = ROUND(puntos_por_partido * 1.01, 1)
    WHERE  equipo_id IN (p_local_id, p_visit_id)
    RETURNING jugador_id BULK COLLECT INTO v_ids;

    -- 3. FORALL SAVE EXCEPTIONS
    FORALL i IN v_stat_ids.FIRST..v_stat_ids.LAST SAVE EXCEPTIONS
        UPDATE estadisticas SET puntos = puntos + 1
        WHERE  estadistica_id = v_stat_ids(i);

    -- 4. Generar informe con TO_CLOB
    v_informe := 'JORNADA ' || p_jornada || ' — ' || TO_CHAR(SYSDATE,'DD/MM/YYYY')
              || CHR(10) || 'Resultado: ' || p_local_id || ' ' || p_pts_l
              || ' - ' || p_pts_v || ' ' || p_visit_id
              || CHR(10) || 'Jugadores actualizados: ' || v_ids.COUNT;

    INSERT INTO informes_temporada (temporada, titulo, contenido)
    VALUES ('2024-25', 'Jornada ' || p_jornada, TO_CLOB(v_informe));

    -- 5. Notificar + COMMIT
    DBMS_ALERT.SIGNAL('JORNADA_COMPLETADA', 'Jornada ' || p_jornada || ' OK');
    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Jornada ' || p_jornada || ' procesada. Jugadores: ' || v_ids.COUNT);

EXCEPTION
    WHEN e_bulk THEN
        FOR i IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE('Bulk error índice '
                || SQL%BULK_EXCEPTIONS(i).ERROR_INDEX);
        END LOOP;
        log_error('PIPELINE_JORNADA/' || p_jornada);
        COMMIT;  -- Guarda lo que funcionó + el log
    WHEN OTHERS THEN
        log_error('PIPELINE_JORNADA/' || p_jornada);
        ROLLBACK;
        RAISE;
END pipeline_jornada_completa;
/`,
        pista: 'Combina MERGE → RETURNING BULK COLLECT → FORALL SAVE EXCEPTIONS → TO_CLOB INSERT → DBMS_ALERT.SIGNAL + COMMIT → EXCEPTION con log_error. Cada sección aplica una tecnología diferente.',
        validacion: { keywords: ['MERGE','RETURNING','BULK COLLECT','FORALL','SAVE EXCEPTIONS','TO_CLOB','DBMS_ALERT','SIGNAL','log_error','ROLLBACK'], minLength: 600 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Paquete maestro con arquitectura completa</strong><br>
          Diseña la especificación del paquete <code>pkg_itm_master_v2</code>
          usando <strong>todas las características avanzadas</strong>:<br>
          1. <code>ACCESSIBLE BY</code>: solo accesible desde <code>pkg_api_raptors</code><br>
          2. Al menos 3 subtipos (<code>SUBTYPE</code>) propios del dominio<br>
          3. Un tipo <code>RECORD</code> de respuesta estándar<br>
          4. Función <code>stats_pipe RETURN SYS_REFCURSOR</code><br>
          5. Procedimiento <code>procesar_resultado</code> con parámetro OUT t_respuesta<br>
          6. Función <code>get_nombre_eq(id NUMBER) RETURN VARCHAR2 RESULT_CACHE</code><br>
          Crea solo la especificación (PACKAGE sin BODY), bien comentada.
        `,
        codigoInicial: `CREATE OR REPLACE PACKAGE pkg_itm_master_v2
-- Restricción de acceso aquí
AS
    -- Subtipos del dominio

    -- Tipo respuesta estándar

    -- Funciones y procedimientos

END pkg_itm_master_v2;
/`,
        solucion: `CREATE OR REPLACE PACKAGE pkg_itm_master_v2
ACCESSIBLE BY (PACKAGE pkg_api_raptors)
AS
    -- ── Subtipos del dominio ────────────────────────────────
    SUBTYPE t_nombre_j   IS jugadores.nombre%TYPE;
    SUBTYPE t_dorsal_j   IS jugadores.dorsal%TYPE   NOT NULL;
    SUBTYPE t_puntos_j   IS NUMBER(5,1);
    SUBTYPE t_temporada  IS VARCHAR2(7);

    -- ── Tipo respuesta estándar ─────────────────────────────
    TYPE t_respuesta IS RECORD (
        ok      BOOLEAN       := TRUE,
        msg     VARCHAR2(500) := 'OK',
        codigo  NUMBER        := 0
    );

    -- ── API ─────────────────────────────────────────────────

    -- Nombre del equipo (cacheado entre sesiones)
    FUNCTION  get_nombre_eq (p_id NUMBER) RETURN VARCHAR2 RESULT_CACHE;

    -- Estadísticas en streaming
    FUNCTION  stats_pipe    (p_equipo NUMBER) RETURN SYS_REFCURSOR;

    -- Registrar resultado con respuesta estructurada
    PROCEDURE procesar_resultado (
        p_local_id  IN  NUMBER,
        p_visit_id  IN  NUMBER,
        p_pts_l     IN  NUMBER,
        p_pts_v     IN  NUMBER,
        p_res       OUT t_respuesta
    );

    -- Generar informe de temporada
    PROCEDURE generar_informe (
        p_temporada IN  t_temporada,
        p_res       OUT t_respuesta
    );

END pkg_itm_master_v2;
/`,
        pista: 'ACCESSIBLE BY va entre el nombre del paquete y el AS. RESULT_CACHE va en la declaración de la función en la especificación. Los SUBTYPE y TYPE deben ir antes de los subprogramas.',
        validacion: { keywords: ['ACCESSIBLE BY','SUBTYPE','%TYPE','TYPE t_respuesta IS RECORD','RESULT_CACHE','SYS_REFCURSOR','OUT t_respuesta'], minLength: 350 }
      }
    ]
  }

  // ── 3.26 Optimización y Tuning — EXPLAIN PLAN, DBMS_STATS, Hints ────
  {
    id: '3.26', bloque: 3, tipo: 'plsql',
    titulo: 'Optimización y Tuning — Planes de ejecución y DBMS_STATS',
    icono: '⚡',
    teoria: `
      <h2>⚡ 3.26 — Optimización y Tuning en Oracle</h2>
      <p>El código PL/SQL puede ser correcto y aun así devastadoramente lento.
      Esta lección cubre las herramientas clave para medir, entender y mejorar
      el rendimiento en Oracle.</p>

      <h3>1 — EXPLAIN PLAN y DBMS_XPLAN</h3>
      <pre><code>-- Obtener el plan de ejecución de una consulta
EXPLAIN PLAN FOR
  SELECT j.nombre, e.nombre_equipo, j.puntos_por_partido
  FROM   jugadores j
  JOIN   equipos   e ON j.equipo_id = e.equipo_id
  WHERE  j.puntos_por_partido > 20
  ORDER  BY j.puntos_por_partido DESC;

-- Mostrar el plan en formato legible
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);

-- Con formato completo (muestra costes y cardinalidades estimadas)
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY(FORMAT=>'ALL'));</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>Qué buscar en el plan:</strong>
        <ul style="margin:.4rem 0 0 1rem;font-size:.85rem">
          <li><code>FULL TABLE SCAN</code> — costoso, ¿falta un índice?</li>
          <li><code>INDEX RANGE SCAN</code> — buen signo, usa índice</li>
          <li><code>HASH JOIN</code> vs <code>NESTED LOOPS</code> — depende del volumen</li>
          <li><code>SORT (ORDER BY)</code> — puede forzarse con índice de cobertura</li>
        </ul>
      </div>

      <h3>2 — DBMS_STATS — Estadísticas del optimizador</h3>
      <p>El optimizador Cost-Based de Oracle basa sus decisiones en estadísticas.
      Si están desactualizadas, el plan puede ser subóptimo.</p>
      <pre><code>-- Recopilar estadísticas de una tabla
BEGIN
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname   => USER,
        tabname   => 'JUGADORES',
        cascade   => TRUE,   -- incluye índices
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE
    );
END;
/

-- Ver estadísticas actuales
SELECT table_name, num_rows, last_analyzed, blocks
FROM   user_tables
WHERE  table_name IN ('JUGADORES','EQUIPOS','PARTIDOS');

-- Estadísticas de columnas clave
SELECT column_name, num_distinct, density, num_nulls, last_analyzed
FROM   user_tab_columns
WHERE  table_name = 'JUGADORES';</code></pre>

      <h3>3 — Optimizer Hints (pistas al optimizador)</h3>
      <pre><code>-- Forzar uso de índice
SELECT /*+ INDEX(j IDX_JUG_EQUIPO) */
       j.nombre, j.puntos_por_partido
FROM   jugadores j
WHERE  j.equipo_id = 1;

-- Forzar FULL TABLE SCAN (útil cuando se lee toda la tabla)
SELECT /*+ FULL(j) */ *
FROM   jugadores j;

-- Hints de join
SELECT /*+ USE_HASH(j e) */ j.nombre, e.nombre_equipo
FROM   jugadores j JOIN equipos e ON j.equipo_id = e.equipo_id;

-- Parallel query (análisis masivos)
SELECT /*+ PARALLEL(p, 4) */ COUNT(*), AVG(puntos_local)
FROM   partidos p;</code></pre>

      <div class="teoria-box teoria-naranja">
        <strong>Regla de oro:</strong> Los hints son un último recurso.
        Primero asegúrate de que las <em>estadísticas están actualizadas</em>
        y los <em>índices existen</em>. Solo si el optimizador aún toma
        decisiones malas, usa hints.
      </div>

      <h3>4 — Índices útiles para PL/SQL</h3>
      <pre><code>-- Índice B-tree estándar (columnas en WHERE/JOIN)
CREATE INDEX idx_jug_equipo   ON jugadores(equipo_id);
CREATE INDEX idx_jug_puntos   ON jugadores(puntos_por_partido);

-- Índice compuesto (orden importa: primero la más selectiva)
CREATE INDEX idx_jug_eq_pos   ON jugadores(equipo_id, posicion);

-- Índice de función (columna transformada)
CREATE INDEX idx_jug_nombre_up ON jugadores(UPPER(nombre));

-- Índice UNIQUE (sustituye al constraint o lo complementa)
CREATE UNIQUE INDEX idx_jugadores_dorsal_eq
    ON jugadores(equipo_id, dorsal);

-- Ver índices existentes
SELECT index_name, index_type, status, uniqueness
FROM   user_indexes
WHERE  table_name = 'JUGADORES';</code></pre>

      <h3>5 — DBMS_PROFILER y DBMS_HPROF — Profiling de PL/SQL</h3>
      <pre><code>-- DBMS_PROFILER (profiler clásico, línea a línea)
BEGIN DBMS_PROFILER.START_PROFILER('TEST_PROC'); END;
/
BEGIN mi_procedimiento_pesado(); END;
/
BEGIN DBMS_PROFILER.STOP_PROFILER; END;
/

-- Ver resultados en PLSQL_PROFILER_DATA
SELECT u.unit_name, d.line#, d.total_time, d.total_occur
FROM   plsql_profiler_units u
JOIN   plsql_profiler_data  d ON d.runid = u.runid
                              AND d.unit_number = u.unit_number
WHERE  d.total_time > 0
ORDER  BY d.total_time DESC
FETCH FIRST 10 ROWS ONLY;</code></pre>

      <h3>6 — Checklist de puesta en producción</h3>
      <div class="teoria-box" style="background:rgba(16,185,129,.08);border-color:var(--success)">
        <strong>✅ Antes de subir código a producción Oracle:</strong>
        <ol style="margin:.5rem 0 0 1.1rem;font-size:.84rem;line-height:1.7">
          <li>EXPLAIN PLAN de todas las consultas principales</li>
          <li>DBMS_STATS actualizado en tablas involucradas</li>
          <li>Índices creados en columnas de JOIN y WHERE frecuentes</li>
          <li>BULK COLLECT + FORALL en loops que tocan &gt;100 filas</li>
          <li>RESULT_CACHE en funciones deterministas llamadas con frecuencia</li>
          <li>Manejo de excepciones en todos los bloques PL/SQL</li>
          <li>Tablas y paquetes compilados sin errores (<code>SHOW ERRORS</code>)</li>
          <li>Pruebas con volumen real (no solo 10 filas de dev)</li>
        </ol>
      </div>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: `
          <strong>Análisis del plan de ejecución</strong><br>
          Escribe el bloque PL/SQL que:
          <ol>
            <li>Use <code>EXPLAIN PLAN FOR</code> para la consulta:
              <code>SELECT nombre, puntos_por_partido FROM jugadores WHERE equipo_id = 1 AND puntos_por_partido &gt; 15</code>
            </li>
            <li>Muestre el plan con <code>DBMS_XPLAN.DISPLAY</code> en un cursor FOR</li>
            <li>Use <code>DBMS_OUTPUT.PUT_LINE</code> para imprimir cada línea del plan</li>
          </ol>
        `,
        codigoInicial: `-- 1. Capturar el plan
EXPLAIN PLAN FOR
    SELECT nombre, puntos_por_partido
    FROM   jugadores
    WHERE  equipo_id = 1
      AND  puntos_por_partido > 15;

-- 2. Leer y mostrar el plan
BEGIN
    FOR r IN (SELECT plan_table_output
              FROM TABLE(  -- completa aquí
              )) LOOP
        -- Mostrar cada línea
    END LOOP;
END;
/`,
        solucion: `-- 1. Capturar el plan
EXPLAIN PLAN FOR
    SELECT nombre, puntos_por_partido
    FROM   jugadores
    WHERE  equipo_id = 1
      AND  puntos_por_partido > 15;

-- 2. Leer y mostrar el plan
BEGIN
    FOR r IN (SELECT plan_table_output
              FROM TABLE(DBMS_XPLAN.DISPLAY)
             ) LOOP
        DBMS_OUTPUT.PUT_LINE(r.plan_table_output);
    END LOOP;
END;
/`,
        pista: 'DBMS_XPLAN.DISPLAY devuelve una tabla de filas con columna PLAN_TABLE_OUTPUT. Úsala en el FROM con TABLE(...). El FOR del cursor itera cada línea del plan.',
        validacion: { keywords: ['EXPLAIN PLAN','DBMS_XPLAN.DISPLAY','DBMS_OUTPUT.PUT_LINE'], minLength: 150 }
      },
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Recopilar estadísticas y crear índices</strong><br>
          Escribe un procedimiento <code>optimizar_tabla_jugadores</code> que:
          <ol>
            <li>Cree (si no existe) el índice <code>idx_jug_eq_pos</code> sobre <code>jugadores(equipo_id, posicion)</code> — captura la excepción si ya existe</li>
            <li>Llame a <code>DBMS_STATS.GATHER_TABLE_STATS</code> para la tabla <code>JUGADORES</code> con <code>cascade => TRUE</code></li>
            <li>Muestre el número de filas actualizadas con un SELECT sobre <code>user_tables</code></li>
          </ol>
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE optimizar_tabla_jugadores AS
    v_rows  NUMBER;
BEGIN
    -- 1. Crear índice (ignorar si ya existe)
    BEGIN
        EXECUTE IMMEDIATE
            'CREATE INDEX idx_jug_eq_pos ON jugadores(equipo_id, posicion)';
        DBMS_OUTPUT.PUT_LINE('Índice creado');
    EXCEPTION
        WHEN OTHERS THEN
            DBMS_OUTPUT.PUT_LINE('Índice ya existía o error: ' || SQLERRM);
    END;

    -- 2. Actualizar estadísticas
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname  => USER,
        tabname  => 'JUGADORES',
        -- añade cascade => TRUE y estimate_percent automático
    );

    -- 3. Mostrar num_rows actualizado
    SELECT num_rows INTO v_rows
    FROM   user_tables
    WHERE  table_name = 'JUGADORES';

    DBMS_OUTPUT.PUT_LINE('Estadísticas OK — num_rows: ' || v_rows);
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE optimizar_tabla_jugadores AS
    v_rows  NUMBER;
BEGIN
    -- 1. Crear índice (ignorar si ya existe)
    BEGIN
        EXECUTE IMMEDIATE
            'CREATE INDEX idx_jug_eq_pos ON jugadores(equipo_id, posicion)';
        DBMS_OUTPUT.PUT_LINE('Índice creado correctamente');
    EXCEPTION
        WHEN OTHERS THEN
            DBMS_OUTPUT.PUT_LINE('Índice ya existía o error: ' || SQLERRM);
    END;

    -- 2. Actualizar estadísticas
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname          => USER,
        tabname          => 'JUGADORES',
        cascade          => TRUE,
        estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE
    );

    -- 3. Mostrar num_rows actualizado
    SELECT num_rows INTO v_rows
    FROM   user_tables
    WHERE  table_name = 'JUGADORES';

    DBMS_OUTPUT.PUT_LINE('Estadísticas OK — num_rows: ' || v_rows);
END;
/`,
        pista: 'En DBMS_STATS.GATHER_TABLE_STATS añade los parámetros cascade => TRUE y estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE. La excepción WHEN OTHERS captura el caso en que el índice ya existe.',
        validacion: { keywords: ['DBMS_STATS.GATHER_TABLE_STATS','cascade','EXECUTE IMMEDIATE','CREATE INDEX','WHEN OTHERS'], minLength: 250 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Auditoría de rendimiento completa</strong><br>
          Crea el procedimiento <code>auditoria_rendimiento</code> que implemente
          el checklist de producción Oracle:
          <ol>
            <li>Captura el plan de la consulta más costosa de jugadores (la que agrupa por equipo con AVG y COUNT)</li>
            <li>Recopila estadísticas de <strong>las 3 tablas principales</strong>: JUGADORES, EQUIPOS, PARTIDOS</li>
            <li>Crea índices de función <code>idx_jug_nombre_upper</code> en <code>UPPER(nombre)</code> de JUGADORES y <code>idx_eq_nombre_upper</code> en <code>UPPER(nombre_equipo)</code> de EQUIPOS, ambos con EXECUTE IMMEDIATE y manejando la excepción si ya existen</li>
            <li>Genera un informe de resumen mostrando: tabla, num_rows y last_analyzed para las 3 tablas</li>
            <li>Finaliza con el mensaje: <code>'Auditoría completada — sistema listo para producción'</code></li>
          </ol>
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE auditoria_rendimiento AS

    PROCEDURE crear_indice(p_ddl VARCHAR2) IS
    BEGIN
        EXECUTE IMMEDIATE p_ddl;
    EXCEPTION WHEN OTHERS THEN NULL; -- ya existe
    END;

    PROCEDURE stats_tabla(p_tabla VARCHAR2) IS
    BEGIN
        DBMS_STATS.GATHER_TABLE_STATS(
            ownname => USER, tabname => p_tabla,
            cascade => TRUE,
            estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE
        );
    END;

BEGIN
    -- 1. Plan de la consulta de análisis
    EXPLAIN PLAN FOR
        SELECT equipo_id, COUNT(*) AS jugadores, ROUND(AVG(puntos_por_partido),2) AS avg_pts
        FROM jugadores GROUP BY equipo_id ORDER BY avg_pts DESC;

    -- 2. Estadísticas de las 3 tablas
    -- (llama stats_tabla para cada una)

    -- 3. Índices de función
    -- (usa crear_indice)

    -- 4. Informe de resumen
    FOR r IN (SELECT table_name, num_rows, TO_CHAR(last_analyzed,'DD/MM/YYYY HH24:MI') AS analizado
              FROM user_tables
              WHERE table_name IN ('JUGADORES','EQUIPOS','PARTIDOS')
              ORDER BY table_name) LOOP
        -- Mostrar línea del informe
        NULL;
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('Auditoría completada — sistema listo para producción');
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE auditoria_rendimiento AS

    PROCEDURE crear_indice(p_ddl VARCHAR2) IS
    BEGIN
        EXECUTE IMMEDIATE p_ddl;
        DBMS_OUTPUT.PUT_LINE('Índice creado: ' || SUBSTR(p_ddl,1,60));
    EXCEPTION WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('Índice ya existente o error (ignorado)');
    END;

    PROCEDURE stats_tabla(p_tabla VARCHAR2) IS
    BEGIN
        DBMS_STATS.GATHER_TABLE_STATS(
            ownname          => USER,
            tabname          => p_tabla,
            cascade          => TRUE,
            estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE
        );
        DBMS_OUTPUT.PUT_LINE('Stats OK: ' || p_tabla);
    END;

BEGIN
    -- 1. Plan de la consulta de análisis
    EXPLAIN PLAN FOR
        SELECT equipo_id, COUNT(*) AS jugadores,
               ROUND(AVG(puntos_por_partido),2) AS avg_pts
        FROM   jugadores
        GROUP  BY equipo_id
        ORDER  BY avg_pts DESC;

    DBMS_OUTPUT.PUT_LINE('── Plan capturado (ver DBMS_XPLAN.DISPLAY) ──');

    -- 2. Estadísticas de las 3 tablas principales
    stats_tabla('JUGADORES');
    stats_tabla('EQUIPOS');
    stats_tabla('PARTIDOS');

    -- 3. Índices de función
    crear_indice(
        'CREATE INDEX idx_jug_nombre_upper ON jugadores(UPPER(nombre))'
    );
    crear_indice(
        'CREATE INDEX idx_eq_nombre_upper ON equipos(UPPER(nombre_equipo))'
    );

    -- 4. Informe de resumen
    DBMS_OUTPUT.PUT_LINE(CHR(10) || '── Resumen de estadísticas ──────────────');
    FOR r IN (
        SELECT table_name,
               NVL(TO_CHAR(num_rows),'N/A')                         AS filas,
               NVL(TO_CHAR(last_analyzed,'DD/MM/YYYY HH24:MI'),'—') AS analizado
        FROM   user_tables
        WHERE  table_name IN ('JUGADORES','EQUIPOS','PARTIDOS')
        ORDER  BY table_name
    ) LOOP
        DBMS_OUTPUT.PUT_LINE(
            RPAD(r.table_name,12) || ' | filas: ' ||
            RPAD(r.filas,8)       || ' | analizado: ' || r.analizado
        );
    END LOOP;

    DBMS_OUTPUT.PUT_LINE(CHR(10) ||
        'Auditoría completada — sistema listo para producción');
END;
/`,
        pista: 'Define los procedimientos auxiliares crear_indice y stats_tabla al inicio del bloque DECLARE. Llama stats_tabla tres veces con los nombres en mayúsculas. Para los índices de función la sintaxis es CREATE INDEX nombre ON tabla(UPPER(columna)).',
        validacion: { keywords: ['EXPLAIN PLAN','DBMS_STATS.GATHER_TABLE_STATS','EXECUTE IMMEDIATE','UPPER','RPAD','last_analyzed','Auditoría completada'], minLength: 500 }
      }
    ]
  }

];

// ── Añadir al CURRICULUM global ───────────────────────────────
CURRICULUM.push(...LECCIONES_B3_EXTRA);
