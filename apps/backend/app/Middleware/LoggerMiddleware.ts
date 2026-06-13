import { HttpContext } from '@adonisjs/core/http'
import Logger from '@adonisjs/logger/logger'

export default class LoggerMiddleware {
  /**
   * Handle request
   */
  async handle({ request, response }: HttpContext, next: () => Promise<void>) {
    // Log the request
    Logger.info(`[${request.method}] ${request.url}`)

    // Continue to next middleware/handler
    await next()

    // Log the response
    Logger.info(`[${request.method}] ${request.url} - ${response.status}`)
  }
}
