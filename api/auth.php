<?php
ini_set('display_errors', 0);
error_reporting(0);
require_once 'config.php';

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true) ?? [];

if ($action === 'login') {
    $email = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';

    $stmt = $pdo->prepare("SELECT * FROM admins WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $admin = $stmt->fetch();

    if ($admin && password_verify($password, $admin['password_hash'])) {
        $_SESSION['admin_email'] = $admin['email'];
        echo json_encode(['success' => true, 'user' => ['email' => $admin['email']]]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid email or password']);
    }
    exit;
}

if ($action === 'logout') {
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'check') {
    if (!empty($_SESSION['admin_email'])) {
        echo json_encode(['user' => ['email' => $_SESSION['admin_email']]]);
    } else {
        echo json_encode(['user' => null]);
    }
    exit;
}


if ($action === 'update_account') {
    requireAdmin();
    $currentEmail = $_SESSION['admin_email'];
    $currentPassword = $input['currentPassword'] ?? '';
    $newEmail = trim($input['newEmail'] ?? '');
    $newPassword = $input['newPassword'] ?? '';

    if (!$currentPassword) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Current password is required']);
        exit;
    }

    $stmt = $pdo->prepare("SELECT * FROM admins WHERE email = ? LIMIT 1");
    $stmt->execute([$currentEmail]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($currentPassword, $admin['password_hash'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Current password is incorrect']);
        exit;
    }

    $targetEmail = $newEmail !== '' ? $newEmail : $currentEmail;
    if (!filter_var($targetEmail, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid email format']);
        exit;
    }

    if ($newPassword !== '' && strlen($newPassword) < 6) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'New password must be at least 6 characters']);
        exit;
    }

    $newHash = $newPassword !== '' ? password_hash($newPassword, PASSWORD_BCRYPT) : $admin['password_hash'];
    $upd = $pdo->prepare("UPDATE admins SET email = ?, password_hash = ? WHERE id = ?");
    $upd->execute([$targetEmail, $newHash, $admin['id']]);
    $_SESSION['admin_email'] = $targetEmail;

    echo json_encode(['ok' => true, 'email' => $targetEmail]);
    exit;
}
