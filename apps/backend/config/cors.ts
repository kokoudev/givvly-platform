/**
 * Secure CORS Configuration for GIVVLY
 * Restricts to trusted origins only
 */

const environment = process.env.NODE_ENV || 'development'

// Allowed origins based on environment
const allowedOrigins: Record<string, string[]> = {
  development: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
  ],
  staging: [
    'https://staging.givvly.app',
    'https://admin-staging.givvly.app',
  ],
  production: [
    'https://givvly.app',
    'https://app.givvly.app',
    'https://admin.givvly.app',
    'https://www.givvly.app',
  ],
}

export const corsConfig = {
  origin: allowedOrigins[environment] || allowedOrigins.production,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-CSRF-Token',
    'Accept',
    'Accept-Language',
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page-Number'],
  credentials: true, // Allow cookies
  maxAge: 86400, // 24 hours
}

/**
 * Content Security Policy headers
 */
export const cspHeaders = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'https:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'", 'https:'],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
}

export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
}
