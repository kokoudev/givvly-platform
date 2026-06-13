import db from '@adonisjs/lucid/services/db'
import { randomInt } from 'crypto'
import { DateTime } from 'luxon'

const OTP_EXPIRY_MINUTES = 10
const MAX_OTP_ATTEMPTS = 5
const OTP_ATTEMPT_WINDOW_MINUTES = 15
const MAX_OTP_REQUESTS_PER_HOUR = 3
const OTP_LENGTH = 6

export default class PasswordResetOTPService {
  /**
   * Generate a secure 6-digit OTP
   */
  static generateOTP(): string {
    const otp = randomInt(100000, 999999)
    return otp.toString()
  }

  /**
   * Create and store OTP for password reset
   * Returns the OTP or null if rate limited
   */
  static async createOTP(userId: string, identifier: string): Promise<string | null> {
    try {
      // Check hourly rate limit (max 3 requests per hour)
      const oneHourAgo = DateTime.now().minus({ hours: 1 })
      const recentOtpCount = await db
        .from('password_reset_otps')
        .where('user_id', userId)
        .where('created_at', '>', oneHourAgo.toSQL())
        .count('* as total')
        .first()

      if (recentOtpCount?.total >= MAX_OTP_REQUESTS_PER_HOUR) {
        return null // Rate limited
      }

      // Generate OTP
      const otp = this.generateOTP()
      const expiresAt = DateTime.now().plus({ minutes: OTP_EXPIRY_MINUTES })

      // Store OTP
      await db.table('password_reset_otps').insert({
        id: this.generateUUID(),
        user_id: userId,
        identifier,
        otp,
        expires_at: expiresAt.toSQL(),
        created_at: DateTime.now().toSQL(),
      })

      return otp
    } catch (error) {
      console.error('Error creating OTP:', error)
      return null
    }
  }

  /**
   * Verify OTP for password reset
   * Returns true/false and handles attempt tracking
   */
  static async verifyOTP(userId: string, otp: string): Promise<boolean> {
    try {
      // Check if too many failed attempts
      const tooManyAttempts = await this.checkTooManyAttempts(userId)
      if (tooManyAttempts) {
        return false
      }

      // Find valid OTP
      const otpRecord = await db
        .from('password_reset_otps')
        .where('user_id', userId)
        .where('otp', otp)
        .where('expires_at', '>', DateTime.now().toSQL())
        .orderBy('created_at', 'desc')
        .first()

      if (!otpRecord) {
        // Record failed attempt
        await this.recordOTPAttempt(userId)
        return false
      }

      // OTP verified successfully - delete it
      await db.from('password_reset_otps').where('id', otpRecord.id).delete()

      // Clear attempts on successful verification
      await db.from('otp_attempts').where('identifier', `${userId}_verify`).delete()

      return true
    } catch (error) {
      console.error('Error verifying OTP:', error)
      return false
    }
  }

  /**
   * Check if user has too many failed OTP attempts
   */
  static async checkTooManyAttempts(userId: string): Promise<boolean> {
    try {
      const windowStart = DateTime.now().minus({ minutes: OTP_ATTEMPT_WINDOW_MINUTES })

      const attempts = await db
        .from('otp_attempts')
        .where('identifier', `${userId}_verify`)
        .where('created_at', '>', windowStart.toSQL())
        .count('* as total')
        .first()

      return (attempts?.total || 0) >= MAX_OTP_ATTEMPTS
    } catch (error) {
      console.error('Error checking OTP attempts:', error)
      return false
    }
  }

  /**
   * Record a failed OTP attempt
   */
  static async recordOTPAttempt(userId: string): Promise<void> {
    try {
      await db.table('otp_attempts').insert({
        id: this.generateUUID(),
        identifier: `${userId}_verify`,
        created_at: DateTime.now().toSQL(),
      })
    } catch (error) {
      console.error('Error recording OTP attempt:', error)
    }
  }

  /**
   * Check if identifier (email/phone/name) has too many OTP requests (rate limiting)
   */
  static async checkRequestRateLimit(identifier: string): Promise<boolean> {
    try {
      const oneHourAgo = DateTime.now().minus({ hours: 1 })

      const recentRequests = await db
        .from('otp_attempts')
        .where('identifier', `request_${identifier}`)
        .where('created_at', '>', oneHourAgo.toSQL())
        .count('* as total')
        .first()

      return (recentRequests?.total || 0) >= MAX_OTP_REQUESTS_PER_HOUR
    } catch (error) {
      console.error('Error checking request rate limit:', error)
      return false
    }
  }

  /**
   * Record an OTP request for rate limiting
   */
  static async recordOTPRequest(identifier: string): Promise<void> {
    try {
      await db.table('otp_attempts').insert({
        id: this.generateUUID(),
        identifier: `request_${identifier}`,
        created_at: DateTime.now().toSQL(),
      })
    } catch (error) {
      console.error('Error recording OTP request:', error)
    }
  }

  /**
   * Get remaining OTP attempts for user
   */
  static async getRemainingAttempts(userId: string): Promise<number> {
    try {
      const windowStart = DateTime.now().minus({ minutes: OTP_ATTEMPT_WINDOW_MINUTES })

      const attempts = await db
        .from('otp_attempts')
        .where('identifier', `${userId}_verify`)
        .where('created_at', '>', windowStart.toSQL())
        .count('* as total')
        .first()

      const usedAttempts = attempts?.total || 0
      return Math.max(0, MAX_OTP_ATTEMPTS - usedAttempts)
    } catch (error) {
      console.error('Error getting remaining attempts:', error)
      return 0
    }
  }

  /**
   * Clean expired OTPs (should be run periodically)
   */
  static async cleanExpiredOTPs(): Promise<void> {
    try {
      await db
        .from('password_reset_otps')
        .where('expires_at', '<', DateTime.now().toSQL())
        .delete()

      // Clean old OTP attempts (older than 1 day)
      const oneDayAgo = DateTime.now().minus({ days: 1 })
      await db.from('otp_attempts').where('created_at', '<', oneDayAgo.toSQL()).delete()
    } catch (error) {
      console.error('Error cleaning expired OTPs:', error)
    }
  }

  /**
   * Generate UUID for database records
   * (using a simple method - in production use crypto.randomUUID() if available)
   */
  private static generateUUID(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}
