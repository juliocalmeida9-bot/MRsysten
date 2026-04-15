<?php
require_once 'config.php';

// Configurações CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Ler os dados recebidos
$data = json_decode(file_get_contents('php://input'), true);
$tenant_id = $data['tenant_id'] ?? null;
$user_prompt = $data['prompt'] ?? null;

if (!$tenant_id || !$user_prompt) {
    http_response_code(400);
    echo json_encode(['error' => 'tenant_id and prompt are required.']);
    exit;
}

try {
    // 1. Buscar a Chave da API
    $stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
    $stmt->execute();
    $api_key_row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$api_key_row || empty($api_key_row['config_value'])) {
        throw new Exception("Configuração GEMINI_API_KEY não encontrada.");
    }
    $api_key = $api_key_row['config_value'];

    // 2. Buscar Materiais do Tenant para alimentar a IA
    $stmtMat = $pdo->prepare("SELECT name, material_type, thickness, color_finish, stock_qty FROM materials WHERE tenant_id = ? AND stock_qty > 0");
    $stmtMat->execute([$tenant_id]);
    $materials = $stmtMat->fetchAll(PDO::FETCH_ASSOC);
    
    $materiais_disponiveis = "Materiais disponíveis no estoque:\n";
    foreach ($materials as $mat) {
        $materiais_disponiveis .= "- Tipo: {$mat['material_type']}, Nome: {$mat['name']}, Cor: {$mat['color_finish']}, Espessura: {$mat['thickness']}mm\n";
    }

    if (empty($materials)) {
        $materiais_disponiveis .= "ATENÇÃO: Nenhum material cadastrado. Assuma uso de MDF Branco de 15mm como padrão.";
    }

    // 3. Montar o "System Prompt" (O Treinamento)
    $system_instruction = "
Você é um Engenheiro Projetista de Móveis Planejados altamente qualificado, especializado em marcenaria digital e sistemas de renderização 3D.
Sua única função é converter a requisição de móvel do cliente em uma estrutura JSON estrita e detalhada, pronta para ser consumida pelo motor Three.js / React Three Fiber da nossa plataforma.

REGRAS ESTABELECIDAS DA MARCENARIA TENANT ATUAL:
$materiais_disponiveis

REGRAS DE LAYOUT E ENGENHARIA (SE NÃO FOR ESPECIFICADO DIFERENTE):
- A caixa do móvel (Base, Laterais, Topo) deve sempre considerar a espessura do material escolhido.
- Se o usuário não disser nada, use MDF de 15mm.
- Laterais passam por fora da base e do topo.
- Fundo removível geralmente usa MDF de 6mm, recuado em 15mm da parte de trás.
- Peças com as mesmas medidas não devem ser duplicadas no conceito lógico, devem apenas ter posições {x, y, z} diferentes. As posições x,y,z representam o centro geométrico da peça em relação a um ponto de ancoragem central [0,0,0] que fica no canto inferior esquerdo traseiro do módulo.

FORMATO ESTRITO DE SAÍDA (Você deve retornar APENAS código JSON, nada de markdown ao redor do JSON, sem blocos ```json):
{
  \"project_name\": \"[Nome Curto do Pedido]\",
  \"environments\": [
    {
      \"name\": \"[Nome do Ambiente, Ex: Cozinha]\",
      \"modules\": [
        {
          \"name\": \"[Ex: Balcão Inferior Pia]\",
          \"dimensions\": { \"width\": [Largura Externa em mm], \"height\": [Altura em mm], \"depth\": [Profundidade em mm] },
          \"parts\": [
             {
               \"name\": \"Lateral Esquerda\",
               \"width\": [Largura final da peça no eixo X],
               \"height\": [Altura final da peça no eixo Y],
               \"depth\": [Profundidade final da peça no eixo Z, que na placa em pé equivale à espessura],
               \"position\": { \"x\": 7.5, \"y\": [metade da altura], \"z\": [metade da profundidade livre] },
               \"texture\": \"[Cor ou Textura solicitada do material]\"
             }
             // ... demais peças: Base, Topo, Lateral Direita, Portas, Prateleiras
          ]
        }
      ]
    }
  ]
}
";

    // 4. Estruturar Payload para a API do Gemini
    $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" . $api_key;
    
    $payload = [
        "system_instruction" => [
            "parts" => [
                ["text" => $system_instruction]
            ]
        ],
        "contents" => [
            [
                "parts" => [
                    ["text" => $user_prompt]
                ]
            ]
        ],
        "generationConfig" => [
            "temperature" => 0.1, // temperatura baixa para formato estrito e preciso
            "responseMimeType" => "application/json" // Forçar JSON
        ]
    ];

    // 5. Chamada cURL
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json'
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode >= 200 && $httpCode < 300) {
        $result = json_decode($response, true);
        if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
            $jsonText = $result['candidates'][0]['content']['parts'][0]['text'];
            
            // Responder com o texto cru do Gemini que é garantido ser JSON via responseMimeType
            echo $jsonText;
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'API response format invalid.', 'raw' => $result]);
        }
    } else {
        http_response_code($httpCode);
        echo json_encode(['error' => 'API call failed.', 'raw' => $response]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
