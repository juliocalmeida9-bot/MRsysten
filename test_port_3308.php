<?php
$host = '127.0.0.1';
$port = 3308;
$db   = 'MRsysten';
$user = 'root';
$pass = ''; 
$dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
try {
     $pdo = new PDO($dsn, $user, $pass);
     echo "Conexão com porta 3308 SUCESSO!";
} catch (\PDOException $e) {
     echo "Erro com porta 3308: " . $e->getMessage();
}
