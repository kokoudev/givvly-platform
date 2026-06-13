import { HttpContext } from '@adonisjs/core/http'
import SecurityService from '#services/SecurityService'

export default class SecurityController {
  private securityService = new SecurityService()

  /**
   * Run SAST scan
   */
  public async sast({ response }: HttpContext) {
    try {
      const result = await this.securityService.sastScan()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'SAST scan failed',
        details: error.message
      })
    }
  }

  /**
   * Run DAST scan
   */
  public async dast({ response }: HttpContext) {
    try {
      const result = await this.securityService.dastScan()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'DAST scan failed',
        details: error.message
      })
    }
  }

  /**
   * Run dependency scan
   */
  public async dependencies({ response }: HttpContext) {
    try {
      const result = await this.securityService.dependencyScan()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'Dependency scan failed',
        details: error.message
      })
    }
  }

  /**
   * Run secret scan
   */
  public async secrets({ response }: HttpContext) {
    try {
      const result = await this.securityService.secretScan()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'Secret scan failed',
        details: error.message
      })
    }
  }

  /**
   * Run encryption audit
   */
  public async encryption({ response }: HttpContext) {
    try {
      const result = await this.securityService.encryptionAudit()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'Encryption audit failed',
        details: error.message
      })
    }
  }

  /**
   * Run OWASP audit
   */
  public async owasp({ response }: HttpContext) {
    try {
      const result = await this.securityService.owaspAudit()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'OWASP audit failed',
        details: error.message
      })
    }
  }

  /**
   * Run comprehensive security audit
   */
  public async audit({ response }: HttpContext) {
    try {
      const result = await this.securityService.generateSecurityReport()
      return response.ok(result)
    } catch (error) {
      return response.internalServerError({
        error: 'Security audit failed',
        details: error.message
      })
    }
  }
}
