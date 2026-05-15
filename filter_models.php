<?php
require_once 'php/config.php';
$stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
$stmt->execute();
$api_key = trim($stmt->fetchColumn());

$url = "https://generativelanguage.googleapis.com/v1beta/models?key=" . $api_key;

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
foreach ($data['models'] as $m) {
    if (strpos($m['name'], 'gemini-3.1-flash') !== false) {
        echo "FOUND: " . $m['name'] . "\n";
    }
}
?>
