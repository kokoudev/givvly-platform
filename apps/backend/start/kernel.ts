export const middleware = {
  /**
   * Auth middleware
   */
  auth: () => import('../app/Middleware/AuthMiddleware.js'),

  /**
   * Admin middleware
   */
  admin: () => import('../app/Middleware/AdminMiddleware.js'),

  /**
   * Guest middleware
   */
  guest: () => import('../app/Middleware/GuestMiddleware.js'),

  /**
   * Rate limiter middleware
   */
  rateLimiter: () => import('../app/Middleware/RateLimiterMiddleware.js'),

  /**
   * Request logger middleware
   */
  logger: () => import('../app/Middleware/LoggerMiddleware.js'),
}