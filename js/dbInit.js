// ============================================================
// ITM Raptors Academy — Base de datos SQLite para el navegador
// Se carga en SQL.js para ejecutar los ejercicios SQL
// ============================================================
'use strict';

const DB_INIT_SQL = `
-- ============================================================
-- ESQUEMA
-- ============================================================

CREATE TABLE IF NOT EXISTS equipos (
    equipo_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre         TEXT NOT NULL,
    ciudad         TEXT,
    entrenador     TEXT,
    anno_fundacion INTEGER,
    victorias      INTEGER DEFAULT 0,
    derrotas       INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS jugadores (
    jugador_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre             TEXT NOT NULL,
    apellido           TEXT NOT NULL,
    posicion           TEXT CHECK(posicion IN ('Base','Escolta','Alero','Ala-Pivot','Pivot')),
    dorsal             INTEGER UNIQUE,
    altura_cm          INTEGER,
    peso_kg            REAL,
    fecha_nac          TEXT,
    equipo_id          INTEGER REFERENCES equipos(equipo_id),
    activo             INTEGER DEFAULT 1,
    puntos_por_partido REAL    DEFAULT 0
);

CREATE TABLE IF NOT EXISTS partidos (
    partido_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha               TEXT NOT NULL,
    equipo_local_id     INTEGER REFERENCES equipos(equipo_id),
    equipo_visitante_id INTEGER REFERENCES equipos(equipo_id),
    puntos_local        INTEGER,
    puntos_visitante    INTEGER,
    sede                TEXT,
    jornada             INTEGER
);

CREATE TABLE IF NOT EXISTS estadisticas (
    stat_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    partido_id  INTEGER REFERENCES partidos(partido_id),
    jugador_id  INTEGER REFERENCES jugadores(jugador_id),
    puntos      INTEGER DEFAULT 0,
    rebotes     INTEGER DEFAULT 0,
    asistencias INTEGER DEFAULT 0,
    robos       INTEGER DEFAULT 0,
    tapones     INTEGER DEFAULT 0,
    minutos     INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS entrenamientos (
    entrenamiento_id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha            TEXT NOT NULL,
    tipo             TEXT,
    duracion_min     INTEGER,
    descripcion      TEXT,
    asistentes       INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS convocatorias (
    conv_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    partido_id INTEGER REFERENCES partidos(partido_id),
    jugador_id INTEGER REFERENCES jugadores(jugador_id),
    titular    INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS informes_temporada (
    informe_id  INTEGER PRIMARY KEY AUTOINCREMENT,
    temporada   TEXT NOT NULL,
    titulo      TEXT NOT NULL,
    contenido   TEXT,
    fecha_gen   TEXT DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS log_errores (
    log_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    procedimiento TEXT,
    mensaje     TEXT,
    fecha       TEXT DEFAULT (datetime('now')),
    usuario     TEXT DEFAULT USER
);

-- Vista compatible con ejercicios que usan nombre_equipo
CREATE VIEW IF NOT EXISTS v_equipos AS
    SELECT equipo_id,
           nombre          AS nombre_equipo,
           nombre,
           ciudad,
           entrenador,
           anno_fundacion,
           victorias,
           derrotas
    FROM   equipos;

-- ============================================================
-- EQUIPOS — ITM Raptors + 10 rivales
-- ============================================================

INSERT INTO equipos (nombre, ciudad, entrenador, anno_fundacion, victorias, derrotas) VALUES
    ('ITM Raptors Madrid',  'Madrid',              'Mario Flores',    2005, 14, 6),
    ('Alcalá Basket',       'Alcalá de Henares',   'Fermín Rojo',     2001, 10, 10),
    ('Leganés Lions',       'Leganés',             'Patricia Soler',  1998,  8, 12),
    ('Móstoles Hawks',      'Móstoles',            'David Prieto',    2003, 12,  8),
    ('Getafe Giants',       'Getafe',              'Carmen Núñez',    2000,  9, 11),
    ('Alcobendas Stars',    'Alcobendas',          'Marcos Gil',      2007, 13,  7),
    ('Vallecas Wolves',     'Madrid',              'Luis Pardo',      1995, 11,  9),
    ('Fuenlabrada Force',   'Fuenlabrada',         'Ana Bermejo',     2002,  7, 13),
    ('Torrejón Thunder',    'Torrejón de Ardoz',   'Ignacio Sanz',    2008, 15,  5),
    ('Pozuelo Panthers',    'Pozuelo de Alarcón',  'Sofía Blanco',    2010,  6, 14),
    ('Collado Cobras',      'Collado Villalba',    'Ernesto Leal',    1999, 10, 10);

-- ============================================================
-- JUGADORES — Plantilla ITM Raptors (12 jugadores, equipo_id=1)
-- ============================================================

-- puntos_por_partido = media calculada de los 20 partidos de estadísticas
INSERT INTO jugadores (nombre, apellido, posicion, dorsal, altura_cm, peso_kg, fecha_nac, equipo_id, puntos_por_partido) VALUES
    ('Alejandro', 'Martínez',  'Base',      5,  185, 78.0, '2001-03-14', 1, 19.3),
    ('Carlos',    'López',     'Escolta',  10,  192, 88.5, '2000-07-22', 1, 21.3),
    ('Miguel',    'García',    'Alero',    15,  198, 95.0, '1999-11-05', 1, 13.5),
    ('Rodrigo',   'Sánchez',   'Ala-Pivot',20,  205,102.5, '2001-01-30', 1,  9.4),
    ('Pablo',     'Fernández', 'Pivot',    25,  212,110.0, '1998-09-17', 1,  7.0),
    ('David',     'Torres',    'Base',      7,  183, 76.0, '2002-05-08', 1,  4.4),
    ('Javier',    'Ruiz',      'Escolta',  11,  190, 85.0, '2001-12-19', 1,  3.5),
    ('Alberto',   'Moreno',    'Alero',    14,  196, 92.0, '2000-04-25', 1,  2.5),
    ('Francisco', 'Jiménez',   'Ala-Pivot',21,  203,100.0, '1999-08-11', 1,  0.8),
    ('Luis',      'Hernández', 'Pivot',    33,  210,108.0, '1998-02-28', 1,  0.5),
    ('Antonio',   'Díaz',      'Base',      3,  181, 74.0, '2003-06-15', 1,  0.2),
    ('Manuel',    'Castro',    'Alero',    17,  197, 93.5, '2000-10-02', 1,  0.0);

-- ============================================================
-- PARTIDOS — 20 partidos de la temporada 2024-25
-- ============================================================

INSERT INTO partidos (fecha, equipo_local_id, equipo_visitante_id, puntos_local, puntos_visitante, sede, jornada) VALUES
    ('2024-10-05', 1,  2, 85, 72, 'Pabellón ITM',         1),
    ('2024-10-12', 3,  1, 68, 79, 'Pabellón Leganés',     2),
    ('2024-10-19', 1,  4, 91, 88, 'Pabellón ITM',         3),
    ('2024-10-26', 5,  1, 77, 84, 'Pabellón Getafe',      4),
    ('2024-11-02', 1,  6, 73, 80, 'Pabellón ITM',         5),
    ('2024-11-09', 7,  1, 65, 71, 'Pabellón Vallecas',    6),
    ('2024-11-16', 1,  8, 88, 60, 'Pabellón ITM',         7),
    ('2024-11-23', 9,  1, 92, 85, 'Pabellón Torrejón',    8),
    ('2024-11-30', 1, 10, 77, 74, 'Pabellón ITM',         9),
    ('2024-12-07', 11, 1, 69, 75, 'Pabellón Collado',    10),
    ('2024-12-14', 1,  2, 82, 78, 'Pabellón ITM',        11),
    ('2024-12-21', 4,  1, 95, 90, 'Pabellón Móstoles',   12),
    ('2025-01-11', 1,  3, 87, 65, 'Pabellón ITM',        13),
    ('2025-01-18', 6,  1, 78, 83, 'Pabellón Alcobendas', 14),
    ('2025-01-25', 1,  7, 94, 81, 'Pabellón ITM',        15),
    ('2025-02-01', 8,  1, 61, 88, 'Pabellón Fuenla',     16),
    ('2025-02-08', 1,  9, 76, 92, 'Pabellón ITM',        17),
    ('2025-02-15', 10, 1, 70, 80, 'Pabellón Pozuelo',    18),
    ('2025-02-22', 1, 11, 89, 77, 'Pabellón ITM',        19),
    ('2025-03-01', 5,  1, 72, 85, 'Pabellón Getafe',     20);

-- ============================================================
-- ESTADÍSTICAS — Cada jugador en cada partido
-- (Solo los 12 jugadores del ITM en los 20 partidos = 240 filas)
-- ============================================================

-- partido_id=1  (ITM 85 - Alcalá 72)
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (1,  1, 18,  3, 7, 2, 0, 32), (1,  2, 22,  4, 2, 1, 0, 35),
    (1,  3, 15,  6, 3, 1, 1, 30), (1,  4,  8,  9, 1, 0, 2, 28),
    (1,  5,  6, 11, 0, 0, 3, 25), (1,  6,  5,  2, 4, 3, 0, 18),
    (1,  7,  4,  1, 2, 1, 0, 15), (1,  8,  3,  5, 1, 0, 1, 12),
    (1,  9,  2,  4, 0, 0, 1, 10), (1, 10,  2,  7, 0, 0, 2,  8),
    (1, 11,  0,  1, 0, 0, 0,  5), (1, 12,  0,  2, 1, 0, 0,  5);

-- partido_id=2  (Leganés 68 - ITM 79)
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (2,  1, 20,  2, 8, 3, 0, 35), (2,  2, 16,  3, 2, 2, 0, 32),
    (2,  3, 18,  7, 2, 1, 0, 33), (2,  4,  9, 10, 1, 0, 3, 30),
    (2,  5,  8, 12, 0, 0, 2, 28), (2,  6,  4,  1, 3, 2, 0, 15),
    (2,  7,  2,  2, 1, 0, 0, 12), (2,  8,  2,  4, 0, 1, 0, 10),
    (2,  9,  0,  3, 1, 0, 0,  8), (2, 10,  0,  5, 0, 0, 1,  8),
    (2, 11,  0,  0, 1, 0, 0,  5), (2, 12,  0,  1, 0, 0, 0,  5);

-- partido_id=3  (ITM 91 - Móstoles 88)
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (3,  1, 25,  4, 9, 1, 0, 38), (3,  2, 24,  5, 3, 2, 0, 36),
    (3,  3, 12,  8, 4, 0, 1, 30), (3,  4, 10,  8, 2, 1, 2, 28),
    (3,  5,  8, 10, 0, 0, 4, 26), (3,  6,  6,  3, 5, 2, 0, 20),
    (3,  7,  4,  2, 2, 1, 0, 14), (3,  8,  2,  3, 1, 0, 0, 10),
    (3,  9,  0,  2, 0, 0, 1,  8), (3, 10,  0,  8, 0, 0, 2,  8),
    (3, 11,  0,  1, 0, 0, 0,  4), (3, 12,  0,  1, 0, 0, 0,  4);

-- partido_id=4  (Getafe 77 - ITM 84)
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (4,  1, 22,  3, 6, 2, 0, 34), (4,  2, 20,  4, 2, 1, 0, 33),
    (4,  3, 14,  6, 3, 1, 0, 30), (4,  4, 12,  9, 1, 0, 3, 29),
    (4,  5,  6, 13, 0, 0, 2, 27), (4,  6,  4,  2, 4, 3, 0, 16),
    (4,  7,  4,  1, 2, 0, 0, 12), (4,  8,  2,  4, 1, 1, 1,  9),
    (4,  9,  0,  3, 0, 0, 0,  8), (4, 10,  0,  6, 0, 0, 1,  6),
    (4, 11,  0,  0, 0, 0, 0,  4), (4, 12,  0,  1, 1, 0, 0,  4);

-- partido_id=5  (ITM 73 - Alcobendas 80) — derrota
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (5,  1, 15,  2, 5, 1, 0, 33), (5,  2, 18,  3, 1, 1, 0, 32),
    (5,  3, 10,  5, 2, 0, 0, 28), (5,  4,  8,  7, 1, 0, 2, 26),
    (5,  5,  6, 10, 0, 0, 3, 25), (5,  6,  6,  1, 3, 2, 0, 18),
    (5,  7,  4,  2, 2, 0, 0, 14), (5,  8,  4,  3, 0, 0, 0, 12),
    (5,  9,  2,  2, 1, 0, 0,  8), (5, 10,  0,  5, 0, 0, 1,  7),
    (5, 11,  0,  1, 0, 1, 0,  5), (5, 12,  0,  2, 0, 0, 0,  5);

-- partidos 6-10 (resumen compacto)
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (6, 1,19,3,7,2,0,34),(6,2,15,4,2,1,0,31),(6,3,13,6,3,0,1,29),
    (6,4,10,8,1,0,2,28),(6,5,8,9,0,0,3,26),(6,6,4,2,3,2,0,16),
    (6,7,2,1,1,0,0,12),(6,8,0,4,1,0,0,10),(6,9,0,2,0,0,1,8),
    (6,10,0,6,0,0,2,7),(6,11,0,0,0,0,0,4),(6,12,0,1,0,0,0,4),

    (7, 1,21,4,8,3,0,36),(7,2,28,5,2,2,0,38),(7,3,15,7,4,1,1,32),
    (7,4,9,9,1,0,2,28),(7,5,6,12,0,0,3,26),(7,6,5,2,4,1,0,18),
    (7,7,2,1,1,0,0,12),(7,8,2,5,1,0,1,10),(7,9,0,2,0,0,0,8),
    (7,10,0,8,0,0,2,8),(7,11,0,1,0,0,0,4),(7,12,0,1,0,0,0,4),

    (8, 1,14,3,5,1,0,32),(8,2,20,4,2,2,0,34),(8,3,12,6,2,0,0,29),
    (8,4,10,8,1,0,3,28),(8,5,8,11,0,0,2,27),(8,6,6,2,3,2,0,17),
    (8,7,6,1,2,0,0,15),(8,8,4,4,0,0,1,12),(8,9,3,2,1,0,0,8),
    (8,10,2,7,0,0,1,8),(8,11,0,0,0,0,0,4),(8,12,0,1,0,0,0,4),

    (9, 1,20,3,7,2,0,35),(9,2,18,4,2,1,0,33),(9,3,14,6,3,1,0,30),
    (9,4,8,8,2,0,2,27),(9,5,6,10,0,0,3,25),(9,6,5,2,3,2,0,16),
    (9,7,4,1,2,0,0,13),(9,8,2,4,0,0,0,10),(9,9,0,2,1,0,1,8),
    (9,10,0,7,0,0,2,7),(9,11,0,0,0,0,0,4),(9,12,0,1,0,0,0,4),

    (10,1,17,2,6,3,0,33),(10,2,22,4,2,1,0,35),(10,3,11,5,3,1,1,28),
    (10,4,9,9,1,0,2,27),(10,5,7,12,0,0,3,26),(10,6,4,1,3,2,0,16),
    (10,7,3,1,1,0,0,12),(10,8,2,4,1,0,0,10),(10,9,0,3,0,0,0,8),
    (10,10,0,7,0,0,1,7),(10,11,0,0,0,0,0,4),(10,12,0,1,0,0,0,4);

-- partidos 11-20 (estadísticas resumidas)
INSERT INTO estadisticas (partido_id, jugador_id, puntos, rebotes, asistencias, robos, tapones, minutos) VALUES
    (11,1,23,3,8,2,0,36),(11,2,25,4,3,1,0,37),(11,3,14,7,3,1,1,31),
    (11,4,8,8,1,0,2,27),(11,5,6,10,0,0,3,25),(11,6,4,2,4,2,0,16),
    (11,7,2,1,1,0,0,12),(11,8,0,4,0,0,0,9),(11,9,0,2,0,0,0,7),
    (11,10,0,7,0,0,2,7),(11,11,0,0,0,0,0,4),(11,12,0,1,0,0,0,4),

    (12,1,16,3,6,1,0,33),(12,2,20,4,2,2,0,34),(12,3,13,6,2,0,0,30),
    (12,4,10,9,1,0,3,29),(12,5,9,12,0,0,2,28),(12,6,5,2,3,1,0,17),
    (12,7,6,1,2,0,0,14),(12,8,4,4,1,0,1,11),(12,9,3,2,0,0,0,8),
    (12,10,2,8,0,0,2,8),(12,11,2,1,0,0,0,4),(12,12,0,2,0,0,0,4),

    (13,1,24,4,9,2,0,38),(13,2,22,5,2,2,0,36),(13,3,16,7,4,1,1,33),
    (13,4,9,8,2,0,2,28),(13,5,6,11,0,0,4,26),(13,6,4,2,4,3,0,17),
    (13,7,4,1,1,0,0,13),(13,8,2,5,0,0,0,9),(13,9,0,2,0,0,1,7),
    (13,10,0,8,0,0,2,7),(13,11,0,0,0,0,0,4),(13,12,0,1,0,0,0,4),

    (14,1,18,3,7,2,0,34),(14,2,21,4,2,1,0,35),(14,3,15,6,3,0,0,30),
    (14,4,11,9,1,0,2,28),(14,5,8,11,0,0,3,27),(14,6,4,2,3,2,0,16),
    (14,7,4,1,2,0,0,13),(14,8,2,4,0,0,1,10),(14,9,0,2,0,0,0,7),
    (14,10,0,6,0,0,1,7),(14,11,0,0,1,0,0,4),(14,12,0,1,0,0,0,4),

    (15,1,26,4,10,3,0,39),(15,2,27,5,3,2,0,38),(15,3,14,7,4,1,0,32),
    (15,4,10,9,2,0,3,28),(15,5,7,11,0,0,2,25),(15,6,5,2,5,2,0,17),
    (15,7,3,1,1,0,0,13),(15,8,2,5,0,0,0,10),(15,9,0,2,0,0,1,7),
    (15,10,0,9,0,0,3,7),(15,11,0,0,0,0,0,4),(15,12,0,1,0,0,0,4),

    (16,1,17,3,6,2,0,33),(16,2,19,4,2,1,0,34),(16,3,15,6,3,1,1,30),
    (16,4,9,8,1,0,2,27),(16,5,7,12,0,0,3,26),(16,6,4,2,3,1,0,16),
    (16,7,4,1,2,0,0,13),(16,8,6,4,1,0,0,12),(16,9,4,2,0,0,0,9),
    (16,10,3,7,0,0,1,8),(16,11,0,0,0,0,0,4),(16,12,0,1,0,0,0,4),

    (17,1,14,2,5,1,0,32),(17,2,18,4,2,2,0,33),(17,3,12,5,2,0,0,29),
    (17,4,10,8,1,0,2,27),(17,5,8,10,0,0,3,25),(17,6,4,2,3,2,0,16),
    (17,7,4,1,1,0,0,13),(17,8,4,4,1,0,0,11),(17,9,2,2,0,0,0,8),
    (17,10,0,8,0,0,2,7),(17,11,0,0,0,0,0,4),(17,12,0,1,0,0,0,4),

    (18,1,21,3,8,2,0,36),(18,2,20,4,2,1,0,35),(18,3,14,7,3,1,1,31),
    (18,4,9,8,2,0,2,27),(18,5,6,10,0,0,3,25),(18,6,4,2,4,2,0,16),
    (18,7,4,1,1,0,0,13),(18,8,2,4,0,0,0,10),(18,9,0,2,1,0,0,8),
    (18,10,0,7,0,0,2,7),(18,11,0,0,0,0,0,4),(18,12,0,1,0,0,0,4),

    (19,1,22,4,7,3,0,36),(19,2,24,5,2,2,0,37),(19,3,14,6,4,1,0,31),
    (19,4,10,9,1,0,3,28),(19,5,8,11,0,0,2,26),(19,6,5,2,4,2,0,17),
    (19,7,4,1,2,0,0,13),(19,8,2,5,0,0,1,10),(19,9,0,2,0,0,0,7),
    (19,10,0,7,0,0,2,7),(19,11,0,0,0,0,0,4),(19,12,0,1,1,0,0,4),

    (20,1,23,3,8,2,0,37),(20,2,26,5,3,1,0,39),(20,3,15,6,3,1,0,32),
    (20,4,9,9,2,0,2,28),(20,5,6,11,0,0,3,26),(20,6,4,2,3,2,0,16),
    (20,7,3,1,1,0,0,12),(20,8,2,5,0,0,1,10),(20,9,0,2,0,0,0,7),
    (20,10,0,8,0,0,2,7),(20,11,2,0,0,0,0,5),(20,12,0,1,0,0,0,4);

-- ============================================================
-- ENTRENAMIENTOS
-- ============================================================

INSERT INTO entrenamientos (fecha, tipo, duracion_min, descripcion, asistentes) VALUES
    ('2024-10-03', 'Táctico',    90, 'Revisión sistema defensivo 2-3',          11),
    ('2024-10-07', 'Físico',     75, 'Trabajo aeróbico y velocidad',            12),
    ('2024-10-10', 'Tiro',       60, 'Sesión de tiros libres y triples',        10),
    ('2024-10-17', 'Táctico',    90, 'Ataque en movimiento y bloqueos',         12),
    ('2024-10-24', 'Físico',     80, 'Trabajo de rebote y posicionamiento',     11),
    ('2024-11-04', 'Tiro',       60, 'Tiro en movimiento y pick and roll',      12),
    ('2024-11-14', 'Táctico',   100, 'Preparación partido Vallecas',            12),
    ('2024-11-21', 'Recuperación',45,'Vuelta a la calma post-derrota',           9),
    ('2024-12-05', 'Físico',     70, 'Potencia y explosividad',                 11),
    ('2024-12-12', 'Táctico',    90, 'Revisión jugadas de final de cuarto',     12);

-- ============================================================
-- CONVOCATORIAS — Partido 1 como ejemplo
-- ============================================================

-- Convocatorias de los primeros 5 partidos (5 titulares + 7 suplentes)
INSERT INTO convocatorias (partido_id, jugador_id, titular) VALUES
    (1, 1,1),(1, 2,1),(1, 3,1),(1, 4,1),(1, 5,1),
    (1, 6,0),(1, 7,0),(1, 8,0),(1, 9,0),(1,10,0),(1,11,0),(1,12,0),
    (2, 1,1),(2, 2,1),(2, 3,1),(2, 4,1),(2, 5,1),
    (2, 6,0),(2, 7,0),(2, 8,0),(2, 9,0),(2,10,0),(2,11,0),(2,12,0),
    (3, 1,1),(3, 2,1),(3, 3,1),(3, 4,1),(3, 5,1),
    (3, 6,0),(3, 7,0),(3, 8,0),(3, 9,0),(3,10,0),(3,11,0),(3,12,0),
    (4, 1,1),(4, 2,1),(4, 3,1),(4, 4,1),(4, 5,1),
    (4, 6,0),(4, 7,0),(4, 8,0),(4, 9,0),(4,10,0),(4,11,0),(4,12,0),
    (5, 1,1),(5, 2,1),(5, 3,1),(5, 4,1),(5, 5,1),
    (5, 6,0),(5, 7,0),(5, 8,0),(5, 9,0),(5,10,0),(5,11,0),(5,12,0);
`;

// Función para inicializar la base de datos SQL.js
async function initDatabase(SQL) {
    const db = new SQL.Database();
    db.run(DB_INIT_SQL);
    return db;
}
