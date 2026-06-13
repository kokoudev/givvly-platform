import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import KycDocument from '#models/KycDocument'
import Campaign from '#models/Campaign'
import Donation from '#models/Donation'
import ModerationReport from '#models/ModerationReport'
import { DateTime } from 'luxon'
import AdminPasswordRotationService from '#services/AdminPasswordRotationService'
import BackupService from '#services/BackupService'

export default class AdminController {
  /**
   * Dashboard statistics (admin only)
   */
  public async dashboard({ response }: HttpContext) {
    const totalUsers = await User.query().whereNull('deleted_at').length
    const activeUsers = await User.query().where('is_active', true).whereNull('deleted_at').length
    const bannedUsers = await User.query().where('is_active', false).whereNull('deleted_at').length
    const premiumUsers = await User.query().where('is_premium', true).whereNull('deleted_at').length
    
    const totalCampaigns = await Campaign.query().whereNull('deleted_at').length
    const activeCampaigns = await Campaign.query().where('status', 'ACTIVE').whereNull('deleted_at').length
    const suspendedCampaigns = await Campaign.query().where('status', 'SUSPENDED').whereNull('deleted_at').length
    
    const totalDonations = await Donation.query().length
    const completedDonations = await Donation.query().where('payment_status', 'COMPLETED').length
    const totalAmount = await Donation.query()
      .where('payment_status', 'COMPLETED')
      .sum('amount as total')
    const totalPlatformFees = await Donation.query()
      .where('payment_status', 'COMPLETED')
      .sum('platform_fee as total')

    const pendingKYC = await KycDocument.query().where('status', 'PENDING').length
    const pendingReports = await ModerationReport.query().where('status', 'PENDING').length

    const recentCampaigns = await Campaign.query()
      .orderBy('createdAt', 'desc')
      .limit(10)
      .preload('creator')

    const recentUsers = await User.query()
      .orderBy('createdAt', 'desc')
      .limit(10)

    return response.ok({
      stats: {
        totalUsers,
        activeUsers,
        bannedUsers,
        premiumUsers,
        totalCampaigns,
        activeCampaigns,
        suspendedCampaigns,
        totalDonations,
        completedDonations,
        totalAmount: totalAmount[0]?.total || 0,
        totalPlatformFees: totalPlatformFees[0]?.total || 0,
        pendingKYC,
        pendingReports,
      },
      recentCampaigns,
      recentUsers,
    })
  }

  /**
   * List all users with filters (admin only)
   */
  public async listUsers({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)
    const search = request.input('search', '')
    const status = request.input('status', '') // active, banned, deleted
    const role = request.input('role', '')
    const kycStatus = request.input('kyc_status', '')

    let query = User.query()

    if (search) {
      query.where((builder) => {
        builder.where('email', 'like', `%${search}%`)
          .orWhere('firstName', 'like', `%${search}%`)
          .orWhere('lastName', 'like', `%${search}%`)
          .orWhere('phone', 'like', `%${search}%`)
      })
    }

    if (status === 'active') {
      query.where('is_active', true)
    } else if (status === 'banned') {
      query.where('is_active', false)
    } else if (status === 'deleted') {
      query.whereNotNull('deleted_at')
    }

    if (role) {
      query.where('role', role)
    }

    if (kycStatus) {
      query.where('kyc_status', kycStatus)
    }

    const users = await query.paginate(page, limit)
    return response.ok({ users })
  }

