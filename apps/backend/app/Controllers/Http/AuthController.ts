import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import { hash } from '@adonisjs/hash/services/main'
import { generateRandomToken } from '@adonisjs/core/helpers'
import EncryptionService from '#services/EncryptionService'
import AuditLogger from '#services/AuditLogger'
import db from '@adonisjs/lucid/services/db'

const MAX_LOGIN_ATTEMPTS = 5
const LOGIN_ATTEMPT_WINDOW = 15 * 60 * 1000 // 15 minutes
const ACCOUNT_LOCKOUT_DURATION = 30 * 60 * 1000 // 30 minutes

export default class AuthController {
  /**
   * Register a new user with security checks
   */
  public async register({ request, response }: HttpContext) {
    const { email, password, firstName, lastName, phone, countryCode } = request.only([
      'email',
      'password',
      'firstName',
      'lastName',
      'phone',
      'countryCode',
    ])

    // Validate password strength
    if (!this.isStrongPassword(password)) {
      return response.badRequest({
        message: 'Password must be at least 12 characters with uppercase, lowercase, number, and special character',
      })
    }

    // Check if user already exists
    const existingUser = await User.findBy('email', email)
    if (existingUser) {
      return response.badRequest({ message: 'User with this email already exists' })
    }

    // Hash password
    const passwordHash = await hash.make(password)

    // Create user
    const user = await User.create({
      email,
      passwordHash,
      firstName,
      lastName,
      phone,
      countryCode,
      emailVerified: false,
      hasLocalPassword: true, // Email/password users have local password
    })

    // Log registration
    await AuditLogger.logAuth(user.id, 'REGISTER', request, { email })

    return response.created({
      message: 'User registered successfully. Please verify your email.',
      user: this.transformUser(user),
    })
  }

