<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

/**
 * Configuração de Conexão PDO - MRsysten
 */
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

$host = 'localhost';
$db   = 'MRsysten';
$user = 'root';
$pass = ''; 
$charset = 'utf8mb4';

// Tenta porta 3308 (comum no seu sistema) e fallback para 3306 (padrão MySQL)
$ports = [3308, 3306];
$pdo = null;
$lastError = "";

foreach ($ports as $p) {
    try {
        $dsn = "mysql:host=$host;port=$p;dbname=$db;charset=$charset";
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
        if ($pdo) break;
    } catch (\PDOException $e) {
        $lastError = $e->getMessage();
        continue;
    }
}

if (!$pdo) {
     http_response_code(500);
     echo json_encode(['error' => 'Falha total na conexão SQL: ' . $lastError]);
     exit;
}

