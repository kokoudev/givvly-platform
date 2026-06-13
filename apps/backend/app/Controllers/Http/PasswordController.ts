import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import { hash } from '@adonisjs/hash/services/main'
import EncryptionService from '#services/EncryptionService'
import PasswordResetOTPService from '#services/PasswordResetOTPService'
import AuditLogger from '#services/AuditLogger'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

export default class PasswordController {
  /**
   * Create password for Google users (first time password setup)
   */
  public async createPassword({ auth, request, response }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { password, confirmPassword } = request.only(['password', 'confirmPassword'])

    // Validate password strength
    if (!this.isStrongPassword(password)) {
      return response.badRequest({
        message: 'Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et caractère spécial',
      })
    }

    // Check password confirmation
    if (password !== confirmPassword) {
      return response.badRequest({ message: 'Les mots de passe ne correspondent pas' })
    }

    // Check if user already has a local password
    if (user.hasLocalPassword) {
      return response.badRequest({
        message: 'Vous avez déjà un mot de passe. Utilisez la fonction de modification.',
      })
    }

    // Hash and set new password
    user.passwordHash = await hash.make(password)
    user.hasLocalPassword = true
    await user.save()

    await AuditLogger.logAuth(user.id, 'PASSWORD_CREATED', request)

    return response.ok({
      message: 'Mot de passe créé avec succès. Vous pouvez maintenant vous connecter avec email/mot de passe.',
    })
  }

  /**
   * Update/Change password (requires current password verification if already has password)
   * Renamed from changePassword for clarity - this is used for modification
   */
  public async updatePassword({ auth, request, response }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { currentPassword, newPassword, confirmNewPassword } = request.only([
      'currentPassword',
      'newPassword',
      'confirmNewPassword',
    ])

    // Check if user has local password
    if (!user.hasLocalPassword) {
      return response.badRequest({
        message: 'Vous n\'avez pas encore de mot de passe. Créez-en un d\'abord.',
      })
    }

    // Validate new password strength
    if (!this.isStrongPassword(newPassword)) {
      return response.badRequest({
        message: 'Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et caractère spécial',
      })
    }

    // Check password confirmation
    if (newPassword !== confirmNewPassword) {
      return response.badRequest({ message: 'Les nouveaux mots de passe ne correspondent pas' })
    }

    // Verify current password
    const currentPasswordVerified = await hash.verify(user.passwordHash, currentPassword)
    if (!currentPasswordVerified) {
      await AuditLogger.logAuth(user.id, 'LOGIN_FAILED', request, {
        reason: 'invalid_current_password',
      })
      return response.unauthorized({ message: 'Mot de passe actuel incorrect' })
    }

    // Check if new password is different from current
    const samePassword = await hash.verify(user.passwordHash, newPassword)
    if (samePassword) {
      return response.badRequest({
        message: 'Le nouveau mot de passe doit être différent de l\'actuel',
      })
    }

    // Hash and set new password
    user.passwordHash = await hash.make(newPassword)
    await user.save()

    await AuditLogger.logAuth(user.id, 'PASSWORD_CHANGED', request)

    return response.ok({ message: 'Mot de passe modifié avec succès' })
  }

  /**
   * Initiate password reset with OTP using the new service
   */
  public async initiateReset({ request, response }: HttpContext) {
    const { identifier, method } = request.only(['identifier', 'method'])

    if (!identifier || !method) {
      return response.badRequest({ message: 'Identifiant et méthode requis' })
    }

    if (!['email', 'phone', 'name'].includes(method)) {
      return response.badRequest({ message: 'Méthode non valide' })
    }

    let user: User | null = null

    // Find user based on method
    switch (method) {
      case 'email':
        user = await User.findBy('email', identifier)
        break
      case 'phone':
        user = await User.query().where('phone', identifier).first()
        break
      case 'name':
        const nameParts = identifier.split(' ')
        if (nameParts.length >= 2) {
          user = await User.query()
            .where('firstName', nameParts[0])
            .where('lastName', nameParts.slice(1).join(' '))
            .first()
        }
        break
    }

    if (!user) {
      // Don't reveal if user exists for security
      await AuditLogger.logSecurity('PASSWORD_RESET_ATTEMPT', undefined, request, {
        identifier,
        method,
        reason: 'user_not_found',
      })
      return response.ok({
        message: 'Si le compte existe, vous recevrez un code de vérification',
      })
    }

    // Check request rate limit
    const isRateLimited = await PasswordResetOTPService.checkRequestRateLimit(identifier)
    if (isRateLimited) {
      await AuditLogger.logSecurity('PASSWORD_RESET_RATE_LIMITED', user.id, request, { identifier, method })
      return response.tooManyRequests({
        message: 'Trop de demandes. Réessayez dans 1 heure.',
      })
    }

    // Create OTP via service
    const otp = await PasswordResetOTPService.createOTP(user.id, identifier)
    
    if (!otp) {
      // Rate limited by service
      await AuditLogger.logSecurity('PASSWORD_RESET_RATE_LIMITED', user.id, request, { identifier, method })
      return response.tooManyRequests({
        message: 'Trop de demandes. Réessayez plus tard.',
      })
    }

    // Record OTP request for rate limiting
    await PasswordResetOTPService.recordOTPRequest(identifier)

    // In production, send OTP via email/SMS
    // For now, log it (in production, use email service)
    console.log(`[SECURITY] OTP for ${method} ${identifier}: ${otp}`)

    await AuditLogger.logSecurity('PASSWORD_RESET_INITIATED', user.id, request, {
      method,
      identifier: this.maskIdentifier(identifier, method),
    })

    return response.ok({
      message: 'Code de vérification envoyé avec succès',
      method,
    })
  }

