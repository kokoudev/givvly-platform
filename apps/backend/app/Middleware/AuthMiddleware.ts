import { HttpContext } from '@adonisjs/core/http'
import { AuthenticationException } from '@adonisjs/auth'

export default class AuthMiddleware {
  /**
   * Handle authenticated requests with JWT token validation
   */
  async handle({ auth, response, request }: HttpContext, next: () => Promise<void>) {
    try {
      // Get Authorization header
      const authHeader = request.header('Authorization')
      
      if (!authHeader) {
        throw new AuthenticationException('Missing authorization header')
      }

      // Verify Bearer token format
      if (!authHeader.startsWith('Bearer ')) {
        throw new AuthenticationException('Invalid authorization format')
      }

      const token = authHeader.substring(7)
      
      // Authenticate with token
      await auth.use('api').authenticate(token)

      // Attach user to context
      request.user = auth.user

      // Continue to next middleware
      await next()
    } catch (error) {
      return response.unauthorized({
        message: 'Authentication failed',
        error: error.message,
      })
    }
  }
}
