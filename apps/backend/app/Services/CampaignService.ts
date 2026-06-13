import Campaign from '#models/Campaign'
import { DateTime } from 'luxon'

export default class CampaignService {
  /**
   * Check and close campaigns that have reached their goals
   * This should be run periodically (e.g., via a scheduled task)
   */
  static async checkAndCloseCampaigns() {
    const now = DateTime.now()

    // Find active campaigns that should be closed
    const campaignsToClose = await Campaign.query()
      .where('status', 'ACTIVE')
      .where((query) => {
        // Close if expired (time limit reached)
        query.where('expires_at', '<', now.toSQL())
          // OR close if target amount reached
          .orWhere((subQuery) => {
            subQuery
              .where('current_amount', '>=', 'target_amount')
              .where('target_amount', '>', 0)
          })
      })

    for (const campaign of campaignsToClose) {
      campaign.status = 'CLOSED'
      campaign.closedAt = now
      await campaign.save()
    }

    return {
      closedCount: campaignsToClose.length,
      campaigns: campaignsToClose
    }
  }

  /**
   * Get campaigns visible to visitors (excluding those closed for more than 3 days)
   */
  static async getVisibleCampaigns() {
    const threeDaysAgo = DateTime.now().minus({ days: 3 })

    return Campaign.query()
      .where((query) => {
        // Show active campaigns
        query.where('status', 'ACTIVE')
          // OR show campaigns closed less than 3 days ago
          .orWhere((subQuery) => {
            subQuery
              .where('status', 'CLOSED')
              .where('closed_at', '>', threeDaysAgo.toSQL())
          })
      })
      .orderBy('created_at', 'desc')
  }

  /**
   * Check if a campaign is eligible for withdrawal
   */
  static isEligibleForWithdrawal(campaign: Campaign): boolean {
    return campaign.status === 'CLOSED' && campaign.closedAt !== null
  }

  /**
   * Get campaigns for a specific creator (including closed ones)
   */
  static async getCreatorCampaigns(creatorId: string) {
    return Campaign.query()
      .where('creator_id', creatorId)
      .orderBy('created_at', 'desc')
  }

  /**
   * Get campaign by ID with withdrawal eligibility check
   */
  static async getCampaignWithWithdrawalStatus(campaignId: string) {
    const campaign = await Campaign.findOrFail(campaignId)
    return {
      campaign,
      isEligibleForWithdrawal: this.isEligibleForWithdrawal(campaign)
    }
  }
}
