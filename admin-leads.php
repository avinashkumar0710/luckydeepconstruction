<?php
/**
 * Lucky Deep Construction — Password-Protected Lead Management Dashboard
 * Default passcode: ldc1990 (or override via LDC_ADMIN_PASS environment variable)
 */
declare(strict_types=1);
session_start();
date_default_timezone_set('Asia/Kolkata');

$ADMIN_PASS = getenv('LDC_ADMIN_PASS') ?: 'ldc1990';
$dataDir    = __DIR__ . DIRECTORY_SEPARATOR . 'data';
$jsonFile   = $dataDir . DIRECTORY_SEPARATOR . 'leads.json';

if (isset($_GET['logout'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: admin-leads.php');
    exit;
}

$loginError = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['admin_password'])) {
    if (hash_equals($ADMIN_PASS, (string)$_POST['admin_password'])) {
        session_regenerate_id(true);
        $_SESSION['ldc_admin_authed'] = true;
        $_SESSION['ldc_csrf'] = bin2hex(random_bytes(16));
        header('Location: admin-leads.php');
        exit;
    }
    $loginError = 'Incorrect passcode. Please try again.';
}

$authed = !empty($_SESSION['ldc_admin_authed']);
if ($authed && empty($_SESSION['ldc_csrf'])) {
    $_SESSION['ldc_csrf'] = bin2hex(random_bytes(16));
}

$leads = [];
if ($authed && is_file($jsonFile)) {
    $decoded = json_decode((string)file_get_contents($jsonFile), true);
    if (is_array($decoded)) {
        $leads = $decoded;
    }
}

