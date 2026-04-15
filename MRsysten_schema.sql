-- ==========================================================
-- SCHEMA BANCO DE DADOS: MRsysten
-- DESCRIÇÃO: Estrutura SaaS para Marcenaria 4.0
-- COMPATIBILIDADE: Gemini API (AIzaSyBpNpaMtk5G5w9v4V8CeMZve9fuMV-2QWY)
-- DATA: 15/04/2026
-- ==========================================================

DROP DATABASE IF EXISTS MRsysten;
CREATE DATABASE MRsysten DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE MRsysten;

-- 1. NÚCLEO SAAS & CONFIGURAÇÕES GLOBAIS
CREATE TABLE tenants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(100) UNIQUE,
    status ENUM('active', 'inactive', 'trial') DEFAULT 'trial',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE global_configs (
    config_key VARCHAR(100) PRIMARY KEY,
    config_value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Inserindo a Chave da API
INSERT INTO global_configs (config_key, config_value, description) 
VALUES ('GEMINI_API_KEY', 'AIzaSyBpNpaMtk5G5w9v4V8CeMZve9fuMV-2QWY', 'Chave Mestra para IA Gemini');

-- 2. ACESSOS E USUÁRIOS
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    permissions JSON -- Armazena array de permissões
);

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role_id INT,
    active TINYINT(1) DEFAULT 1,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- 3. CRM E VENDAS (ESTÁGIO 1)
CREATE TABLE clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT,
    name VARCHAR(255) NOT NULL,
    cpf_cnpj VARCHAR(20),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    status ENUM('lead', 'active', 'inactive') DEFAULT 'lead',
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- 4. PROJETOS E ENGENHARIA (ESTÁGIOS 2 E 3)
CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT,
    client_id INT,
    title VARCHAR(255) NOT NULL,
    status_stage INT DEFAULT 1, -- 1 a 8 conforme PDF
    total_value DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (client_id) REFERENCES clients(id)
);

CREATE TABLE environments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT,
    name VARCHAR(100) NOT NULL, -- Ex: Cozinha, Quarto
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT,
    name VARCHAR(100) NOT NULL,
    material_type ENUM('chapa', 'ferragem', 'acessorio') NOT NULL,
    thickness DECIMAL(5,2), -- Apenas para chapas
    dimensions VARCHAR(50),
    color_finish VARCHAR(100),
    stock_qty DECIMAL(10,2) DEFAULT 0.00,
    unit ENUM('un', 'm2', 'm', 'kg') DEFAULT 'un',
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

CREATE TABLE modules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    env_id INT,
    name VARCHAR(100) NOT NULL,
    width DECIMAL(10,2),
    height DECIMAL(10,2),
    depth DECIMAL(10,2),
    module_type VARCHAR(50), -- Ex: Balcão, Aéreo
    FOREIGN KEY (env_id) REFERENCES environments(id) ON DELETE CASCADE
);

CREATE TABLE parts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    module_id INT,
    material_id INT,
    name VARCHAR(100) NOT NULL, -- Ex: Lateral Direita
    width DECIMAL(10,2),
    height DECIMAL(10,2),
    grain_direction ENUM('v', 'h', 'none') DEFAULT 'none', -- Veio da madeira
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    FOREIGN KEY (material_id) REFERENCES materials(id)
);

-- 5. OPERAÇÕES TÉCNICAS (ESTÁGIO 3 - DETALHADO)
CREATE TABLE part_drilling (
    id INT AUTO_INCREMENT PRIMARY KEY,
    part_id INT,
    face ENUM('top', 'bottom', 'left', 'right', 'front', 'back') NOT NULL,
    x_pos DECIMAL(10,2) NOT NULL,
    y_pos DECIMAL(10,2) NOT NULL,
    diameter DECIMAL(10,2) NOT NULL,
    depth DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
);

CREATE TABLE part_edging (
    id INT AUTO_INCREMENT PRIMARY KEY,
    part_id INT,
    side ENUM('length1', 'length2', 'width1', 'width2') NOT NULL,
    edge_material_id INT,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE,
    FOREIGN KEY (edge_material_id) REFERENCES materials(id)
);

CREATE TABLE part_routing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    part_id INT,
    name VARCHAR(50), -- Ex: Canal do Fundo
    start_x DECIMAL(10,2),
    start_y DECIMAL(10,2),
    end_x DECIMAL(10,2),
    end_y DECIMAL(10,2),
    width DECIMAL(10,2),
    depth DECIMAL(10,2),
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
);

-- 6. PRODUÇÃO E LOGÍSTICA (ESTÁGIOS 4, 5 E 7)
CREATE TABLE production_queue (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT,
    status ENUM('pendente', 'cortando', 'furando', 'bordando', 'finalizado', 'entregue') DEFAULT 'pendente',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE inventory_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    material_id INT,
    user_id INT,
    change_qty DECIMAL(10,2),
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (material_id) REFERENCES materials(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 7. FINANCEIRO (ESTÁGIO 6)
CREATE TABLE financial_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT,
    project_id INT,
    type ENUM('income', 'expense') NOT NULL,
    category VARCHAR(50),
    amount DECIMAL(10,2) NOT NULL,
    transaction_date DATE,
    status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- DADOS INICIAIS (Opcional - Exemplo Master)
INSERT INTO tenants (name, domain, status) VALUES ('MRsystem Global', 'master.mrsystem.com.br', 'active');
INSERT INTO roles (name, permissions) VALUES ('Login Master', '["ALL"]');
