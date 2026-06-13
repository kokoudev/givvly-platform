import { HttpContext } from '@adonisjs/core/http'
import Campaign from '#models/Campaign'
import { CreateCampaignSchema, UpdateCampaignSchema, validateInputSafe } from '#validators'
import { DateTime } from 'luxon'

/**
 * CampaignsController
 * Handles all campaign-related operations with proper validation and security
 */
export default class CampaignsController {
  /**
   * Get all campaigns with filtering and pagination
   * GET /campaigns
   */
  async index({ request, response }: HttpContext) {
    try {
      const page = Math.max(1, request.input('page', 1))
      const limit = Math.min(100, request.input('limit', 20))
      const category = request.input('category')
      const search = request.input('search')?.trim().substring(0, 100)

      let query = Campaign.query()

      if (category && ['PERSONAL', 'ASSOCIATION', 'NGO', 'PROJECT'].includes(category)) {
        query = query.where('category', category)
      }

      if (search) {
        query = query.whereRaw('MATCH(title, description) AGAINST(? IN BOOLEAN MODE)', [search])
      }

      const campaigns = await query
        .orderBy('created_at', 'desc')
        .paginate(page, limit)

      return response.ok({
        data: campaigns.all(),
        pagination: {
          page: campaigns.currentPage,
          limit: campaigns.perPage,
          total: campaigns.total,
          pages: campaigns.lastPage,
        },
      })
    } catch (error) {
      return response.internalServerError({
        message: 'Error fetching campaigns',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * Get single campaign
   * GET /campaigns/:id
   */
  async show({ params, response }: HttpContext) {
    try {
      const id = Math.floor(params.id)
      if (id <= 0) {
        return response.badRequest({ message: 'Invalid campaign ID' })
      }

      const campaign = await Campaign.find(id)

      if (!campaign) {
        return response.notFound({ message: 'Campaign not found' })
      }

      return response.ok({ data: campaign })
    } catch (error) {
      return response.internalServerError({
        message: 'Error fetching campaign',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * Create new campaign
   * POST /campaigns
   */
  async store({ request, auth, response }: HttpContext) {
    try {
      // Ensure user is authenticated
      const user = await auth.use('api').authenticate()
      if (!user) {
        return response.unauthorized({ message: 'Authentication required' })
      }

      // Validate input
      const validation = validateInputSafe(CreateCampaignSchema, request.all())

      if (!validation.success) {
        return response.badRequest({
          message: 'Validation failed',
          errors: validation.error.flatten(),
        })
      }

      const data = validation.data

      // Create campaign
      const campaign = await Campaign.create({
        creatorId: user.id,
        title: data.title,
        description: data.description,
        category: data.category,
        targetAmount: data.targetAmount,
        targetCurrency: data.currency,
        expiresAt: DateTime.fromISO(data.endDate),
        coverImageUrl: data.imageUrl,
      })

      return response.created({ data: campaign })
    } catch (error) {
      return response.internalServerError({
        message: 'Error creating campaign',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * Update campaign
   * PUT /campaigns/:id
   */
  async update({ params, request, auth, response }: HttpContext) {
    try {
      const user = await auth.use('api').authenticate()
      if (!user) {
        return response.unauthorized({ message: 'Authentication required' })
      }

      const id = Math.floor(params.id)
      if (id <= 0) {
        return response.badRequest({ message: 'Invalid campaign ID' })
      }

      const campaign = await Campaign.find(id)

      if (!campaign) {
        return response.notFound({ message: 'Campaign not found' })
      }

      // Check authorization
      if (campaign.userId !== user.id && user.role !== 'ADMIN' && user.role !== 'admin') {
        return response.forbidden({ message: 'Not authorized to update this campaign' })
      }

      // Validate input
      const validation = validateInputSafe(UpdateCampaignSchema, request.all())

      if (!validation.success) {
        return response.badRequest({
          message: 'Validation failed',
          errors: validation.error.flatten(),
        })
      }

      const data = validation.data

      // Update campaign
      campaign.merge({
        title: data.title ?? campaign.title,
        description: data.description ?? campaign.description,
        category: data.category ?? campaign.category,
        targetAmount: data.targetAmount ?? campaign.targetAmount,
        targetCurrency: data.currency ?? campaign.targetCurrency,
        expiresAt: data.endDate ? DateTime.fromISO(data.endDate) : campaign.expiresAt,
        coverImageUrl: data.imageUrl ?? campaign.coverImageUrl,
      })

      await campaign.save()

      return response.ok({ data: campaign })
    } catch (error) {
      return response.internalServerError({
        message: 'Error updating campaign',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * Delete campaign
   * DELETE /campaigns/:id
   */
  async destroy({ params, auth, response }: HttpContext) {
    try {
      const user = await auth.use('api').authenticate()
      if (!user) {
        return response.unauthorized({ message: 'Authentication required' })
      }

      const id = Math.floor(params.id)
      if (id <= 0) {
        return response.badRequest({ message: 'Invalid campaign ID' })
      }

      const campaign = await Campaign.find(id)

      if (!campaign) {
        return response.notFound({ message: 'Campaign not found' })
      }

      // Check authorization
      if (campaign.userId !== user.id && user.role !== 'ADMIN' && user.role !== 'admin') {
        return response.forbidden({ message: 'Not authorized to delete this campaign' })
      }

      await campaign.delete()

      return response.ok({ message: 'Campaign deleted successfully' })
    } catch (error) {
      return response.internalServerError({
        message: 'Error deleting campaign',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }
}
