import { HttpContext } from '@adonisjs/core/http'
import env from '#start/env'

export default class CorsMiddleware {
  /**
   * Handle CORS for API requests
   */
  async handle({ request, response }: HttpContext, next: () => Promise<void>) {
    const origin = request.header('origin')
    const allowedOrigins = (env.get('ALLOWED_ORIGINS') || 'http://localhost:5173,http://localhost:3002').split(',')

    // Check if origin is allowed
    if (origin && allowedOrigins.includes(origin.trim())) {
      response.header('Access-Control-Allow-Origin', origin)
      response.header('Access-Control-Allow-Credentials', 'true')
    }

    // Preflight requests
    if (request.method() === 'OPTIONS') {
      response.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, HEAD')
      response.header(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Requested-With, Accept, Origin, X-CSRF-Token'
      )
      response.header('Access-Control-Max-Age', '3600')
      response.header('Access-Control-Expose-Headers', 'X-Total-Count, X-Page-Count')

      return response.status(204).send('')
    }

    // Allow credentials
    response.header('Access-Control-Allow-Credentials', 'true')
    response.header(
      'Access-Control-Expose-Headers',
      'Content-Type, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset'
    )

    await next()
  }
}
