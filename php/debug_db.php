<?php
require_once 'config.php';

try {
    $stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
    $stmt->execute();
    $api_key_row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($api_key_row) {
        echo "API Key found: " . substr($api_key_row['config_value'], 0, 5) . "...\n";
    } else {
        echo "API Key NOT found in global_configs table.\n";
    }

    $stmtMat = $pdo->prepare("SELECT COUNT(*) as total FROM materials");
    $stmtMat->execute();
    $mat_count = $stmtMat->fetch(PDO::FETCH_ASSOC);
    echo "Total materials: " . $mat_count['total'] . "\n";

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
