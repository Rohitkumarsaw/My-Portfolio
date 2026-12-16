<?php
ini_set('display_errors', 0);
error_reporting(0);
require_once 'config.php';
require_once 'cloudinary.php';
header('Content-Type: application/json');

requireAdmin();

$type = $_POST['type'] ?? '';
if (!in_array($type, ['photo', 'resume'], true) || empty($_FILES['file'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Invalid upload request']);
    exit;
}

$file = $_FILES['file'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Upload error code: ' . $file['error']]);
    exit;
}

$maxSize = ($type === 'photo') ? (5 * 1024 * 1024) : (10 * 1024 * 1024);
if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => ($type === 'photo' ? 'Photo must be under 5MB' : 'Resume must be under 10MB')]);
    exit;
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);

if ($type === 'photo') {
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif'
    ];
    $subDir = 'assets/images/profile/';
    $prefix = 'avatar_';
} else {
    $allowed = [
        'application/pdf' => 'pdf',
        'application/msword' => 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx'
    ];
    $subDir = 'assets/pdf/';
    $prefix = 'resume_';
}

if (!isset($allowed[$mime])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => ($type === 'photo' ? 'Only JPG, PNG, WEBP, or GIF allowed' : 'Only PDF, DOC, or DOCX allowed')]);
    exit;
}

$hostName = $_SERVER['HTTP_HOST'] ?? 'localhost';
$isLocal = (strpos($hostName, 'localhost') !== false || strpos($hostName, '127.0.0.1') !== false);

if (!$isLocal && !empty(getenv('CLOUDINARY_CLOUD_NAME'))) {
    $folder = ($type === 'photo') ? 'portfolio/profile' : 'portfolio/resume';
    $resType = ($type === 'photo') ? 'image' : 'raw';
    $res = uploadToCloudinary($file['tmp_name'], $folder, $resType);
    if (!$res['ok']) {
        http_response_code(500);
        echo json_encode($res);
        exit;
    }
    echo json_encode(['ok' => true, 'url' => $res['url']]);
    exit;
}

$destDir = dirname(__DIR__) . '/' . $subDir;
if (!is_dir($destDir)) {
    mkdir($destDir, 0755, true);
}

$filename = $prefix . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $allowed[$mime];
if (!move_uploaded_file($file['tmp_name'], $destDir . $filename)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Failed to save uploaded file']);
    exit;
}

echo json_encode([
    'ok' => true,
    'url' => $subDir . $filename
]);
