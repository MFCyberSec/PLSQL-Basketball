<?php
// ============================================================
// ITM Raptors Academy — auth.php
// Endpoints: captcha | check | login | register | logout | ip
// ============================================================
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? '';

// ── CAPTCHA — genera pregunta matemática + token CSRF ─────────
// GET auth.php?action=captcha
// Devuelve: { ok, question, csrf }
if ($action === 'captcha') {
    startSession();
    $question = generateCaptcha();
    $csrf     = generateCSRF();
    jsonOk(['question' => $question, 'csrf' => $csrf]);
}

// ── IP DEL CLIENTE ────────────────────────────────────────────
if ($action === 'ip') {
    jsonOk(['ip' => getClientIP()]);
}

// ── CHECK ─────────────────────────────────────────────────────
if ($action === 'check') {
    $user = getSessionUser();
    if ($user) {
        getDB()->prepare('UPDATE usuarios SET ultimo_acceso = NOW() WHERE usuario_id = ?')
               ->execute([$user['usuario_id']]);
        jsonOk(['user' => $user]);
    } else {
        jsonErr('No autenticado', 401);
    }
}

// ── Validaciones comunes para login y register ────────────────
function validateSecurityFields(array $body): void {
    // 1. HONEYPOT — debe estar vacío; si tiene valor es un bot
    if (!empty($body['hp'])) {
        jsonErr('Verificación fallida', 400);
    }

    // 2. CSRF token
    $csrfHeader = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $csrfBody   = $body['_csrf'] ?? '';
    $csrfToken  = $csrfHeader ?: $csrfBody;
    if (!verifyCSRF($csrfToken)) {
        jsonErr('Token de seguridad inválido. Recarga la página.', 403);
    }

    // 3. Math CAPTCHA
    $captchaAnswer = isset($body['captcha']) ? (int)$body['captcha'] : -1;
    if (!verifyCaptcha($captchaAnswer)) {
        jsonErr('Respuesta de verificación incorrecta. Recarga la página.', 400);
    }
}

// ── LOGIN ─────────────────────────────────────────────────────
if ($action === 'login') {
    $ip   = getClientIP();
    $body = json_decode(file_get_contents('php://input'), true) ?? [];

    // Rate limiting: máx 5 intentos por IP en 5 minutos
    if (!checkRateLimit($ip, 5, 300)) {
        jsonErr('Demasiados intentos. Espera 5 minutos antes de volver a intentarlo.', 429);
    }

    validateSecurityFields($body);

    $username = trim($body['username'] ?? '');
    $password = $body['password'] ?? '';
    if (!$username || !$password) jsonErr('Faltan campos obligatorios');

    $stmt = getDB()->prepare(
        'SELECT * FROM usuarios WHERE (username = ? OR email = ?) AND activo = 1'
    );
    $stmt->execute([$username, $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        recordFailedAttempt($ip);
        jsonErr('Usuario o contraseña incorrectos');
    }

    startSession();
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = $user['usuario_id'];
    $_SESSION['rol']        = $user['rol'];

    $clientIP = $ip;
    getDB()->prepare(
        'UPDATE usuarios SET ultimo_acceso = NOW(), ultima_ip = ? WHERE usuario_id = ?'
    )->execute([$clientIP, $user['usuario_id']]);

    unset($user['password_hash']);
    $user['ip'] = $clientIP;
    jsonOk(['user' => $user]);
}

// ── REGISTER ──────────────────────────────────────────────────
if ($action === 'register') {
    $ip   = getClientIP();
    $body = json_decode(file_get_contents('php://input'), true) ?? [];

    // Rate limiting: máx 3 registros por IP en 10 minutos
    if (!checkRateLimit($ip, 3, 600)) {
        jsonErr('Demasiados intentos. Espera 10 minutos antes de volver a intentarlo.', 429);
    }

    validateSecurityFields($body);

    $nombre   = trim($body['nombre']   ?? '');
    $username = trim($body['username'] ?? '');
    $email    = trim($body['email']    ?? '');
    $password = $body['password'] ?? '';

    if (!$username || !$email || !$password) jsonErr('Faltan campos obligatorios');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL))  jsonErr('Email no válido');
    if (strlen($username) < 3)                        jsonErr('El usuario debe tener al menos 3 caracteres');
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) jsonErr('El usuario solo puede tener letras, números y _');
    if (strlen($password) < 6)                        jsonErr('La contraseña debe tener al menos 6 caracteres');

    $db   = getDB();
    $stmt = $db->prepare('SELECT usuario_id FROM usuarios WHERE username = ? OR email = ?');
    $stmt->execute([$username, $email]);
    if ($stmt->fetch()) jsonErr('El usuario o email ya existe');

    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    $stmt = $db->prepare(
        'INSERT INTO usuarios (username, email, password_hash, nombre, rol) VALUES (?, ?, ?, ?, "alumno")'
    );
    $stmt->execute([$username, $email, $hash, $nombre]);
    $newId = $db->lastInsertId();

    startSession();
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = $newId;
    $_SESSION['rol']        = 'alumno';

    jsonOk(['user' => [
        'usuario_id' => $newId,
        'username'   => $username,
        'nombre'     => $nombre,
        'email'      => $email,
        'rol'        => 'alumno'
    ]]);
}

// ── LOGOUT ────────────────────────────────────────────────────
if ($action === 'logout') {
    startSession();
    $_SESSION = [];
    session_destroy();
    jsonOk(['msg' => 'Sesión cerrada']);
}

jsonErr('Acción no válida', 404);
