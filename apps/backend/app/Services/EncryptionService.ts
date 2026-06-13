import crypto from 'crypto'
import env from '#start/env'

/**
 * Encryption Service for sensitive data
 * Uses AES-256-CBC with random IVs
 */
export default class EncryptionService {
  private static getKey(): Buffer {
    const keyString = env.get('ENCRYPTION_KEY')
    if (!keyString || keyString.length < 32) {
      throw new Error(
        'ENCRYPTION_KEY must be set and at least 32 characters. Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
      )
    }
    // If key is hex string, convert it. Otherwise use SHA-256 hash of the string
    try {
      return Buffer.from(keyString, 'hex')
    } catch {
      return crypto.createHash('sha256').update(keyString).digest()
    }
  }

  /**
   * Encrypt plaintext
   * Returns: iv:encrypted (hex:hex)
   */
  static encrypt(plaintext: string): string {
    try {
      const key = this.getKey()
      const iv = crypto.randomBytes(16)
      const cipher = crypto.createCipheriv('aes-256-cbc', key, iv)

      let encrypted = cipher.update(plaintext, 'utf8', 'hex')
      encrypted += cipher.final('hex')

      // Return as: iv:encrypted
      return `${iv.toString('hex')}:${encrypted}`
    } catch (error) {
      console.error('Encryption error:', error)
      throw new Error('Failed to encrypt data')
    }
  }

  /**
   * Decrypt ciphertext
   * Expects format: iv:encrypted (hex:hex)
   */
  static decrypt(ciphertext: string): string {
    try {
      const key = this.getKey()
      const parts = ciphertext.split(':')

      if (parts.length !== 2) {
        throw new Error('Invalid ciphertext format')
      }

      const iv = Buffer.from(parts[0], 'hex')
      const encrypted = parts[1]

      const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv)
      let decrypted = decipher.update(encrypted, 'hex', 'utf8')
      decrypted += decipher.final('utf8')

      return decrypted
    } catch (error) {
      console.error('Decryption error:', error)
      throw new Error('Failed to decrypt data')
    }
  }

  /**
   * Hash password (for password hashing - one-way)
   */
  static hashPassword(password: string, salt: string = crypto.randomBytes(16).toString('hex')): string {
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha256')
    return `${salt}:${hash.toString('hex')}`
  }

  /**
   * Verify password hash
   */
  static verifyPassword(password: string, hashedPassword: string): boolean {
    try {
      const parts = hashedPassword.split(':')
      const salt = parts[0]
      const hash = parts[1]

      const newHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha256').toString('hex')
      return hash === newHash
    } catch {
      return false
    }
  }

  /**
   * Generate secure random token
   */
  static generateToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex')
  }

  /**
   * Generate HMAC for webhook verification
   */
  static generateHmac(data: string, secret: string, algorithm: string = 'sha256'): string {
    return crypto.createHmac(algorithm, secret).update(data).digest('hex')
  }

  /**
   * Verify HMAC for webhook
   */
  static verifyHmac(data: string, signature: string, secret: string, algorithm: string = 'sha256'): boolean {
    const expectedSignature = this.generateHmac(data, secret, algorithm)
    // Use timing-safe comparison to prevent timing attacks
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  }
}
