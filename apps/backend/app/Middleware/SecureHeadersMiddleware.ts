import { HttpContext } from '@adonisjs/core/http'

export default class SecureHeadersMiddleware {
  /**
   * Apply security headers to all responses
   */
  async handle({ response }: HttpContext, next: () => Promise<void>) {
    // Prevent clickjacking attacks
    response.header('X-Frame-Options', 'DENY')

    // Prevent MIME type sniffing
    response.header('X-Content-Type-Options', 'nosniff')

    // Enable XSS protection in older browsers
    response.header('X-XSS-Protection', '1; mode=block')

    // Enforce HTTPS
    response.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')

    // Referrer policy
    response.header('Referrer-Policy', 'strict-origin-when-cross-origin')

    // Permissions policy (formerly Feature-Policy)
    response.header(
      'Permissions-Policy',
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()'
    )

    // Content Security Policy
    const csp =
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://apis.google.com; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com; " +
      "img-src 'self' data: https: blob:; " +
      "connect-src 'self' https: wss:; " +
      "frame-ancestors 'none'; " +
      "object-src 'none'; " +
      "base-uri 'self'; " +
      "form-action 'self'"

    response.header('Content-Security-Policy', csp)

    await next()
  }
}
