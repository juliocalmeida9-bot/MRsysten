<?php
require_once 'config.php';

try {
    // 1. Create Plans Table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS plans (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(50) NOT NULL,
            max_users INT NOT NULL,
            allowed_stages VARCHAR(255) NOT NULL,
            price DECIMAL(10, 2) NOT NULL DEFAULT 0.00
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");
    echo "Plans table created or already exists.\n";

    // 2. Check if the plans table is empty, if so, seed Básico, Pro, Premium
    $stmt = $pdo->query("SELECT COUNT(*) FROM plans");
    $count = $stmt->fetchColumn();

    if ($count == 0) {
        $insert = $pdo->prepare("INSERT INTO plans (name, max_users, allowed_stages, price) VALUES (?, ?, ?, ?)");
        
        // Básico Plan: Vendas, Orçamentos, etc? The PDF says something about it. Let's assume standard stages.
        // Stage 1: Vendas, Stage 2: Modulação, Stage 6: Financeiro is roughly basic.
        $insert->execute(['Básico', 2, '[1,2,6]', 99.00]);
        
        // Pro Plan: Vendas, Modulação, Geração Técnica, Controle Produção, Financeiro
        $insert->execute(['Pro', 5, '[1,2,3,4,6]', 199.00]);
        
        // Premium Plan: All stages (1 to 8)
        $insert->execute(['Premium', 999, '[1,2,3,4,5,6,7,8]', 399.00]);
        
        echo "Default plans seeded (Básico, Pro, Premium).\n";
    }

    // 3. Add plan_id to tenants if it doesn't exist
    try {
        $pdo->exec("ALTER TABLE tenants ADD COLUMN plan_id INT DEFAULT 1;");
        echo "Added plan_id to tenants table.\n";
    } catch (PDOException $e) {
        // Column probably already exists
        if (strpos($e->getMessage(), 'Duplicate column name') !== false) {
            echo "plan_id column already exists in tenants.\n";
        } else {
            throw $e;
        }
    }

    echo "Database setup for plans completed successfully.\n";

} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
