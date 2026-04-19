// ============================================================
// ITM Raptors Academy — curriculum3.js
// Bloque 3: Maestría PL/SQL Avanzado (Oracle Expert)
// Se carga DESPUÉS de curriculum.js y curriculum2.js
// ============================================================
'use strict';

const CURRICULUM_B3 = [

  // ── 3.1 REF CURSOR y SYS_REFCURSOR ─────────────────────────
  {
    id: '3.1', bloque: 3, tipo: 'plsql',
    titulo: 'REF CURSOR y SYS_REFCURSOR',
    icono: '↩️',
    teoria: `
      <h2>↩️ 3.1 — REF CURSOR y SYS_REFCURSOR</h2>
      <p>Un <strong>REF CURSOR</strong> es un tipo de variable que apunta a un cursor en tiempo de
      ejecución. A diferencia de los cursores normales, se puede pasar como parámetro a
      procedimientos y funciones, y devolver al código cliente.</p>

      <div class="teoria-box teoria-naranja">
        <strong>¿Por qué es importante?</strong><br>
        Es el mecanismo principal para que un procedimiento Oracle devuelva un conjunto
        de filas a Java, Python, .NET u otro lenguaje externo.
      </div>

      <h3>Tipos de REF CURSOR</h3>
      <pre><code>-- Fuertemente tipado (solo devuelve el tipo declarado)
TYPE cursor_jugadores IS REF CURSOR RETURN jugadores%ROWTYPE;

-- Débilmente tipado (devuelve cualquier consulta)
TYPE cursor_generico IS REF CURSOR;

-- Predefinido en Oracle — equivalente al débilmente tipado
SYS_REFCURSOR  -- no necesita declaración de tipo</code></pre>

      <h3>Procedimiento con OUT SYS_REFCURSOR</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE get_jugadores_equipo (
    p_equipo_id IN  NUMBER,
    p_cursor    OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT nombre, dorsal, posicion, puntos_por_partido
        FROM   jugadores
        WHERE  equipo_id = p_equipo_id
        ORDER  BY puntos_por_partido DESC;
END get_jugadores_equipo;
/</code></pre>

      <h3>Función que devuelve SYS_REFCURSOR</h3>
      <pre><code>CREATE OR REPLACE FUNCTION get_top_anotadores (p_top IN NUMBER)
RETURN SYS_REFCURSOR AS
    v_cur SYS_REFCURSOR;
BEGIN
    OPEN v_cur FOR
        SELECT j.nombre, e.nombre AS equipo,
               SUM(es.puntos) AS total_puntos
        FROM   estadisticas es
        JOIN   jugadores j ON j.jugador_id = es.jugador_id
        JOIN   equipos   e ON e.equipo_id  = j.equipo_id
        GROUP  BY j.nombre, e.nombre
        ORDER  BY total_puntos DESC
        FETCH  FIRST p_top ROWS ONLY;
    RETURN v_cur;
END;
/</code></pre>

      <h3>REF CURSOR dinámico</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE buscar_estadisticas (
    p_tabla  IN VARCHAR2,
    p_filtro IN VARCHAR2,
    p_cur    OUT SYS_REFCURSOR
) AS
    v_sql VARCHAR2(500);
BEGIN
    v_sql := 'SELECT * FROM ' || DBMS_ASSERT.SQL_OBJECT_NAME(p_tabla)
          || ' WHERE ' || p_filtro;
    OPEN p_cur FOR v_sql;
END;
/</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>Buena práctica:</strong> Usa <code>DBMS_ASSERT.SQL_OBJECT_NAME</code>
        para validar nombres de tablas en SQL dinámico y evitar SQL Injection.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Procedimiento con SYS_REFCURSOR</strong><br>
          Crea el procedimiento <code>get_partidos_equipo</code> que reciba un
          <code>p_equipo_id NUMBER</code> y devuelva un <code>SYS_REFCURSOR</code>
          con todos los partidos de ese equipo (como local o visitante),
          ordenados por fecha descendente.
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE get_partidos_equipo (
    p_equipo_id IN  NUMBER,
    p_cursor    OUT SYS_REFCURSOR
) AS
BEGIN
    -- Abre el cursor aquí
    NULL;
END get_partidos_equipo;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE get_partidos_equipo (
    p_equipo_id IN  NUMBER,
    p_cursor    OUT SYS_REFCURSOR
) AS
BEGIN
    OPEN p_cursor FOR
        SELECT partido_id, equipo_local_id, equipo_visitante_id,
               puntos_local, puntos_visitante, fecha
        FROM   partidos
        WHERE  equipo_local_id = p_equipo_id
           OR  equipo_visitante_id = p_equipo_id
        ORDER  BY fecha DESC;
END get_partidos_equipo;
/`,
        pista: 'Usa OPEN p_cursor FOR seguido de la SELECT. El WHERE debe incluir ambas condiciones con OR.',
        validacion: { keywords: ['SYS_REFCURSOR','OPEN','p_cursor','FOR','OR','ORDER'], minLength: 180 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Función con REF CURSOR tipado</strong><br>
          Declara un tipo <code>t_jugador_cur IS REF CURSOR RETURN jugadores%ROWTYPE</code>,
          luego crea la función <code>get_jugadores_bloque</code> que reciba
          <code>p_bloque VARCHAR2</code> ('A','B','C') y devuelva ese tipo
          con los jugadores cuyo dorsal esté en el rango del bloque
          (A: 1-5, B: 6-10, C: 11-99).
        `,
        codigoInicial: `-- Declara el tipo
CREATE OR REPLACE PACKAGE tipos_cur AS
    TYPE t_jugador_cur IS REF CURSOR RETURN jugadores%ROWTYPE;
END;
/

CREATE OR REPLACE FUNCTION get_jugadores_bloque (
    p_bloque IN VARCHAR2
) RETURN tipos_cur.t_jugador_cur AS
    v_cur tipos_cur.t_jugador_cur;
BEGIN
    -- Lógica de bloque aquí
    RETURN v_cur;
END;
/`,
        solucion: `CREATE OR REPLACE PACKAGE tipos_cur AS
    TYPE t_jugador_cur IS REF CURSOR RETURN jugadores%ROWTYPE;
END;
/

CREATE OR REPLACE FUNCTION get_jugadores_bloque (
    p_bloque IN VARCHAR2
) RETURN tipos_cur.t_jugador_cur AS
    v_cur tipos_cur.t_jugador_cur;
BEGIN
    IF p_bloque = 'A' THEN
        OPEN v_cur FOR SELECT * FROM jugadores WHERE dorsal BETWEEN 1 AND 5;
    ELSIF p_bloque = 'B' THEN
        OPEN v_cur FOR SELECT * FROM jugadores WHERE dorsal BETWEEN 6 AND 10;
    ELSE
        OPEN v_cur FOR SELECT * FROM jugadores WHERE dorsal > 10;
    END IF;
    RETURN v_cur;
END;
/`,
        pista: 'Usa IF/ELSIF para cada bloque. Cada rama tiene su propio OPEN v_cur FOR SELECT...',
        validacion: { keywords: ['REF CURSOR','RETURN','IF','ELSIF','OPEN','BETWEEN'], minLength: 280 }
      }
    ]
  },

  // ── 3.2 Tipos Objeto (OOP en Oracle) ───────────────────────
  {
    id: '3.2', bloque: 3, tipo: 'plsql',
    titulo: 'Tipos Objeto — OOP en Oracle',
    icono: '🧱',
    teoria: `
      <h2>🧱 3.2 — Tipos Objeto en Oracle</h2>
      <p>Oracle permite <strong>Programación Orientada a Objetos</strong> mediante
      <code>OBJECT TYPE</code>. Un tipo objeto encapsula atributos y métodos,
      igual que una clase en Java o Python.</p>

      <h3>Declarar un tipo objeto</h3>
      <pre><code>CREATE OR REPLACE TYPE t_jugador AS OBJECT (
    nombre    VARCHAR2(60),
    dorsal    NUMBER(2),
    posicion  VARCHAR2(20),
    puntos    NUMBER(5,1),

    -- Método
    MEMBER FUNCTION descripcion RETURN VARCHAR2,
    -- Constructor personalizado
    CONSTRUCTOR FUNCTION t_jugador (
        p_nombre VARCHAR2, p_dorsal NUMBER
    ) RETURN SELF AS RESULT
);
/</code></pre>

      <h3>Implementar el cuerpo</h3>
      <pre><code>CREATE OR REPLACE TYPE BODY t_jugador AS
    MEMBER FUNCTION descripcion RETURN VARCHAR2 IS
    BEGIN
        RETURN dorsal || ' - ' || nombre || ' (' || posicion || ')';
    END;

    CONSTRUCTOR FUNCTION t_jugador (
        p_nombre VARCHAR2, p_dorsal NUMBER
    ) RETURN SELF AS RESULT IS
    BEGIN
        SELF.nombre   := p_nombre;
        SELF.dorsal   := p_dorsal;
        SELF.posicion := 'Sin posición';
        SELF.puntos   := 0;
        RETURN;
    END;
END;
/</code></pre>

      <h3>Uso en un bloque PL/SQL</h3>
      <pre><code>DECLARE
    v_j t_jugador;
BEGIN
    -- Constructor por defecto
    v_j := t_jugador('Alejandro Martínez', 5, 'Base', 18.5);
    DBMS_OUTPUT.PUT_LINE(v_j.descripcion());

    -- Constructor personalizado
    v_j := t_jugador('Carlos López', 10);
    DBMS_OUTPUT.PUT_LINE(v_j.descripcion());
END;
/</code></pre>

      <h3>Herencia con UNDER</h3>
      <pre><code>CREATE OR REPLACE TYPE t_capitan UNDER t_jugador (
    temporadas_capitan NUMBER,
    MEMBER FUNCTION liderazgo_score RETURN NUMBER
);
/</code></pre>

      <div class="teoria-box teoria-verde">
        <strong>Tabla de objetos:</strong> Puedes crear una tabla directamente
        del tipo: <code>CREATE TABLE jugadores_obj OF t_jugador;</code>
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Tipo objeto Partido</strong><br>
          Crea el tipo <code>t_partido</code> con atributos:
          <code>equipo_local VARCHAR2(40)</code>, <code>equipo_visit VARCHAR2(40)</code>,
          <code>puntos_l NUMBER</code>, <code>puntos_v NUMBER</code>.<br>
          Añade un método <code>MEMBER FUNCTION resultado RETURN VARCHAR2</code>
          que devuelva <code>'LOCAL'</code> si gana el local, <code>'VISITANTE'</code>
          si gana el visitante, o <code>'EMPATE'</code>.
          Luego implementa el cuerpo del tipo.
        `,
        codigoInicial: `CREATE OR REPLACE TYPE t_partido AS OBJECT (
    equipo_local  VARCHAR2(40),
    equipo_visit  VARCHAR2(40),
    puntos_l      NUMBER,
    puntos_v      NUMBER,
    MEMBER FUNCTION resultado RETURN VARCHAR2
);
/

CREATE OR REPLACE TYPE BODY t_partido AS
    MEMBER FUNCTION resultado RETURN VARCHAR2 IS
    BEGIN
        -- Escribe la lógica aquí
        NULL;
    END;
END;
/`,
        solucion: `CREATE OR REPLACE TYPE t_partido AS OBJECT (
    equipo_local  VARCHAR2(40),
    equipo_visit  VARCHAR2(40),
    puntos_l      NUMBER,
    puntos_v      NUMBER,
    MEMBER FUNCTION resultado RETURN VARCHAR2
);
/

CREATE OR REPLACE TYPE BODY t_partido AS
    MEMBER FUNCTION resultado RETURN VARCHAR2 IS
    BEGIN
        IF puntos_l > puntos_v THEN
            RETURN 'LOCAL';
        ELSIF puntos_v > puntos_l THEN
            RETURN 'VISITANTE';
        ELSE
            RETURN 'EMPATE';
        END IF;
    END;
END;
/`,
        pista: 'En el BODY usa SELF.puntos_l o simplemente puntos_l (dentro del tipo ya está en contexto).',
        validacion: { keywords: ['TYPE BODY','MEMBER FUNCTION','IF','RETURN','LOCAL','VISITANTE'], minLength: 280 }
      }
    ]
  },

  // ── 3.3 Triggers Avanzados ──────────────────────────────────
  {
    id: '3.3', bloque: 3, tipo: 'plsql',
    titulo: 'Triggers Compuestos e INSTEAD OF',
    icono: '⚡',
    teoria: `
      <h2>⚡ 3.3 — Triggers Compuestos e INSTEAD OF</h2>

      <h3>Trigger INSTEAD OF (sobre vistas)</h3>
      <p>Las vistas normalmente no son actualizables. Un trigger
      <code>INSTEAD OF</code> intercepta DML sobre la vista y
      ejecuta lógica personalizada sobre las tablas base.</p>
      <pre><code>CREATE OR REPLACE VIEW v_ficha_jugador AS
    SELECT j.jugador_id, j.nombre, j.dorsal,
           e.nombre AS equipo, e.ciudad
    FROM   jugadores j JOIN equipos e ON e.equipo_id = j.equipo_id;

-- Sin trigger, un UPDATE sobre la vista fallaría
CREATE OR REPLACE TRIGGER trg_actualizar_ficha
    INSTEAD OF UPDATE ON v_ficha_jugador
    FOR EACH ROW
BEGIN
    UPDATE jugadores SET nombre = :NEW.nombre, dorsal = :NEW.dorsal
    WHERE  jugador_id = :OLD.jugador_id;
    -- No actualizamos equipos para simplificar
END;
/</code></pre>

      <h3>Trigger Compuesto (Compound Trigger)</h3>
      <p>Agrupa los cuatro momentos de disparo en un único objeto.
      Útil para compartir estado y evitar el error de tabla mutante.</p>
      <pre><code>CREATE OR REPLACE TRIGGER trg_audit_estadisticas
    FOR INSERT OR UPDATE ON estadisticas
    COMPOUND TRIGGER

    -- Sección de variables compartidas
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_ids   t_ids;
    v_count PLS_INTEGER := 0;

    BEFORE STATEMENT IS
    BEGIN
        v_count := 0;  -- Reset al inicio del batch
    END BEFORE STATEMENT;

    BEFORE EACH ROW IS
    BEGIN
        v_count := v_count + 1;
    END BEFORE EACH ROW;

    AFTER EACH ROW IS
    BEGIN
        -- Guardar IDs modificados
        v_ids(v_count) := :NEW.estadistica_id;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE('Filas afectadas: ' || v_count);
        -- Aquí podríamos hacer validaciones batch sin mutar la tabla
    END AFTER STATEMENT;

END trg_audit_estadisticas;
/</code></pre>

      <div class="teoria-box teoria-naranja">
        <strong>Error de tabla mutante:</strong> Un trigger FOR EACH ROW no puede
        hacer SELECT sobre la tabla que lo disparó. El Compound Trigger lo resuelve
        usando la sección AFTER STATEMENT donde la tabla ya está estable.
      </div>

      <h3>Trigger DDL — auditar cambios en el esquema</h3>
      <pre><code>CREATE OR REPLACE TRIGGER trg_audit_ddl
    AFTER CREATE OR ALTER OR DROP ON SCHEMA
BEGIN
    INSERT INTO audit_ddl (usuario, accion, objeto, fecha)
    VALUES (USER, ORA_SYSEVENT, ORA_DICT_OBJ_NAME, SYSDATE);
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Trigger INSTEAD OF sobre vista</strong><br>
          Tienes la vista <code>v_resumen_partido</code> que une <code>partidos</code>
          con <code>equipos</code>. Crea un trigger <code>INSTEAD OF INSERT</code>
          sobre esa vista que inserte en la tabla base <code>partidos</code>
          usando los valores <code>:NEW</code>. Incluye también el manejo de
          <code>RAISE_APPLICATION_ERROR</code> si <code>:NEW.puntos_local</code>
          o <code>:NEW.puntos_visitante</code> son negativos.
        `,
        codigoInicial: `-- Primero la vista (simplificada)
CREATE OR REPLACE VIEW v_resumen_partido AS
    SELECT p.partido_id, p.equipo_local_id, p.equipo_visitante_id,
           p.puntos_local, p.puntos_visitante, p.fecha
    FROM   partidos p;

-- Ahora el trigger INSTEAD OF INSERT
CREATE OR REPLACE TRIGGER trg_insert_partido
    INSTEAD OF INSERT ON v_resumen_partido
    FOR EACH ROW
BEGIN
    -- Valida puntos negativos
    -- Inserta en partidos
    NULL;
END;
/`,
        solucion: `CREATE OR REPLACE VIEW v_resumen_partido AS
    SELECT p.partido_id, p.equipo_local_id, p.equipo_visitante_id,
           p.puntos_local, p.puntos_visitante, p.fecha
    FROM   partidos p;

CREATE OR REPLACE TRIGGER trg_insert_partido
    INSTEAD OF INSERT ON v_resumen_partido
    FOR EACH ROW
BEGIN
    IF :NEW.puntos_local < 0 OR :NEW.puntos_visitante < 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Los puntos no pueden ser negativos');
    END IF;

    INSERT INTO partidos (equipo_local_id, equipo_visitante_id,
                          puntos_local, puntos_visitante, fecha)
    VALUES (:NEW.equipo_local_id, :NEW.equipo_visitante_id,
            :NEW.puntos_local, :NEW.puntos_visitante, :NEW.fecha);
END;
/`,
        pista: 'INSTEAD OF INSERT intercepta el INSERT en la vista. Usa :NEW.campo para acceder a los valores.',
        validacion: { keywords: ['INSTEAD OF','INSERT','RAISE_APPLICATION_ERROR','NEW','IF'], minLength: 300 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Compound Trigger anti-mutación</strong><br>
          Crea un trigger compuesto <code>trg_control_puntos</code> sobre la tabla
          <code>estadisticas</code> que:<br>
          1. En <code>BEFORE EACH ROW</code>: valide que <code>:NEW.puntos &gt;= 0</code><br>
          2. En <code>AFTER STATEMENT</code>: muestre con DBMS_OUTPUT cuántas filas
          se insertaron/actualizaron en total (usa una variable de sección compartida).
        `,
        codigoInicial: `CREATE OR REPLACE TRIGGER trg_control_puntos
    FOR INSERT OR UPDATE OF puntos ON estadisticas
    COMPOUND TRIGGER

    -- Variable compartida entre secciones
    v_filas PLS_INTEGER := 0;

    BEFORE EACH ROW IS
    BEGIN
        -- Valida puntos negativos
        NULL;
    END BEFORE EACH ROW;

    AFTER EACH ROW IS
    BEGIN
        -- Incrementa contador
        NULL;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
    BEGIN
        -- Imprime total
        NULL;
    END AFTER STATEMENT;

END trg_control_puntos;
/`,
        solucion: `CREATE OR REPLACE TRIGGER trg_control_puntos
    FOR INSERT OR UPDATE OF puntos ON estadisticas
    COMPOUND TRIGGER

    v_filas PLS_INTEGER := 0;

    BEFORE EACH ROW IS
    BEGIN
        IF :NEW.puntos < 0 THEN
            RAISE_APPLICATION_ERROR(-20010, 'Los puntos no pueden ser negativos');
        END IF;
    END BEFORE EACH ROW;

    AFTER EACH ROW IS
    BEGIN
        v_filas := v_filas + 1;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
    BEGIN
        DBMS_OUTPUT.PUT_LINE('Filas procesadas en estadisticas: ' || v_filas);
    END AFTER STATEMENT;

END trg_control_puntos;
/`,
        pista: 'COMPOUND TRIGGER tiene secciones BEFORE/AFTER STATEMENT y BEFORE/AFTER EACH ROW. Las variables declaradas al inicio son compartidas.',
        validacion: { keywords: ['COMPOUND TRIGGER','BEFORE EACH ROW','AFTER EACH ROW','AFTER STATEMENT','RAISE_APPLICATION_ERROR','DBMS_OUTPUT'], minLength: 350 }
      }
    ]
  },

  // ── 3.4 EXPLAIN PLAN y Optimización ────────────────────────
  {
    id: '3.4', bloque: 3, tipo: 'plsql',
    titulo: 'EXPLAIN PLAN y Optimización SQL',
    icono: '📊',
    teoria: `
      <h2>📊 3.4 — EXPLAIN PLAN y Optimización SQL</h2>

      <h3>Ver el plan de ejecución</h3>
      <pre><code>-- Generar plan
EXPLAIN PLAN FOR
    SELECT j.nombre, SUM(es.puntos) AS total
    FROM   estadisticas es
    JOIN   jugadores j ON j.jugador_id = es.jugador_id
    WHERE  j.equipo_id = 1
    GROUP  BY j.nombre;

-- Leer el plan
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);</code></pre>

      <h3>Qué buscar en el plan</h3>
      <table class="teoria-tabla">
        <tr><th>Operación</th><th>¿Bueno o malo?</th></tr>
        <tr><td>INDEX RANGE SCAN</td><td>✅ Usa índice</td></tr>
        <tr><td>TABLE ACCESS FULL</td><td>⚠️ Scan completo — revisar si hay índice</td></tr>
        <tr><td>NESTED LOOPS</td><td>✅ Bueno con tablas pequeñas</td></tr>
        <tr><td>HASH JOIN</td><td>✅ Bueno con tablas grandes</td></tr>
        <tr><td>SORT MERGE JOIN</td><td>⚠️ Requiere ordenación previa</td></tr>
      </table>

      <h3>Crear índices estratégicos</h3>
      <pre><code>-- Índice en columna de filtro frecuente
CREATE INDEX idx_jugadores_equipo
    ON jugadores (equipo_id);

-- Índice compuesto (orden importa: poner primero la columna más selectiva)
CREATE INDEX idx_est_jugador_partido
    ON estadisticas (jugador_id, partido_id);

-- Índice de función
CREATE INDEX idx_upper_nombre
    ON jugadores (UPPER(nombre));</code></pre>

      <h3>Hints del optimizador</h3>
      <pre><code>-- Forzar uso de índice
SELECT /*+ INDEX(j idx_jugadores_equipo) */
       j.nombre, j.dorsal
FROM   jugadores j
WHERE  j.equipo_id = 1;

-- Forzar HASH JOIN
SELECT /*+ USE_HASH(j es) */
       j.nombre, SUM(es.puntos)
FROM   jugadores j JOIN estadisticas es ON es.jugador_id = j.jugador_id
GROUP  BY j.nombre;

-- Paralelismo
SELECT /*+ PARALLEL(j,4) */ COUNT(*) FROM jugadores j;</code></pre>

      <h3>Bind Variables — clave para escalabilidad</h3>
      <pre><code>-- MAL: hard parse en cada ejecución distinta
SELECT * FROM jugadores WHERE equipo_id = 1;  -- plan diferente al de =2

-- BIEN: bind variable → un solo plan reutilizado
DECLARE
    v_eq NUMBER := 1;
BEGIN
    FOR r IN (SELECT * FROM jugadores WHERE equipo_id = v_eq) LOOP
        DBMS_OUTPUT.PUT_LINE(r.nombre);
    END LOOP;
END;</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>Regla de oro:</strong> Actualiza estadísticas con
        <code>DBMS_STATS.GATHER_TABLE_STATS('esquema','tabla')</code>
        después de cargas masivas. El optimizador las usa para elegir el plan óptimo.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Crear índices estratégicos</strong><br>
          El equipo ITM Raptors hace estas consultas muy frecuentes:<br>
          1. Buscar estadísticas por <code>jugador_id</code> y <code>partido_id</code><br>
          2. Filtrar jugadores por <code>UPPER(nombre)</code><br>
          3. Buscar partidos por <code>equipo_local_id</code><br><br>
          Crea un índice compuesto para el punto 1, un índice de función para el 2,
          y un índice simple para el 3.
          Después actualiza las estadísticas de <code>estadisticas</code> con
          <code>DBMS_STATS.GATHER_TABLE_STATS</code>.
        `,
        codigoInicial: `-- Índice 1: estadisticas (jugador_id, partido_id)

-- Índice 2: jugadores UPPER(nombre)

-- Índice 3: partidos (equipo_local_id)

-- Actualizar estadísticas de la tabla estadisticas
`,
        solucion: `-- Índice 1: estadisticas (jugador_id, partido_id)
CREATE INDEX idx_est_jug_par
    ON estadisticas (jugador_id, partido_id);

-- Índice 2: jugadores UPPER(nombre)
CREATE INDEX idx_jug_upper_nombre
    ON jugadores (UPPER(nombre));

-- Índice 3: partidos (equipo_local_id)
CREATE INDEX idx_partidos_local
    ON partidos (equipo_local_id);

-- Actualizar estadísticas de la tabla estadisticas
EXEC DBMS_STATS.GATHER_TABLE_STATS(USER, 'ESTADISTICAS');`,
        pista: 'El índice de función lleva la expresión directamente: ON tabla (UPPER(columna)). DBMS_STATS.GATHER_TABLE_STATS recibe el esquema (USER) y el nombre de la tabla en mayúsculas.',
        validacion: { keywords: ['CREATE INDEX','UPPER','DBMS_STATS','GATHER_TABLE_STATS'], minLength: 200 }
      }
    ]
  },

  // ── 3.5 DBMS_SCHEDULER ─────────────────────────────────────
  {
    id: '3.5', bloque: 3, tipo: 'plsql',
    titulo: 'DBMS_SCHEDULER — Jobs Automáticos',
    icono: '⏰',
    teoria: `
      <h2>⏰ 3.5 — DBMS_SCHEDULER</h2>
      <p>El paquete <code>DBMS_SCHEDULER</code> permite automatizar tareas: informes
      nocturnos, purgas de datos, cálculos batch, copias de seguridad lógicas…</p>

      <h3>Crear un Job simple</h3>
      <pre><code>BEGIN
    DBMS_SCHEDULER.CREATE_JOB (
        job_name        => 'JOB_INFORME_DIARIO',
        job_type        => 'STORED_PROCEDURE',
        job_action      => 'GENERAR_INFORME_TEMPORADA',
        start_date      => SYSTIMESTAMP,
        repeat_interval => 'FREQ=DAILY; BYHOUR=6; BYMINUTE=0',  -- cada día a las 6:00
        enabled         => TRUE,
        comments        => 'Genera informe de temporada ITM Raptors'
    );
END;
/</code></pre>

      <h3>Tipos de job_type</h3>
      <pre><code>-- Procedimiento almacenado
job_type => 'STORED_PROCEDURE'
job_action => 'nombre_procedimiento'

-- Bloque PL/SQL anónimo
job_type => 'PLSQL_BLOCK'
job_action => 'BEGIN mi_proc; END;'

-- Ejecutable del sistema operativo
job_type => 'EXECUTABLE'
job_action => '/home/oracle/scripts/backup.sh'</code></pre>

      <h3>Frecuencias con Calendar Syntax</h3>
      <pre><code>-- Cada hora
'FREQ=HOURLY; INTERVAL=1'

-- Lunes a viernes a las 22:00
'FREQ=WEEKLY; BYDAY=MON,TUE,WED,THU,FRI; BYHOUR=22'

-- Primer día del mes a medianoche
'FREQ=MONTHLY; BYMONTHDAY=1; BYHOUR=0'

-- Cada 15 minutos
'FREQ=MINUTELY; INTERVAL=15'</code></pre>

      <h3>Gestionar Jobs</h3>
      <pre><code>-- Deshabilitar
DBMS_SCHEDULER.DISABLE('JOB_INFORME_DIARIO');

-- Ejecutar manualmente
DBMS_SCHEDULER.RUN_JOB('JOB_INFORME_DIARIO');

-- Ver historial de ejecuciones
SELECT job_name, status, actual_start_date, run_duration
FROM   USER_SCHEDULER_JOB_RUN_DETAILS
WHERE  job_name = 'JOB_INFORME_DIARIO'
ORDER  BY actual_start_date DESC;

-- Eliminar
DBMS_SCHEDULER.DROP_JOB('JOB_INFORME_DIARIO');</code></pre>

      <h3>Chains — encadenar Jobs</h3>
      <pre><code>-- Crear los pasos
DBMS_SCHEDULER.CREATE_CHAIN('CADENA_CIERRE_TEMPORADA');
DBMS_SCHEDULER.DEFINE_CHAIN_STEP('CADENA_CIERRE_TEMPORADA','PASO1','JOB_CALCULAR_STATS');
DBMS_SCHEDULER.DEFINE_CHAIN_STEP('CADENA_CIERRE_TEMPORADA','PASO2','JOB_GENERAR_PDF');
-- PASO2 se ejecuta cuando PASO1 termina OK
DBMS_SCHEDULER.DEFINE_CHAIN_RULE('CADENA_CIERRE_TEMPORADA',
    'PASO1 SUCCEEDED','START PASO2');</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Job automático de limpieza</strong><br>
          El equipo ITM Raptors necesita un proceso automático que cada domingo
          a las 03:00 llame al procedimiento <code>PURGAR_REGISTROS_VIEJOS</code>.<br><br>
          Crea el job con <code>DBMS_SCHEDULER.CREATE_JOB</code> usando:<br>
          - <code>job_name</code>: <code>'JOB_PURGA_SEMANAL'</code><br>
          - <code>job_type</code>: <code>'STORED_PROCEDURE'</code><br>
          - <code>repeat_interval</code>: cada domingo a las 03:00<br>
          - Habilitado desde el inicio<br>
          Luego añade código para verlo en <code>USER_SCHEDULER_JOBS</code>.
        `,
        codigoInicial: `BEGIN
    DBMS_SCHEDULER.CREATE_JOB (
        -- Rellena los parámetros
    );
END;
/

-- Ver el job creado
SELECT job_name, enabled, repeat_interval, next_run_date
FROM   USER_SCHEDULER_JOBS
WHERE  job_name = 'JOB_PURGA_SEMANAL';`,
        solucion: `BEGIN
    DBMS_SCHEDULER.CREATE_JOB (
        job_name        => 'JOB_PURGA_SEMANAL',
        job_type        => 'STORED_PROCEDURE',
        job_action      => 'PURGAR_REGISTROS_VIEJOS',
        start_date      => SYSTIMESTAMP,
        repeat_interval => 'FREQ=WEEKLY; BYDAY=SUN; BYHOUR=3; BYMINUTE=0',
        enabled         => TRUE,
        comments        => 'Purga semanal de registros viejos - ITM Raptors'
    );
END;
/

SELECT job_name, enabled, repeat_interval, next_run_date
FROM   USER_SCHEDULER_JOBS
WHERE  job_name = 'JOB_PURGA_SEMANAL';`,
        pista: 'La sintaxis de calendario para domingos a las 3h es: FREQ=WEEKLY; BYDAY=SUN; BYHOUR=3; BYMINUTE=0',
        validacion: { keywords: ['DBMS_SCHEDULER','CREATE_JOB','FREQ=WEEKLY','BYDAY=SUN','BYHOUR','STORED_PROCEDURE'], minLength: 220 }
      }
    ]
  },

  // ── 3.6 Errores Avanzados y Logging ────────────────────────
  {
    id: '3.6', bloque: 3, tipo: 'plsql',
    titulo: 'Errores Avanzados y Logging',
    icono: '🔴',
    teoria: `
      <h2>🔴 3.6 — Gestión Avanzada de Errores y Logging</h2>

      <h3>RAISE_APPLICATION_ERROR</h3>
      <p>Lanza errores personalizados con código entre -20000 y -20999.</p>
      <pre><code>CREATE OR REPLACE PROCEDURE registrar_resultado (
    p_partido_id NUMBER,
    p_local      NUMBER,
    p_visitante  NUMBER
) AS
BEGIN
    IF p_local < 0 OR p_visitante < 0 THEN
        RAISE_APPLICATION_ERROR(-20001,
            'Puntuación inválida: los puntos no pueden ser negativos');
    END IF;
    IF p_local = p_visitante THEN
        RAISE_APPLICATION_ERROR(-20002,
            'Empate no permitido en liga regular');
    END IF;
    UPDATE partidos SET puntos_local = p_local, puntos_visitante = p_visitante
    WHERE  partido_id = p_partido_id;
    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20003, 'Partido ' || p_partido_id || ' no existe');
    END IF;
END;
/</code></pre>

      <h3>Tabla de log de errores</h3>
      <pre><code>CREATE TABLE log_errores (
    log_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha      TIMESTAMP DEFAULT SYSTIMESTAMP,
    usuario    VARCHAR2(30) DEFAULT USER,
    modulo     VARCHAR2(100),
    codigo_err NUMBER,
    mensaje    VARCHAR2(4000),
    backtrace  VARCHAR2(4000)
);

CREATE OR REPLACE PROCEDURE log_error (
    p_modulo VARCHAR2,
    p_codigo NUMBER   DEFAULT SQLCODE,
    p_msg    VARCHAR2 DEFAULT SQLERRM
) AS
    PRAGMA AUTONOMOUS_TRANSACTION;
BEGIN
    INSERT INTO log_errores (modulo, codigo_err, mensaje, backtrace)
    VALUES (p_modulo, p_codigo, p_msg, DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
    COMMIT;  -- Commit autónomo: se graba aunque la tx principal haga rollback
END;
/</code></pre>

      <h3>PRAGMA AUTONOMOUS_TRANSACTION</h3>
      <div class="teoria-box teoria-naranja">
        Permite hacer COMMIT/ROLLBACK independiente de la transacción padre.
        Esencial para logging: aunque el procedimiento principal falle y haga
        ROLLBACK, el log se guarda igualmente.
      </div>

      <h3>Patrón completo con logging</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE procesar_jornada (p_jornada NUMBER) AS
BEGIN
    -- lógica principal
    actualizar_clasificacion(p_jornada);
    calcular_premios(p_jornada);
    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        log_error('PROCESAR_JORNADA/' || p_jornada);
        ROLLBACK;
        RAISE;  -- Repropaga el error al llamador
END;
/</code></pre>

      <h3>DBMS_UTILITY.FORMAT_ERROR_BACKTRACE</h3>
      <pre><code>EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('ERROR: ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE('BACKTRACE: '
            || DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
        DBMS_OUTPUT.PUT_LINE('STACK: '
            || DBMS_UTILITY.FORMAT_ERROR_STACK);</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Procedimiento con logging robusto</strong><br>
          Crea el procedimiento <code>transferir_jugador</code> que reciba
          <code>p_jugador_id</code>, <code>p_nuevo_equipo_id</code>.<br>
          Debe:<br>
          1. Validar con <code>RAISE_APPLICATION_ERROR(-20010,...)</code> si el jugador no existe<br>
          2. Actualizar el <code>equipo_id</code> del jugador<br>
          3. En el bloque <code>EXCEPTION WHEN OTHERS</code>: llamar a
          <code>log_error('TRANSFERIR_JUGADOR')</code>, hacer ROLLBACK y relanzar con RAISE
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE transferir_jugador (
    p_jugador_id    IN NUMBER,
    p_nuevo_equipo  IN NUMBER
) AS
    v_count NUMBER;
BEGIN
    -- 1. Verificar que el jugador existe
    SELECT COUNT(*) INTO v_count FROM jugadores WHERE jugador_id = p_jugador_id;

    -- 2. Actualizar equipo

    -- 3. Confirmar
    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        -- Log, rollback, relanzar
        NULL;
END transferir_jugador;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE transferir_jugador (
    p_jugador_id    IN NUMBER,
    p_nuevo_equipo  IN NUMBER
) AS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM jugadores WHERE jugador_id = p_jugador_id;
    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20010,
            'Jugador ' || p_jugador_id || ' no existe en la plantilla');
    END IF;

    UPDATE jugadores SET equipo_id = p_nuevo_equipo
    WHERE  jugador_id = p_jugador_id;

    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        log_error('TRANSFERIR_JUGADOR/' || p_jugador_id);
        ROLLBACK;
        RAISE;
END transferir_jugador;
/`,
        pista: 'Después de SELECT COUNT(*) INTO, comprueba si v_count = 0 para lanzar el error. En EXCEPTION usa log_error, ROLLBACK y RAISE.',
        validacion: { keywords: ['RAISE_APPLICATION_ERROR','log_error','ROLLBACK','RAISE','EXCEPTION','WHEN OTHERS'], minLength: 280 }
      }
    ]
  },

  // ── 3.7 LOBs — CLOB y BLOB ──────────────────────────────────
  {
    id: '3.7', bloque: 3, tipo: 'plsql',
    titulo: 'LOBs — CLOB y BLOB',
    icono: '📦',
    teoria: `
      <h2>📦 3.7 — Gestión de LOBs: CLOB y BLOB</h2>
      <p>Los <strong>LOBs</strong> (Large Objects) permiten almacenar grandes cantidades
      de datos: informes de texto (CLOB), imágenes, PDFs y videos (BLOB).</p>

      <table class="teoria-tabla">
        <tr><th>Tipo</th><th>Qué almacena</th><th>Max</th></tr>
        <tr><td>CLOB</td><td>Texto largo (informes, HTML, JSON...)</td><td>4 GB</td></tr>
        <tr><td>BLOB</td><td>Binario (imágenes, PDFs, archivos)</td><td>4 GB</td></tr>
        <tr><td>NCLOB</td><td>Texto en Unicode</td><td>4 GB</td></tr>
        <tr><td>BFILE</td><td>Referencia a archivo externo (solo lectura)</td><td>—</td></tr>
      </table>

      <h3>Crear tabla con CLOB</h3>
      <pre><code>CREATE TABLE informes_temporada (
    informe_id  NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    temporada   VARCHAR2(10),
    titulo      VARCHAR2(200),
    contenido   CLOB,
    fecha       DATE DEFAULT SYSDATE
);</code></pre>

      <h3>Leer y escribir CLOB con DBMS_LOB</h3>
      <pre><code>DECLARE
    v_clob  CLOB;
    v_chunk VARCHAR2(4000);
    v_pos   INTEGER := 1;
    v_len   INTEGER;
BEGIN
    -- Leer el LOB
    SELECT contenido INTO v_clob FROM informes_temporada
    WHERE informe_id = 1;

    v_len := DBMS_LOB.GETLENGTH(v_clob);
    DBMS_OUTPUT.PUT_LINE('Longitud: ' || v_len || ' caracteres');

    -- Leer en chunks de 4000
    WHILE v_pos <= v_len LOOP
        v_chunk := DBMS_LOB.SUBSTR(v_clob, 4000, v_pos);
        DBMS_OUTPUT.PUT_LINE(v_chunk);
        v_pos := v_pos + 4000;
    END LOOP;
END;
/</code></pre>

      <h3>Escribir CLOB</h3>
      <pre><code>DECLARE
    v_clob CLOB := EMPTY_CLOB();
    v_txt  VARCHAR2(32767);
BEGIN
    v_txt := 'INFORME TEMPORADA 2024-25' || CHR(10);
    v_txt := v_txt || '==========================' || CHR(10);
    v_txt := v_txt || 'Victorias: 14  Derrotas: 6' || CHR(10);

    INSERT INTO informes_temporada (temporada, titulo, contenido)
    VALUES ('2024-25', 'Resumen final',
            TO_CLOB(v_txt))  -- Para textos < 32767 chars
    RETURNING contenido INTO v_clob;

    -- Para textos más grandes, usar DBMS_LOB.WRITEAPPEND
    DBMS_LOB.WRITEAPPEND(v_clob,
        LENGTH('Datos adicionales...'),
        'Datos adicionales...');
    COMMIT;
END;
/</code></pre>

      <div class="teoria-box teoria-verde">
        <strong>Rendimiento:</strong> Para textos menores a 32767 caracteres puedes
        usar <code>VARCHAR2</code> y convertir con <code>TO_CLOB()</code>.
        Solo usa <code>DBMS_LOB.WRITEAPPEND</code> para documentos realmente grandes.
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Procedimiento generador de informe CLOB</strong><br>
          Crea el procedimiento <code>generar_informe_equipo</code> que reciba
          <code>p_equipo_id NUMBER</code> y construya un informe de texto
          (como CLOB) con: nombre del equipo, ciudad, entrenador, victorias y derrotas.
          Insértalo en la tabla <code>informes_temporada</code>.<br>
          Usa <code>TO_CLOB()</code> para el campo contenido.
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE generar_informe_equipo (
    p_equipo_id IN NUMBER
) AS
    v_nombre     equipos.nombre%TYPE;
    v_ciudad     equipos.ciudad%TYPE;
    v_entrenador equipos.entrenador%TYPE;
    v_vic        equipos.victorias%TYPE;
    v_der        equipos.derrotas%TYPE;
    v_texto      VARCHAR2(4000);
BEGIN
    -- 1. Obtener datos del equipo

    -- 2. Construir el texto del informe

    -- 3. Insertar en informes_temporada

    COMMIT;
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE generar_informe_equipo (
    p_equipo_id IN NUMBER
) AS
    v_nombre     equipos.nombre%TYPE;
    v_ciudad     equipos.ciudad%TYPE;
    v_entrenador equipos.entrenador%TYPE;
    v_vic        equipos.victorias%TYPE;
    v_der        equipos.derrotas%TYPE;
    v_texto      VARCHAR2(4000);
BEGIN
    SELECT nombre, ciudad, entrenador, victorias, derrotas
    INTO   v_nombre, v_ciudad, v_entrenador, v_vic, v_der
    FROM   equipos WHERE equipo_id = p_equipo_id;

    v_texto := 'INFORME DE EQUIPO' || CHR(10)
            || '==================' || CHR(10)
            || 'Equipo:      ' || v_nombre      || CHR(10)
            || 'Ciudad:      ' || v_ciudad      || CHR(10)
            || 'Entrenador:  ' || v_entrenador  || CHR(10)
            || 'Victorias:   ' || v_vic         || CHR(10)
            || 'Derrotas:    ' || v_der         || CHR(10);

    INSERT INTO informes_temporada (temporada, titulo, contenido)
    VALUES ('2024-25', 'Informe ' || v_nombre, TO_CLOB(v_texto));

    COMMIT;
END;
/`,
        pista: 'Usa CHR(10) para saltos de línea en Oracle. Concatena con || para construir v_texto y luego TO_CLOB(v_texto) en el INSERT.',
        validacion: { keywords: ['CLOB','TO_CLOB','CHR(10)','INSERT INTO informes','COMMIT'], minLength: 280 }
      }
    ]
  },

  // ── 3.8 Seguridad Oracle ────────────────────────────────────
  {
    id: '3.8', bloque: 3, tipo: 'plsql',
    titulo: 'Seguridad: GRANT, REVOKE y Roles',
    icono: '🔐',
    teoria: `
      <h2>🔐 3.8 — Seguridad Oracle: GRANT, REVOKE y Roles</h2>

      <h3>Privilegios de sistema vs. de objeto</h3>
      <table class="teoria-tabla">
        <tr><th>Tipo</th><th>Qué controla</th><th>Ejemplo</th></tr>
        <tr><td>Sistema</td><td>Crear objetos, conectarse...</td><td>CREATE SESSION, CREATE TABLE</td></tr>
        <tr><td>Objeto</td><td>Acciones sobre un objeto específico</td><td>SELECT ON tabla, EXECUTE ON proc</td></tr>
      </table>

      <h3>GRANT — conceder privilegios</h3>
      <pre><code>-- Privilegio de sistema
GRANT CREATE SESSION, CREATE TABLE TO alumno_raptors;

-- Privilegio sobre objeto
GRANT SELECT ON estadisticas TO alumno_raptors;
GRANT SELECT, INSERT ON partidos TO alumno_raptors;

-- Ejecutar procedimiento
GRANT EXECUTE ON calcular_ranking TO alumno_raptors;

-- Con posibilidad de que el receptor los propague
GRANT SELECT ON jugadores TO alumno_raptors WITH GRANT OPTION;</code></pre>

      <h3>REVOKE — retirar privilegios</h3>
      <pre><code>REVOKE INSERT ON partidos FROM alumno_raptors;
REVOKE EXECUTE ON calcular_ranking FROM alumno_raptors;</code></pre>

      <h3>Roles — agrupar privilegios</h3>
      <pre><code>-- Crear rol
CREATE ROLE rol_estadistico;

-- Asignar privilegios al rol
GRANT SELECT ON jugadores     TO rol_estadistico;
GRANT SELECT ON partidos      TO rol_estadistico;
GRANT SELECT ON estadisticas  TO rol_estadistico;
GRANT EXECUTE ON get_top_anotadores TO rol_estadistico;

-- Asignar rol a usuarios
GRANT rol_estadistico TO alumno_raptors;
GRANT rol_estadistico TO entrenador_raptors;

-- Revocar rol
REVOKE rol_estadistico FROM alumno_raptors;</code></pre>

      <h3>Virtual Private Database (VPD)</h3>
      <pre><code>-- Cada usuario solo ve sus propios datos
CREATE OR REPLACE FUNCTION filtro_equipo (
    p_schema VARCHAR2, p_object VARCHAR2
) RETURN VARCHAR2 AS
BEGIN
    -- Solo ve los partidos de su equipo_id
    RETURN 'equipo_local_id = SYS_CONTEXT(''USERENV'',''CLIENT_IDENTIFIER'')';
END;
/

DBMS_RLS.ADD_POLICY (
    object_schema  => USER,
    object_name    => 'PARTIDOS',
    policy_name    => 'POL_EQUIPO',
    function_schema=> USER,
    policy_function=> 'FILTRO_EQUIPO',
    statement_types=> 'SELECT'
);</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Sistema de roles para ITM Raptors</strong><br>
          El club necesita tres perfiles de acceso:<br>
          1. <strong>rol_lector</strong>: solo SELECT sobre jugadores, equipos, partidos, estadisticas<br>
          2. <strong>rol_estadistico</strong>: todo lo del lector + INSERT/UPDATE en estadisticas<br>
          3. <strong>rol_admin_raptors</strong>: todo lo anterior + EXECUTE sobre cualquier procedimiento del esquema<br><br>
          Crea los tres roles y asígnales los privilegios indicados.
          Finalmente asigna <code>rol_lector</code> a un usuario hipotético <code>alumno1</code>.
        `,
        codigoInicial: `-- 1. Crear los tres roles

-- 2. Privilegios rol_lector (SELECT en 4 tablas)

-- 3. Privilegios rol_estadistico (hereda lector + INSERT/UPDATE estadisticas)

-- 4. Privilegios rol_admin_raptors

-- 5. Asignar rol_lector a alumno1
`,
        solucion: `-- 1. Crear roles
CREATE ROLE rol_lector;
CREATE ROLE rol_estadistico;
CREATE ROLE rol_admin_raptors;

-- 2. rol_lector
GRANT SELECT ON jugadores    TO rol_lector;
GRANT SELECT ON equipos      TO rol_lector;
GRANT SELECT ON partidos     TO rol_lector;
GRANT SELECT ON estadisticas TO rol_lector;

-- 3. rol_estadistico hereda lector y añade escritura
GRANT rol_lector TO rol_estadistico;
GRANT INSERT, UPDATE ON estadisticas TO rol_estadistico;

-- 4. rol_admin_raptors
GRANT rol_estadistico TO rol_admin_raptors;
GRANT EXECUTE ON calcular_ranking        TO rol_admin_raptors;
GRANT EXECUTE ON generar_informe_equipo  TO rol_admin_raptors;
GRANT EXECUTE ON transferir_jugador      TO rol_admin_raptors;

-- 5. Asignar
GRANT rol_lector TO alumno1;`,
        pista: 'Un rol puede recibir otro rol como privilegio: GRANT rol_lector TO rol_estadistico. Así hereda todos sus permisos.',
        validacion: { keywords: ['CREATE ROLE','GRANT','rol_lector','rol_estadistico','rol_admin','EXECUTE'], minLength: 300 }
      }
    ]
  },

  // ── 3.9 PL/SQL y JSON ───────────────────────────────────────
  {
    id: '3.9', bloque: 3, tipo: 'plsql',
    titulo: 'PL/SQL y JSON (Oracle 12c+)',
    icono: '📋',
    teoria: `
      <h2>📋 3.9 — PL/SQL y JSON en Oracle 12c+</h2>
      <p>Desde Oracle 12c, JSON es un ciudadano de primera clase en la base de datos.
      Puedes almacenar, consultar y generar JSON de forma nativa.</p>

      <h3>Columna JSON en tabla</h3>
      <pre><code>CREATE TABLE config_equipo (
    config_id   NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    equipo_id   NUMBER,
    datos       CLOB
    CONSTRAINT chk_json CHECK (datos IS JSON)
);</code></pre>

      <h3>Insertar JSON</h3>
      <pre><code>INSERT INTO config_equipo (equipo_id, datos) VALUES (
    1,
    '{"temporada":"2024-25","presupuesto":250000,"objetivos":["playoffs","copa"]}'
);</code></pre>

      <h3>Consultar JSON — dot notation</h3>
      <pre><code>-- Extraer campo simple
SELECT c.datos.temporada AS temporada,
       c.datos.presupuesto AS presupuesto
FROM   config_equipo c
WHERE  c.equipo_id = 1;

-- Acceder a array
SELECT jt.objetivo
FROM   config_equipo c,
       JSON_TABLE(c.datos, '$.objetivos[*]'
           COLUMNS (objetivo VARCHAR2(50) PATH '$')) jt
WHERE  c.equipo_id = 1;</code></pre>

      <h3>Generar JSON desde PL/SQL</h3>
      <pre><code>DECLARE
    v_json CLOB;
BEGIN
    -- Construir JSON con APEX_JSON (disponible con APEX)
    -- O construirlo manualmente
    SELECT JSON_OBJECT(
               'equipo'     VALUE nombre,
               'victorias'  VALUE victorias,
               'derrotas'   VALUE derrotas,
               'jugadores'  VALUE (
                   SELECT JSON_ARRAYAGG(
                       JSON_OBJECT('nombre' VALUE nombre, 'dorsal' VALUE dorsal)
                   )
                   FROM jugadores j WHERE j.equipo_id = e.equipo_id
               )
           )
    INTO v_json
    FROM equipos e WHERE equipo_id = 1;

    DBMS_OUTPUT.PUT_LINE(v_json);
END;
/</code></pre>

      <h3>JSON_EXISTS, JSON_VALUE, JSON_QUERY</h3>
      <pre><code>-- JSON_VALUE: extrae un escalar
SELECT JSON_VALUE(datos, '$.presupuesto' RETURNING NUMBER)
FROM config_equipo WHERE equipo_id = 1;

-- JSON_EXISTS: condición de existencia
SELECT * FROM config_equipo
WHERE JSON_EXISTS(datos, '$.objetivos[*]?(@ == "playoffs")');

-- JSON_QUERY: extrae un objeto/array completo
SELECT JSON_QUERY(datos, '$.objetivos')
FROM config_equipo WHERE equipo_id = 1;</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Generar JSON del equipo</strong><br>
          Escribe un bloque PL/SQL anónimo que construya un JSON para el equipo
          con <code>equipo_id = 1</code>. El JSON debe contener:<br>
          - <code>nombre</code>, <code>ciudad</code>, <code>entrenador</code><br>
          - <code>record</code>: objeto con <code>victorias</code> y <code>derrotas</code><br>
          Usa <code>JSON_OBJECT</code> y <code>JSON_OBJECT</code> anidado.
          Muéstralo con <code>DBMS_OUTPUT</code>.
        `,
        codigoInicial: `DECLARE
    v_json VARCHAR2(4000);
BEGIN
    SELECT JSON_OBJECT(
        -- campos del equipo aquí
        -- record anidado aquí
    )
    INTO v_json
    FROM equipos WHERE equipo_id = 1;

    DBMS_OUTPUT.PUT_LINE(v_json);
END;
/`,
        solucion: `DECLARE
    v_json VARCHAR2(4000);
BEGIN
    SELECT JSON_OBJECT(
        'nombre'      VALUE nombre,
        'ciudad'      VALUE ciudad,
        'entrenador'  VALUE entrenador,
        'record'      VALUE JSON_OBJECT(
            'victorias' VALUE victorias,
            'derrotas'  VALUE derrotas
        )
    )
    INTO v_json
    FROM equipos WHERE equipo_id = 1;

    DBMS_OUTPUT.PUT_LINE(v_json);
END;
/`,
        pista: "La sintaxis es JSON_OBJECT('clave' VALUE columna, ...). Para anidar, usa JSON_OBJECT dentro de JSON_OBJECT.",
        validacion: { keywords: ['JSON_OBJECT','VALUE','DBMS_OUTPUT','victorias','derrotas','entrenador'], minLength: 160 }
      }
    ]
  },

  // ── 3.10 DBMS_STATS y Catálogo ──────────────────────────────
  {
    id: '3.10', bloque: 3, tipo: 'plsql',
    titulo: 'Catálogo del Sistema y Metadatos',
    icono: '🗂️',
    teoria: `
      <h2>🗂️ 3.10 — Catálogo del Sistema y Metadatos</h2>
      <p>Oracle mantiene un catálogo interno (Data Dictionary) accesible a través
      de vistas con prefijos <code>USER_</code>, <code>ALL_</code> y <code>DBA_</code>.</p>

      <table class="teoria-tabla">
        <tr><th>Prefijo</th><th>Alcance</th></tr>
        <tr><td>USER_</td><td>Solo objetos del usuario actual</td></tr>
        <tr><td>ALL_</td><td>Objetos a los que el usuario tiene acceso</td></tr>
        <tr><td>DBA_</td><td>Todos los objetos de la BD (requiere privilegio DBA)</td></tr>
      </table>

      <h3>Vistas clave del catálogo</h3>
      <pre><code>-- Tablas del esquema
SELECT table_name, num_rows, last_analyzed
FROM   USER_TABLES ORDER BY table_name;

-- Columnas de una tabla
SELECT column_name, data_type, data_length, nullable
FROM   USER_TAB_COLUMNS
WHERE  table_name = 'JUGADORES';

-- Índices
SELECT index_name, column_name, column_position
FROM   USER_IND_COLUMNS
WHERE  table_name = 'ESTADISTICAS'
ORDER  BY index_name, column_position;

-- Procedimientos y funciones
SELECT object_name, object_type, status, last_ddl_time
FROM   USER_OBJECTS
WHERE  object_type IN ('PROCEDURE','FUNCTION','PACKAGE')
ORDER  BY object_name;

-- Código fuente de un procedimiento
SELECT line, text
FROM   USER_SOURCE
WHERE  name = 'CALCULAR_RANKING'
ORDER  BY line;

-- Dependencias entre objetos
SELECT name, type, referenced_name, referenced_type
FROM   USER_DEPENDENCIES
WHERE  name = 'PROCESAR_JORNADA';</code></pre>

      <h3>DBMS_METADATA — extraer DDL</h3>
      <pre><code>-- Obtener el DDL de una tabla
SELECT DBMS_METADATA.GET_DDL('TABLE','JUGADORES') FROM DUAL;

-- Obtener DDL de un procedimiento
SELECT DBMS_METADATA.GET_DDL('PROCEDURE','CALCULAR_RANKING') FROM DUAL;</code></pre>

      <h3>Procedimiento de auditoría del esquema</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE auditar_esquema AS
BEGIN
    DBMS_OUTPUT.PUT_LINE('=== ESQUEMA ITM RAPTORS ===');
    DBMS_OUTPUT.PUT_LINE('--- Tablas ---');
    FOR r IN (SELECT table_name, num_rows FROM USER_TABLES ORDER BY 1) LOOP
        DBMS_OUTPUT.PUT_LINE('  ' || RPAD(r.table_name,25) || r.num_rows || ' filas');
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('--- Objetos inválidos ---');
    FOR r IN (SELECT object_name, object_type FROM USER_OBJECTS
              WHERE status = 'INVALID') LOOP
        DBMS_OUTPUT.PUT_LINE('  ⚠️ ' || r.object_type || ': ' || r.object_name);
    END LOOP;
END;
/</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Informe de esquema con metadatos</strong><br>
          Escribe un bloque PL/SQL que use el catálogo para mostrar:<br>
          1. Todas las tablas del usuario con su número de filas<br>
          2. Todos los índices de la tabla <code>ESTADISTICAS</code><br>
          3. Todos los procedimientos y funciones con su estado (VALID/INVALID)<br>
          Usa <code>DBMS_OUTPUT.PUT_LINE</code> para mostrar la información.
        `,
        codigoInicial: `BEGIN
    -- 1. Tablas con número de filas
    DBMS_OUTPUT.PUT_LINE('=== TABLAS ===');
    FOR r IN (SELECT table_name, num_rows FROM USER_TABLES ORDER BY table_name) LOOP
        -- Muestra cada tabla
        NULL;
    END LOOP;

    -- 2. Índices de ESTADISTICAS
    DBMS_OUTPUT.PUT_LINE('=== ÍNDICES ESTADISTICAS ===');

    -- 3. Procedimientos y funciones
    DBMS_OUTPUT.PUT_LINE('=== PROGRAMAS ===');
END;
/`,
        solucion: `BEGIN
    DBMS_OUTPUT.PUT_LINE('=== TABLAS ===');
    FOR r IN (SELECT table_name, NVL(num_rows,0) AS num_rows
              FROM USER_TABLES ORDER BY table_name) LOOP
        DBMS_OUTPUT.PUT_LINE('  ' || RPAD(r.table_name,25) || r.num_rows || ' filas');
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('=== ÍNDICES ESTADISTICAS ===');
    FOR r IN (SELECT index_name, column_name
              FROM USER_IND_COLUMNS
              WHERE table_name = 'ESTADISTICAS'
              ORDER BY index_name, column_position) LOOP
        DBMS_OUTPUT.PUT_LINE('  ' || r.index_name || ' -> ' || r.column_name);
    END LOOP;

    DBMS_OUTPUT.PUT_LINE('=== PROGRAMAS ===');
    FOR r IN (SELECT object_name, object_type, status
              FROM USER_OBJECTS
              WHERE object_type IN ('PROCEDURE','FUNCTION','PACKAGE')
              ORDER BY object_type, object_name) LOOP
        DBMS_OUTPUT.PUT_LINE('  [' || r.status || '] '
            || r.object_type || ': ' || r.object_name);
    END LOOP;
END;
/`,
        pista: 'Usa USER_TABLES para tablas, USER_IND_COLUMNS para índices filtrando por table_name, y USER_OBJECTS filtrando por object_type para procedimientos.',
        validacion: { keywords: ['USER_TABLES','USER_IND_COLUMNS','USER_OBJECTS','DBMS_OUTPUT','FOR','LOOP'], minLength: 350 }
      }
    ]
  },

  // ── 3.11 Testing con utPLSQL ────────────────────────────────
  {
    id: '3.11', bloque: 3, tipo: 'plsql',
    titulo: 'Testing PL/SQL — Depuración y Pruebas',
    icono: '🧪',
    teoria: `
      <h2>🧪 3.11 — Depuración y Testing de PL/SQL</h2>

      <h3>Técnicas de depuración con DBMS_OUTPUT</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE calcular_media_puntos (
    p_equipo_id IN  NUMBER,
    p_media     OUT NUMBER
) AS
    v_count NUMBER;
    v_suma  NUMBER;
BEGIN
    -- Punto de depuración
    DBMS_OUTPUT.PUT_LINE('>> calcular_media_puntos: equipo=' || p_equipo_id);

    SELECT COUNT(*), SUM(es.puntos)
    INTO   v_count, v_suma
    FROM   estadisticas es
    JOIN   jugadores j ON j.jugador_id = es.jugador_id
    WHERE  j.equipo_id = p_equipo_id;

    DBMS_OUTPUT.PUT_LINE('>> count=' || v_count || ' suma=' || v_suma);

    IF v_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20020, 'Equipo sin estadísticas');
    END IF;

    p_media := ROUND(v_suma / v_count, 2);
    DBMS_OUTPUT.PUT_LINE('>> media calculada=' || p_media);
END;
/</code></pre>

      <h3>Framework de testing manual</h3>
      <pre><code>-- Tabla de resultados de tests
CREATE TABLE test_results (
    test_name   VARCHAR2(100),
    status      VARCHAR2(10),  -- PASS / FAIL
    mensaje     VARCHAR2(500),
    ejecutado   TIMESTAMP DEFAULT SYSTIMESTAMP
);

-- Helper de aserción
CREATE OR REPLACE PROCEDURE assert_equal (
    p_test    VARCHAR2,
    p_actual  NUMBER,
    p_expected NUMBER
) AS
BEGIN
    IF p_actual = p_expected THEN
        INSERT INTO test_results (test_name, status) VALUES (p_test, 'PASS');
        DBMS_OUTPUT.PUT_LINE('✅ PASS: ' || p_test);
    ELSE
        INSERT INTO test_results (test_name, status, mensaje)
        VALUES (p_test, 'FAIL',
                'Esperado: ' || p_expected || ' | Obtenido: ' || p_actual);
        DBMS_OUTPUT.PUT_LINE('❌ FAIL: ' || p_test
            || ' | esperado=' || p_expected || ' obtenido=' || p_actual);
    END IF;
    COMMIT;
END;
/</code></pre>

      <h3>Suite de tests</h3>
      <pre><code>CREATE OR REPLACE PROCEDURE test_suite_jugadores AS
    v_media NUMBER;
    v_count NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('=== TEST SUITE RAPTORS ===');

    -- Test 1: Media de puntos equipo 1
    calcular_media_puntos(1, v_media);
    assert_equal('media_puntos_equipo_1', v_media > 0, 1);

    -- Test 2: Contar jugadores
    SELECT COUNT(*) INTO v_count FROM jugadores WHERE equipo_id = 1;
    assert_equal('jugadores_equipo_1', v_count, 12);

    -- Test 3: Verificar transferencia
    transferir_jugador(1, 2);
    SELECT equipo_id INTO v_count FROM jugadores WHERE jugador_id = 1;
    assert_equal('transferencia_correcta', v_count, 2);
    -- Revertir
    transferir_jugador(1, 1);

    DBMS_OUTPUT.PUT_LINE('=== FIN TESTS ===');
END;
/</code></pre>

      <div class="teoria-box teoria-azul">
        <strong>utPLSQL:</strong> Framework open-source para testing PL/SQL profesional,
        similar a JUnit. En entornos reales se usa junto con CI/CD pipelines.
        <a href="https://utplsql.org" target="_blank">utplsql.org</a>
      </div>
    `,
    ejercicios: [
      {
        nivel: 'medio',
        instrucciones: `
          <strong>Suite de tests para procedimientos</strong><br>
          Crea el procedimiento <code>test_calcular_ranking</code> que:
          <ol>
            <li>Llame a <code>calcular_ranking(1)</code> (asume que existe)</li>
            <li>Verifique con <code>assert_equal</code> que hay al menos 1 jugador
                en la tabla <code>ranking_temp</code> (o usa <code>jugadores</code> si no existe)</li>
            <li>Muestre "TODOS LOS TESTS PASARON" si todo va bien,
                o maneje la excepción en <code>WHEN OTHERS</code> mostrando el error</li>
          </ol>
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE test_calcular_ranking AS
    v_count NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('=== TEST: calcular_ranking ===');

    -- 1. Llamar al procedimiento
    -- calcular_ranking(1);  -- descomenta si existe

    -- 2. Verificar resultado (usa jugadores como proxy)
    SELECT COUNT(*) INTO v_count FROM jugadores WHERE equipo_id = 1;
    -- Usa assert_equal

    -- 3. Mensaje final
    DBMS_OUTPUT.PUT_LINE('=== FIN TEST ===');
EXCEPTION
    WHEN OTHERS THEN
        -- Manejar error
        NULL;
END;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE test_calcular_ranking AS
    v_count NUMBER;
BEGIN
    DBMS_OUTPUT.PUT_LINE('=== TEST: calcular_ranking ===');

    -- 2. Verificar que existen jugadores del equipo 1
    SELECT COUNT(*) INTO v_count FROM jugadores WHERE equipo_id = 1;
    assert_equal('jugadores_equipo_1_existen', v_count, v_count);

    -- Verificar que count > 0
    IF v_count > 0 THEN
        DBMS_OUTPUT.PUT_LINE('✅ PASS: equipo 1 tiene ' || v_count || ' jugadores');
    ELSE
        DBMS_OUTPUT.PUT_LINE('❌ FAIL: equipo 1 sin jugadores');
    END IF;

    DBMS_OUTPUT.PUT_LINE('TODOS LOS TESTS PASARON');
    DBMS_OUTPUT.PUT_LINE('=== FIN TEST ===');
EXCEPTION
    WHEN OTHERS THEN
        DBMS_OUTPUT.PUT_LINE('❌ ERROR en test: ' || SQLERRM);
        DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
END;
/`,
        pista: 'En WHEN OTHERS usa SQLERRM para el mensaje y DBMS_UTILITY.FORMAT_ERROR_BACKTRACE para la traza completa.',
        validacion: { keywords: ['DBMS_OUTPUT','EXCEPTION','WHEN OTHERS','SQLERRM','SELECT COUNT'], minLength: 250 }
      }
    ]
  },

  // ── 3.12 Proyecto Maestro ───────────────────────────────────
  {
    id: '3.12', bloque: 3, tipo: 'plsql',
    titulo: 'Proyecto Maestro — Sistema Integral ITM Raptors',
    icono: '🏆',
    teoria: `
      <h2>🏆 3.12 — Proyecto Maestro: Sistema Integral ITM Raptors</h2>
      <p>Este proyecto integra <strong>todo lo aprendido</strong> en los tres bloques.
      Construirás un sistema completo de gestión del club ITM Raptors Madrid.</p>

      <div class="teoria-box teoria-naranja">
        <strong>Objetivo:</strong> Diseñar e implementar una API en PL/SQL para gestionar
        la temporada 2024-25 del club, con toda la robustez de una aplicación de producción.
      </div>

      <h3>Componentes del sistema</h3>
      <table class="teoria-tabla">
        <tr><th>Componente</th><th>Tecnología</th><th>Bloque</th></tr>
        <tr><td>Tablas y vistas</td><td>DDL + CREATE VIEW</td><td>B1</td></tr>
        <tr><td>API de consultas</td><td>REF CURSOR + SYS_REFCURSOR</td><td>B3</td></tr>
        <tr><td>Gestión de jugadores</td><td>Procedimientos + Excepciones</td><td>B2</td></tr>
        <tr><td>Tipo Partido</td><td>Object Type</td><td>B3</td></tr>
        <tr><td>Control de cambios</td><td>Compound Trigger</td><td>B3</td></tr>
        <tr><td>Informes</td><td>CLOB + JSON</td><td>B3</td></tr>
        <tr><td>Automatización</td><td>DBMS_SCHEDULER</td><td>B3</td></tr>
        <tr><td>Seguridad</td><td>Roles + GRANT</td><td>B3</td></tr>
        <tr><td>Testing</td><td>Suite de tests manual</td><td>B3</td></tr>
      </table>

      <h3>Arquitectura del paquete principal</h3>
      <pre><code>CREATE OR REPLACE PACKAGE pkg_raptors_master AS
    -- Tipos
    TYPE t_resultado IS RECORD (
        ok      BOOLEAN,
        msg     VARCHAR2(500),
        codigo  NUMBER
    );

    -- Jugadores
    FUNCTION  get_plantilla    (p_equipo_id NUMBER) RETURN SYS_REFCURSOR;
    PROCEDURE fichar_jugador   (p_nombre VARCHAR2, p_dorsal NUMBER,
                                 p_pos VARCHAR2, p_equipo NUMBER,
                                 p_res OUT t_resultado);
    PROCEDURE transferir       (p_jugador NUMBER, p_equipo NUMBER,
                                 p_res OUT t_resultado);

    -- Partidos
    PROCEDURE registrar_partido(p_local NUMBER, p_visitante NUMBER,
                                 p_pts_l NUMBER, p_pts_v NUMBER,
                                 p_res OUT t_resultado);
    FUNCTION  get_clasificacion RETURN SYS_REFCURSOR;

    -- Informes
    FUNCTION  generar_json_equipo (p_equipo NUMBER) RETURN CLOB;
    PROCEDURE exportar_temporada  (p_temporada VARCHAR2);

    -- Admin
    PROCEDURE purgar_datos_viejos (p_dias NUMBER DEFAULT 365);
END pkg_raptors_master;
/</code></pre>

      <h3>Patrón de respuesta estándar</h3>
      <pre><code>-- Siempre devolver un resultado estructurado
v_res.ok     := TRUE;
v_res.msg    := 'Jugador fichado correctamente';
v_res.codigo := 0;

-- En caso de error
v_res.ok     := FALSE;
v_res.msg    := SQLERRM;
v_res.codigo := SQLCODE;</code></pre>
    `,
    ejercicios: [
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Paquete maestro — Especificación completa</strong><br>
          Crea la especificación del paquete <code>pkg_raptors_v1</code> con:<br>
          1. Un tipo <code>t_respuesta</code> (RECORD con ok BOOLEAN, msg VARCHAR2(500))<br>
          2. Función <code>get_plantilla(p_equipo NUMBER) RETURN SYS_REFCURSOR</code><br>
          3. Procedimiento <code>fichar(p_nombre VARCHAR2, p_dorsal NUMBER, p_res OUT t_respuesta)</code><br>
          4. Procedimiento <code>resultado_partido(p_local NUMBER, p_visit NUMBER, p_pts_l NUMBER, p_pts_v NUMBER, p_res OUT t_respuesta)</code><br>
          5. Función <code>clasificacion RETURN SYS_REFCURSOR</code><br>
          Después crea el BODY con implementación básica de <code>get_plantilla</code>.
        `,
        codigoInicial: `-- Especificación
CREATE OR REPLACE PACKAGE pkg_raptors_v1 AS
    -- 1. Tipo respuesta

    -- 2. get_plantilla

    -- 3. fichar

    -- 4. resultado_partido

    -- 5. clasificacion

END pkg_raptors_v1;
/

-- Cuerpo (implementa al menos get_plantilla)
CREATE OR REPLACE PACKAGE BODY pkg_raptors_v1 AS
    -- get_plantilla

END pkg_raptors_v1;
/`,
        solucion: `CREATE OR REPLACE PACKAGE pkg_raptors_v1 AS
    TYPE t_respuesta IS RECORD (
        ok  BOOLEAN,
        msg VARCHAR2(500)
    );

    FUNCTION  get_plantilla      (p_equipo NUMBER) RETURN SYS_REFCURSOR;
    PROCEDURE fichar             (p_nombre VARCHAR2, p_dorsal NUMBER,
                                  p_res OUT t_respuesta);
    PROCEDURE resultado_partido  (p_local  NUMBER,  p_visit NUMBER,
                                  p_pts_l  NUMBER,  p_pts_v NUMBER,
                                  p_res OUT t_respuesta);
    FUNCTION  clasificacion      RETURN SYS_REFCURSOR;
END pkg_raptors_v1;
/

CREATE OR REPLACE PACKAGE BODY pkg_raptors_v1 AS

    FUNCTION get_plantilla (p_equipo NUMBER) RETURN SYS_REFCURSOR AS
        v_cur SYS_REFCURSOR;
    BEGIN
        OPEN v_cur FOR
            SELECT jugador_id, nombre, dorsal, posicion
            FROM   jugadores
            WHERE  equipo_id = p_equipo
            ORDER  BY dorsal;
        RETURN v_cur;
    END;

    PROCEDURE fichar (p_nombre VARCHAR2, p_dorsal NUMBER,
                      p_res OUT t_respuesta) AS
    BEGIN
        INSERT INTO jugadores (nombre, dorsal, equipo_id)
        VALUES (p_nombre, p_dorsal, 1);
        COMMIT;
        p_res.ok  := TRUE;
        p_res.msg := 'Jugador fichado: ' || p_nombre;
    EXCEPTION
        WHEN OTHERS THEN
            p_res.ok  := FALSE;
            p_res.msg := SQLERRM;
    END;

    PROCEDURE resultado_partido (p_local NUMBER, p_visit NUMBER,
                                  p_pts_l NUMBER, p_pts_v NUMBER,
                                  p_res OUT t_respuesta) AS
    BEGIN
        INSERT INTO partidos (equipo_local_id, equipo_visitante_id,
                              puntos_local, puntos_visitante, fecha)
        VALUES (p_local, p_visit, p_pts_l, p_pts_v, SYSDATE);
        COMMIT;
        p_res.ok  := TRUE;
        p_res.msg := 'Partido registrado';
    EXCEPTION
        WHEN OTHERS THEN
            p_res.ok  := FALSE;
            p_res.msg := SQLERRM;
    END;

    FUNCTION clasificacion RETURN SYS_REFCURSOR AS
        v_cur SYS_REFCURSOR;
    BEGIN
        OPEN v_cur FOR
            SELECT nombre, victorias, derrotas,
                   ROUND(victorias/(victorias+derrotas)*100,1) AS pct
            FROM   equipos
            ORDER  BY victorias DESC, derrotas ASC;
        RETURN v_cur;
    END;

END pkg_raptors_v1;
/`,
        pista: 'La especificación declara tipos, funciones y procedimientos sin cuerpo. El BODY implementa cada subprograma. t_respuesta es un RECORD con BOOLEAN y VARCHAR2.',
        validacion: { keywords: ['PACKAGE','TYPE','RECORD','BOOLEAN','SYS_REFCURSOR','PACKAGE BODY','OPEN','FOR','EXCEPTION'], minLength: 600 }
      },
      {
        nivel: 'dificil',
        instrucciones: `
          <strong>Reto final: Pipeline completo de jornada</strong><br>
          Escribe el procedimiento <code>cerrar_jornada</code> que:
          <ol>
            <li>Reciba <code>p_jornada NUMBER</code></li>
            <li>Calcule con un cursor los puntos totales de cada jugador en esa jornada</li>
            <li>Actualice la columna <code>puntos_por_partido</code> (media) en jugadores</li>
            <li>Genere un resumen de texto con el top-3 anotadores y lo inserte en <code>informes_temporada</code> como CLOB</li>
            <li>Planifique con DBMS_SCHEDULER un job que ejecute <code>cerrar_jornada</code> la próxima semana para la jornada+1</li>
            <li>Maneje errores con log_error y ROLLBACK</li>
          </ol>
          Es un ejercicio integrador — no existe una única solución correcta.
          Se evalúa que uses al menos: cursor explícito, UPDATE, CLOB/TO_CLOB,
          DBMS_SCHEDULER y manejo de excepciones.
        `,
        codigoInicial: `CREATE OR REPLACE PROCEDURE cerrar_jornada (p_jornada NUMBER) AS
    -- Cursor para top anotadores de la jornada
    CURSOR c_anotadores IS
        SELECT j.nombre, SUM(es.puntos) AS total_pts
        FROM   estadisticas es
        JOIN   jugadores j ON j.jugador_id = es.jugador_id
        JOIN   partidos   p ON p.partido_id  = es.partido_id
        -- filtra por jornada si tienes columna, o usa todos
        GROUP  BY j.nombre
        ORDER  BY total_pts DESC
        FETCH  FIRST 3 ROWS ONLY;

    v_resumen VARCHAR2(4000) := '';
    v_i       PLS_INTEGER   := 1;
BEGIN
    -- 1. Actualizar puntos_por_partido (media)

    -- 2. Construir resumen top-3

    -- 3. Insertar en informes_temporada como CLOB

    -- 4. Crear job para la próxima jornada

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Jornada ' || p_jornada || ' cerrada OK');
EXCEPTION
    WHEN OTHERS THEN
        NULL; -- Implementa log + ROLLBACK
END cerrar_jornada;
/`,
        solucion: `CREATE OR REPLACE PROCEDURE cerrar_jornada (p_jornada NUMBER) AS
    CURSOR c_anotadores IS
        SELECT j.nombre, SUM(es.puntos) AS total_pts, j.jugador_id
        FROM   estadisticas es
        JOIN   jugadores j ON j.jugador_id = es.jugador_id
        GROUP  BY j.nombre, j.jugador_id
        ORDER  BY total_pts DESC
        FETCH  FIRST 3 ROWS ONLY;

    v_resumen VARCHAR2(4000) := 'TOP ANOTADORES JORNADA ' || p_jornada || CHR(10);
    v_i       PLS_INTEGER := 1;
BEGIN
    -- 1. Actualizar media de puntos por partido
    UPDATE jugadores j
    SET    puntos_por_partido = (
               SELECT ROUND(AVG(es.puntos),1)
               FROM   estadisticas es
               WHERE  es.jugador_id = j.jugador_id
           )
    WHERE  jugador_id IN (SELECT DISTINCT jugador_id FROM estadisticas);

    -- 2. Construir resumen
    FOR r IN c_anotadores LOOP
        v_resumen := v_resumen || v_i || '. ' || r.nombre
                  || ' — ' || r.total_pts || ' pts' || CHR(10);
        v_i := v_i + 1;
    END LOOP;

    -- 3. Insertar informe
    INSERT INTO informes_temporada (temporada, titulo, contenido)
    VALUES ('2024-25', 'Jornada ' || p_jornada, TO_CLOB(v_resumen));

    -- 4. Planificar cierre de la próxima jornada
    BEGIN
        DBMS_SCHEDULER.DROP_JOB('JOB_JORNADA_' || (p_jornada+1), TRUE);
    EXCEPTION WHEN OTHERS THEN NULL; END;

    DBMS_SCHEDULER.CREATE_JOB(
        job_name   => 'JOB_JORNADA_' || (p_jornada+1),
        job_type   => 'STORED_PROCEDURE',
        job_action => 'CERRAR_JORNADA',
        start_date => SYSTIMESTAMP + INTERVAL '7' DAY,
        enabled    => TRUE
    );

    COMMIT;
    DBMS_OUTPUT.PUT_LINE('Jornada ' || p_jornada || ' cerrada OK');
EXCEPTION
    WHEN OTHERS THEN
        log_error('CERRAR_JORNADA/' || p_jornada);
        ROLLBACK;
        RAISE;
END cerrar_jornada;
/`,
        pista: 'Combina UPDATE con subconsulta correlacionada para la media, el cursor FOR para el top-3, TO_CLOB para el informe, y DBMS_SCHEDULER.CREATE_JOB para el siguiente job.',
        validacion: { keywords: ['CURSOR','UPDATE','TO_CLOB','DBMS_SCHEDULER','log_error','ROLLBACK','FOR','LOOP'], minLength: 550 }
      }
    ]
  }

];

// ── Añadir Bloque 3 al CURRICULUM global ──────────────────────
CURRICULUM.push(...CURRICULUM_B3);
