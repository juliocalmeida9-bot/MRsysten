<?php
require_once 'php/config.php';
$stmt = $pdo->prepare("SELECT config_value FROM global_configs WHERE config_key = 'GEMINI_API_KEY'");
$stmt->execute();
echo $stmt->fetchColumn();
?>
