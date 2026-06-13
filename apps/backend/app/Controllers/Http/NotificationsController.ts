import { HttpContext } from '@adonisjs/core/http'
import Notification from '#models/Notification'

export default class NotificationsController {
  /**
   * List notifications for current user
   */
  public async index({ auth, response }: HttpContext) {
    const user = await auth.use('web').authenticate()
    const notifications = await Notification.query()
      .where('userId', user.id)
      .orderBy('createdAt', 'desc')
    return response.ok({ notifications })
  }

  /**
   * Mark notification as read
   */
  public async markAsRead({ params, response }: HttpContext) {
    const notification = await Notification.findOrFail(params.id)
    notification.isRead = true
    notification.readAt = new Date()
    await notification.save()
    return response.ok({ notification })
  }
}