// Update lead status
if ($authed && $_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_id'], $_POST['new_status'], $_POST['csrf'])) {
    if (hash_equals($_SESSION['ldc_csrf'], (string)$_POST['csrf'])) {
        $allowed = ['New', 'Contacted', 'Site Visit Scheduled', 'Closed'];
        $newStatus = in_array($_POST['new_status'], $allowed, true) ? $_POST['new_status'] : 'New';
        foreach ($leads as &$item) {
            if (($item['id'] ?? '') === $_POST['update_id']) {
                $item['status'] = $newStatus;
                break;
            }
        }
        unset($item);
        file_put_contents($jsonFile, json_encode($leads, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
        header('Location: admin-leads.php');
        exit;
    }
}

// Export CSV for Excel
if ($authed && isset($_GET['export']) && $_GET['export'] === 'csv') {
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="lucky-deep-leads-' . date('Ymd-His') . '.csv"');
    $out = fopen('php://output', 'wb');
    fwrite($out, "\xEF\xBB\xBF");
    fputcsv($out, ['Lead ID', 'Timestamp (IST)', 'Status', 'Name', 'Phone', 'Email', 'Interested In', 'Visit Date', 'Visit Slot', 'Channel', 'Source Page', 'Message']);
    foreach ($leads as $row) {
        fputcsv($out, [
            $row['id'] ?? '',
            $row['created_at'] ?? '',
            $row['status'] ?? 'New',
            $row['name'] ?? '',
            $row['phone'] ?? '',
            $row['email'] ?? '',
            $row['interest'] ?? '',
            $row['visit_date'] ?? '',
            $row['visit_slot'] ?? '',
            $row['channel'] ?? '',
            $row['source_page'] ?? '',
            $row['message'] ?? '',
        ]);
    }
    fclose($out);
    exit;
}

function h($s): string {
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

$filterStatus = (string)($_GET['status'] ?? 'all');
$searchQuery  = trim((string)($_GET['q'] ?? ''));

$filtered = array_values(array_filter($leads, static function (array $l) use ($filterStatus, $searchQuery): bool {
    if ($filterStatus !== 'all' && ($l['status'] ?? 'New') !== $filterStatus) {
        return false;
    }
    if ($searchQuery !== '') {
        $hay = strtolower(($l['name'] ?? '') . ' ' . ($l['phone'] ?? '') . ' ' . ($l['interest'] ?? '') . ' ' . ($l['message'] ?? ''));
        if (strpos($hay, strtolower($searchQuery)) === false) {
            return false;
        }
    }
    return true;
}));

$totalCount = count($leads);
$newCount   = count(array_filter($leads, static fn($l) => ($l['status'] ?? 'New') === 'New'));
$visitCount = count(array_filter($leads, static fn($l) => !empty($l['visit_date'])));
$todayStr   = date('Y-m-d');
$todayCount = count(array_filter($leads, static fn($l) => strpos((string)($l['created_at'] ?? ''), $todayStr) === 0));
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Lead Desk | Lucky Deep Construction Admin</title>
  <link rel="icon" type="image/png" href="img/fav-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
  <style>
    .admin-wrap { padding: 44px 0 80px; }
    .admin-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
    .admin-toolbar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 26px 0 20px; padding: 16px 20px; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius-sm); }
    .admin-toolbar input, .admin-toolbar select { padding: 9px 13px; border: 1px solid var(--line); border-radius: 6px; font-family: inherit; font-size: 0.88rem; }
    .admin-toolbar input { flex: 1 1 240px; }
    .leads-table-wrap { overflow-x: auto; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow-1); }
    .leads-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    .leads-table th { text-align: left; padding: 14px 16px; background: var(--paper-2); color: var(--ink); font-size: 0.72rem; letter-spacing: 0.09em; text-transform: uppercase; border-bottom: 1px solid var(--line); white-space: nowrap; }
    .leads-table td { padding: 15px 16px; border-bottom: 1px solid var(--line); vertical-align: top; }
    .leads-table tr:last-child td { border-bottom: 0; }
    .status-pill { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 600; }
    .status-pill--New { background: var(--accent-soft); color: var(--accent-dark); }
    .status-pill--Contacted { background: #e6f2ff; color: #0b5cab; }
    .status-pill--Site { background: #e5f6ed; color: #0e7a67; }
    .status-pill--Closed { background: var(--paper-2); color: var(--muted); }
    .login-box { max-width: 430px; margin: 80px auto; padding: 38px 34px; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow-2); }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="index.html">
        <img src="img/logo.png" alt="Lucky Deep Construction">
      </a>
      <div class="header-actions">
        <a class="btn btn--ghost btn--sm" href="index.html">View Website</a>
        <?php if ($authed): ?>
          <a class="btn btn--primary btn--sm" href="admin-leads.php?export=csv">Export Excel (CSV)</a>
          <a class="btn btn--ghost btn--sm" href="admin-leads.php?logout=1">Sign out</a>
        <?php endif; ?>
      </div>
    </div>
  </header>

  <main class="container admin-wrap">
    <?php if (!$authed): ?>
      <div class="login-box">
        <p class="eyebrow">Office Lead Desk</p>
        <h1 style="font-size: 1.85rem; margin-bottom: 10px;">Admin Sign In</h1>
        <p style="font-size: 0.9rem; color: var(--muted); margin-bottom: 22px;">Enter the office passcode to view website enquiries, site-visit bookings and Excel exports.</p>
        <?php if ($loginError !== ''): ?>
          <p style="padding: 10px 14px; border-radius: 6px; background: #fde8e8; color: #b42318; font-size: 0.86rem; margin-bottom: 16px;"><?= h($loginError) ?></p>
        <?php endif; ?>
        <form method="post">
          <div class="field" style="margin-bottom: 16px;">
            <label for="admin_password">Office Passcode</label>
            <input type="password" id="admin_password" name="admin_password" placeholder="Enter passcode" required autofocus>
          </div>
          <button class="btn btn--primary btn--block" type="submit">Unlock Lead Desk</button>
        </form>
      </div>
    <?php else: ?>
      <div class="admin-top">
        <div>
          <p class="eyebrow" style="margin-bottom: 8px;">Risali Office · XAMPP Backend</p>
          <h1 style="font-size: 2.2rem; margin: 0;">Website Enquiries &amp; Site Visits</h1>
        </div>
      </div>

      <div class="fact-grid">
        <div class="fact">
          <span>Total leads</span>
          <strong><?= $totalCount ?></strong>
          <small>All captured enquiries</small>
        </div>
        <div class="fact">
          <span>Unread / New</span>
          <strong><?= $newCount ?></strong>
          <small>Awaiting callback</small>
        </div>
        <div class="fact">
          <span>Site visit requests</span>
          <strong><?= $visitCount ?></strong>
          <small>With preferred date/slot</small>
        </div>
        <div class="fact">
          <span>Today (<?= h($todayStr) ?>)</span>
          <strong><?= $todayCount ?></strong>
          <small>Received today (IST)</small>
        </div>
      </div>

      <form class="admin-toolbar" method="get">
        <input type="search" name="q" value="<?= h($searchQuery) ?>" placeholder="Search by name, mobile number, project or message...">
        <select name="status">
          <option value="all" <?= $filterStatus === 'all' ? 'selected' : '' ?>>All statuses</option>
          <option value="New" <?= $filterStatus === 'New' ? 'selected' : '' ?>>New</option>
          <option value="Contacted" <?= $filterStatus === 'Contacted' ? 'selected' : '' ?>>Contacted</option>
          <option value="Site Visit Scheduled" <?= $filterStatus === 'Site Visit Scheduled' ? 'selected' : '' ?>>Site Visit Scheduled</option>
          <option value="Closed" <?= $filterStatus === 'Closed' ? 'selected' : '' ?>>Closed</option>
        </select>
        <button class="btn btn--primary btn--sm" type="submit">Filter</button>
        <?php if ($filterStatus !== 'all' || $searchQuery !== ''): ?>
          <a class="text-link" href="admin-leads.php">Reset</a>
        <?php endif; ?>
      </form>

      <div class="leads-table-wrap">
        <table class="leads-table">
          <thead>
            <tr>
              <th>Date / ID</th>
              <th>Client</th>
              <th>Project / Service</th>
              <th>Site Visit Slot</th>
              <th>Message</th>
              <th>Status &amp; Action</th>
            </tr>
          </thead>
          <tbody>
            <?php if (empty($filtered)): ?>
              <tr>
                <td colspan="6" style="padding: 36px; text-align: center; color: var(--muted);">
                  No enquiries found yet. Submit any enquiry form on the website while running on XAMPP to see leads appear here automatically.
                </td>
              </tr>
            <?php else: ?>
              <?php foreach ($filtered as $lead):
                $st = (string)($lead['status'] ?? 'New');
                $badgeKey = strpos($st, 'Site') === 0 ? 'Site' : $st;
                $digits = preg_replace('/\D+/', '', (string)($lead['phone'] ?? ''));
                if (strlen($digits) === 10) {
                    $digits = '91' . $digits;
                }
                $waReply = 'https://wa.me/' . $digits . '?text=' . rawurlencode('Hello ' . ($lead['name'] ?? '') . ', thank you for contacting Lucky Deep Construction regarding ' . ($lead['interest'] ?? 'our projects') . '. How may we assist you?');
              ?>
                <tr>
                  <td style="white-space: nowrap;">
                    <strong><?= h($lead['created_at'] ?? '') ?></strong><br>
                    <small style="color: var(--muted);"><?= h($lead['id'] ?? '') ?> · <?= h($lead['source_page'] ?? '') ?></small>
                  </td>
                  <td>
                    <strong><?= h($lead['name'] ?? '') ?></strong><br>
                    <a href="tel:<?= h($lead['phone'] ?? '') ?>" style="color: var(--accent-dark); font-weight: 600;"><?= h($lead['phone'] ?? '') ?></a>
                    <?php if (!empty($lead['email'])): ?><br><small><?= h($lead['email']) ?></small><?php endif; ?>
                  </td>
                  <td><?= h($lead['interest'] ?? '') ?></td>
                  <td style="white-space: nowrap;">
                    <?php if (!empty($lead['visit_date']) || !empty($lead['visit_slot'])): ?>
                      <strong><?= h($lead['visit_date'] ?: 'Any day') ?></strong><br>
                      <small style="color: var(--muted);"><?= h($lead['visit_slot'] ?: 'Flexible time') ?></small>
                    <?php else: ?>
                      <span style="color: var(--muted);">—</span>
                    <?php endif; ?>
                  </td>
                  <td style="max-width: 280px;"><?= nl2br(h($lead['message'] ?: '—')) ?></td>
                  <td style="white-space: nowrap;">
                    <span class="status-pill status-pill--<?= h($badgeKey) ?>"><?= h($st) ?></span>
                    <form method="post" style="margin-top: 8px; display: flex; gap: 6px;">
                      <input type="hidden" name="csrf" value="<?= h($_SESSION['ldc_csrf']) ?>">
                      <input type="hidden" name="update_id" value="<?= h($lead['id'] ?? '') ?>">
                      <select name="new_status" style="padding: 4px 8px; font-size: 0.76rem; border: 1px solid var(--line); border-radius: 4px;">
                        <?php foreach (['New', 'Contacted', 'Site Visit Scheduled', 'Closed'] as $opt): ?>
                          <option value="<?= h($opt) ?>" <?= $st === $opt ? 'selected' : '' ?>><?= h($opt) ?></option>
                        <?php endforeach; ?>
                      </select>
                      <button type="submit" class="btn btn--ghost btn--sm" style="padding: 4px 10px; font-size: 0.75rem;">Save</button>
                    </form>
                    <?php if ($digits !== ''): ?>
                      <div style="margin-top: 6px;">
                        <a href="<?= h($waReply) ?>" target="_blank" rel="noopener" style="font-size: 0.76rem; font-weight: 600; color: #0e7a67;">Reply on WhatsApp →</a>
                      </div>
                    <?php endif; ?>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php endif; ?>
          </tbody>
        </table>
      </div>
    <?php endif; ?>
  </main>
</body>
</html>
