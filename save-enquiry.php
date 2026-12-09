<?php
/**
 * Lucky Deep Construction — Lead Capture Endpoint (XAMPP PHP)
 * Saves website enquiries & site-visit bookings to data/leads.json and data/leads.csv.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$input = [];
if (is_string($raw) && trim($raw) !== '') {
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        $input = $decoded;
    }
}
if (empty($input)) {
    $input = $_POST;
}

function clean_field($val, int $maxLen = 300): string {
    $str = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]+/u', ' ', (string)($val ?? '')));
    if (function_exists('mb_substr')) {
        return mb_substr($str, 0, $maxLen, 'UTF-8');
    }
    return substr($str, 0, $maxLen);
}

$name       = clean_field($input['name'] ?? '', 120);
$phone      = clean_field($input['phone'] ?? '', 40);
$email      = clean_field($input['email'] ?? '', 140);
$interest   = clean_field($input['interest'] ?? 'General Enquiry', 180);
$visitDate  = clean_field($input['visit_date'] ?? '', 40);
$visitSlot  = clean_field($input['visit_slot'] ?? '', 80);
$message    = clean_field($input['message'] ?? '', 1200);
$sourcePage = clean_field($input['source_page'] ?? ($_SERVER['HTTP_REFERER'] ?? 'website'), 180);
$channel    = clean_field($input['channel'] ?? 'web', 40);

if ($name === '' || $phone === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Name and mobile number are required.']);
    exit;
}

$dataDir = __DIR__ . DIRECTORY_SEPARATOR . 'data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0750, true);
}

date_default_timezone_set('Asia/Kolkata');
$lead = [
    'id'          => 'LDC-' . date('Ymd-His') . '-' . substr(bin2hex(random_bytes(2)), 0, 4),
    'created_at'  => date('Y-m-d H:i:s'),
    'status'      => 'New',
    'name'        => $name,
    'phone'       => $phone,
    'email'       => $email,
    'interest'    => $interest,
    'visit_date'  => $visitDate,
    'visit_slot'  => $visitSlot,
    'message'     => $message,
    'channel'     => $channel,
    'source_page' => basename(parse_url($sourcePage, PHP_URL_PATH) ?: 'index.html'),
];

$jsonFile = $dataDir . DIRECTORY_SEPARATOR . 'leads.json';
$leads = [];
if (is_file($jsonFile)) {
    $existing = json_decode((string)file_get_contents($jsonFile), true);
    if (is_array($existing)) {
        $leads = $existing;
    }
}
array_unshift($leads, $lead);
file_put_contents($jsonFile, json_encode($leads, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);

$csvFile = $dataDir . DIRECTORY_SEPARATOR . 'leads.csv';
$isNewCsv = !is_file($csvFile);
$fp = fopen($csvFile, 'ab');
if ($fp !== false) {
    if ($isNewCsv) {
        fwrite($fp, "\xEF\xBB\xBF");
        fputcsv($fp, ['Lead ID', 'Timestamp (IST)', 'Status', 'Name', 'Phone', 'Email', 'Interested In', 'Visit Date', 'Visit Slot', 'Channel', 'Source Page', 'Message']);
    }
    fputcsv($fp, [
        $lead['id'],
        $lead['created_at'],
        $lead['status'],
        $lead['name'],
        $lead['phone'],
        $lead['email'],
        $lead['interest'],
        $lead['visit_date'],
        $lead['visit_slot'],
        $lead['channel'],
        $lead['source_page'],
        $lead['message'],
    ]);
    fclose($fp);
}

echo json_encode([
    'ok'      => true,
    'lead_id' => $lead['id'],
    'message' => 'Enquiry saved to Lucky Deep Construction office desk.',
]);
