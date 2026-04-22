<?php
// ============================================================
// ITM Raptors Academy — progress.php
// Guardar y cargar progreso del alumno
// ============================================================
require_once __DIR__ . '/config.php';

$user = getSessionUser();
if (!$user) jsonErr('No autenticado', 401);

$uid    = $user['usuario_id'];
$action = $_GET['action'] ?? '';

// ── SAVE ──────────────────────────────────────────────────────
if ($action === 'save') {
    $body          = json_decode(file_get_contents('php://input'), true);
    $temaId        = trim($body['temaId']       ?? '');
    $ejercicioIdx  = (int)($body['ejercicioIdx'] ?? 0);
    $completado    = (int)($body['completado']   ?? 0);
    $intentos      = max(1, (int)($body['intentos'] ?? 1));
    $puntuacion    = min(100, max(0, (int)($body['puntuacion'] ?? 0)));
    $lastResp      = substr($body['ultima_respuesta'] ?? '', 0, 5000);

    if (!$temaId) jsonErr('Falta temaId');
    if (!preg_match('/^[a-zA-Z0-9_\-\.]{1,100}$/', $temaId)) jsonErr('temaId no válido');

    $db   = getDB();
    $stmt = $db->prepare("
        INSERT INTO progreso
            (usuario_id, tema_id, ejercicio_idx, completado, intentos, puntuacion, ultima_respuesta, fecha_completado)
        VALUES
            (:uid, :tema, :eidx, :comp, :int, :pts, :resp, :fcomp)
        ON DUPLICATE KEY UPDATE
            completado    = GREATEST(completado, VALUES(completado)),
            intentos      = intentos + 1,
            puntuacion    = GREATEST(puntuacion, VALUES(puntuacion)),
            ultima_respuesta = VALUES(ultima_respuesta),
            fecha_completado = IF(VALUES(completado) = 1 AND fecha_completado IS NULL, NOW(), fecha_completado)
    ");
    $stmt->execute([
        ':uid'   => $uid,
        ':tema'  => $temaId,
        ':eidx'  => $ejercicioIdx,
        ':comp'  => $completado,
        ':int'   => $intentos,
        ':pts'   => $puntuacion,
        ':resp'  => $lastResp,
        ':fcomp' => $completado ? date('Y-m-d H:i:s') : null,
    ]);

    jsonOk(['saved' => true]);
}

// ── LOAD ──────────────────────────────────────────────────────
if ($action === 'load') {
    $stmt = getDB()->prepare("
        SELECT tema_id, ejercicio_idx, completado, intentos, puntuacion,
               ultima_respuesta,
               DATE_FORMAT(fecha_completado,    '%Y-%m-%dT%H:%i:%s') AS fecha_completado,
               DATE_FORMAT(fecha_ultimo_intento,'%Y-%m-%dT%H:%i:%s') AS fecha_ultimo_intento
        FROM progreso
        WHERE usuario_id = ?
    ");
    $stmt->execute([$uid]);
    $rows = $stmt->fetchAll();

    // Indexar por tema_id para fácil acceso en JS
    $progreso = [];
    foreach ($rows as $row) {
        $tid = $row['tema_id'];
        $progreso[$tid] = [
            'completado'          => (bool)$row['completado'],
            'intentos'            => (int)$row['intentos'],
            'puntuacion'          => (int)$row['puntuacion'],
            'ultima_respuesta'    => $row['ultima_respuesta'],
            'fecha_completado'    => $row['fecha_completado'],
            'fecha_ultimo_intento'=> $row['fecha_ultimo_intento'],
        ];
    }

    jsonOk(['progreso' => $progreso]);
}

jsonErr('Acción no válida', 404);
