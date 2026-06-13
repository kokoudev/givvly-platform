import { HttpContext } from '@adonisjs/core/http'

export default class GuestMiddleware {
  /**
   * Handle request
   */
  async handle({ auth, response }: HttpContext, next: () => Promise<void>) {
    // Check if user is NOT authenticated
    try {
      await auth.use('web').authenticate()
      // If we reach here, user is authenticated, so redirect to dashboard
      return response.redirect().toRoute('dashboard')
    } catch (error) {
      // User is not authenticated, continue
      await next()
    }
  }
}
