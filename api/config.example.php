<?php
ini_set('display_errors', 0);
error_reporting(0);

$hostName = $_SERVER['HTTP_HOST'] ?? 'localhost';
$isLocal = (strpos($hostName, 'localhost') !== false || strpos($hostName, '127.0.0.1') !== false || php_sapi_name() === 'cli');

if ($isLocal) {
    $DB_HOST = '127.0.0.1';
    $DB_NAME = 'portfolio_cms';
    $DB_USER = 'portfolio_user';
    $DB_PASS = '123456';
} else {
    $DB_HOST = getenv('DB_HOST') ?: 'YOUR_DB_HOST';
    $DB_NAME = getenv('DB_NAME') ?: 'YOUR_DB_NAME';
    $DB_USER = getenv('DB_USER') ?: 'YOUR_DB_USER';
    $DB_PASS = getenv('DB_PASS') ?: 'YOUR_DB_PASS';
}

try {
    $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}
