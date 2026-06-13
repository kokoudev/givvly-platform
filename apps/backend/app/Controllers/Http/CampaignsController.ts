import { HttpContext } from '@adonisjs/core/http'
import Campaign from '#models/Campaign'
import User from '#models/User'
import PlatformFeesService from '#services/PlatformFeesService'
import CampaignService from '#services/CampaignService'
import { DateTime } from 'luxon'

export default class CampaignsController {
  /**
   * List campaigns (visible to visitors - excludes campaigns closed for more than 3 days)
   */
  public async index({ response }: HttpContext) {
    const campaigns = await CampaignService.getVisibleCampaigns()
    return response.ok({ campaigns })
  }

  /**
   * Create a new campaign - REQUIRES AUTH
   */
  public async store({ request, response, auth }: HttpContext) {
    // Get authenticated user
    const user = auth.getUser()
    if (!user) {
      return response.unauthorized({ error: 'Vous devez être connecté pour créer une campagne' })
    }

    // Verify user is active
    if (!user.isActive) {
      return response.forbidden({ error: 'Votre compte a été suspendu. Contactez le support.' })
    }

    const data = request.only([
      'title',
      'description',
      'category',
      'targetAmount',
      'targetCurrency',
      'objectiveType',
      'expiresAt'
    ])

    const campaign = await Campaign.create({
      ...data,
      creatorId: user.id,
      slug: this.generateSlug(data.title),
      currentAmount: 0
    })

    return response.created({ campaign })
  }

  /**
   * Show a specific campaign
   */
  public async show({ params, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    return response.ok({ campaign })
  }

  /**
   * Show a specific campaign with withdrawal eligibility status
   */
  public async showWithWithdrawalStatus({ params, response, auth }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)

    // Check if user is the creator
    let isCreator = false
    try {
      const user = await auth.use('api').authenticate()
      isCreator = campaign.creatorId === user.id
    } catch {
      // Not authenticated
    }

    const result = await CampaignService.getCampaignWithWithdrawalStatus(params.id)

    return response.ok({
      campaign: result.campaign,
      isEligibleForWithdrawal: isCreator ? result.isEligibleForWithdrawal : false,
      isCreator
    })
  }

  /**
   * Update a campaign
   */
  public async update({ params, request, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    const data = request.only([
      'title',
      'description',
      'category',
      'targetAmount',
      'targetCurrency',
      'objectiveType',
      'expiresAt',
      'status'
    ])

    if (data.title) {
      campaign.slug = this.generateSlug(data.title)
    }

    campaign.merge(data)
    await campaign.save()

    return response.ok({ campaign })
  }

  /**
   * Delete a campaign
   */
  public async destroy({ params, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    await campaign.delete()
    return response.ok({ message: 'Campaign deleted successfully' })
  }

  /**
   * Process a donation to a campaign
   */
  public async donate({ params, request, response, auth }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)

    const donationData = request.only([
      'amount',
      'firstName',
      'lastName',
      'phone',
      'message',
      'isAnonymous',
      'confirmFees' // New field to confirm fee disclosure
    ])

    // Validate required fields
    if (!donationData.amount || !donationData.firstName || !donationData.lastName || !donationData.phone) {
      return response.badRequest({
        error: 'Missing required fields: amount, firstName, lastName, phone'
      })
    }

    // Validate amount
    const amount = parseFloat(donationData.amount)
    if (amount < 100) {
      return response.badRequest({
        error: 'Minimum donation amount is 100 FCFA'
      })
    }

    // Check if user has confirmed fee disclosure
    if (!donationData.confirmFees) {
      // Return fee disclosure information
      const userPremium = auth.user?.isPremium || false
      const feeBreakdown = PlatformFeesService.calculateDonationFees(amount, userPremium)

      return response.ok({
        requireFeeConfirmation: true,
        message: 'Veuillez confirmer les frais avant de continuer',
        feeDisclosure: {
          message: 'Si vous faites un dépôt, quelle que soit la somme, la plateforme prend 200 FCFA comme frais (sans inclure les frais des opérateurs mobile money).',
          depositFee: feeBreakdown.depositFee, // 200 FCFA
          processingFee: feeBreakdown.donationFee,
          totalFees: feeBreakdown.totalFees,
          netAmount: feeBreakdown.netAmount,
          breakdown: feeBreakdown.breakdown
        }
      })
    }

    try {
      // Get user if authenticated
      let userId: string | null = null
      try {
        const user = await auth.use('api').authenticate()
        userId = user.id
      } catch {
        // Guest donation allowed
      }

      // Create donation record with donor info
      const Donation = (await import('#models/Donation')).default

      // Calculate fees
      const userPremium = userId ? (await User.find(userId))?.isPremium : false
      const feeBreakdown = PlatformFeesService.calculateDonationFees(amount, userPremium || false)

      const donation = await Donation.create({
        campaignId: campaign.id,
        userId: userId || null,
        amount: amount,
        platformFee: feeBreakdown.totalFees, // Store total fees
        netAmount: feeBreakdown.netAmount, // Store net amount after fees
        donorFirstName: donationData.firstName,
        donorLastName: donationData.lastName,
        donorPhone: donationData.phone,
        donorMessage: donationData.message || null,
        isAnonymous: donationData.isAnonymous || false,
        paymentStatus: 'PENDING',
        paymentMethod: 'MOBILE_MONEY', // Will be determined later
      })

      // Update campaign current amount with net amount (minus fees)
      campaign.currentAmount = (campaign.currentAmount || 0) + feeBreakdown.netAmount
      await campaign.save()

      // In production: redirect to payment provider
      // For now: simulate successful payment
      donation.paymentStatus = 'COMPLETED'
      donation.paidAt = DateTime.now()
      await donation.save()

      // Send confirmation email (would call mail service here)
      // MailService.sendDonationConfirmation(donation)

      return response.ok({
        message: 'Donation processed successfully',
        donation: {
          id: donation.id,
          amount: donation.amount,
          fees: feeBreakdown,
          status: donation.paymentStatus,
        },
        campaign: {
          id: campaign.id,
          currentAmount: campaign.currentAmount,
          targetAmount: campaign.targetAmount,
        },
        // In production: redirect to payment URL
        paymentUrl: null,
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Failed to process donation',
        details: error.message
      })
    }
  }

  /**
   * Generate slug from title
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  /**
   * Check and close campaigns that have reached their goals
   * This endpoint should be called by a scheduled task
   */
  public async checkAndClose({ response }: HttpContext) {
    const result = await CampaignService.checkAndCloseCampaigns()
    return response.ok({
      message: `Checked and closed ${result.closedCount} campaigns`,
      result
    })
  }

  /**
   * Get campaigns for the authenticated creator
   */
  public async myCampaigns({ response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const campaigns = await CampaignService.getCreatorCampaigns(user.id)
    return response.ok({ campaigns })
  }
}
