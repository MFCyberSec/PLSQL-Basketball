<?php
// ============================================================
// ITM Raptors Academy — Configuración de base de datos
// Edita estas credenciales con las de tu panel Hostinger
// ============================================================

define('DB_HOST', 'localhost');
define('DB_NAME', 'itm_raptors');      // nombre de tu BD en Hostinger
define('DB_USER', 'tu_usuario_mysql'); // usuario MySQL de Hostinger
define('DB_PASS', 'tu_password_mysql');// contraseña MySQL de Hostinger
define('DB_CHARSET', 'utf8mb4');

// Genera una clave aleatoria en: https://generate-secret.vercel.app/32
define('SESSION_SECRET', 'CAMBIA_ESTO_POR_UNA_CLAVE_ALEATORIA_DE_32_CARACTERES');

// Duración de sesión en segundos (8 horas)
define('SESSION_LIFETIME', 28800);

// Tu dominio en Hostinger, p. ej. 'https://itmraptors.es'
// Déjalo vacío ('') si el API y el HTML están en el mismo dominio (recomendado)
define('ALLOWED_ORIGIN', '');

// IP del proxy de confianza (p.ej. load balancer de Hostinger).
// Si está vacío, getClientIP() usa solo REMOTE_ADDR (más seguro, recomendado).
define('TRUSTED_PROXY', '');

// ── Validación de configuración ───────────────────────────────
// Impide arrancar si SESSION_SECRET es el valor por defecto
if (SESSION_SECRET === 'CAMBIA_ESTO_POR_UNA_CLAVE_ALEATORIA_DE_32_CARACTERES') {
    http_response_code(500);
    die(json_encode(['ok' => false, 'msg' => 'Configuración de seguridad incompleta: define SESSION_SECRET en config.php']));
}

// ── Conexión PDO ──────────────────────────────────────────────
function getDB(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $dsn = "mysql:host=" . DB_HOST .
               ";dbname=" . DB_NAME .
               ";charset=" . DB_CHARSET;
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        die(json_encode(['ok' => false, 'msg' => 'Error de base de datos']));
    }
    return $pdo;
}

// ── Helpers de respuesta JSON ─────────────────────────────────
function jsonOk(array $data = []): void {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(array_merge(['ok' => true], $data));
    exit;
}

function jsonErr(string $msg, int $code = 400): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'msg' => $msg]);
    exit;
}

// ── Iniciar sesión segura ─────────────────────────────────────
function startSession(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => SESSION_LIFETIME,
            'path'     => '/',
            'secure'   => isset($_SERVER['HTTPS']),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

// ── Obtener usuario de la sesión actual ───────────────────────
function getSessionUser(): ?array {
    startSession();
    $uid = $_SESSION['usuario_id'] ?? null;
    if (!$uid) return null;
    $stmt = getDB()->prepare(
        'SELECT usuario_id, username, nombre, email, rol FROM usuarios WHERE usuario_id = ? AND activo = 1'
    );
    $stmt->execute([$uid]);
    return $stmt->fetch() ?: null;
}

// ── CSRF ──────────────────────────────────────────────────────
function generateCSRF(): string {
    startSession();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCSRF(string $token): bool {
    startSession();
    return !empty($_SESSION['csrf_token']) &&
           hash_equals($_SESSION['csrf_token'], $token);
}

// ── Math CAPTCHA ──────────────────────────────────────────────
function generateCaptcha(): string {
    startSession();
    $a = random_int(2, 9);
    $b = random_int(1, 9);
    $_SESSION['captcha_answer'] = $a + $b;
    $_SESSION['captcha_ts']     = time();
    return "¿Cuánto es $a + $b?";
}

function verifyCaptcha(int $answer): bool {
    startSession();
    $stored = $_SESSION['captcha_answer'] ?? null;
    $ts     = $_SESSION['captcha_ts']     ?? 0;
    // Caduca en 10 minutos
    if ($stored === null || (time() - $ts) > 600) return false;
    $ok = ($answer === $stored);
    // Invalidar tras el uso para evitar replay
    unset($_SESSION['captcha_answer'], $_SESSION['captcha_ts']);
    return $ok;
}

// ── IP del cliente ────────────────────────────────────────────
// Solo confía en X-Forwarded-For si viene de un proxy de confianza conocido.
function getClientIP(): string {
    $remoteAddr = filter_var($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0', FILTER_VALIDATE_IP) ?: '0.0.0.0';

    if (TRUSTED_PROXY !== '' && $remoteAddr === TRUSTED_PROXY) {
        $forwarded = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['HTTP_X_REAL_IP'] ?? '';
        if ($forwarded !== '') {
            $ip = trim(explode(',', $forwarded)[0]);
            return filter_var($ip, FILTER_VALIDATE_IP) ?: $remoteAddr;
        }
    }

    return $remoteAddr;
}

// ── Rate Limiting (BD) ────────────────────────────────────────
function checkRateLimit(string $ip, int $maxAttempts = 5, int $windowSecs = 300): bool {
    try {
        $db = getDB();
        $db->prepare('DELETE FROM login_attempts WHERE intentado_en < DATE_SUB(NOW(), INTERVAL ? SECOND)')
           ->execute([$windowSecs]);
        $stmt = $db->prepare(
            'SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND intentado_en > DATE_SUB(NOW(), INTERVAL ? SECOND)'
        );
        $stmt->execute([$ip, $windowSecs]);
        return (int)$stmt->fetchColumn() < $maxAttempts;
    } catch (PDOException $e) {
        return false; // fail-closed: si la BD falla, bloqueamos por seguridad
    }
}

function recordFailedAttempt(string $ip): void {
    try {
        getDB()->prepare('INSERT INTO login_attempts (ip) VALUES (?)')
               ->execute([$ip]);
    } catch (PDOException $e) { /* ignorar */ }
}

// ── CORS ──────────────────────────────────────────────────────
// Si ALLOWED_ORIGIN está vacío no se envían cabeceras CORS
// (API y HTML en el mismo dominio no las necesitan).
if (ALLOWED_ORIGIN !== '') {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === ALLOWED_ORIGIN) {
        header("Access-Control-Allow-Origin: $origin");
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    }
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
