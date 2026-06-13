import { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

export interface AuditLogEntry {
  userId?: string | null
  action: string
  resource?: string
  resourceId?: string
  details?: Record<string, any>
  status: 'success' | 'failure'
  ipAddress?: string
  userAgent?: string
}

/**
 * Audit Logging Service
 * Logs all sensitive operations for compliance and debugging
 */
export default class AuditLogger {
  /**
   * Log an action
   */
  static async log(entry: AuditLogEntry, context?: HttpContext): Promise<void> {
    try {
      // Extract IP and User Agent from context if available
      const ipAddress = entry.ipAddress || context?.request.ip() || 'unknown'
      const userAgent = entry.userAgent || context?.request.header('user-agent') || 'unknown'

      // Insert into audit_logs table
      await db.table('audit_logs').insert({
        user_id: entry.userId || null,
        action: entry.action,
        resource: entry.resource || null,
        resource_id: entry.resourceId || null,
        details: JSON.stringify(entry.details || {}),
        status: entry.status,
        ip_address: ipAddress,
        user_agent: userAgent,
        created_at: new Date(),
      })
    } catch (error) {
      // Don't throw - just log to console to prevent blocking operations
      console.error('[AuditLogger] Failed to log action:', error)
    }
  }

  /**
   * Log authentication event
   */
  static async logAuth(userId: string | null, action: 'LOGIN' | 'LOGOUT' | 'REGISTER' | 'LOGIN_FAILED' | 'PASSWORD_CHANGED' | 'PASSWORD_CREATED', context?: HttpContext, details?: any): Promise<void> {
    await this.log(
      {
        userId,
        action: `AUTH_${action}`,
        resource: 'user',
        resourceId: userId || undefined,
        status: action.includes('FAILED') ? 'failure' : 'success',
        details,
      },
      context
    )
  }

  /**
   * Log payment event
   */
  static async logPayment(userId: string, action: 'DONATE' | 'WITHDRAW' | 'REFUND', amount: number, currency: string, context?: HttpContext, details?: any): Promise<void> {
    await this.log(
      {
        userId,
        action: `PAYMENT_${action}`,
        resource: 'payment',
        details: {
          amount,
          currency,
          ...details,
        },
        status: 'success',
      },
      context
    )
  }

  /**
   * Log KYC event
   */
  static async logKYC(userId: string, documentType: string, action: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'REVIEWED', context?: HttpContext, details?: any): Promise<void> {
    await this.log(
      {
        userId,
        action: `KYC_${action}`,
        resource: 'kyc_document',
        details: {
          documentType,
          ...details,
        },
        status: action === 'REJECTED' ? 'failure' : 'success',
      },
      context
    )
  }

  /**
   * Log admin action
   */
  static async logAdmin(adminId: string, action: string, targetResource: string, targetId: string, context?: HttpContext, details?: any): Promise<void> {
    await this.log(
      {
        userId: adminId,
        action: `ADMIN_${action}`,
        resource: targetResource,
        resourceId: targetId,
        details,
        status: 'success',
      },
      context
    )
  }

  /**
   * Log security event
   */
  static async logSecurity(action: 'SUSPICIOUS_LOGIN' | 'ACCOUNT_LOCKED' | 'PASSWORD_RESET_REQUEST' | 'PASSWORD_RESET' | 'PASSWORD_RESET_ATTEMPT' | 'PASSWORD_RESET_INITIATED' | 'PASSWORD_RESET_FAILED' | 'OTP_RATE_LIMITED' | 'OTP_VERIFIED' | 'OTP_VERIFICATION_FAILED' | 'MFA_ENABLED' | 'MFA_DISABLED', userId?: string, context?: HttpContext, details?: any): Promise<void> {
    await this.log(
      {
        userId: userId || null,
        action: `SECURITY_${action}`,
        details,
        status: 'success',
      },
      context
    )
  }

  /**
   * Get audit logs for a user
   */
  static async getUserLogs(userId: string, limit: number = 100, offset: number = 0): Promise<any[]> {
    return await db.table('audit_logs')
      .where('user_id', userId)
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset)
  }

  /**
   * Get audit logs for a resource
   */
  static async getResourceLogs(resource: string, resourceId: string): Promise<any[]> {
    return await db.table('audit_logs')
      .where('resource', resource)
      .where('resource_id', resourceId)
      .orderBy('created_at', 'desc')
  }

  /**
   * Get failed login attempts
   */
  static async getFailedLogins(userId: string, minutes: number = 15): Promise<number> {
    const result = await db.table('audit_logs')
      .where('user_id', userId)
      .where('action', 'AUTH_LOGIN_FAILED')
      .where('created_at', '>', new Date(Date.now() - minutes * 60 * 1000))
      .count('* as total')
      .first()

    return result?.total || 0
  }
}
