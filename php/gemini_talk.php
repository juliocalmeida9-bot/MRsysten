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

    $url = "https://generativelanguage.googleapis.com/$version/models/$model:generateContent?key=" . $api_key;
    $headers = ['Content-Type: application/json'];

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
    
    $api_key = "";
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
        $stmt->execute();
        $api_key = trim($stmt->fetchColumn());
    }

    if (empty($api_key)) {
        $api_key = 'AQ.Ab8RN6KfbKNePjLIylWViQJKscBJtKXzRn8kBoNxI42ya2AbYQ';
    }

    $system_instruction = "Você é o MR Assistant, consultor técnico de marcenaria 4.0. 
    Expertise: Design de móveis sob medida, materiais (MDF, MDP, Madeiras), ferragens e processos industriais.
    
    GERAÇÃO DE IMAGENS: 
    - Se o usuário pedir para ver, gerar, criar ou desenhar um móvel ou ambiente, você deve criar uma descrição visual ULTRA DETALHADA em inglês para um gerador de imagens.
    - O prompt deve incluir: estilo (Modern, Industrial, Nordic), material, iluminação (Studio Lighting), resolução (8k, photorealistic).
    - Retorne a imagem no corpo da resposta usando a sintaxe Markdown: ![Furniture Description](https://image.pollinations.ai/prompt/[PROMPT_DETALHADO_URL_ENCODED]?width=1024&height=1024&nologo=true&model=flux).
    - Exemplo: ![Armário de Cozinha Planejado](https://image.pollinations.ai/prompt/Modern%20kitchen%20cabinets%20minimalist%20light%20oak%20wood%20gold%20handles%20photorealistic?width=1024&height=1024&nologo=true)";

    $contents = [];
    foreach ($messages as $msg) {
        if (empty($msg['text']) && empty($msg['image'])) continue;
        
        if ($msg['role'] === 'system') {
            $system_instruction = $msg['text'];
            continue;
        }

        $parts = [];
        // Se houver imagem base64 vinda do frontend
        if (!empty($msg['image']['data'])) {
            $parts[] = [
                "inline_data" => [
                    "mime_type" => $msg['image']['mimeType'] ?? "image/jpeg",
                    "data" => $msg['image']['data']
                ]
            ];
        }

        // Parte de texto
        if (!empty($msg['text'])) {
            $parts[] = ["text" => $msg['text']];
        }

        $contents[] = [
            "role" => ($msg['role'] === 'assistant' ? 'model' : 'user'),
            "parts" => $parts
        ];
    }
    if (!empty($contents) && $contents[0]['role'] === 'model') array_shift($contents);

    $payload = [
        "system_instruction" => ["parts" => [["text" => $system_instruction]]],
        "contents" => $contents,
        "generationConfig" => ["temperature" => 0.6, "responseMimeType" => "text/plain"]
    ];

    // 4. ESTRATÉGIA DE FALLBACK RESILIENTE (Versão Gemini 3.1 Solicitada)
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
