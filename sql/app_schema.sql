-- ============================================================
-- ITM Raptors Academy — Esquema MySQL para Hostinger
-- Ejecutar una sola vez en el panel de bases de datos
-- ============================================================

CREATE DATABASE IF NOT EXISTS itm_raptors
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE itm_raptors;

-- ------------------------------------------------------------
-- Usuarios de la plataforma
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    usuario_id    INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nombre        VARCHAR(100),
    rol           ENUM('alumno','admin') NOT NULL DEFAULT 'alumno',
    activo        TINYINT(1) NOT NULL DEFAULT 1,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso  DATETIME,
    ultima_ip      VARCHAR(45)    -- IPv4 (15) o IPv6 (39); 45 cubre ::ffff:a.b.c.d
) ENGINE=InnoDB;

-- Admin por defecto (contraseña: Admin1234!)
INSERT IGNORE INTO usuarios (username, email, password_hash, nombre, rol)
VALUES (
    'admin',
    'admin@itm-raptors.es',
    '$2y$12$placeholder_change_on_first_login',
    'Administrador ITM',
    'admin'
);

-- ------------------------------------------------------------
-- Progreso por lección / ejercicio
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS progreso (
    progreso_id     INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id      INT NOT NULL,
    tema_id         VARCHAR(20) NOT NULL,   -- ej: "1.1", "2.5"
    ejercicio_idx   TINYINT NOT NULL DEFAULT 0,
    completado      TINYINT(1) NOT NULL DEFAULT 0,
    intentos        SMALLINT NOT NULL DEFAULT 0,
    puntuacion      TINYINT NOT NULL DEFAULT 0,   -- 0-100
    ultima_respuesta TEXT,
    fecha_completado    DATETIME,
    fecha_ultimo_intento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_prog (usuario_id, tema_id, ejercicio_idx),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Sesiones (en lugar de depender solo de cookies de PHP)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sesiones (
    token       VARCHAR(64) PRIMARY KEY,
    usuario_id  INT NOT NULL,
    ip          VARCHAR(45),
    user_agent  VARCHAR(255),
    creada      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira      DATETIME NOT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Limpiar sesiones expiradas automáticamente (evento si tienes MySQL Events activos)
-- CREATE EVENT limpiar_sesiones ON SCHEDULE EVERY 1 HOUR DO
--   DELETE FROM sesiones WHERE expira < NOW();

-- ------------------------------------------------------------
-- Intentos de login fallidos (rate limiting anti-brute-force)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS login_attempts (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    ip            VARCHAR(45) NOT NULL,
    intentado_en  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip_ts (ip, intentado_en)
) ENGINE=InnoDB;
