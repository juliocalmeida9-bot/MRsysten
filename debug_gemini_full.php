<?php
require_once 'php/config.php';

$stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
$stmt->execute();
$api_key = trim($stmt->fetchColumn());

$model = "gemini-3.1-flash-lite-preview";
$version = "v1beta";

$payload = [
    "system_instruction" => ["parts" => [["text" => "Você é um assistente."]]],
    "contents" => [["role" => "user", "parts" => [["text" => "Olá"]]]],
    "generationConfig" => ["temperature" => 0.7]
];

$url = "https://generativelanguage.googleapis.com/$version/models/$model:generateContent?key=" . $api_key;

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP CODE: $httpCode\n";
echo "RESPONSE: $response\n";
?>
