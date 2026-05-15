<?php
require_once 'config.php';

error_reporting(0);
ini_set('display_errors', 0);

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

    $url = "https://generativelanguage.googleapis.com/$version/models/$model:generateContent?key=" . $api_key;
    $headers = ['Content-Type: application/json'];

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 60);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['code' => $httpCode, 'response' => $response];
}

try {
    $raw_input = file_get_contents('php://input');
    $data = json_decode($raw_input, true);
    $user_prompt = $data['prompt'] ?? '';
    $image_base64 = $data['image'] ?? null; // Esperado: "data:image/jpeg;base64,..."
    
    $parts = [["text" => $user_prompt]];
    
    if ($image_base64 && strpos($image_base64, 'base64,') !== false) {
        $exploded = explode('base64,', $image_base64);
        $mime_part = explode(':', $exploded[0]);
        $mime_type = str_replace(';base64', '', $mime_part[1] ?? 'image/jpeg');
        $data_part = $exploded[1];
        
        $parts[] = [
            "inline_data" => [
                "mime_type" => $mime_type,
                "data" => $data_part
            ]
        ];
    }

    $api_key = "";
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
        $stmt->execute();
        $api_key = trim($stmt->fetchColumn());
    }

    if (empty($api_key)) {
        $api_key = 'AQ.Ab8RN6KfbKNePjLIylWViQJKscBJtKXzRn8kBoNxI42ya2AbYQ';
    }

    $system_instruction = "Você é o Gerador de JSON do MRsysten. Retorne apenas JSON seguindo o esquema solicitado. Se houver imagem, analise o ambiente primeiro para gerar as proporções reais.";

    $payload = [
        "system_instruction" => ["parts" => [["text" => $system_instruction]]],
        "contents" => [["parts" => $parts]],
        "generationConfig" => ["temperature" => 0.1, "responseMimeType" => "application/json"]
    ];

    $attempts = [
        ['m' => 'gemini-2.5-flash', 'v' => 'v1beta'],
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
    }

    if ($success) {
        $resObj = json_decode($lastResponse, true);
        echo $resObj['candidates'][0]['content']['parts'][0]['text'] ?? "{}";
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Nenhum motor disponível.']);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
