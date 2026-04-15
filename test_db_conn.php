<?php
$host = '127.0.0.1';
$db   = 'MRsysten';
$user = 'root';
$pass = ''; 
$charset = 'utf8mb4';
$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
try {
     $pdo = new PDO($dsn, $user, $pass);
     echo "Conexão com 127.0.0.1 SUCESSO!";
} catch (\PDOException $e) {
     echo "Erro com 127.0.0.1: " . $e->getMessage();
}
echo "\n";
$host = 'localhost';
$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
try {
     $pdo = new PDO($dsn, $user, $pass);
     echo "Conexão com localhost SUCESSO!";
} catch (\PDOException $e) {
     echo "Erro com localhost: " . $e->getMessage();
}
