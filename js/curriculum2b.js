// ============================================================
// ITM Raptors Academy — curriculum2b.js
// Bloque 2 — Lecciones que faltaban para cobertura completa
// Se carga DESPUÉS de curriculum2.js
// ============================================================
'use strict';

const LECCIONES_B2_EXTRA = [

  // ── 2.20 RETURNING INTO y MERGE ────────────────────────────
  {
    id: '2.20', bloque: 2, tipo: 'plsql',
    titulo: 'RETURNING INTO y MERGE (UPSERT)',
    icono: '↩️',
    teoria: `
      <h2>↩️ 2.20 — RETURNING INTO y MERGE</h2>

      <h3>RETURNING INTO — recuperar lo que acaba de cambiar</h3>
      <p>Permite obtener el valor de una columna <strong>después</strong> de un
      INSERT, UPDATE o DELETE sin necesidad de un SELECT adicional.</p>

      <pre><code>-- Recuperar el ID generado al insertar
DECLARE
    v_id  jugadores.jugador_id%TYPE;
    v_pts jugadores.puntos_por_partido%TYPE;
BEGIN
    INSERT INTO jugadores (nombre, dorsal, posicion, equipo_id)
    VALUES ('Nuevo Fichaje', 99, 'Base', 1)
    RETURNING jugador_id, puntos_por_partido
    INTO     v_id, v_pts;

    DBMS_OUTPUT.PUT_LINE('ID asignado: ' || v_id);
    COMMIT;
END;
/

-- RETURNING con UPDATE
DECLARE
    v_puntos_nuevos estadisticas.puntos%TYPE;
BEGIN
    UPDATE estadisticas
    SET    puntos = puntos + 5
    WHERE  estadistica_id = 1
    RETURNING puntos INTO v_puntos_nuevos;

    DBMS_OUTPUT.PUT_LINE('Puntos tras actualización: ' || v_puntos_nuevos);
END;
/

-- RETURNING con DELETE
DECLARE
    v_nombre jugadores.nombre%TYPE;
BEGIN
    DELETE FROM jugadores
    WHERE  jugador_id = 99
    RETURNING nombre INTO v_nombre;

    DBMS_OUTPUT.PUT_LINE('Eliminado: ' || v_nombre);
    COMMIT;
END;
/</code></pre>

      <h3>RETURNING INTO con BULK</h3>
      <pre><code>DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    v_ids t_ids;
BEGIN
    UPDATE estadisticas
    SET    puntos = puntos + 2
    WHERE  jugador_id = 1
    RETURNING estadistica_id BULK COLLECT INTO v_ids;

    DBMS_OUTPUT.PUT_LINE('Actualizadas ' || v_ids.COUNT || ' filas');
END;
/</code></pre>

      <h3>MERGE — el UPSERT de Oracle</h3>
      <p>Realiza un INSERT o UPDATE según exista o no la fila. Es la operación más eficiente para sincronizar tablas.</p>

      <pre><code>-- Sintaxis completa
MERGE INTO destino d
USING origen   o  ON (d.clave = o.clave)
WHEN MATCHED THEN
    UPDATE SET d.col1 = o.col1, d.col2 = o.col2
    [DELETE WHERE d.col3 = 'obsoleto']
WHEN NOT MATCHED THEN
    INSERT (d.clave, d.col1, d.col2)
    VALUES (o.clave, o.col1, o.col2);</code></pre>

      <pre><code>-- Ejemplo real: sincronizar estadísticas desde una tabla staging
MERGE INTO estadisticas dst
USING estadisticas_staging src
ON    (dst.jugador_id = src.jugador_id
   AND dst.partido_id  = src.partido_id)
WHEN MATCHED THEN
    UPDATE SET
        dst.puntos   = src.puntos,
        dst.rebotes  = src.rebotes,
        dst.asistencias = src.asistencias
WHEN NOT MATCHED THEN
    INSERT (jugador_id, partido_id, puntos, rebotes, asistencias)
    VALUES (src.jugador_id, src.partido_id,
            src.puntos, src.rebotes, src.asistencias);

DBMS_OUTPUT.PUT_LINE(SQL%ROWCOUNT || ' filas afectadas');
COMMIT;</code></pre>

      <div class="teoria-box teoria-naranja">
        <strong>Ventaja MERGE vs INSERT+UPDATE por separado:</strong>
        Un solo acceso a la tabla → mucho más rápido en tablas grandes.
        Ideal para cargas nocturnas, sincronización de réplicas y ETL.
      </div>

      <h3>MERGE con cláusula DELETE</h3>
      <pre><code>MERGE INTO jugadores j
USING jugadores_bajas b ON (j.jugador_id = b.jugador_id)
WHEN MATCHED THEN
    UPDATE SET j.activo = 0
    DELETE WHERE b.baja_definitiva = 'S';</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: `
          <strong>RETURNING INTO con INSERT</strong><br>
          Inserta un nuevo jugador en la tabla <code>jugadores</code> con los datos:
          nombre <code>'Test Raptors'</code>, dorsal <code>77</code>,
          posición <code>'Alero'</code>, equipo_id <code>1</code>.<br>
          Usa <code>RETURNING jugador_id INTO v_id</code> para capturar
          el ID generado y mostrarlo con DBMS_OUTPUT.
          Haz ROLLBACK al final para no ensuciar los datos de prueba.
        `,
        codigoInicial: `DECLARE
    v_id jugadores.jugador_id%TYPE;
BEGIN
    INSERT INTO jugadores (nombre, dorsal, posicion, equipo_id)
    VALUES ('Test Raptors', 77, 'Alero', 1)
    RETURNING jugador_id INTO -- completa aquí
    ;

    DBMS_OUTPUT.PUT_LINE('ID generado: ' || -- completa );
    ROLLBACK;
END;
/`,
        solucion: `DECLARE
    v_id jugadores.jugador_id%TYPE;
BEGIN
    INSERT INTO jugadores (nombre, dorsal, posicion, equipo_id)
    VALUES ('Test Raptors', 77, 'Alero', 1)
    RETURNING jugador_id INTO v_id;

    DBMS_OUTPUT.PUT_LINE('ID generado: ' || v_id);
    ROLLBACK;
END;
/`,
        pista: 'La sintaxis es: RETURNING columna INTO variable. Después del INSERT, Oracle habrá asignado el ID y lo tendrás en v_id.',
        validacion: { keywords: ['RETURNING','INTO','DBMS_OUTPUT','ROLLBACK'], minLength: 120 }
      },
      {
        nivel: 'medio',
        instrucciones: `
          <strong>MERGE — sincronizar resultados</strong><br>
          Sincroniza los datos de la tabla <code>partidos</code> con una fuente hipotética.
          Escribe un MERGE que:<br>
          1. Si el partido ya existe (<code>ON partido_id</code>): actualiza
          <code>puntos_local</code> y <code>puntos_visitante</code><br>
          2. Si no existe: inserta una fila nueva con
          <code>partido_id=999</code>, <code>equipo_local_id=1</code>,
          <code>equipo_visitante_id=2</code>, <code>puntos_local=95</code>,
          <code>puntos_visitante=88</code>, <code>fecha=SYSDATE</code><br>
          Usa DUAL o una SELECT literal como fuente (<code>USING (SELECT 999 AS pid, ...) src</code>).
        `,
        codigoInicial: `MERGE INTO partidos dst
USING (SELECT 999           AS pid,
              1             AS loc_id,
              2             AS vis_id,
              95            AS pts_l,
              88            AS pts_v,
              SYSDATE       AS fec
       FROM   DUAL) src
ON    (dst.partido_id = src.pid)
WHEN MATCHED THEN
    UPDATE SET -- completa
WHEN NOT MATCHED THEN
    INSERT -- completa
;
ROLLBACK;`,
        solucion: `MERGE INTO partidos dst
USING (SELECT 999     AS pid,
              1       AS loc_id,
              2       AS vis_id,
              95      AS pts_l,
              88      AS pts_v,
              SYSDATE AS fec
       FROM   DUAL) src
ON    (dst.partido_id = src.pid)
WHEN MATCHED THEN
    UPDATE SET dst.puntos_local      = src.pts_l,
               dst.puntos_visitante  = src.pts_v
WHEN NOT MATCHED THEN
    INSERT (partido_id, equipo_local_id, equipo_visitante_id,
            puntos_local, puntos_visitante, fecha)
    VALUES (src.pid, src.loc_id, src.vis_id,
            src.pts_l, src.pts_v, src.fec);
ROLLBACK;`,
        pista: 'USING con SELECT ... FROM DUAL crea una fila virtual como fuente. ON define la clave de unión. WHEN MATCHED → UPDATE, WHEN NOT MATCHED → INSERT.',
        validacion: { keywords: ['MERGE INTO','USING','ON','WHEN MATCHED','WHEN NOT MATCHED','UPDATE SET','INSERT'], minLength: 250 }
      }
    ]
  },

  // ── 2.21 FOR UPDATE y WHERE CURRENT OF ─────────────────────
  {
    id: '2.21', bloque: 2, tipo: 'plsql',
    titulo: 'FOR UPDATE y WHERE CURRENT OF',
    icono: '🔒',
    teoria: `
      <h2>🔒 2.21 — FOR UPDATE y WHERE CURRENT OF</h2>

      <h3>El problema de actualizar mientras recorres</h3>
      <p>Cuando usas un cursor para recorrer filas y necesitas actualizarlas o borrarlas,
      la forma más segura y eficiente es usar <code>FOR UPDATE</code> + <code>WHERE CURRENT OF</code>.
      Evita tener que usar la clave primaria y garantiza que modificas la fila exacta en el cursor.</p>

      <h3>SELECT FOR UPDATE — bloquear filas</h3>
      <pre><code>-- Bloquea las filas al abrir el cursor
CURSOR c_jugadores IS
    SELECT jugador_id, nombre, puntos_por_partido
    FROM   jugadores
    WHERE  equipo_id = 1
    FOR UPDATE;             -- bloquea las filas seleccionadas

-- Con NOWAIT: no esperar si otra sesión las tiene bloqueadas
CURSOR c_nowait IS
    SELECT jugador_id FROM jugadores
    WHERE  equipo_id = 1
    FOR UPDATE NOWAIT;      -- lanza ORA-00054 si están bloqueadas

-- Con WAIT N: esperar N segundos antes de rendirse
CURSOR c_wait IS
    SELECT jugador_id FROM jugadores
    WHERE  equipo_id = 1
    FOR UPDATE WAIT 5;      -- espera máx 5 segundos</code></pre>

      <h3>WHERE CURRENT OF — modificar la fila apuntada</h3>
      <pre><code>DECLARE
    CURSOR c_actualizar IS
        SELECT jugador_id, puntos_por_partido
        FROM   jugadores
        WHERE  equipo_id = 1
        FOR UPDATE OF puntos_por_partido;  -- opcional: OF columna
BEGIN
    FOR r IN c_actualizar LOOP
        -- Si tiene menos de 10 pts/partido, aplicar bonus
        IF r.puntos_por_partido < 10 THEN
            UPDATE jugadores
            SET    puntos_por_partido = puntos_por_partido * 1.10
            WHERE  CURRENT OF c_actualizar;  -- fila exacta del cursor
        END IF;
    END LOOP;
    COMMIT;
END;
/</code></pre>

      <h3>DELETE con WHERE CURRENT OF</h3>
      <pre><code>DECLARE
    CURSOR c_inactivos IS
        SELECT jugador_id FROM jugadores
        WHERE  activo = 0
        FOR UPDATE;
BEGIN
    FOR r IN c_inactivos LOOP
        DELETE FROM jugadores
        WHERE  CURRENT OF c_inactivos;
    END LOOP;
    COMMIT;
END;
/</code></pre>

      <h3>FOR UPDATE en JOINs — OF columna específica</h3>
      <pre><code>-- Cuando el cursor une varias tablas, indicar qué tabla bloquear
CURSOR c_stats IS
    SELECT j.nombre, es.puntos, es.estadistica_id
    FROM   jugadores j
    JOIN   estadisticas es ON es.jugador_id = j.jugador_id
    WHERE  j.equipo_id = 1
    FOR UPDATE OF es.puntos;   -- solo bloquea filas en estadisticas</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>¿Cuándo usar FOR UPDATE?</strong><br>
        Solo cuando vayas a modificar justo las filas que lees.
        Si solo lees datos, <strong>no lo uses</strong>: bloquear sin razón
        perjudica la concurrencia de la base de datos.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Bonus de rendimiento con WHERE CURRENT OF</strong><br>
          El equipo decide dar un <strong>bonus del 8%</strong> en puntos_por_partido
          a todos los jugadores del equipo 1 que tengan menos de 15 puntos por partido.<br>
          Escribe el bloque PL/SQL con:<br>
          1. Un cursor con <code>FOR UPDATE OF puntos_por_partido</code><br>
          2. Un bucle FOR que use <code>WHERE CURRENT OF</code> para el UPDATE<br>
          3. ROLLBACK al final (datos de prueba)
        `,
        codigoInicial: `DECLARE
    CURSOR c_bonus IS
        SELECT jugador_id, puntos_por_partido
        FROM   jugadores
        WHERE  equipo_id = 1
          AND  puntos_por_partido < 15
        -- Añade FOR UPDATE aquí
        ;
BEGIN
    FOR r IN c_bonus LOOP
        UPDATE jugadores
        SET    puntos_por_partido = -- aplica el 8%
        WHERE  -- usa WHERE CURRENT OF
        ;
        DBMS_OUTPUT.PUT_LINE('Actualizado: ' || r.jugador_id);
    END LOOP;
    ROLLBACK;
END;
/`,
        solucion: `DECLARE
    CURSOR c_bonus IS
        SELECT jugador_id, puntos_por_partido
        FROM   jugadores
        WHERE  equipo_id = 1
          AND  puntos_por_partido < 15
        FOR UPDATE OF puntos_por_partido;
BEGIN
    FOR r IN c_bonus LOOP
        UPDATE jugadores
        SET    puntos_por_partido = r.puntos_por_partido * 1.08
        WHERE  CURRENT OF c_bonus;
        DBMS_OUTPUT.PUT_LINE('Actualizado jugador: ' || r.jugador_id);
    END LOOP;
    ROLLBACK;
END;
/`,
        pista: 'FOR UPDATE va al final de la SELECT del cursor. WHERE CURRENT OF cursor_name en el UPDATE sustituye al WHERE con el ID. Usa r.puntos_por_partido * 1.08 para el 8%.',
        validacion: { keywords: ['FOR UPDATE','CURRENT OF','UPDATE jugadores','SET','LOOP','ROLLBACK'], minLength: 180 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Equiparación salarial — cursor con JOIN</strong><br>
          Crea un cursor que una <code>estadisticas</code> con <code>jugadores</code>
          para el equipo 1, con <code>FOR UPDATE OF estadisticas.puntos</code>.
          Recorre el cursor y:<br>
          - Si los puntos de esa estadística son 0, actualiza a 1 (mínimo garantizado)<br>
          - Si son más de 50, limítalos a 50 (tope máximo por partido)<br>
          Usa <code>WHERE CURRENT OF</code> en ambos casos. Haz ROLLBACK al final.
        `,
        codigoInicial: `DECLARE
    CURSOR c_revisa IS
        SELECT es.estadistica_id, es.puntos, j.nombre
        FROM   estadisticas es
        JOIN   jugadores    j  ON j.jugador_id = es.jugador_id
        WHERE  j.equipo_id = 1
        FOR UPDATE OF -- columna a bloquear
        ;
BEGIN
    FOR r IN c_revisa LOOP
        IF r.puntos = 0 THEN
            UPDATE estadisticas SET puntos = 1
            WHERE CURRENT OF -- cursor;
        ELSIF r.puntos > 50 THEN
            -- actualiza a 50
            NULL;
        END IF;
    END LOOP;
    ROLLBACK;
END;
/`,
        solucion: `DECLARE
    CURSOR c_revisa IS
        SELECT es.estadistica_id, es.puntos, j.nombre
        FROM   estadisticas es
        JOIN   jugadores    j ON j.jugador_id = es.jugador_id
        WHERE  j.equipo_id = 1
        FOR UPDATE OF es.puntos;
BEGIN
    FOR r IN c_revisa LOOP
        IF r.puntos = 0 THEN
            UPDATE estadisticas SET puntos = 1
            WHERE  CURRENT OF c_revisa;
        ELSIF r.puntos > 50 THEN
            UPDATE estadisticas SET puntos = 50
            WHERE  CURRENT OF c_revisa;
        END IF;
    END LOOP;
    ROLLBACK;
END;
/`,
        pista: 'Con JOIN, usa OF tabla.columna para indicar qué tabla bloquear. WHERE CURRENT OF funciona igual con cursores que tienen JOIN.',
        validacion: { keywords: ['FOR UPDATE OF','CURRENT OF','IF','ELSIF','JOIN','LOOP','ROLLBACK'], minLength: 250 }
      }
    ]
  },

  // ── 2.22 FORALL SAVE EXCEPTIONS ────────────────────────────
  {
    id: '2.22', bloque: 2, tipo: 'plsql',
    titulo: 'FORALL con SAVE EXCEPTIONS',
    icono: '🛡️',
    teoria: `
      <h2>🛡️ 2.22 — FORALL con SAVE EXCEPTIONS</h2>

      <h3>El problema del FORALL básico</h3>
      <p>En la lección 2.14 vimos FORALL para operaciones bulk. El problema:
      si <strong>cualquier fila</strong> produce un error, la operación entera
      hace rollback y se pierde todo el trabajo.</p>

      <pre><code>-- SIN SAVE EXCEPTIONS: un error lo para todo
FORALL i IN v_ids.FIRST..v_ids.LAST
    UPDATE estadisticas SET puntos = v_pts(i) WHERE estadistica_id = v_ids(i);
-- Si la fila 47 da error → ¡todo el batch se revierte!</code></pre>

      <h3>SAVE EXCEPTIONS — continuar a pesar de errores</h3>
      <p>Con <code>SAVE EXCEPTIONS</code>, Oracle guarda todos los errores
      en el pseudo-collection <code>SQL%BULK_EXCEPTIONS</code> y continúa
      con el resto de filas.</p>

      <pre><code>DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    TYPE t_pts IS TABLE OF NUMBER;
    v_ids t_ids := t_ids(1, 2, -999, 4, 5);  -- -999 causará error de FK
    v_pts t_pts := t_pts(20, 18, 15, 22, 17);

    -- Excepción especial para FORALL con SAVE EXCEPTIONS
    e_bulk_errors EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_bulk_errors, -24381);
BEGIN
    FORALL i IN v_ids.FIRST..v_ids.LAST
        SAVE EXCEPTIONS                           -- ← clave
        UPDATE estadisticas SET puntos = v_pts(i)
        WHERE  estadistica_id = v_ids(i);

    COMMIT;
EXCEPTION
    WHEN e_bulk_errors THEN
        DBMS_OUTPUT.PUT_LINE('Errores: ' || SQL%BULK_EXCEPTIONS.COUNT);
        FOR i IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE(
                'Índice ' || SQL%BULK_EXCEPTIONS(i).ERROR_INDEX ||
                ' → ' || SQLERRM(-SQL%BULK_EXCEPTIONS(i).ERROR_CODE)
            );
        END LOOP;
        COMMIT;  -- Confirmar las filas correctas
END;
/</code></pre>

      <h3>SQL%BULK_EXCEPTIONS — la colección de errores</h3>
      <pre><code>-- Cada elemento tiene dos campos:
SQL%BULK_EXCEPTIONS(i).ERROR_INDEX  -- índice en la colección original
SQL%BULK_EXCEPTIONS(i).ERROR_CODE   -- código ORA- del error (en positivo)

-- El código de error para SAVE EXCEPTIONS es SIEMPRE -24381
PRAGMA EXCEPTION_INIT(mi_excepcion, -24381);</code></pre>

      <h3>Patrón completo con log de errores</h3>
      <pre><code>EXCEPTION
    WHEN e_bulk_errors THEN
        FOR i IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
            -- Registrar en tabla de log
            INSERT INTO log_errores (modulo, codigo_err, mensaje)
            VALUES (
                'FORALL_ESTADISTICAS/' || v_ids(SQL%BULK_EXCEPTIONS(i).ERROR_INDEX),
                SQL%BULK_EXCEPTIONS(i).ERROR_CODE,
                SQLERRM(-SQL%BULK_EXCEPTIONS(i).ERROR_CODE)
            );
        END LOOP;
        COMMIT;  -- Las filas OK + el log se graban
        RAISE;   -- Propagar si quieres que el llamador sepa que hubo errores</code></pre>

      <div class="teoria-box teoria-verde">
        <strong>FORALL + SAVE EXCEPTIONS es el patrón estándar en ETL</strong> para
        procesar miles de filas permitiendo que los errores individuales no arruinen
        el batch completo. Siempre combínalo con logging.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Bulk update con tolerancia a errores</strong><br>
          Tienes dos colecciones: <code>v_ids</code> con IDs de estadísticas
          y <code>v_nuevos_pts</code> con los nuevos puntos.<br>
          Escribe un bloque con FORALL SAVE EXCEPTIONS que actualice los puntos.
          En el EXCEPTION, itera <code>SQL%BULK_EXCEPTIONS</code> mostrando
          para cada error: el índice y el mensaje con SQLERRM.
          Haz COMMIT de las filas que sí funcionaron.
        `,
        codigoInicial: `DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    TYPE t_pts IS TABLE OF NUMBER;
    v_ids       t_ids := t_ids(1, 2, 3, 4, 5);
    v_nuevos_pts t_pts := t_ids(10, 15, 20, 25, 30);

    e_bulk EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_bulk, -24381);
BEGIN
    FORALL i IN v_ids.FIRST..v_ids.LAST
        -- Añade SAVE EXCEPTIONS
        UPDATE estadisticas SET puntos = v_nuevos_pts(i)
        WHERE estadistica_id = v_ids(i);

    COMMIT;
EXCEPTION
    WHEN e_bulk THEN
        -- Itera SQL%BULK_EXCEPTIONS y muestra errores
        NULL;
END;
/`,
        solucion: `DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    TYPE t_pts IS TABLE OF NUMBER;
    v_ids        t_ids := t_ids(1, 2, 3, 4, 5);
    v_nuevos_pts t_pts := t_pts(10, 15, 20, 25, 30);

    e_bulk EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_bulk, -24381);
BEGIN
    FORALL i IN v_ids.FIRST..v_ids.LAST
    SAVE EXCEPTIONS
        UPDATE estadisticas SET puntos = v_nuevos_pts(i)
        WHERE  estadistica_id = v_ids(i);

    COMMIT;
EXCEPTION
    WHEN e_bulk THEN
        FOR i IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
            DBMS_OUTPUT.PUT_LINE(
                'Error en índice ' || SQL%BULK_EXCEPTIONS(i).ERROR_INDEX ||
                ': ' || SQLERRM(-SQL%BULK_EXCEPTIONS(i).ERROR_CODE)
            );
        END LOOP;
        COMMIT;
END;
/`,
        pista: 'SAVE EXCEPTIONS va entre FORALL ... y la sentencia DML. El código de la excepción es -24381. ERROR_INDEX apunta al elemento de la colección que falló.',
        validacion: { keywords: ['SAVE EXCEPTIONS','BULK_EXCEPTIONS','EXCEPTION_INIT','24381','ERROR_INDEX','COMMIT'], minLength: 250 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>FORALL SAVE EXCEPTIONS con logging en tabla</strong><br>
          Amplía el ejercicio anterior: en vez de solo mostrar los errores por pantalla,
          inserta cada error en la tabla <code>log_errores</code>
          (campos: <code>modulo</code>, <code>codigo_err</code>, <code>mensaje</code>).<br>
          Usa el índice del error para identificar el <code>v_ids(idx)</code>
          en el campo módulo: <code>'BULK_UPDATE_STATS/id=' || v_ids(idx)</code>.<br>
          Haz COMMIT al final para salvar tanto las filas OK como el log.
        `,
        codigoInicial: `DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    TYPE t_pts IS TABLE OF NUMBER;
    v_ids   t_ids := t_ids(1, 2, 3, 4, 5);
    v_pts   t_pts := t_pts(10, 15, 20, 25, 30);
    v_idx   PLS_INTEGER;

    e_bulk  EXCEPTION;
    PRAGMA  EXCEPTION_INIT(e_bulk, -24381);
BEGIN
    FORALL i IN v_ids.FIRST..v_ids.LAST SAVE EXCEPTIONS
        UPDATE estadisticas SET puntos = v_pts(i)
        WHERE  estadistica_id = v_ids(i);
    COMMIT;
EXCEPTION
    WHEN e_bulk THEN
        FOR i IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
            v_idx := SQL%BULK_EXCEPTIONS(i).ERROR_INDEX;
            -- Inserta en log_errores
            NULL;
        END LOOP;
        -- Confirma log + filas OK
        NULL;
END;
/`,
        solucion: `DECLARE
    TYPE t_ids IS TABLE OF NUMBER;
    TYPE t_pts IS TABLE OF NUMBER;
    v_ids  t_ids := t_ids(1, 2, 3, 4, 5);
    v_pts  t_pts := t_pts(10, 15, 20, 25, 30);
    v_idx  PLS_INTEGER;

    e_bulk EXCEPTION;
    PRAGMA EXCEPTION_INIT(e_bulk, -24381);
BEGIN
    FORALL i IN v_ids.FIRST..v_ids.LAST SAVE EXCEPTIONS
        UPDATE estadisticas SET puntos = v_pts(i)
        WHERE  estadistica_id = v_ids(i);
    COMMIT;
EXCEPTION
    WHEN e_bulk THEN
        FOR i IN 1..SQL%BULK_EXCEPTIONS.COUNT LOOP
            v_idx := SQL%BULK_EXCEPTIONS(i).ERROR_INDEX;
            INSERT INTO log_errores (modulo, codigo_err, mensaje)
            VALUES (
                'BULK_UPDATE_STATS/id=' || v_ids(v_idx),
                SQL%BULK_EXCEPTIONS(i).ERROR_CODE,
                SQLERRM(-SQL%BULK_EXCEPTIONS(i).ERROR_CODE)
            );
        END LOOP;
        COMMIT;  -- Graba filas OK + entradas de log
END;
/`,
        pista: 'v_idx = SQL%BULK_EXCEPTIONS(i).ERROR_INDEX te da el índice en la colección. Usa v_ids(v_idx) para saber qué ID falló. INSERT en log_errores con los tres campos.',
        validacion: { keywords: ['BULK_EXCEPTIONS','ERROR_INDEX','INSERT INTO log_errores','SQLERRM','COMMIT','SAVE EXCEPTIONS'], minLength: 300 }
      }
    ]
  },

  // ── 2.23 SUBTYPE y Sistema de Tipos ────────────────────────
  {
    id: '2.23', bloque: 2, tipo: 'plsql',
    titulo: 'SUBTYPE — Sistema de Tipos Avanzado',
    icono: '🏷️',
    teoria: `
      <h2>🏷️ 2.23 — SUBTYPE y Sistema de Tipos Avanzado</h2>

      <h3>¿Qué es un SUBTYPE?</h3>
      <p>Un <strong>SUBTYPE</strong> es un tipo definido por el programador basado en
      un tipo existente, opcionalmente con restricciones. Mejora la legibilidad,
      la reutilización y detecta errores en tiempo de compilación.</p>

      <pre><code>-- En un bloque o paquete
DECLARE
    -- Subtipos básicos
    SUBTYPE t_nombre       IS VARCHAR2(60);
    SUBTYPE t_dorsal       IS NUMBER(2);
    SUBTYPE t_puntos       IS NUMBER(5,1) NOT NULL;  -- restricción NOT NULL
    SUBTYPE t_porcentaje   IS NUMBER(5,2)
        RANGE 0.0..100.0;  -- solo en algunos tipos base

    -- Anclados a columnas (lo más recomendado en proyectos reales)
    SUBTYPE t_nombre_jug   IS jugadores.nombre%TYPE;
    SUBTYPE t_equipo_id    IS jugadores.equipo_id%TYPE;

    -- Uso
    v_nombre   t_nombre_jug;
    v_equipo   t_equipo_id  := 1;
    v_pts      t_puntos     := 18.5;
BEGIN
    SELECT nombre INTO v_nombre FROM jugadores WHERE jugador_id = 1;
    DBMS_OUTPUT.PUT_LINE(v_nombre || ' — equipo ' || v_equipo);
END;
/</code></pre>

      <h3>SUBTYPE en paquetes — tipos compartidos</h3>
      <pre><code>CREATE OR REPLACE PACKAGE tipos_raptors AS
    -- Tipos de datos del dominio ITM Raptors
    SUBTYPE t_nombre     IS VARCHAR2(60)  NOT NULL;
    SUBTYPE t_dorsal     IS PLS_INTEGER   NOT NULL;
    SUBTYPE t_puntos     IS NUMBER(5,1);
    SUBTYPE t_posicion   IS VARCHAR2(20)
        CHECK (posicion IN ('Base','Escolta','Alero','Pivot','Ala-Pivot'));
    SUBTYPE t_temporada  IS VARCHAR2(7);   -- ej: '2024-25'

    -- Constantes del dominio
    C_EQUIPO_ITM    CONSTANT PLS_INTEGER := 1;
    C_TEMPORADA_ACT CONSTANT t_temporada := '2024-25';
    C_MAX_DORSAL    CONSTANT t_dorsal    := 99;
END tipos_raptors;
/</code></pre>

      <h3>%TYPE y %ROWTYPE — anclar a la BD</h3>
      <pre><code>DECLARE
    -- %TYPE: mismo tipo que una columna
    v_nombre    jugadores.nombre%TYPE;      -- VARCHAR2(60)
    v_dorsal    jugadores.dorsal%TYPE;      -- NUMBER(2)
    v_puntos    estadisticas.puntos%TYPE;   -- NUMBER(3)

    -- %ROWTYPE: estructura completa de una fila
    v_jugador   jugadores%ROWTYPE;          -- todos los campos
    v_partido   partidos%ROWTYPE;

    -- %ROWTYPE de cursor
    CURSOR c_top IS
        SELECT j.nombre, SUM(es.puntos) AS total
        FROM jugadores j JOIN estadisticas es ON es.jugador_id = j.jugador_id
        GROUP BY j.nombre;
    v_top c_top%ROWTYPE;                   -- tipo del cursor
BEGIN
    -- Cargar una fila entera
    SELECT * INTO v_jugador FROM jugadores WHERE jugador_id = 1;
    DBMS_OUTPUT.PUT_LINE(v_jugador.nombre || ' #' || v_jugador.dorsal);
END;
/</code></pre>

      <h3>Conversión de tipos y compatibilidad</h3>
      <pre><code>-- SUBTYPES del mismo tipo base son compatibles
SUBTYPE t_a IS VARCHAR2(100);
SUBTYPE t_b IS VARCHAR2(200);
DECLARE
    v_a t_a := 'Hola';
    v_b t_b;
BEGIN
    v_b := v_a;  -- OK: mismo tipo base VARCHAR2
END;

-- TO_NUMBER, TO_DATE, TO_CHAR — conversiones explícitas
v_fecha    := TO_DATE('01/01/2025', 'DD/MM/YYYY');
v_texto    := TO_CHAR(v_fecha, 'DD Month YYYY');
v_numero   := TO_NUMBER('18.5', '99.9');</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>Beneficio clave:</strong> Si la columna <code>jugadores.nombre</code>
        cambia de VARCHAR2(60) a VARCHAR2(100) en la BD, todas las variables
        declaradas con <code>%TYPE</code> se adaptan automáticamente sin tocar el código PL/SQL.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'facil',
        instrucciones: `
          <strong>Paquete de tipos del dominio</strong><br>
          Crea el paquete <code>pkg_tipos</code> que declare los siguientes SUBTYPE:<br>
          - <code>t_nombre_j</code>: anclado a <code>jugadores.nombre%TYPE</code><br>
          - <code>t_dorsal</code>: NUMBER(2) NOT NULL<br>
          - <code>t_pos</code>: VARCHAR2(20)<br>
          - Una constante <code>C_EQUIPO</code> de tipo PLS_INTEGER con valor 1<br>
          Luego escribe un bloque anónimo que use estos tipos para declarar variables
          y cargar el jugador_id=1 mostrando su nombre y dorsal.
        `,
        codigoInicial: `CREATE OR REPLACE PACKAGE pkg_tipos AS
    -- Declara los subtypes y constante aquí
    SUBTYPE t_nombre_j IS -- ancla a jugadores.nombre
    SUBTYPE t_dorsal   IS -- NUMBER(2) NOT NULL
    SUBTYPE t_pos      IS -- VARCHAR2(20)
    C_EQUIPO CONSTANT PLS_INTEGER := 1;
END pkg_tipos;
/

-- Bloque de prueba
DECLARE
    v_nombre pkg_tipos.t_nombre_j;
    v_dorsal pkg_tipos.t_dorsal;
BEGIN
    SELECT nombre, dorsal
    INTO   v_nombre, v_dorsal
    FROM   jugadores
    WHERE  jugador_id = 1;

    DBMS_OUTPUT.PUT_LINE(v_nombre || ' #' || v_dorsal);
END;
/`,
        solucion: `CREATE OR REPLACE PACKAGE pkg_tipos AS
    SUBTYPE t_nombre_j IS jugadores.nombre%TYPE;
    SUBTYPE t_dorsal   IS NUMBER(2) NOT NULL;
    SUBTYPE t_pos      IS VARCHAR2(20);
    C_EQUIPO CONSTANT PLS_INTEGER := 1;
END pkg_tipos;
/

DECLARE
    v_nombre pkg_tipos.t_nombre_j;
    v_dorsal pkg_tipos.t_dorsal := 0;  -- NOT NULL requiere valor inicial
BEGIN
    SELECT nombre, dorsal
    INTO   v_nombre, v_dorsal
    FROM   jugadores
    WHERE  jugador_id = 1;

    DBMS_OUTPUT.PUT_LINE(v_nombre || ' #' || v_dorsal);
END;
/`,
        pista: 'El %TYPE ancla el subtipo a la columna: IS jugadores.nombre%TYPE. Un SUBTYPE NOT NULL necesita valor inicial en la variable (v_dorsal := 0).',
        validacion: { keywords: ['SUBTYPE','%TYPE','CONSTANT','DBMS_OUTPUT','SELECT','INTO'], minLength: 200 }
      },
      {
        nivel: 'medio',
        instrucciones: `
          <strong>%ROWTYPE completo</strong><br>
          Escribe un bloque PL/SQL que:<br>
          1. Declare <code>v_jug jugadores%ROWTYPE</code><br>
          2. Cargue con <code>SELECT * INTO v_jug</code> el jugador_id=1<br>
          3. Modifique <code>v_jug.puntos_por_partido</code> multiplicando por 1.05<br>
          4. Use el registro modificado para hacer un UPDATE en la tabla
          (sin usar las columnas individualmente, solo <code>v_jug.campo</code>)<br>
          5. Muestre el resultado y haga ROLLBACK
        `,
        codigoInicial: `DECLARE
    v_jug jugadores%ROWTYPE;
BEGIN
    -- 1. Cargar jugador
    SELECT * INTO v_jug FROM jugadores WHERE jugador_id = 1;

    -- 2. Modificar en memoria
    v_jug.puntos_por_partido := -- añade el 5%

    -- 3. Actualizar usando el registro
    UPDATE jugadores
    SET    puntos_por_partido = v_jug.puntos_por_partido
    WHERE  jugador_id = v_jug.jugador_id;

    DBMS_OUTPUT.PUT_LINE('Pts actualizados: ' || v_jug.puntos_por_partido);
    ROLLBACK;
END;
/`,
        solucion: `DECLARE
    v_jug jugadores%ROWTYPE;
BEGIN
    SELECT * INTO v_jug FROM jugadores WHERE jugador_id = 1;

    v_jug.puntos_por_partido := ROUND(v_jug.puntos_por_partido * 1.05, 1);

    UPDATE jugadores
    SET    puntos_por_partido = v_jug.puntos_por_partido
    WHERE  jugador_id = v_jug.jugador_id;

    DBMS_OUTPUT.PUT_LINE('Pts actualizados a: ' || v_jug.puntos_por_partido);
    ROLLBACK;
END;
/`,
        pista: '%ROWTYPE crea una variable con la misma estructura que la tabla. Accede a cada campo con v_jug.nombre_columna. Puedes usar v_jug.jugador_id en el WHERE del UPDATE.',
        validacion: { keywords: ['%ROWTYPE','SELECT *','INTO','UPDATE','SET','ROLLBACK'], minLength: 150 }
      }
    ]
  }

];

// ── Añadir lecciones al CURRICULUM ───────────────────────────
CURRICULUM.push(...LECCIONES_B2_EXTRA);
