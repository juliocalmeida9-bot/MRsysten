<?php
require_once 'config.php';

error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function callGemini($model, $api_key, $payload, $version = 'v1beta') {
    if ($version === 'v1') {
        if (isset($payload['generationConfig']['responseMimeType'])) {
            $payload['generationConfig']['response_mime_type'] = $payload['generationConfig']['responseMimeType'];
            unset($payload['generationConfig']['responseMimeType']);
        }
    }

    $is_token = (substr($api_key, 0, 3) === 'AQ.');
    if ($is_token) {
        $url = "https://generativelanguage.googleapis.com/$version/models/$model:generateContent";
        $headers = ['Content-Type: application/json', 'Authorization: Bearer ' . $api_key];
    } else {
        $url = "https://generativelanguage.googleapis.com/$version/models/$model:generateContent?key=" . $api_key;
        $headers = ['Content-Type: application/json'];
    }

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['code' => $httpCode, 'response' => $response];
}

try {
    $raw_input = file_get_contents('php://input');
    $data = json_decode($raw_input, true);
    $messages = $data['messages'] ?? [];
    
    $stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
    $stmt->execute();
    $api_key = trim($stmt->fetchColumn());
    if (!$api_key) throw new Exception("API Key não configurada.");

    $system_instruction = "Você é o MR Assistant, consultor técnico de marcenaria 4.0.";
    $contents = [];
    foreach ($messages as $msg) {
        if (empty($msg['text'])) continue;
        if ($msg['role'] === 'system') {
            $system_instruction = $msg['text'];
            continue;
        }
        $contents[] = ["role" => ($msg['role'] === 'assistant' ? 'model' : 'user'), "parts" => [["text" => $msg['text']]]];
    }
    if (!empty($contents) && $contents[0]['role'] === 'model') array_shift($contents);

    $payload = [
        "system_instruction" => ["parts" => [["text" => $system_instruction]]],
        "contents" => $contents,
        "generationConfig" => ["temperature" => 0.7, "responseMimeType" => "text/plain"]
    ];

    // 4. ESTRATÉGIA DE FALLBACK RESILIENTE (Versão Gemini 3.1 Solicitada)
    $attempts = [
        ['m' => 'gemini-3.1-flash-lite-preview', 'v' => 'v1beta'],
        ['m' => 'gemini-3.1-flash-live-preview', 'v' => 'v1beta'],
        ['m' => 'gemini-3-flash', 'v' => 'v1beta'],
        ['m' => 'gemini-2.0-flash', 'v' => 'v1beta'],
        ['m' => 'gemini-1.5-flash', 'v' => 'v1beta']
    ];

    $lastResponse = null;
    $success = false;

    foreach ($attempts as $atpt) {
        $result = callGemini($atpt['m'], $api_key, $payload, $atpt['v']);
        if ($result['code'] >= 200 && $result['code'] < 300) {
            $lastResponse = $result['response'];
            $success = true;
            break;
        }
        file_put_contents('gemini_debug.log', date('Y-m-d H:i:s') . " - FALLBACK: Model {$atpt['m']} ({$atpt['v']}) failed with code {$result['code']}\n", FILE_APPEND);
    }

    if ($success) {
        $resObj = json_decode($lastResponse, true);
        echo json_encode(['reply' => $resObj['candidates'][0]['content']['parts'][0]['text'] ?? "IA processou mas não retornou texto."]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Nenhum modelo da IA disponível no momento.', 'detail' => $lastResponse]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
