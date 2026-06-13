import { HttpContext } from '@adonisjs/core/http'
import redis from '@adonisjs/redis/services/main'

const memoryStore = new Map<string, { count: number, resetAt: number }>()

export default class RateLimiterMiddleware {
  async handle({ request, response }: HttpContext, next: () => Promise<void>, options?: { max?: number; window?: number }) {
    let max = options?.max || 60 // Max requests
    let window = options?.window || 60 // Time window in seconds

    const url = request.url()
    if (url.includes('/register')) {
      max = 3
      window = 3600 // 1 hour
    } else if (url.includes('/login')) {
      max = 5
      window = 900 // 15 minutes
    }

    const ip = request.ip()
    const key = `rate-limit:${ip}:${url.includes('/register') ? 'register' : url.includes('/login') ? 'login' : 'global'}`

    try {
      let count = 1
      try {
        count = await redis.incr(key)
        if (count === 1) {
          await redis.expire(key, window)
        }
      } catch (redisError) {
        // In-memory fallback if Redis is down
        const now = Date.now()
        const record = memoryStore.get(key)
        if (!record || record.resetAt < now) {
          memoryStore.set(key, { count: 1, resetAt: now + window * 1000 })
          count = 1
        } else {
          record.count++
          count = record.count
        }
        
        // Cleanup memory store occasionally
        if (memoryStore.size > 10000) memoryStore.clear()
      }

      response.header('X-RateLimit-Limit', max.toString())
      response.header('X-RateLimit-Remaining', Math.max(0, max - count).toString())
      response.header('X-RateLimit-Reset', ((Date.now() + window * 1000) / 1000).toString())

      if (count > max) {
        return response.tooManyRequests({
          message: `Limite de requêtes atteinte. Maximum ${max} requêtes par ${window} secondes pour cette action.`,
          retryAfter: window,
        })
      }
    } catch (error) {
      console.error('Rate limiter error:', error)
    }

    await next()
  }
}
