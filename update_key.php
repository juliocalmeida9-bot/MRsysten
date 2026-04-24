<?php
require_once 'php/config.php';

try {
    $new_key = 'AIzaSyBtheaGW2d9PHaW7eGpfyyV-wgW2SA-UD0';
    
    // Verificar se a chave já existe
    $stmt = $pdo->prepare("SELECT config_key FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
    $stmt->execute();
    $exists = $stmt->fetch();

    if ($exists) {
        $stmt = $pdo->prepare("UPDATE global_configs SET config_value = ? WHERE config_key = 'GEMINI_API_KEY'");
        $stmt->execute([$new_key]);
        echo "✅ Chave GEMINI_API_KEY atualizada com sucesso no banco de dados.";
    } else {
        $stmt = $pdo->prepare("INSERT INTO global_configs (config_key, config_value) VALUES ('GEMINI_API_KEY', ?)");
        $stmt->execute([$new_key]);
        echo "✅ Chave GEMINI_API_KEY inserida pela primeira vez com sucesso.";
    }

} catch (Exception $e) {
    echo "❌ Erro ao atualizar banco: " . $e->getMessage();
}
?>
