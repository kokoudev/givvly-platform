-- ============================================
-- GIVVLY Security & Payment Database Tables
-- ============================================
-- Run this after main migrations
-- Connection: mysql -u root -p givvly_crowdfunding < security-tables.sql

-- ============================================
-- Audit Logging Tables
-- ============================================

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255),
  action VARCHAR(255) NOT NULL,
  resource VARCHAR(255),
  resource_id VARCHAR(255),
  details JSON,
  status ENUM('success', 'failure') DEFAULT 'success',
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_action (action),
  INDEX idx_created_at (created_at),
  INDEX idx_user_action (user_id, action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Login Attempt Tracking (Brute Force Prevention)
-- ============================================

CREATE TABLE IF NOT EXISTS login_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  locked_until TIMESTAMP,
  failed_attempts INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Password Reset Tokens
-- ============================================

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_token (token),
  INDEX idx_expiresAt (expiresAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Temporary Auth Tokens (2FA Verification)
-- ============================================

CREATE TABLE IF NOT EXISTS temp_auth_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expiresAt TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_token (token),
  INDEX idx_expiresAt (expiresAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Payment Processing
-- ============================================

CREATE TABLE IF NOT EXISTS payment_intents (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  campaign_id VARCHAR(255),
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'XOF',
  status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
  payment_method VARCHAR(50),
  payment_provider VARCHAR(50),
  metadata JSON,
  failed_reason TEXT,
  idempotency_key VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_idempotency (idempotency_key),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Payment Webhooks (For Idempotency)
-- ============================================

CREATE TABLE IF NOT EXISTS payment_webhooks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  provider VARCHAR(50) NOT NULL,
  payment_id VARCHAR(255) NOT NULL,
  event_type VARCHAR(100),
  payload JSON,
  status ENUM('RECEIVED', 'PROCESSED', 'FAILED') DEFAULT 'RECEIVED',
  signature_verified BOOLEAN DEFAULT FALSE,
  processed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_webhook (provider, payment_id),
  INDEX idx_status (status),
  INDEX idx_provider (provider)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Withdrawal Requests with 2FA
-- ============================================

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'XOF',
  status ENUM('PENDING_KYC', 'PENDING_VERIFICATION', 'VERIFIED', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING_KYC',
  account_type VARCHAR(50),
  account_details TEXT,
  verification_code VARCHAR(10),
  verification_code_expires_at TIMESTAMP,
  verification_attempts INT DEFAULT 0,
  max_verification_attempts INT DEFAULT 3,
  kyc_document_url TEXT,
  idempotency_key VARCHAR(255),
  cancelled_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  UNIQUE KEY unique_idempotency (idempotency_key),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- API Keys & Tokens (For Rate Limiting)
-- ============================================

CREATE TABLE IF NOT EXISTS api_keys (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  key_hash VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  last_used_at TIMESTAMP,
  rate_limit INT DEFAULT 100,
  rate_limit_window INT DEFAULT 3600,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  revoked_at TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_key_hash (key_hash),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Rate Limit Tracking
-- ============================================

CREATE TABLE IF NOT EXISTS rate_limit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip_address VARCHAR(45),
  user_id VARCHAR(255),
  endpoint VARCHAR(255),
  request_count INT DEFAULT 1,
  window_start TIMESTAMP,
  window_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ip_address (ip_address),
  INDEX idx_user_id (user_id),
  INDEX idx_window (window_start, window_end)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- User Security Settings (2FA, etc)
-- ============================================

ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_enabled BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_secret TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_backup_codes TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS two_factor_confirmed_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS account_locked_until TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS security_settings JSON;

-- ============================================
-- Donation Metadata
-- ============================================

ALTER TABLE donations ADD COLUMN IF NOT EXISTS payment_intent_id VARCHAR(255);
ALTER TABLE donations ADD COLUMN IF NOT EXISTS payment_status ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING';
ALTER TABLE donations ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(255);
ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_phone_encrypted TEXT;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_first_name VARCHAR(255);
ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_last_name VARCHAR(255);
ALTER TABLE donations ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN DEFAULT FALSE;
ALTER TABLE donations ADD COLUMN IF NOT EXISTS message TEXT;

-- ============================================
-- Indexes for Performance
-- ============================================

ALTER TABLE audit_logs ADD INDEX IF NOT EXISTS idx_user_created (user_id, created_at);
ALTER TABLE payment_intents ADD INDEX IF NOT EXISTS idx_campaign_status (campaign_id, status);
ALTER TABLE withdrawal_requests ADD INDEX IF NOT EXISTS idx_user_status (user_id, status);

-- ============================================
-- Procedures for Cleanup
-- ============================================

DELIMITER //

-- Clean up expired tokens
CREATE PROCEDURE IF NOT EXISTS cleanup_expired_tokens()
BEGIN
  DELETE FROM password_reset_tokens WHERE expiresAt < NOW();
  DELETE FROM temp_auth_tokens WHERE expiresAt < NOW();
  DELETE FROM login_attempts WHERE created_at < DATE_SUB(NOW(), INTERVAL 7 DAY);
END//

-- Get user failed login count
CREATE PROCEDURE IF NOT EXISTS get_failed_login_count(IN p_email VARCHAR(255), OUT p_count INT)
BEGIN
  SELECT COUNT(*) INTO p_count 
  FROM login_attempts 
  WHERE email = p_email 
  AND created_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE);
END//

-- Record failed login
CREATE PROCEDURE IF NOT EXISTS record_failed_login(IN p_email VARCHAR(255))
BEGIN
  INSERT INTO login_attempts (email, locked_until, created_at)
  VALUES (p_email, DATE_ADD(NOW(), INTERVAL 30 MINUTE), NOW());
END//

-- Clear failed login attempts
CREATE PROCEDURE IF NOT EXISTS clear_failed_logins(IN p_email VARCHAR(255))
BEGIN
  DELETE FROM login_attempts WHERE email = p_email;
END//

DELIMITER ;

-- ============================================
-- Views for Reporting
-- ============================================

CREATE OR REPLACE VIEW vw_daily_payments AS
SELECT 
  DATE(created_at) as payment_date,
  COUNT(*) as total_payments,
  SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as successful_payments,
  SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) as failed_payments,
  SUM(CASE WHEN status = 'COMPLETED' THEN amount ELSE 0 END) as total_amount_completed
FROM payment_intents
GROUP BY DATE(created_at);

CREATE OR REPLACE VIEW vw_user_security_status AS
SELECT 
  id,
  email,
  two_factor_enabled,
  email_verified,
  last_login_at,
  account_locked_until,
  CASE 
    WHEN account_locked_until > NOW() THEN 'LOCKED'
    WHEN two_factor_enabled = TRUE THEN 'SECURE'
    ELSE 'NEEDS_2FA'
  END as security_status
FROM users;

CREATE OR REPLACE VIEW vw_recent_audit_logs AS
SELECT 
  user_id,
  action,
  status,
  ip_address,
  created_at
FROM audit_logs
WHERE created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)
ORDER BY created_at DESC;

-- ============================================
-- Data Retention Policies
-- ============================================

-- Event to auto-clean old logs (runs daily at 2 AM)
CREATE EVENT IF NOT EXISTS cleanup_old_logs
ON SCHEDULE EVERY 1 DAY
STARTS TIMESTAMP(CURDATE(), '02:00:00')
DO
BEGIN
  DELETE FROM audit_logs WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
  DELETE FROM payment_webhooks WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
  CALL cleanup_expired_tokens();
END;

-- ============================================
-- Security Grants
-- ============================================

-- Create read-only audit user
CREATE USER IF NOT EXISTS 'audit_readonly'@'localhost' IDENTIFIED BY 'AuditReadOnly123!@#';
GRANT SELECT ON givvly_crowdfunding.audit_logs TO 'audit_readonly'@'localhost';
GRANT SELECT ON givvly_crowdfunding.vw_user_security_status TO 'audit_readonly'@'localhost';
GRANT SELECT ON givvly_crowdfunding.vw_recent_audit_logs TO 'audit_readonly'@'localhost';

-- Create payment processor user (limited permissions)
CREATE USER IF NOT EXISTS 'payment_processor'@'localhost' IDENTIFIED BY 'PaymentProcessor456!@#';
GRANT SELECT, INSERT, UPDATE ON givvly_crowdfunding.payment_intents TO 'payment_processor'@'localhost';
GRANT SELECT, INSERT, UPDATE ON givvly_crowdfunding.payment_webhooks TO 'payment_processor'@'localhost';
GRANT SELECT, INSERT, UPDATE ON givvly_crowdfunding.withdrawal_requests TO 'payment_processor'@'localhost';

-- ============================================
-- Summary
-- ============================================

/*
Tables Created/Updated:
✅ audit_logs - Full audit trail
✅ login_attempts - Brute force prevention
✅ password_reset_tokens - Secure password recovery
✅ temp_auth_tokens - 2FA verification
✅ payment_intents - Payment processing
✅ payment_webhooks - Webhook idempotency
✅ withdrawal_requests - Payout processing
✅ api_keys - API authentication
✅ rate_limit_logs - Rate limiting
✅ users (columns added) - Security fields

Views Created:
✅ vw_daily_payments - Payment analytics
✅ vw_user_security_status - Security monitoring
✅ vw_recent_audit_logs - Activity tracking

Procedures Created:
✅ cleanup_expired_tokens - Auto-cleanup
✅ get_failed_login_count - Brute force check
✅ record_failed_login - Log attempts
✅ clear_failed_logins - Clear attempts

Events Created:
✅ cleanup_old_logs - Automated retention

Users Created:
✅ audit_readonly - Read-only audit access
✅ payment_processor - Payment operations

All tables are optimized with:
- Proper indexes for performance
- Foreign key constraints for integrity
- Enum types for limited values
- Timestamp tracking
- JSON support for flexible data
*/
