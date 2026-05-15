<?php
require_once 'config.php';

/**
 * API MRsysten — Endpoints PDO
 */

// Suportar OPTIONS (CORS preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$action = $_GET['action'] ?? 'status';

switch ($action) {
    case 'config':
        $configs = [];
        if ($pdo) {
            try {
                $stmt = $pdo->prepare("SELECT config_key, config_value FROM global_configs");
                $stmt->execute();
                $configs = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
            } catch (Exception $e) {
                // Fallback config
            }
        }
        
        // Se a chave não estiver nas configs (ou DB offline), injetamos a chave de fallback para o UI mostrar 'Online'
        if (empty($configs['GEMINI_API_KEY'])) {
            $configs['GEMINI_API_KEY'] = 'AQ.Ab8RN6KfbKNePjLIylWViQJKscBJtKXzRn8kBoNxI42ya2AbYQ';
        }
        
        echo json_encode($configs);
        break;

    case 'roles':
        $stmt = $pdo->query("SELECT id, name, permissions FROM roles");
        echo json_encode($stmt->fetchAll());
        break;

    case 'list_clients':
        $stmt = $pdo->query("SELECT * FROM clients ORDER BY id DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'save_client':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO clients (name, email, phone, status) VALUES (?, ?, ?, 'lead')");
        $stmt->execute([$data['name'], $data['email'] ?? '', $data['phone'] ?? '']);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
        break;

    case 'list_projects':
        $stmt = $pdo->query("SELECT p.*, c.name as client_name FROM projects p LEFT JOIN clients c ON p.client_id = c.id ORDER BY p.id DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'create_project':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare("INSERT INTO projects (client_id, title, status_stage) VALUES (?, ?, 1)");
        $stmt->execute([$data['client_id'], $data['title']]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
        break;

    case 'list_tenants':
        // Joining with plans logic, but if plans table is missing/errors we use fallback
        try {
            $stmt = $pdo->query("SELECT t.*, p.name as plan_name, p.max_users, p.allowed_stages FROM tenants t LEFT JOIN plans p ON t.plan_id = p.id ORDER BY t.id DESC");
        } catch(PDOException $e) {
            $stmt = $pdo->query("SELECT * FROM tenants ORDER BY id DESC");
        }
        echo json_encode($stmt->fetchAll());
        break;

    case 'list_plans':
        try {
            $stmt = $pdo->query("SELECT * FROM plans ORDER BY id ASC");
            echo json_encode($stmt->fetchAll());
        } catch (PDOException $e) {
            echo json_encode([]);
        }
        break;

    case 'save_plan':
        $data = json_decode(file_get_contents('php://input'), true);
        if (isset($data['id'])) {
            $stmt = $pdo->prepare("UPDATE plans SET name = ?, max_users = ?, allowed_stages = ?, price = ? WHERE id = ?");
            $stmt->execute([$data['name'], $data['max_users'], $data['allowed_stages'], $data['price'], $data['id']]);
            echo json_encode(['success' => true, 'id' => $data['id']]);
        } else {
            $stmt = $pdo->prepare("INSERT INTO plans (name, max_users, allowed_stages, price) VALUES (?, ?, ?, ?)");
            $stmt->execute([$data['name'], $data['max_users'], $data['allowed_stages'], $data['price']]);
            echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
        }
        break;

    case 'list_users':
        $stmt = $pdo->query("SELECT u.*, r.name as role_name FROM users u LEFT JOIN roles r ON u.role_id = r.id ORDER BY u.id DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'list_materials':
        $stmt = $pdo->query("SELECT * FROM materials ORDER BY id DESC");
        echo json_encode($stmt->fetchAll());
        break;

    case 'status':
    default:
        echo json_encode([
            'status' => 'online',
            'database' => $pdo ? 'connected' : 'offline',
            'mode' => $pdo ? 'normal' : 'fallback_ai_only',
            'project' => 'MRsysten',
            'version' => '1.0.1'
        ]);
        break;
}
