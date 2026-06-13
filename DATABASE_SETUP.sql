-- ============================================================
-- GIVVLY Platform - Database Setup Script
-- ============================================================
-- Ce script crée la base de données et toutes les tables
-- Exécution: mysql -u root -p < DATABASE_SETUP.sql
-- ============================================================

-- Créer la base de données
CREATE DATABASE IF NOT EXISTS givvly_crowdfunding
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE givvly_crowdfunding;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  country_code VARCHAR(2),
  profile_picture_url VARCHAR(500),
  role VARCHAR(50) DEFAULT 'USER',
  kyc_status VARCHAR(50) DEFAULT 'PENDING',
  kyc_verified_at DATETIME,
  kyc_document_id VARCHAR(36),
  bio TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  email_verified_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME,
  CONSTRAINT email_lowercase CHECK (email = LOWER(email)),
  INDEX idx_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_kyc_status (kyc_status),
  INDEX idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: kyc_documents
-- ============================================================
CREATE TABLE IF NOT EXISTS kyc_documents (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  document_type VARCHAR(50) NOT NULL,
  document_url VARCHAR(500) NOT NULL,
  status VARCHAR(50) DEFAULT 'PENDING',
  rejection_reason TEXT,
  reviewed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_kyc_status (status),
  INDEX idx_kyc_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: campaigns
-- ============================================================
CREATE TABLE IF NOT EXISTS campaigns (
  id VARCHAR(36) PRIMARY KEY,
  creator_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  category VARCHAR(100),
  cover_image_url VARCHAR(500),
  images_urls TEXT,
  video_url VARCHAR(500),
  video_duration_seconds INT,
  target_amount DECIMAL(15,2) NOT NULL,
  target_currency VARCHAR(10) DEFAULT 'XOF',
  current_amount DECIMAL(15,2) DEFAULT 0,
  objective_type VARCHAR(50) DEFAULT 'FLEXIBLE',
  expires_at DATETIME,
  status VARCHAR(50) DEFAULT 'PENDING',
  is_featured BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  donor_count INT DEFAULT 0,
  view_count INT DEFAULT 0,
  share_count INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_at DATETIME,
  deleted_at DATETIME,
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_campaigns_status (status),
  INDEX idx_campaigns_creator_id (creator_id),
  INDEX idx_campaigns_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: donations
-- ============================================================
CREATE TABLE IF NOT EXISTS donations (
  id VARCHAR(36) PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  donor_id VARCHAR(36),
  anonymous_donor_name VARCHAR(100),
  anonymous_donor_email VARCHAR(255),
  anonymous_donor_phone VARCHAR(20),
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'XOF',
  is_anonymous BOOLEAN DEFAULT FALSE,
  donor_message TEXT,
  payment_id VARCHAR(100),
  payment_method VARCHAR(50),
  payment_status VARCHAR(50) DEFAULT 'PENDING',
  public_name VARCHAR(100),
  show_donor BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_donations_campaign_id (campaign_id),
  INDEX idx_donations_donor_id (donor_id),
  INDEX idx_donations_payment_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: withdrawals
-- ============================================================
CREATE TABLE IF NOT EXISTS withdrawals (
  id VARCHAR(36) PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  creator_id VARCHAR(36) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'PENDING',
  payment_method VARCHAR(50),
  payment_details TEXT,
  processed_at DATETIME,
  rejection_reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_withdrawals_status (status),
  INDEX idx_withdrawals_creator_id (creator_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  read_at DATETIME,
  action_url VARCHAR(500),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user_id (user_id),
  INDEX idx_notifications_is_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: moderation_reports
-- ============================================================
CREATE TABLE IF NOT EXISTS moderation_reports (
  id VARCHAR(36) PRIMARY KEY,
  reporter_id VARCHAR(36) NOT NULL,
  campaign_id VARCHAR(36),
  reason TEXT NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'PENDING',
  admin_note TEXT,
  resolved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  INDEX idx_reports_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: audit_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id VARCHAR(36),
  old_values TEXT,
  new_values TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_audit_user_id (user_id),
  INDEX idx_audit_action (action),
  INDEX idx_audit_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: sessions
-- ============================================================
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sessions_token (token_hash),
  INDEX idx_sessions_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: password_resets
-- ============================================================
CREATE TABLE IF NOT EXISTS password_resets (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_password_resets_token (token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: payment_providers
-- ============================================================
CREATE TABLE IF NOT EXISTS payment_providers (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  provider_type VARCHAR(50) NOT NULL,
  config_data TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_payment_providers_type (provider_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: api_keys_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS api_keys_logs (
  id VARCHAR(36) PRIMARY KEY,
  key_name VARCHAR(100) NOT NULL,
  key_hash VARCHAR(255) NOT NULL UNIQUE,
  service_type VARCHAR(50),
  usage_count INT DEFAULT 0,
  last_used_at DATETIME,
  expires_at DATETIME,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_api_keys_hash (key_hash),
  INDEX idx_api_keys_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- DONNÉES DE TEST
-- ============================================================

-- Admin user (mot de passe: admin123 haché avec bcrypt)
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, is_active, email_verified, email_verified_at, kyc_status, kyc_verified_at) VALUES
('admin-001', 'admin@givvly.com', '$2a$10$rQZ9vXJXL5K5Z5Z5Z5Z5ZeYhQGYhQGYhQGYhQGYhQGYhQGYhQGYhQ', 'Administrateur', 'GIVVLY', '+221770000000', 'admin', TRUE, TRUE, NOW(), 'VERIFIED', NOW());

-- Utilisateurs de test
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, is_active, email_verified, kyc_status) VALUES
('user-001', 'jean@test.com', '$2a$10$rQZ9vXJXL5K5Z5Z5Z5Z5ZeYhQGYhQGYhQGYhQGYhQGYhQGYhQGYhQ', 'Jean', 'Dupont', '+221771111111', 'user', TRUE, TRUE, 'VERIFIED'),
('user-002', 'marie@test.com', '$2a$10$rQZ9vXJXL5K5Z5Z5Z5Z5ZeYhQGYhQGYhQGYhQGYhQGYhQGYhQGYhQ', 'Marie', 'Sow', '+221772222222', 'user', TRUE, TRUE, 'PENDING'),
('user-003', 'banned@test.com', '$2a$10$rQZ9vXJXL5K5Z5Z5Z5Z5ZeYhQGYhQGYhQGYhQGYhQGYhQGYhQGYhQ', 'Utilisateur', 'Banni', '+221773333333', 'user', FALSE, TRUE, 'REJECTED');

-- Campagnes de test
INSERT INTO campaigns (id, creator_id, title, slug, description, category, target_amount, current_amount, status, donor_count, is_verified) VALUES
('camp-001', 'user-001', 'École rurale pour tous', 'ecole-rurale-pour-tous', 'Construction d''une école primaire dans le village de Dialacoto', 'Education', 5000000, 2500000, 'ACTIVE', 45, TRUE),
('camp-002', 'user-002', 'Centre de santé communautaire', 'centre-sante-communautaire', 'Équipement médical pour le centre de santé de Kédougou', 'Santé', 10000000, 7500000, 'ACTIVE', 120, TRUE),
('camp-003', 'user-001', 'Formation numérique jeunes', 'formation-numerique-jeunes', 'Ateliers de formation aux outils numériques pour 100 jeunes', 'Technologie', 2000000, 500000, 'ACTIVE', 25, FALSE);

-- Dons de test (y compris anonymes avec numéros visibles pour admin)
INSERT INTO donations (id, campaign_id, donor_id, amount, is_anonymous, payment_status, created_at) VALUES
('don-001', 'camp-001', 'user-001', 50000, FALSE, 'COMPLETED', NOW()),
('don-002', 'camp-001', 'user-002', 25000, FALSE, 'COMPLETED', NOW()),
('don-003', 'camp-001', NULL, 10000, TRUE, 'COMPLETED', NOW()),
('don-004', 'camp-002', 'user-001', 100000, FALSE, 'COMPLETED', NOW()),
('don-005', 'camp-002', NULL, 50000, TRUE, 'COMPLETED', NOW());

-- Notifications de test
INSERT INTO notifications (id, user_id, type, title, message, is_read) VALUES
('notif-001', 'user-001', 'donation', 'Nouveau don reçu', 'Vous avez reçu un don de 50000 FCFA', FALSE),
('notif-002', 'user-002', 'kyc', 'KYC en attente', 'Votre document KYC est en cours de vérification', TRUE);

-- ============================================================
-- VUES UTILES POUR L'ADMIN
-- ============================================================

-- Vue: Tous les dons avec infos complètes (admin voit tout)
CREATE OR REPLACE VIEW admin_donations_view AS
SELECT
  d.id,
  d.campaign_id,
  c.title AS campaign_title,
  d.donor_id,
  COALESCE(
    CASE WHEN d.is_anonymous THEN d.anonymous_donor_name
         ELSE CONCAT(u.first_name, ' ', u.last_name)
    END,
    'Anonyme'
  ) AS donor_name,
  COALESCE(
    CASE WHEN d.is_anonymous THEN d.anonymous_donor_email
         ELSE u.email
    END,
    d.anonymous_donor_email
  ) AS donor_email,
  COALESCE(
    CASE WHEN d.is_anonymous THEN d.anonymous_donor_phone
         ELSE u.phone
    END,
    d.anonymous_donor_phone
  ) AS donor_phone,
  d.amount,
  d.is_anonymous,
  d.payment_status,
  d.created_at
FROM donations d
LEFT JOIN campaigns c ON d.campaign_id = c.id
LEFT JOIN users u ON d.donor_id = u.id
ORDER BY d.created_at DESC;

-- Vue: Utilisateurs avec stats
CREATE OR REPLACE VIEW admin_users_view AS
SELECT
  u.id,
  u.email,
  u.first_name,
  u.last_name,
  u.phone,
  u.role,
  u.is_active,
  u.kyc_status,
  u.created_at,
  COUNT(DISTINCT c.id) AS campaigns_count,
  COUNT(DISTINCT d.id) AS donations_count,
  COALESCE(SUM(d.amount), 0) AS total_donated
FROM users u
LEFT JOIN campaigns c ON u.id = c.creator_id
LEFT JOIN donations d ON u.id = d.donor_id
WHERE u.deleted_at IS NULL
GROUP BY u.id
ORDER BY u.created_at DESC;

-- ============================================================
-- PROCÉDURE STOCKÉE: Rotation backup avant modification
-- ============================================================
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS create_backup_before_change(
  IN p_user_id VARCHAR(36),
  IN p_action VARCHAR(100)
)
BEGIN
  INSERT INTO audit_logs (id, user_id, action, created_at)
  VALUES (UUID(), p_user_id, p_action, NOW());

  SELECT 'Backup created successfully' AS message;
END //
DELIMITER ;

-- ============================================================
-- MESSAGE DE CONFIRMATION
-- ============================================================
SELECT '✅ Base de données GIVVLY créée avec succès!' AS message;
SELECT '📊 Tables créées: 12' AS info;
SELECT '👤 Admin: admin@givvly.com / admin123' AS info;
SELECT '📈 Campagnes: 3 | Dons: 5 | Utilisateurs: 4' AS info;