  /**
   * Get user details with donations (admin only)
   */
  public async getUser({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    const donations = await user.related('donations').query().preload('campaign')
    const campaigns = await user.related('campaigns').query()
    const kyc = await user.related('kycDocument').query()

    return response.ok({
      user,
      donations,
      campaigns,
      kyc: kyc[0] || null,
    })
  }

  /**
   * Ban a user (admin only)
   */
  public async banUser({ params, request, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    const reason = request.input('reason', 'No reason provided')

    user.isActive = false
    await user.save()

    // TODO: Send notification email to user about ban

    return response.ok({
      message: 'User banned successfully',
      user: { id: user.id, email: user.email, isActive: user.isActive },
      reason,
    })
  }

  /**
   * Unban a user (admin only)
   */
  public async unbanUser({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    user.isActive = true
    await user.save()

    return response.ok({
      message: 'User unbanned successfully',
      user: { id: user.id, email: user.email, isActive: user.isActive },
    })
  }

  /**
   * Soft delete a user (admin only)
   */
  public async deleteUser({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    user.deletedAt = DateTime.now()
    await user.save()

    return response.ok({
      message: 'User deleted successfully',
      user: { id: user.id, email: user.email, deletedAt: user.deletedAt },
    })
  }

  /**
   * Permanently delete a user (admin only)
   */
  public async permanentlyDeleteUser({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    await user.delete()

    return response.ok({
      message: 'User permanently deleted',
      userId: params.id,
    })
  }

  /**
   * Get pending KYC verifications (admin only)
   */
  public async getPendingKYC({ response }: HttpContext) {
    console.log('=== getPendingKYC called ===')
    try {
      const kycDocuments = await KycDocument.query()
        .where('status', 'PENDING')
        .preload('user')

      console.log(`Found ${kycDocuments.length} pending KYC documents`)

      if (kycDocuments.length > 0) {
        kycDocuments.forEach((doc, index) => {
          console.log(`KYC ${index + 1}: ID=${doc.id}, UserID=${doc.userId}, Status=${doc.status}`)
          console.log(`  User: ${doc.user?.email || 'N/A'}`)
        })
      }

      return response.ok({ kycDocuments })
    } catch (error) {
      console.error('Error in getPendingKYC:', error)
      return response.internalServerError({ error: 'Failed to fetch pending KYC' })
    }
  }

  /**
   * Get verified KYC verifications with history (admin only)
   */
  public async getVerifiedKYC({ response }: HttpContext) {
    try {
      const kycDocuments = await KycDocument.query()
        .whereIn('status', ['VERIFIED', 'APPROVED', 'REJECTED'])
        .preload('user')
        .orderBy('reviewedAt', 'desc')

      return response.ok({ kycDocuments })
    } catch (error) {
      console.error('Error in getVerifiedKYC:', error)
      return response.internalServerError({ error: 'Failed to fetch verified KYC' })
    }
  }

  /**
   * Approve KYC verification (admin only)
   */
  public async approveKYC({ params, response }: HttpContext) {
    const kycDocument = await KycDocument.findOrFail(params.id)
    kycDocument.status = 'APPROVED'
    kycDocument.reviewedAt = DateTime.now()
    await kycDocument.save()

    // Update user KYC status
    const user = await kycDocument.related('user').query().firstOrFail()
    user.kycStatus = 'VERIFIED'
    user.kycVerifiedAt = DateTime.now()
    await user.save()

    return response.ok({ kycDocument })
  }

  /**
   * Reject KYC verification (admin only)
   */
  public async rejectKYC({ params, request, response }: HttpContext) {
    const kycDocument = await KycDocument.findOrFail(params.id)
    kycDocument.status = 'REJECTED'
    kycDocument.reviewedAt = DateTime.now()
    kycDocument.rejectionReason = request.input('reason', 'No reason provided')
    await kycDocument.save()

    // Update user KYC status
    const user = await kycDocument.related('user').query().firstOrFail()
    user.kycStatus = 'REJECTED'
    await user.save()

    return response.ok({ kycDocument })
  }

  /**
   * List all campaigns with filters (admin only)
   */
  public async listCampaigns({ request, response }: HttpContext) {
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)
    const search = request.input('search', '')
    const status = request.input('status', '')
    const category = request.input('category', '')

    let query = Campaign.query().preload('creator')

    if (search) {
      query.where((builder) => {
        builder.where('title', 'like', `%${search}%`)
          .orWhere('description', 'like', `%${search}%`)
      })
    }

    if (status) {
      query.where('status', status)
    }

    if (category) {
      query.where('category', category)
    }

    const campaigns = await query.paginate(page, limit)
    return response.ok({ campaigns })
  }

  /**
   * Get campaign details with donations (admin only)
   */
  public async getCampaign({ params, response }: HttpContext) {
    const campaign = await Campaign.query()
      .where('id', params.id)
      .preload('creator')
      .preload('donations', (query) => {
        query.orderBy('createdAt', 'desc').preload('donor')
      })
      .preload('withdrawals')
      .firstOrFail()

    return response.ok({ campaign })
  }

  /**
   * Get donations with donor info - shows phone unless anonymous (admin only)
   */
  public async getDonations({ request, response }: HttpContext) {
    const campaignId = request.input('campaign_id')
    const page = request.input('page', 1)
    const limit = request.input('limit', 50)

    let query = Donation.query().preload('campaign').preload('donor')

    if (campaignId) {
      query.where('campaign_id', campaignId)
    }

    const donations = await query.paginate(page, limit)

    // Format donations to show phone numbers (null if anonymous)
    const formattedDonations = donations.map((d) => ({
      ...d,
      donorPhone: d.isAnonymous ? null : d.donor?.phone,
      donorEmail: d.isAnonymous ? d.anonymousDonorEmail : d.donor?.email,
      donorName: d.isAnonymous ? d.anonymousDonorName : d.donor?.firstName,
    }))

    return response.ok({ donations: formattedDonations })
  }

  /**
   * Ban/suspend a campaign (admin only)
   */
  public async banCampaign({ params, request, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    const reason = request.input('reason', 'No reason provided')

    campaign.status = 'SUSPENDED'
    await campaign.save()

    return response.ok({
      message: 'Campaign banned successfully',
      campaign: { id: campaign.id, title: campaign.title, status: campaign.status },
      reason,
    })
  }

  /**
   * Restore a banned campaign (admin only)
   */
  public async restoreCampaign({ params, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    campaign.status = 'ACTIVE'
    await campaign.save()

    return response.ok({
      message: 'Campaign restored successfully',
      campaign: { id: campaign.id, title: campaign.title, status: campaign.status },
    })
  }

  /**
   * Soft delete a campaign (admin only)
   */
  public async deleteCampaign({ params, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    campaign.deletedAt = DateTime.now()
    await campaign.save()

    return response.ok({
      message: 'Campaign deleted successfully',
      campaign: { id: campaign.id, title: campaign.title, deletedAt: campaign.deletedAt },
    })
  }

  /**
   * Permanently delete a campaign (admin only)
   */
  public async permanentlyDeleteCampaign({ params, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    await campaign.delete()

    return response.ok({
      message: 'Campaign permanently deleted',
      campaignId: params.id,
    })
  }

  /**
   * Update campaign status (admin only)
   */
  public async updateCampaign({ params, request, response }: HttpContext) {
    const campaign = await Campaign.findOrFail(params.id)
    const { status, isFeatured, isVerified } = request.all()

    if (status !== undefined) campaign.status = status
    if (isFeatured !== undefined) campaign.isFeatured = isFeatured
    if (isVerified !== undefined) campaign.isVerified = isVerified

    await campaign.save()
    return response.ok({ campaign })
  }

  /**
   * Get moderation reports (admin only)
   */
  public async getReports({ response }: HttpContext) {
    const reports = await ModerationReport.query()
      .preload('reporter')
      .preload('campaign')
      .orderBy('createdAt', 'desc')
    return response.ok({ reports })
  }

  /**
   * Resolve a moderation report (admin only)
   */
  public async resolveReport({ params, request, response }: HttpContext) {
    const report = await ModerationReport.findOrFail(params.id)
    const resolution = request.input('resolution', 'RESOLVED')
    const adminNote = request.input('admin_note', '')

    report.status = resolution
    report.adminNote = adminNote
    report.resolvedAt = DateTime.now()
    await report.save()

    return response.ok({ report })
  }

  /**
   * Rotation manuelle du mot de passe admin (IA Hugging Face)
   */
  public async rotatePassword({ response }: HttpContext) {
    const result = await AdminPasswordRotationService.manualRotation()

    if (result.rotated && result.tempPassword) {
      return response.ok({
        success: true,
        message: 'Mot de passe roté avec succès',
        tempPassword: result.tempPassword,
        recoveryCode: AdminPasswordRotationService.generateRecoveryCode(),
        validUntil: DateTime.now().plus({ days: 7 }).toFormat('dd/MM/yyyy HH:mm'),
      })
    }

    return response.internalServerError({
      success: false,
      message: result.error || 'Erreur lors de la rotation',
    })
  }

  /**
   * Lister les backups
   */
  public async listBackups({ response }: HttpContext) {
    const backups = await BackupService.listBackups()
    return response.ok({ backups })
  }

  /**
   * Créer un backup manuel
   */
  public async createBackup({ response }: HttpContext) {
    const result = await BackupService.manualBackup()

    if (result.backedUp) {
      return response.ok({
        success: true,
        message: 'Backup créé avec succès',
        file: result.file,
      })
    }

    return response.internalServerError({
      success: false,
      message: result.error || 'Erreur lors du backup',
    })
  }

  /**
   * Restaurer un backup
   */
  public async restoreBackup({ params, response }: HttpContext) {
    const { filename } = params
    const result = await BackupService.restoreBackup(filename)

    if (result.restored) {
      return response.ok({
        success: true,
        message: 'Backup restauré avec succès',
      })
    }

    return response.internalServerError({
      success: false,
      message: result.error || 'Erreur lors de la restauration',
    })
  }

  /**
    * Update user premium status (admin only)
    */
  public async updateUserPremiumStatus({ params, request, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    const { isPremium } = request.all()

    user.isPremium = Boolean(isPremium)
    await user.save()

    return response.ok({
      message: isPremium ? 'User passed to premium' : 'User premium status removed',
      user: { id: user.id, email: user.email, isPremium: user.isPremium },
    })
  }
}
