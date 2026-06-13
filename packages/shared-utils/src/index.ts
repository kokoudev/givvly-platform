// Shared Utilities for GIVVLY Platform
// These utilities are used across frontend, backend, and services

/**
 * Format currency amount for display
 * @param amount - The amount to format
 * @param currency - The currency code (XOF, EUR, USD)
 * @param locale - The locale for formatting (defaults to user's locale)
 * @returns Formatted currency string
 */
export function formatCurrency(
  amount: number,
  currency: 'XOF' | 'EUR' | 'USD',
  locale: string = 'fr-FR'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Generate a slug from a title
 * @param title - The title to convert to slug
 * @returns URL-friendly slug
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

/**
 * Validate email format
 * @param email - Email address to validate
 * @returns True if valid email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Calculate days between two dates
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Number of days between dates
 */
export function daysBetween(startDate: Date, endDate: Date): number {
  const timeDiff = endDate.getTime() - startDate.getTime()
  return Math.ceil(timeDiff / (1000 * 3600 * 24))
}

/**
 * Format date for display
 * @param date - Date to format
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted date string
 */
export function formatDate(
  date: Date,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }
): string {
  return new Intl.DateTimeFormat(undefined, options).format(date)
}

/**
 * Truncate text to specified length with ellipsis
 * @param text - Text to truncate
 * @param length - Maximum length
 * @returns Truncated text with ellipsis if needed
 */
export function truncateText(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length > 3 ? length - 3 : 0) + '...'
}

/**
 * Generate random string for temporary tokens
 * @param length - Length of random string
 * @returns Random alphanumeric string
 */
export function generateRandomString(length: number = 16): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length))
  }
  return result
}

/**
 * Convert file size to human readable format
 * @param bytes - File size in bytes
 * @returns Human readable file size (e.g., "2.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

/**
 * Debounce function helper
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout

  return function executedFunction(...args: Parameters<T>) {
    clearTimeout(timeout)
    timeout = setTimeout(() => func.apply(this, args), wait)
  }
}

/**
 * Deep clone object
 * @param obj - Object to clone
 * @returns Deep copy of object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T
}

/**
 * Check if user has permission to perform action
 * @param userRole - Role of the user
 * @param requiredRole - Minimum required role
 * @returns True if user has sufficient permission
 */
export function hasPermission(
  userRole: 'USER' | 'CREATOR' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN',
  requiredRole: 'USER' | 'CREATOR' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN'
): boolean {
  const roleHierarchy: Record<string, number> = {
    USER: 0,
    CREATOR: 1,
    MODERATOR: 2,
    ADMIN: 3,
    SUPER_ADMIN: 4,
  }

  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

/**
 * Validate campaign data
 * @param campaign - Campaign data to validate
 * @returns Array of validation errors (empty if valid)
 */
export function validateCampaign(campaign: Partial<Campaign>): string[] {
  const errors: string[] = []

  if (!campaign.title || campaign.title.length < 10) {
    errors.push('Title must be at least 10 characters long')
  }

  if (!campaign.description) {
    errors.push('Description is required')
  }

  if (campaign.targetAmount && campaign.targetAmount <= 0) {
    errors.push('Target amount must be greater than 0')
  }

  if (campaign.targetCurrency && !['XOF', 'EUR', 'USD'].includes(campaign.targetCurrency)) {
    errors.push('Invalid currency')
  }

  if (campaign.objectiveType && !['AMOUNT', 'DURATION'].includes(campaign.objectiveType)) {
    errors.push('Invalid objective type')
  }

  return errors
}