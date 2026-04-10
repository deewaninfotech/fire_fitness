<?php
/**
 * FIRE FITNESS — contact_process.php
 * Handles contact form submissions via AJAX
 * Requires PHP 7.4+ with mail() enabled
 */

// Set JSON response header
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'status'  => 'error',
        'message' => 'Method not allowed.'
    ]);
    exit;
}

// ── Sanitize & retrieve POST fields ──
$name    = isset($_POST['name'])    ? trim(htmlspecialchars($_POST['name'],    ENT_QUOTES, 'UTF-8')) : '';
$phone   = isset($_POST['phone'])   ? trim(htmlspecialchars($_POST['phone'],   ENT_QUOTES, 'UTF-8')) : '';
$email   = isset($_POST['email'])   ? trim(htmlspecialchars($_POST['email'],   ENT_QUOTES, 'UTF-8')) : '';
$service = isset($_POST['service']) ? trim(htmlspecialchars($_POST['service'], ENT_QUOTES, 'UTF-8')) : '';
$message = isset($_POST['message']) ? trim(htmlspecialchars($_POST['message'], ENT_QUOTES, 'UTF-8')) : '';

// ── Server-side Validation ──
$errors = [];

if (empty($name) || strlen($name) < 2) {
    $errors[] = 'Please enter your full name (at least 2 characters).';
}

if (empty($phone) || !preg_match('/^[0-9+\-\s]{10,14}$/', $phone)) {
    $errors[] = 'Please enter a valid phone number (10–14 digits).';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email address.';
}

if (empty($service)) {
    $errors[] = 'Please select a service.';
}

if (empty($message) || strlen($message) < 10) {
    $errors[] = 'Please enter a message (at least 10 characters).';
}

// Return errors if any
if (!empty($errors)) {
    echo json_encode([
        'status'  => 'error',
        'message' => implode(' ', $errors)
    ]);
    exit;
}

// ── Compose Email ──
$to      = 'admin@FIREfitnessgym.com';
$subject = 'New Enquiry from FIRE FITNESS Website — ' . $name;

$body  = "You have received a new enquiry from the FIRE FITNESS website.\n\n";
$body .= "==========================================\n";
$body .= "  CONTACT DETAILS\n";
$body .= "==========================================\n";
$body .= "Name    : " . $name    . "\n";
$body .= "Phone   : " . $phone   . "\n";
$body .= "Email   : " . $email   . "\n";
$body .= "Service : " . $service . "\n";
$body .= "==========================================\n";
$body .= "  MESSAGE\n";
$body .= "==========================================\n";
$body .= $message . "\n\n";
$body .= "==========================================\n";
$body .= "Sent from: FIRE FITNESS Website\n";
$body .= "Date/Time: " . date('d M Y, h:i A') . " IST\n";

$headers  = "From: FIRE FITNESS Website <noreply@FIREfitnessgym.com>\r\n";
$headers .= "Reply-To: " . $email . "\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

// ── Send Email ──
$sent = mail($to, $subject, $body, $headers);

if ($sent) {
    // Optional: Send confirmation email to the user
    $confirm_subject = 'Thank You for Contacting FIRE FITNESS!';
    $confirm_body    = "Dear " . $name . ",\n\n";
    $confirm_body   .= "Thank you for reaching out to FIRE FITNESS! We've received your message and our team will contact you within 24 hours.\n\n";
    $confirm_body   .= "Your enquiry details:\n";
    $confirm_body   .= "Service  : " . $service . "\n";
    $confirm_body   .= "Message  : " . $message . "\n\n";
    $confirm_body   .= "In the meantime, feel free to reach us:\n";
    $confirm_body   .= "Phone/WhatsApp: +91 9304623896\n";
    $confirm_body   .= "Instagram: @fire_fitness_gym_jehanabad\n\n";
    $confirm_body   .= "Train hard. Live strong.\n";
    $confirm_body   .= "— Team FIRE FITNESS\n";

    $confirm_headers  = "From: FIRE FITNESS <noreply@FIREfitnessgym.com>\r\n";
    $confirm_headers .= "MIME-Version: 1.0\r\n";
    $confirm_headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

    mail($email, $confirm_subject, $confirm_body, $confirm_headers);

    echo json_encode([
        'status'  => 'success',
        'message' => 'Thank you, ' . $name . '! We\'ve received your message and will contact you within 24 hours. Check your email for a confirmation.'
    ]);
} else {
    // Mail failed — log error if possible
    error_log('FIRE FITNESS: mail() failed for enquiry from ' . $email . ' at ' . date('Y-m-d H:i:s'));

    echo json_encode([
        'status'  => 'error',
        'message' => 'Sorry, we couldn\'t send your message due to a server issue. Please call us directly at +91 9304623896 or message us on WhatsApp.'
    ]);
}
exit;
