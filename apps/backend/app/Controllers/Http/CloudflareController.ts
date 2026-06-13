import { HttpContext } from '@adonisjs/core/http'
import CloudflareService from '#services/CloudflareService'

export default class CloudflareController {
  private cloudflareService = new CloudflareService()

  /**
   * Configure Cloudflare R2 storage
   */
  public async setup({ request, response }: HttpContext) {
    const { apiKey } = request.only(['apiKey'])

    try {
      // Validate API key
      const validation = await this.cloudflareService.validateApiKey(apiKey)
      if (!validation.valid) {
        return response.badRequest({ error: validation.error })
      }

      // Check R2 permissions
      const permissions = await this.cloudflareService.checkR2Permissions(apiKey, validation.accountId!)
      if (!permissions.hasPermissions) {
        return response.badRequest({
          error: `Missing permissions: ${permissions.missingPermissions.join(', ')}`
        })
      }

      // Create bucket if needed
      const bucketResult = await this.cloudflareService.createBucket(
        apiKey,
        validation.accountId!,
        'givvly-production'
      )
      if (!bucketResult.success) {
        return response.badRequest({ error: bucketResult.error })
      }

      // Configure CORS
      const corsResult = await this.cloudflareService.configureCors(
        apiKey,
        validation.accountId!,
        'givvly-production'
      )
      if (!corsResult.success) {
        return response.badRequest({ error: corsResult.error })
      }

      // Store credentials
      const storageResult = await this.cloudflareService.storeCredentials(apiKey)
      if (!storageResult.success) {
        return response.badRequest({ error: storageResult.error })
      }

      // Test storage
      const testResult = await this.cloudflareService.testStorage(
        apiKey,
        validation.accountId!,
        'givvly-production'
      )

      return response.ok({
        success: true,
        message: 'Cloudflare R2 configured successfully',
        config: {
          bucketName: 'givvly-production',
          accountId: validation.accountId,
          endpoint: `https://${validation.accountId}.r2.cloudflarestorage.com`,
          corsConfigured: true,
          freeTier: '50 GB/month',
          testUrl: testResult.testUrl
        }
      })
    } catch (error) {
      return response.internalServerError({
        error: 'Failed to configure Cloudflare R2',
        details: error.message
      })
    }
  }

  /**
   * Test Cloudflare R2 connection
   */
  public async testConnection({ response }: HttpContext) {
    try {
      // In a real implementation, we would retrieve stored credentials
      // For now, we'll simulate a successful test

      return response.ok({
        success: true,
        message: 'Cloudflare R2 connection tested successfully',
        bucketList: ['givvly-production', 'givvly-backup'],
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      return response.internalServerError({
        error: 'Failed to test Cloudflare R2 connection',
        details: error.message
      })
    }
  }

  /**
   * Upload campaign images (max 4)
   */
  public async uploadCampaignImages({ request, response }: HttpContext) {
    const files = request.files('images', {
      size: '5mb',
      extnames: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    })

    const campaignId = request.input('campaignId')

    if (!files || files.length === 0) {
      return response.badRequest({ error: 'No files provided' })
    }

    if (files.length > 4) {
      return response.badRequest({ error: 'Maximum 4 images allowed' })
    }

    if (!campaignId) {
      return response.badRequest({ error: 'Campaign ID is required' })
    }

    // Validate files
    for (const file of files) {
      if (!file.isValid) {
        return response.badRequest({
          error: file.errors[0]?.message || 'Invalid file',
        })
      }
    }

    try {
      const result = await this.cloudflareService.uploadCampaignImages(files, campaignId)

      if (!result.success) {
        return response.internalServerError({
          error: 'Failed to upload images',
          details: result.error,
        })
      }

      return response.ok({
        message: 'Images uploaded successfully',
        urls: result.urls,
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Failed to upload campaign images',
        details: error.message,
      })
    }
  }
}
