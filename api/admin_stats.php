<?php
// ============================================================
// ITM Raptors Academy — admin_stats.php
// Estadísticas globales para el panel de administración
// ============================================================
require_once __DIR__ . '/config.php';

$user = getSessionUser();
if (!$user)                  jsonErr('No autenticado', 401);
if ($user['rol'] !== 'admin') jsonErr('Acceso denegado', 403);

$action = $_GET['action'] ?? 'all';

if ($action === 'all') {
    $db = getDB();

    // ── Usuarios con resumen de progreso ─────────────────────
    $stmtUsers = $db->query("
        SELECT
            u.usuario_id,
            u.username,
            u.nombre,
            u.email,
            u.rol,
            u.ultima_ip                                                        AS ip,
            DATE_FORMAT(u.ultimo_acceso, '%Y-%m-%d')                          AS ultimo_acceso,
            COUNT(DISTINCT CASE WHEN p.completado = 1 THEN p.tema_id END)     AS completadas,
            COALESCE(SUM(p.puntuacion), 0)                                    AS puntos
        FROM usuarios u
        LEFT JOIN progreso p ON u.usuario_id = p.usuario_id
        WHERE u.rol = 'alumno' AND u.activo = 1
        GROUP BY u.usuario_id
        ORDER BY completadas DESC, puntos DESC
    ");
    $usuarios = $stmtUsers->fetchAll();

    // ── Estadísticas por lección ──────────────────────────────
    $stmtLec = $db->query("
        SELECT
            p.tema_id,
            COUNT(DISTINCT CASE WHEN p.completado = 1 THEN p.usuario_id END) AS completaron,
            ROUND(AVG(p.intentos), 1)  AS intentos_media,
            ROUND(
                100.0 * COUNT(DISTINCT CASE WHEN p.completado = 1 THEN p.usuario_id END)
                / NULLIF(COUNT(DISTINCT p.usuario_id), 0)
            , 0) AS tasa_exito
        FROM progreso p
        GROUP BY p.tema_id
        ORDER BY p.tema_id
    ");
    $progresoRaw = $stmtLec->fetchAll();

    // Enriquecer con título y tipo desde el curriculum (JSON embed)
    $currData = json_decode(file_get_contents(__DIR__ . '/../js/curriculum_meta.json'), true) ?? [];
    $curMap   = [];
    foreach ($currData as $l) $curMap[$l['id']] = $l;

    $progreso = array_map(function ($row) use ($curMap) {
        $meta = $curMap[$row['tema_id']] ?? [];
        return array_merge($row, [
            'titulo'    => $meta['titulo']    ?? $row['tema_id'],
            'tipo'      => $meta['tipo']      ?? 'sql',
            'tasa_exito'=> (int)($row['tasa_exito'] ?? 0),
        ]);
    }, $progresoRaw);

    // ── Actividad reciente ────────────────────────────────────
    $stmtAct = $db->query("
        SELECT
            u.nombre,
            u.username,
            p.tema_id,
            p.completado,
            DATE_FORMAT(p.fecha_ultimo_intento, '%Y-%m-%d %H:%i') AS fecha
        FROM progreso p
        JOIN usuarios u ON u.usuario_id = p.usuario_id
        ORDER BY p.fecha_ultimo_intento DESC
        LIMIT 20
    ");
    $actividad = $stmtAct->fetchAll();

    jsonOk([
        'usuarios'  => $usuarios,
        'progreso'  => $progreso,
        'actividad' => $actividad,
    ]);
}

jsonErr('Acción no válida', 404);
