<?php
ini_set('display_errors', 0);
error_reporting(0);
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'POST' && !in_array($action, ['delete', 'read', 'mark_all_read'], true)) {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $subject = trim($input['subject'] ?? 'Inquiry');
    $message = trim($input['message'] ?? '');

    if (!$name || !$email || !$message) {
        http_response_code(400);
        echo json_encode(['error' => 'All required fields must be filled']);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$name, $email, $subject, $message, round(microtime(true) * 1000)]);
    echo json_encode(['success' => true]);
    exit;
}

requireAdmin();

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM messages ORDER BY created_at DESC");
    $rows = $stmt->fetchAll();
    $out = [];
    foreach ($rows as $r) {
        $out['msg_' . $r['id']] = [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'email' => $r['email'],
            'subject' => $r['subject'],
            'message' => $r['message'],
            'read' => (bool)$r['is_read'],
            'createdAt' => (int)$r['created_at']
        ];
    }
    echo json_encode($out);
    exit;
}

if ($action === 'delete') {
    $rawId = $_GET['id'] ?? '';
    $id = (int)str_replace('msg_', '', (string)$rawId);
    $pdo->prepare("DELETE FROM messages WHERE id = ?")->execute([$id]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'read') {
    $rawId = $_GET['id'] ?? '';
    $id = (int)str_replace('msg_', '', (string)$rawId);
    $pdo->prepare("UPDATE messages SET is_read = ? WHERE id = ?")->execute([(int)($_GET['val'] ?? 1), $id]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'mark_all_read') {
    $pdo->exec("UPDATE messages SET is_read = 1 WHERE is_read = 0");
    echo json_encode(['success' => true]);
    exit;
}
