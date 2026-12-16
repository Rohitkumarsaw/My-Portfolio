<?php
ini_set('display_errors', 0);
error_reporting(0);
require_once 'config.php';
require_once 'cloudinary.php';
header('Content-Type: application/json');

requireAdmin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($_FILES['image'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'No image file received']);
    exit;
}

$file = $_FILES['image'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Upload error code: ' . $file['error']]);
    exit;
}

if ($file['size'] > 5 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'File size must be under 5MB']);
    exit;
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif'
];

if (!isset($allowed[$mime])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Only JPG, PNG, WEBP, or GIF images allowed']);
    exit;
}

$hostName = $_SERVER['HTTP_HOST'] ?? 'localhost';
$isLocal = (strpos($hostName, 'localhost') !== false || strpos($hostName, '127.0.0.1') !== false);

if (!$isLocal && !empty(getenv('CLOUDINARY_CLOUD_NAME'))) {
    $res = uploadToCloudinary($file['tmp_name'], 'portfolio/projects', 'image');
    if (!$res['ok']) {
        http_response_code(500);
        echo json_encode($res);
        exit;
    }
    echo json_encode(['ok' => true, 'url' => $res['url']]);
    exit;
}

$uploadDir = dirname(__DIR__) . '/assets/images/projects/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$filename = 'proj_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $allowed[$mime];
$destPath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $destPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Failed to save uploaded image']);
    exit;
}

echo json_encode([
    'ok' => true,
    'url' => 'assets/images/projects/' . $filename
]);