  /**
   * Verify OTP and allow password reset using the new service
   */
  public async verifyOtp({ request, response }: HttpContext) {
    const { identifier, otp } = request.only(['identifier', 'otp'])

    if (!identifier || !otp) {
      return response.badRequest({ message: 'Identifiant et code requis' })
    }

    // Find user by identifier
    let user: User | null = null
    
    // Try to find by email first
    user = await User.findBy('email', identifier)
    
    // If not found and identifier looks like phone, try phone
    if (!user && /^\d+$/.test(identifier)) {
      user = await User.query().where('phone', identifier).first()
    }

    if (!user) {
      // Don't reveal if user exists
      await AuditLogger.logSecurity('OTP_VERIFICATION_FAILED', undefined, request, {
        reason: 'user_not_found',
        identifier: this.maskIdentifier(identifier, 'email'),
      })
      return response.badRequest({ message: 'Code invalide ou expiré' })
    }

    // Verify OTP via service
    const isValid = await PasswordResetOTPService.verifyOTP(user.id, otp)

    if (!isValid) {
      const remainingAttempts = await PasswordResetOTPService.getRemainingAttempts(user.id)
      
      await AuditLogger.logSecurity('OTP_VERIFICATION_FAILED', user.id, request, {
        remainingAttempts,
      })

      if (remainingAttempts === 0) {
        return response.tooManyRequests({
          message: 'Trop de tentatives. Réessayez dans 15 minutes.',
        })
      }

      return response.badRequest({ message: 'Code invalide ou expiré' })
    }

    // Generate temporary reset token
    const resetToken = EncryptionService.generateToken(32)
    const tokenExpiresAt = DateTime.now().plus({ minutes: 15 })

    await db.table('password_reset_tokens').insert({
      id: this.generateUUID(),
      user_id: user.id,
      token: resetToken,
      expires_at: tokenExpiresAt.toSQL(),
      created_at: DateTime.now().toSQL(),
    })

    await AuditLogger.logSecurity('OTP_VERIFIED', user.id, request)

    return response.ok({
      message: 'Code vérifié avec succès',
      resetToken,
    })
  }

  /**
   * Reset password with verified token
   */
  public async resetWithToken({ request, response }: HttpContext) {
    const { token, newPassword, confirmNewPassword } = request.only([
      'token',
      'newPassword',
      'confirmNewPassword',
    ])

    if (!token || !newPassword || !confirmNewPassword) {
      return response.badRequest({ message: 'Paramètres manquants' })
    }

    // Validate password strength
    if (!this.isStrongPassword(newPassword)) {
      return response.badRequest({
        message: 'Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et caractère spécial',
      })
    }

    // Check password confirmation
    if (newPassword !== confirmNewPassword) {
      return response.badRequest({ message: 'Les mots de passe ne correspondent pas' })
    }

    // Find and validate reset token
    const resetRecord = await db
      .from('password_reset_tokens')
      .where('token', token)
      .where('expires_at', '>', DateTime.now().toSQL())
      .first()

    if (!resetRecord) {
      await AuditLogger.logSecurity('PASSWORD_RESET_FAILED', undefined, request, { reason: 'invalid_token' })
      return response.badRequest({ message: 'Lien de réinitialisation invalide ou expiré' })
    }

    // Get user
    const user = await User.find(resetRecord.user_id)
    if (!user) {
      return response.notFound({ message: 'Utilisateur non trouvé' })
    }

    // Hash and set new password
    user.passwordHash = await hash.make(newPassword)
    user.hasLocalPassword = true
    await user.save()

    // Delete reset token
    await db.from('password_reset_tokens').where('token', token).delete()

    // Invalidate all user sessions for security
    await db.from('sessions').where('user_id', user.id).delete()

    await AuditLogger.logSecurity('PASSWORD_RESET', user.id, request)

    return response.ok({
      message: 'Mot de passe réinitialisé avec succès. Veuillez vous reconnecter.',
    })
  }

  /**
   * Check if user has local password
   */
  public async checkPasswordStatus({ auth, response }: HttpContext) {
    const user = await auth.use('api').authenticate()
    return response.ok({
      hasLocalPassword: user.hasLocalPassword,
    })
  }

  /**
   * Helper: Generate UUID for database records
   */
  private generateUUID(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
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
   * Helper: Mask identifier for logging
   */
  private maskIdentifier(identifier: string, method: string): string {
    if (method === 'email' || identifier.includes('@')) {
      const [local, domain] = identifier.split('@')
      return `${local.substring(0, 2)}***@${domain}`
    }
    if (method === 'phone' || /^\d+$/.test(identifier)) {
      return identifier.substring(0, 3) + '***' + identifier.substring(identifier.length - 2)
    }
    return '***'
  }
}
