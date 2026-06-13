import { HttpContext } from '@adonisjs/core/http'
import Donation from '#models/Donation'

export default class DonationsController {
  /**
   * List donations
   */
  public async index({ response }: HttpContext) {
    const donations = await Donation.query()
      .where('payment_status', 'COMPLETED')
      .orderBy('created_at', 'desc')
    return response.ok({ donations })
  }

  /**
   * Show a specific donation
   */
  public async show({ params, response }: HttpContext) {
    const donation = await Donation.findOrFail(params.id)
    return response.ok({ donation })
  }
}