  /**
   * Login user with rate limiting and 2FA support
   */
  public async login({ request, response }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])

    // Check for brute force attempts
    const failedAttempts = await this.getFailedLoginAttempts(email)
    if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
      const isLocked = await this.isAccountLocked(email)
      if (isLocked) {
        await AuditLogger.logSecurity('ACCOUNT_LOCKED', undefined, request, { email })
        return response.tooManyRequests({
          message: 'Too many login attempts. Account locked for 30 minutes.',
        })
      }
    }

    // Find user
    const user = await User.query().where('email', email).first()
    if (!user) {
      await this.recordFailedLogin(email)
      await AuditLogger.logAuth(null, 'LOGIN_FAILED', request, { email, reason: 'user_not_found' })
      return response.unauthorized({ message: 'Invalid credentials' })
    }

    // Verify password with timing-safe comparison
    const passwordVerified = await hash.verify(user.passwordHash, password)
    if (!passwordVerified) {
      await this.recordFailedLogin(email)
      await AuditLogger.logAuth(user.id, 'LOGIN_FAILED', request, { email, reason: 'invalid_password' })
      return response.unauthorized({ message: 'Invalid credentials' })
    }

    // Check if user is active
    if (!user.isActive) {
      await AuditLogger.logAuth(user.id, 'LOGIN_FAILED', request, { email, reason: 'account_deactivated' })
      return response.forbidden({ message: 'Account is deactivated' })
    }

    // Check email verification
    if (!user.emailVerified) {
      return response.forbidden({
        message: 'Please verify your email before logging in',
        requiresEmailVerification: true,
      })
    }

    // Clear failed login attempts
    await this.clearFailedLogins(email)

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      // Return temporary token for 2FA verification
      const tempToken = EncryptionService.generateToken(32)
      await db.table('temp_auth_tokens').insert({
        email,
        token: tempToken,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
        createdAt: new Date(),
      })

      return response.ok({
        message: 'Please enter your 2FA code',
        requiresTwoFactor: true,
        tempToken,
      })
    }

    // Generate JWT token
    const token = EncryptionService.generateToken(64)

    // Log successful login
    await AuditLogger.logAuth(user.id, 'LOGIN', request, { email })

    return response.ok({
      message: 'Login successful',
      user: this.transformUser(user),
      token,
    })
  }

  /**
   * Logout user
   */
  public async logout({ response, auth, request }: HttpContext) {
    const user = await auth.use('api').authenticate()
    await AuditLogger.logAuth(user.id, 'LOGOUT', request)

    return response.ok({ message: 'Logged out successfully' })
  }

  /**
   * Refresh access token
   */
  public async refresh({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const token = EncryptionService.generateToken(64)

    return response.ok({ token })
  }

  /**
   * Forgot password with email verification
   */
  public async forgotPassword({ request, response }: HttpContext) {
    const { email } = request.only(['email'])

    const user = await User.findBy('email', email)
    if (user) {
      // Generate reset token
      const resetToken = EncryptionService.generateToken(32)
      const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000) // 1 hour

      await db.table('password_reset_tokens').insert({
        email,
        token: resetToken,
        expiresAt,
        createdAt: new Date(),
      })

      // In production, send email with reset link
      // await MailService.sendPasswordReset(email, resetToken)

      await AuditLogger.logSecurity('PASSWORD_RESET_REQUEST', user.id, request)
    }

    // Don't reveal if email exists
    return response.ok({ message: 'If the email exists, you will receive a password reset link' })
  }

  /**
   * Reset password with token verification
   */
  public async resetPassword({ request, response }: HttpContext) {
    const { token, password } = request.only(['token', 'password'])

    if (!this.isStrongPassword(password)) {
      return response.badRequest({
        message: 'Password must be at least 12 characters with uppercase, lowercase, number, and special character',
      })
    }

    // Find and validate reset token
    const resetRecord = await db.table('password_reset_tokens').where('token', token).first()

    if (!resetRecord || new Date() > resetRecord.expiresAt) {
      return response.badRequest({ message: 'Invalid or expired reset token' })
    }

    // Update password
    const user = await User.findBy('email', resetRecord.email)
    if (!user) {
      return response.notFound({ message: 'User not found' })
    }

    user.passwordHash = await hash.make(password)
    await user.save()

    // Delete reset token
    await db.table('password_reset_tokens').where('token', token).delete()

    // Log password change
    await AuditLogger.logSecurity('PASSWORD_RESET_REQUEST', user.id, request)

    return response.ok({ message: 'Password reset successful' })
  }

  /**
   * Change password (authenticated user)
   * Allows Google users to add a password or regular users to change their password
   */
  public async changePassword({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { currentPassword, newPassword } = request.only(['currentPassword', 'newPassword'])

    if (!this.isStrongPassword(newPassword)) {
      return response.badRequest({
        message: 'Password must be at least 12 characters with uppercase, lowercase, number, and special character',
      })
    }

    // If user has local password, verify current password
    if (user.hasLocalPassword) {
      if (!currentPassword) {
        return response.badRequest({ message: 'Current password is required' })
      }

      const passwordVerified = await hash.verify(user.passwordHash, currentPassword)
      if (!passwordVerified) {
        await AuditLogger.logSecurity('PASSWORD_CHANGE_FAILED', user.id, request, { reason: 'invalid_current_password' })
        return response.unauthorized({ message: 'Current password is incorrect' })
      }
    }

    // Update password
    user.passwordHash = await hash.make(newPassword)
    user.hasLocalPassword = true
    await user.save()

    // Log password change
    await AuditLogger.logSecurity('PASSWORD_CHANGED', user.id, request)

    return response.ok({ message: 'Password updated successfully' })
  }

  /**
   * Get current user
   */
  public async me({ auth, response }: HttpContext) {
    const user = await auth.use('api').authenticate()
    return response.ok({ user: this.transformUser(user) })
  }

  /**
   * Login with Google ID Token
   */
  public async loginGoogle({ request, response }: HttpContext) {
    const { idToken } = request.only(['idToken'])

    if (!idToken) {
      return response.badRequest({ message: 'ID token is required' })
    }

    try {
      // Parse the JWT payload to get real user data
      const base64Url = idToken.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = Buffer.from(base64, 'base64').toString('utf8')
      const payload = JSON.parse(jsonPayload)

      // Find or create user
      let user = await User.query().where('email', payload.email).first()

      if (!user) {
        // Create new user from Google data
        const nameParts = (payload.name || '').split(' ')
        user = await User.create({
          email: payload.email,
          firstName: nameParts[0] || 'User',
          lastName: nameParts.slice(1).join(' ') || '',
          profilePictureUrl: payload.picture,
          passwordHash: EncryptionService.generateToken(64), // Random password
          emailVerified: true,
          emailVerifiedAt: new Date(),
          hasLocalPassword: false, // Google users don't have local password initially
        })

        await AuditLogger.logAuth(user.id, 'REGISTER', request, { email: payload.email, provider: 'google' })
      } else {
        // Update profile picture from Google if user doesn't have one or if it's a Google URL
        if (!user.profilePictureUrl || user.profilePictureUrl.includes('googleusercontent.com')) {
          user.profilePictureUrl = payload.picture
          await user.save()
        }
      }

      // Check if user is active
      if (!user.isActive) {
        return response.forbidden({ message: 'Account is deactivated' })
      }

      // Generate JWT token
      const token = EncryptionService.generateToken(64)

      await AuditLogger.logAuth(user.id, 'LOGIN', request, { email: payload.email, provider: 'google' })

      return response.ok({
        message: 'Google login successful',
        user: this.transformUser(user),
        token,
      })
    } catch (error: any) {
      await AuditLogger.logAuth(null, 'LOGIN_FAILED', request, { provider: 'google', error: error.message })

      return response.internalServerError({
        message: 'Google authentication failed',
        error: error.message,
      })
    }
  }

  /**
   * Helper: Check if password is strong
   */
  private isStrongPassword(password: string): boolean {
    const minLength = 12
    const hasUppercase = /[A-Z]/.test(password)
    const hasLowercase = /[a-z]/.test(password)
    const hasNumber = /\d/.test(password)
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)

    return (
      password.length >= minLength &&
      hasUppercase &&
      hasLowercase &&
      hasNumber &&
      hasSpecialChar
    )
  }

  /**
   * Helper: Get failed login attempts
   */
  private async getFailedLoginAttempts(email: string): Promise<number> {
    const window = new Date(Date.now() - LOGIN_ATTEMPT_WINDOW)
    const result = await db.table('login_attempts')
      .where('email', email)
      .where('created_at', '>', window)
      .count('* as total')
      .first()

    return result?.total || 0
  }

  /**
   * Helper: Check if account is locked
   */
  private async isAccountLocked(email: string): Promise<boolean> {
    const lockUntil = new Date(Date.now() - ACCOUNT_LOCKOUT_DURATION)
    const record = await db.table('login_attempts')
      .where('email', email)
      .where('created_at', '>', lockUntil)
      .orderBy('created_at', 'desc')
      .first()

    return !!record && record.locked_until > new Date()
  }

  /**
   * Helper: Record failed login attempt
   */
  private async recordFailedLogin(email: string): Promise<void> {
    await db.table('login_attempts').insert({
      email,
      locked_until: new Date(Date.now() + ACCOUNT_LOCKOUT_DURATION),
      created_at: new Date(),
    })
  }

  /**
   * Helper: Clear failed login attempts
   */
  private async clearFailedLogins(email: string): Promise<void> {
    await db.table('login_attempts').where('email', email).delete()
  }

  /**
   * Helper: Transform user response
   */
  private transformUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      kycStatus: user.kycStatus,
      profilePictureUrl: user.profilePictureUrl,
      twoFactorEnabled: user.twoFactorEnabled,
      hasLocalPassword: user.hasLocalPassword,
      isPremium: user.isPremium,
    }
  }
}
