<?php
/* Kingz Auto Care: form handler for contact.html and book.html.
   Emails the request, then answers JSON (for the page script) or redirects (no JavaScript). */

// While the site is a mockup, requests go to the agency address. When the client approves,
// change this to the shop's address (Kingzauto5151@gmail.com) and set FROM to an address on the live domain.
const MAIL_TO   = 'itsalifiaz@gmail.com';
const MAIL_FROM = 'no-reply@' . 'cheerful-dodgerblue-elk-27.hostingersite.com';

$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
function done(bool $ok, string $error, bool $json): void {
    if ($json) {
        header('Content-Type: application/json');
        http_response_code($ok ? 200 : 400);
        echo json_encode(['ok' => $ok, 'error' => $error]);
    } else {
        header('Location: ' . ($ok ? 'thank-you.html' : 'contact.html?sent=0'));
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') done(false, 'POST only', $wantsJson);
if (!empty($_POST['website'])) done(true, '', $wantsJson);          // honeypot: pretend success to bots

$clean = fn(string $k, int $max) => trim(preg_replace('/[\r\n]+/', ' ', mb_substr((string)($_POST[$k] ?? ''), 0, $max)));
$name = $clean('name', 80); $phone = $clean('phone', 30); $email = $clean('email', 120);
$vehicle = $clean('vehicle', 80); $service = $clean('service', 80);
$day = $clean('day', 20); $time = $clean('time', 40);
$kind = ($_POST['kind'] ?? '') === 'book' ? 'Booking request' : 'Contact message';
$message = trim(mb_substr((string)($_POST['message'] ?? ''), 0, 2000));

if ($name === '' || strlen(preg_replace('/\D/', '', $phone)) < 7) done(false, 'Name and phone are required', $wantsJson);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) done(false, 'Invalid email', $wantsJson);
if (empty($_POST['consent'])) done(false, 'Consent is required', $wantsJson);

// light rate limit: one request per 20 seconds per visitor
@session_start();
if (isset($_SESSION['last']) && time() - $_SESSION['last'] < 20) done(false, 'Please wait a moment', $wantsJson);
$_SESSION['last'] = time();

$lines = ["$kind from the website", '',
    "Name: $name", "Phone: $phone", 'Email: ' . ($email ?: '-'), 'Vehicle: ' . ($vehicle ?: '-'), "Service: $service"];
if ($kind === 'Booking request') { $lines[] = 'Preferred day: ' . ($day ?: '-'); $lines[] = 'Preferred time: ' . ($time ?: '-'); }
$lines[] = ''; $lines[] = 'Details:'; $lines[] = $message ?: '-';
$headers = ['From' => 'Kingz Auto Care website <' . MAIL_FROM . '>', 'Content-Type' => 'text/plain; charset=UTF-8'];
if ($email !== '') $headers['Reply-To'] = $email;

$ok = @mail(MAIL_TO, "$kind: $service ($name)", implode("\n", $lines), $headers);
done($ok, $ok ? '' : 'Mail could not be sent', $wantsJson);
