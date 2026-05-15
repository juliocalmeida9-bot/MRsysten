<?php
require_once 'php/config.php';

$new_key = 'AIzaSyARguirOFNvSwUF8HR44GDea2aCVRVnrPE';

try {
    $stmt = $pdo->prepare("UPDATE global_configs SET config_value = ? WHERE config_key = 'GEMINI_API_KEY'");
    $stmt->execute([$new_key]);
    echo json_encode(['status' => 'success', 'message' => 'Chave GEMINI_API_KEY atualizada com sucesso no banco de dados.']);
} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
