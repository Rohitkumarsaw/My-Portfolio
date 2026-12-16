<?php
ini_set("display_errors", 0);
error_reporting(0);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$hostName = $_SERVER["HTTP_HOST"] ?? "localhost";
$isLocal = (strpos($hostName, "localhost") !== false || strpos($hostName, "127.0.0.1") !== false || php_sapi_name() === "cli");

if ($isLocal) {
    $DB_HOST = "127.0.0.1";
    $DB_PORT = "3306";
    $DB_NAME = "portfolio_cms";
    $DB_USER = "portfolio_user";
    $DB_PASS = "123456";
    $dsn = "mysql:host=$DB_HOST;port=$DB_PORT;dbname=$DB_NAME;charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];
} else {
    $DB_HOST = getenv("DB_HOST") ?: ($_ENV["DB_HOST"] ?? "");
    $DB_PORT = getenv("DB_PORT") ?: ($_ENV["DB_PORT"] ?? "4000");
    $DB_NAME = getenv("DB_NAME") ?: ($_ENV["DB_NAME"] ?? "portfolio_cms");
    $DB_USER = getenv("DB_USER") ?: ($_ENV["DB_USER"] ?? "");
    $DB_PASS = getenv("DB_PASS") ?: ($_ENV["DB_PASS"] ?? "");
    $dsn = "mysql:host=$DB_HOST;port=$DB_PORT;dbname=$DB_NAME;charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::MYSQL_ATTR_SSL_CA => "/etc/ssl/certs/ca-certificates.crt",
        PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT => false,
    ];
}

try {
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, $options);
} catch (PDOException $e) {
    http_response_code(500);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(["error" => "Database connection failed"]);
    exit;
}

function requireAdmin() {
    if (empty($_SESSION["admin_email"])) {
        http_response_code(401);
        header("Content-Type: application/json; charset=utf-8");
        echo json_encode(["ok" => false, "error" => "Unauthorized"]);
        exit;
    }
}
