<?php
ini_set('display_errors', 0);
error_reporting(0);
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $key = $_GET['key'] ?? '';
    if ($key) {
        $stmt = $pdo->prepare("SELECT json_value FROM portfolio_data WHERE section_key = ?");
        $stmt->execute([$key]);
        $row = $stmt->fetch();
        echo $row ? $row['json_value'] : 'null';
    } else {
        $stmt = $pdo->query("SELECT section_key, json_value FROM portfolio_data");
        $all = [];
        while ($row = $stmt->fetch()) {
            $all[$row['section_key']] = json_decode($row['json_value'], true);
        }
        echo json_encode($all);
    }
    exit;
}

if ($method === 'POST') {
    requireAdmin();
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
    $key = trim($input['key'] ?? '');
    $value = $input['value'] ?? null;

    if (!$key) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing section key']);
        exit;
    }

    $jsonStr = json_encode($value, JSON_UNESCAPED_UNICODE);
    $stmt = $pdo->prepare("
        INSERT INTO portfolio_data (section_key, json_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE json_value = VALUES(json_value)
    ");
    $stmt->execute([$key, $jsonStr]);
    echo json_encode(['success' => true]);
    exit;
}
