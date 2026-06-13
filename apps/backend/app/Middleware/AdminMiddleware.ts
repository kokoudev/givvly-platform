import { HttpContext } from '@adonisjs/core/http'

export default class AdminMiddleware {
  /**
   * Handle request
   */
  async handle({ auth, response }: HttpContext, next: () => Promise<void>) {
    // Check if user is authenticated using API guard (JWT)
    try {
      const user = await auth.use('api').authenticate()

      // Check if user has admin role
      if (!['ADMIN', 'SUPER_ADMIN', 'MODERATOR', 'admin', 'super_admin', 'moderator'].includes(user.role)) {
        return response.forbidden({ message: 'Insufficient permissions' })
      }

      // User is authenticated and has sufficient permissions
      await next()
    } catch (error) {
      return response.unauthorized({ message: 'Unauthorized access' })
    }
  }
}
