<?php
function uploadToCloudinary($tmpPath, $folder, $resourceType = 'image') {
    $cloudName = getenv('CLOUDINARY_CLOUD_NAME') ?: ($_ENV['CLOUDINARY_CLOUD_NAME'] ?? '');
    $apiKey    = getenv('CLOUDINARY_API_KEY') ?: ($_ENV['CLOUDINARY_API_KEY'] ?? '');
    $apiSecret = getenv('CLOUDINARY_API_SECRET') ?: ($_ENV['CLOUDINARY_API_SECRET'] ?? '');

    if (empty($cloudName) || empty($apiKey) || empty($apiSecret)) {
        return ['ok' => false, 'error' => 'Cloudinary credentials missing on server'];
    }

    $timestamp = time();
    $paramsToSign = "folder={$folder}&timestamp={$timestamp}{$apiSecret}";
    $signature = sha1($paramsToSign);

    $url = "https://api.cloudinary.com/v1_1/{$cloudName}/{$resourceType}/upload";
    $postFields = [
        'file'      => new CURLFile($tmpPath),
        'api_key'   => $apiKey,
        'timestamp' => $timestamp,
        'folder'    => $folder,
        'signature' => $signature,
    ];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postFields);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);

    $response = curl_exec($ch);
    $curlErr  = curl_error($ch);
    curl_close($ch);

    if ($curlErr) {
        return ['ok' => false, 'error' => 'Upload network error: ' . $curlErr];
    }

    $data = json_decode($response, true);
    if (!empty($data['secure_url'])) {
        return ['ok' => true, 'url' => $data['secure_url']];
    }

    $msg = $data['error']['message'] ?? 'Cloudinary upload failed';
    return ['ok' => false, 'error' => $msg];
}
