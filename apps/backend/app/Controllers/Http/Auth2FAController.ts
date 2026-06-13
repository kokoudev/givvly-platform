import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import { generateSecret, totp } from 'speakeasy'
import QRCode from 'qrcode'
import EncryptionService from '#services/EncryptionService'
import AuditLogger from '#services/AuditLogger'

/**
 * Two-Factor Authentication Controller
 * Implements TOTP-based 2FA using authenticator apps
 */
export default class Auth2FAController {
  /**
   * Enable 2FA - Generate and return QR code
   */
  async enable({ response, auth, request }: HttpContext) {
    const user = await auth.use('api').authenticate()

    // Generate secret
    const secret = generateSecret({
      name: `GIVVLY (${user.email})`,
      issuer: 'GIVVLY',
      length: 32,
    })

    if (!secret.otpauth_url) {
      return response.internalServerError({ error: 'Failed to generate 2FA secret' })
    }

    // Generate QR code
    const qrCode = await QRCode.toDataURL(secret.otpauth_url)

    // Store temporary secret (not yet confirmed)
    await request.session?.put('twoFactorSecret', secret.base32)
    await request.session?.put('twoFactorQrCode', qrCode)

    return response.ok({
      qrCode,
      secret: secret.base32,
      manualEntryKey: secret.base32,
      message: 'Scan this QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator, etc.)',
      backupCodesInfo: 'Save your backup codes in a secure location. They can be used to access your account if you lose access to your authenticator app.',
    })
  }

  /**
   * Verify 2FA token and confirm setup
   */
  async confirm({ response, auth, request }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { token } = request.only(['token'])

    if (!token) {
      return response.badRequest({ message: 'Verification token is required' })
    }

    // Get temporary secret from session
    const secret = await request.session?.get('twoFactorSecret')
    if (!secret) {
      return response.badRequest({ message: 'No 2FA setup in progress' })
    }

    // Verify token
    const isValid = totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time windows (±30 seconds)
    })

    if (!isValid) {
      return response.badRequest({ message: 'Invalid verification token' })
    }

    // Generate backup codes
    const backupCodes = this.generateBackupCodes(8)
    const encryptedBackupCodes = EncryptionService.encrypt(JSON.stringify(backupCodes))

    // Save 2FA configuration
    user.twoFactorEnabled = true
    user.twoFactorSecret = EncryptionService.encrypt(secret)
    user.twoFactorBackupCodes = encryptedBackupCodes
    user.twoFactorConfirmedAt = new Date()

    await user.save()

    // Clear session
    await request.session?.forget('twoFactorSecret')
    await request.session?.forget('twoFactorQrCode')

    // Log security event
    await AuditLogger.logSecurity('MFA_ENABLED', user.id)

    return response.ok({
      message: '2FA enabled successfully',
      backupCodes,
      warning: 'Store these backup codes in a safe place. Each code can only be used once.',
    })
  }

  /**
   * Disable 2FA
   */
  async disable({ response, auth, request }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { password } = request.only(['password'])

    // Verify password
    // const { hash } = await import('@adonisjs/hash/services/main')
    // const passwordVerified = await hash.verify(user.passwordHash, password)
    // if (!passwordVerified) {
    //   return response.unauthorized({ message: 'Invalid password' })
    // }

    user.twoFactorEnabled = false
    user.twoFactorSecret = null
    user.twoFactorBackupCodes = null

    await user.save()

    // Log security event
    await AuditLogger.logSecurity('MFA_DISABLED', user.id)

    return response.ok({
      message: '2FA has been disabled',
    })
  }

  /**
   * Verify 2FA token during login
   */
  async verify({ response, request }: HttpContext) {
    const { email, token, backupCode } = request.only(['email', 'token', 'backupCode'])

    if (!email) {
      return response.badRequest({ message: 'Email is required' })
    }

    const user = await User.findBy('email', email)
    if (!user || !user.twoFactorEnabled) {
      return response.unauthorized({ message: 'Invalid request' })
    }

    if (token) {
      // Verify TOTP token
      const secret = EncryptionService.decrypt(user.twoFactorSecret as string)

      const isValid = totp.verify({
        secret,
        encoding: 'base32',
        token,
        window: 2,
      })

      if (!isValid) {
        return response.unauthorized({ message: 'Invalid 2FA token' })
      }
    } else if (backupCode) {
      // Verify backup code
      const backupCodes = JSON.parse(
        EncryptionService.decrypt(user.twoFactorBackupCodes as string)
      )

      const codeIndex = backupCodes.indexOf(backupCode)
      if (codeIndex === -1) {
        return response.unauthorized({ message: 'Invalid backup code' })
      }

      // Remove used backup code
      backupCodes.splice(codeIndex, 1)
      user.twoFactorBackupCodes = EncryptionService.encrypt(JSON.stringify(backupCodes))
      await user.save()
    } else {
      return response.badRequest({ message: 'Either token or backupCode is required' })
    }

    return response.ok({
      verified: true,
      message: '2FA verification successful',
    })
  }

  /**
   * Get 2FA status
   */
  async status({ response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()

    return response.ok({
      twoFactorEnabled: user.twoFactorEnabled,
      confirmedAt: user.twoFactorConfirmedAt,
    })
  }

  /**
   * Generate backup codes
   */
  private generateBackupCodes(count: number): string[] {
    const codes: string[] = []
    for (let i = 0; i < count; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase()
      codes.push(`${code.substring(0, 4)}-${code.substring(4)}`)
    }
    return codes
  }

  /**
   * Regenerate backup codes
   */
  async regenerateBackupCodes({ response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()

    if (!user.twoFactorEnabled) {
      return response.badRequest({ message: '2FA is not enabled' })
    }

    const backupCodes = this.generateBackupCodes(8)
    user.twoFactorBackupCodes = EncryptionService.encrypt(JSON.stringify(backupCodes))

    await user.save()

    return response.ok({
      backupCodes,
      message: 'Backup codes regenerated successfully',
    })
  }
}
