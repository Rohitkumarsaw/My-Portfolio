<?php
ini_set('display_errors', 0);
error_reporting(0);
require_once 'config.php';
requireAdmin();

$action = $_GET['action'] ?? 'json';

if ($action === 'json') {
    $portfolio = [];
    $stmt = $pdo->query("SELECT section_key, json_value FROM portfolio_data");
    while ($row = $stmt->fetch()) {
        $portfolio[$row['section_key']] = json_decode($row['json_value'], true);
    }

    $messages = [];
    $stmt2 = $pdo->query("SELECT * FROM messages ORDER BY created_at DESC");
    while ($r = $stmt2->fetch()) {
        $messages['msg_' . $r['id']] = [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'email' => $r['email'],
            'subject' => $r['subject'],
            'message' => $r['message'],
            'read' => (bool)$r['is_read'],
            'createdAt' => (int)$r['created_at']
        ];
    }

    $payload = [
        'exportedAt' => date('c'),
        'portfolio' => $portfolio,
        'messages' => $messages
    ];

    header('Content-Type: application/json; charset=utf-8');
    header('Content-Disposition: attachment; filename="portfolio_cms_backup_' . date('Ymd_His') . '.json"');
    echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'sql') {
    header('Content-Type: application/sql; charset=utf-8');
    header('Content-Disposition: attachment; filename="portfolio_cms_' . date('Ymd_His') . '.sql"');

    echo "-- Portfolio CMS SQL Backup (" . date('Y-m-d H:i:s') . ")\n";
    echo "SET NAMES utf8mb4;\n\n";

    foreach (['portfolio_data', 'messages'] as $table) {
        $create = $pdo->query("SHOW CREATE TABLE `$table`")->fetch();
        if (!empty($create['Create Table'])) {
            echo "DROP TABLE IF EXISTS `$table`;\n";
            echo $create['Create Table'] . ";\n\n";
        }
        $rows = $pdo->query("SELECT * FROM `$table`")->fetchAll(PDO::FETCH_ASSOC);
        foreach ($rows as $row) {
            $cols = array_map(fn($c) => "`$c`", array_keys($row));
            $vals = array_map(fn($v) => $v === null ? "NULL" : $pdo->quote((string)$v), array_values($row));
            echo "INSERT INTO `$table` (" . implode(', ', $cols) . ") VALUES (" . implode(', ', $vals) . ");\n";
        }
        echo "\n";
    }
    exit;
}

if ($action === 'restore_json' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    if (empty($_FILES['backup_file']) || $_FILES['backup_file']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Please select a valid JSON backup file']);
        exit;
    }

    $raw = file_get_contents($_FILES['backup_file']['tmp_name']);
    $data = json_decode($raw, true);
    if (!is_array($data) || empty($data['portfolio']) || !is_array($data['portfolio'])) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid backup format (missing portfolio object)']);
        exit;
    }

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare("
            INSERT INTO portfolio_data (section_key, json_value)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE json_value = VALUES(json_value)
        ");
        foreach ($data['portfolio'] as $secKey => $secVal) {
            $stmt->execute([$secKey, json_encode($secVal, JSON_UNESCAPED_UNICODE)]);
        }

        if (!empty($data['messages']) && is_array($data['messages'])) {
            $pdo->exec("TRUNCATE TABLE messages");
            $mStmt = $pdo->prepare("INSERT INTO messages (name, email, subject, message, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?)");
            foreach ($data['messages'] as $m) {
                $mStmt->execute([
                    $m['name'] ?? 'Visitor',
                    $m['email'] ?? '',
                    $m['subject'] ?? 'Inquiry',
                    $m['message'] ?? '',
                    !empty($m['read']) ? 1 : 0,
                    (int)($m['createdAt'] ?? round(microtime(true) * 1000))
                ]);
            }
        }
        $pdo->commit();
        echo json_encode(['ok' => true, 'sections' => count($data['portfolio'])]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'Restore failed: ' . $e->getMessage()]);
    }
    exit;
}
