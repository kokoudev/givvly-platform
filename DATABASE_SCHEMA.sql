-- GIVVLY Crowdfunding Platform Database Schema
-- MySQL 8.0+
-- Character Set: utf8mb4
-- Collation: utf8mb4_unicode_ci

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS givvly_crowdfunding
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE givvly_crowdfunding;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  country_code VARCHAR(2),
  profile_picture_url VARCHAR(500),
  role VARCHAR(50) DEFAULT 'USER', -- USER, CREATOR, MODERATOR, ADMIN, SUPER_ADMIN
  kyc_status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
  kyc_verified_at TIMESTAMP NULL,
  kyc_document_id CHAR(36),
  bio TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,

  CONSTRAINT email_lowercase CHECK (email = LOWER(email))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_kyc_status ON users(kyc_status);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- 2. KYC_DOCUMENTS
CREATE TABLE IF NOT EXISTS kyc_documents (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Fichiers stockage
  id_card_front_url VARCHAR(500),
  id_card_back_url VARCHAR(500),
  selfie_url VARCHAR(500),

  -- Metadata
  id_card_type VARCHAR(50), -- PASSPORT, NATIONAL_ID, DRIVER_LICENSE
  id_card_number VARCHAR(100), -- Chiffré (Rust)
  full_name_on_document VARCHAR(200),
  date_of_birth DATE, -- Chiffré (Rust)

  -- Status
  status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL,
  reviewed_by_admin_id CHAR(36) REFERENCES users(id),
  rejection_reason TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_kyc_user_id ON kyc_documents(user_id);
CREATE INDEX idx_kyc_status ON kyc_documents(status);

-- 3. CAMPAIGNS
CREATE TABLE IF NOT EXISTS campaigns (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  creator_id CHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Info
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50), -- PERSONAL, ASSOCIATION, NGO, PROJECT

  -- Images (URLs du stockage)
  cover_image_url VARCHAR(500),
  images_urls TEXT, -- JSON array de URLs

  -- Vidéo (URL du stockage)
  video_url VARCHAR(500),
  video_duration_seconds INT,

  -- Collecte
  target_amount DECIMAL(15, 2),
  target_currency VARCHAR(3) DEFAULT 'XOF', -- XOF, EUR, USD
  current_amount DECIMAL(15, 2) DEFAULT 0,

  -- Durée vs Montant
  objective_type VARCHAR(50), -- 'AMOUNT' ou 'DURATION'
  expires_at TIMESTAMP NULL,

  -- Status
  status VARCHAR(50) DEFAULT 'DRAFT', -- DRAFT, ACTIVE, COMPLETED, SUSPENDED, CANCELLED
  is_featured BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,

  -- Stats
  donor_count INT DEFAULT 0,
  view_count INT DEFAULT 0,
  share_count INT DEFAULT 0,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_at TIMESTAMP NULL,
  deleted_at TIMESTAMP NULL,

  CONSTRAINT title_not_empty CHECK (CHAR_LENGTH(title) >= 10),
  CONSTRAINT slug_lowercase CHECK (slug = LOWER(slug))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_campaigns_creator_id ON campaigns(creator_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_slug ON campaigns(slug);
CREATE INDEX idx_campaigns_created_at ON campaigns(created_at DESC);
CREATE INDEX idx_campaigns_expires_at ON campaigns(expires_at) WHERE expires_at IS NOT NULL;

-- 4. DONATIONS
CREATE TABLE IF NOT EXISTS donations (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id CHAR(36) NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  donor_id CHAR(36) REFERENCES users(id) ON DELETE SET NULL,

  -- Donateur anonyme (si pas inscrit)
  anonymous_donor_name VARCHAR(100),
  anonymous_donor_email VARCHAR(255),
  anonymous_donor_phone VARCHAR(20),

  -- Donation
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'XOF',

  -- Anonymat
  is_anonymous BOOLEAN DEFAULT FALSE,

  -- Message optionnel
  donor_message TEXT,

  -- Paiement
  payment_id VARCHAR(255), -- ID from payment gateway
  payment_method VARCHAR(50), -- STRIPE, MOBILE_MONEY, BANK_TRANSFER, KEY保障了
  payment_status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, COMPLETED, FAILED, REFUNDED

  -- Stats
  public_name VARCHAR(100),
  show_donor BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT amount_positive CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_donations_campaign_id ON donations(campaign_id);
CREATE INDEX idx_donations_donor_id ON donations(donor_id) WHERE donor_id IS NOT NULL;
CREATE INDEX idx_donations_payment_status ON donations(payment_status);
CREATE INDEX idx_donations_created_at ON donations(created_at DESC);

-- 5. WITHDRAWALS
CREATE TABLE IF NOT EXISTS withdrawals (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id CHAR(36) NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  creator_id CHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Retrait
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'XOF',

  -- Méthode
  withdrawal_method VARCHAR(50), -- BANK_TRANSFER, MOBILE_MONEY, WALLET

  -- Bank/Mobile details (chiffrés en Rust)
  bank_account_number VARCHAR(255), -- Chiffré
  bank_code VARCHAR(10),
  bank_name VARCHAR(100),
  mobile_money_number VARCHAR(255), -- Chiffré

  -- Status
  status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, APPROVED, PROCESSING, COMPLETED, FAILED

  -- Admin notes
  admin_notes TEXT,
  processed_by_admin_id CHAR(36) REFERENCES users(id) ON DELETE SET NULL,

  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_withdrawals_campaign_id ON withdrawals(campaign_id);
CREATE INDEX idx_withdrawals_creator_id ON withdrawals(creator_id);
CREATE INDEX idx_withdrawals_status ON withdrawals(status);

-- 6. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Contenu
  type VARCHAR(50), -- DONATION_RECEIVED, CAMPAIGN_COMPLETED, etc
  title VARCHAR(255) NOT NULL,
  message TEXT,

  -- Lien
  related_campaign_id CHAR(36) REFERENCES campaigns(id) ON DELETE SET NULL,
  related_donation_id CHAR(36) REFERENCES donations(id) ON DELETE SET NULL,

  -- Read status
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- 7. MODERATION_REPORTS
CREATE TABLE IF NOT EXISTS moderation_reports (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  campaign_id CHAR(36) REFERENCES campaigns(id) ON DELETE CASCADE,
  reported_by_user_id CHAR(36) NOT NULL REFERENCES users(id),

  -- Rapport
  reason VARCHAR(50), -- SUSPICIOUS, FRAUD, INAPPROPRIATE, SPAM, OTHER
  description TEXT NOT NULL,
  evidence_urls TEXT, -- JSON array de URLs

  -- Status
  status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, INVESTIGATING, RESOLVED, DISMISSED

  -- Resolution
  resolved_by_admin_id CHAR(36) REFERENCES users(id),
  resolution_notes TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_reports_campaign_id ON moderation_reports(campaign_id);
CREATE INDEX idx_reports_status ON moderation_reports(status);

-- 8. AUDIT_LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50), -- CAMPAIGN, DONATION, USER, KYC, WITHDRAWAL
  resource_id CHAR(36),

  -- Details
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,

  -- Status
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- 9. SESSIONS
CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,

  -- Device info
  ip_address VARCHAR(45),
  user_agent TEXT,
  device_name VARCHAR(100),

  -- Validity
  expires_at TIMESTAMP NOT NULL,
  last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- 10. PASSWORD_RESETS
CREATE TABLE IF NOT EXISTS password_resets (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id CHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_password_resets_user_id ON password_resets(user_id);
CREATE INDEX idx_password_resets_token_hash ON password_resets(token_hash);
CREATE INDEX idx_password_resets_expires_at ON password_resets(expires_at);

-- 11. PAYMENT_PROVIDERS (NOUVEAU - pour agents API)
CREATE TABLE IF NOT EXISTS payment_providers (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL, -- STRIPE, PAYPAL, PAYDunya, KKIA PAY, etc
  provider_type VARCHAR(50) NOT NULL, -- STRIPE, MOBILE_MONEY, LOCAL_GATEWAY

  -- API Credentials (chiffrés)
  api_key_encrypted TEXT, -- Clé API chiffrée
  secret_key_encrypted TEXT, -- Clé secrète chiffrée
  webhook_secret_encrypted TEXT,

  -- Configuration
  is_active BOOLEAN DEFAULT TRUE,
  is_test_mode BOOLEAN DEFAULT TRUE, -- true = sandbox, false = production
  supported_currencies TEXT, -- JSON array: ["XOF", "EUR", "USD"]
  fees_percentage DECIMAL(5, 2), -- Frais en %
  fees_fixed DECIMAL(10, 2), -- Frais fixes

  -- Metadata
  config_json JSON, -- Configuration spécifique fournisseur

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_payment_providers_type ON payment_providers(provider_type);
CREATE INDEX idx_payment_providers_active ON payment_providers(is_active);

-- 12. API_KEYS_LOGS (NOUVEAU - pour tracking agents)
CREATE TABLE IF NOT EXISTS api_keys_logs (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  agent_name VARCHAR(100) NOT NULL, -- PAYMENT_AGENT, CLOUDFLARE_AGENT, LLM_AGENT
  service_name VARCHAR(100) NOT NULL, -- STRIPE, CLOUDFLARE, SENDGRID
  api_key_prefix VARCHAR(20), -- Premier partie de la clé (pour tracking)
  api_key_hash VARCHAR(255) NOT NULL, -- Hash complet (sécurité)

  -- Metadata
  environment VARCHAR(20), -- TEST, PRODUCTION
  added_by_user_id CHAR(36) REFERENCES users(id),
  purpose TEXT,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  last_used_at TIMESTAMP NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_api_logs_agent ON api_keys_logs(agent_name);
CREATE INDEX idx_api_logs_service ON api_keys_logs(service_name);
CREATE INDEX idx_api_logs_active ON api_keys_logs(is_active);