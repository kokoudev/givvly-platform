// Shared Types for GIVVLY Platform
// These types are used across frontend, backend, and services

export interface User {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  phone: string | null
  countryCode: string | null
  profilePictureUrl: string | null
  role: 'USER' | 'CREATOR' | 'MODERATOR' | 'ADMIN' | 'SUPER_ADMIN'
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
  isActive: boolean
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface Campaign {
  id: string
  creatorId: string
  title: string
  slug: string
  description: string
  category: 'PERSONAL' | 'ASSOCIATION' | 'NGO' | 'PROJECT'
  coverImageUrl: string | null
  imagesUrls: string[] // JSON array stored as string in DB
  videoUrl: string | null
  videoDurationSeconds: number | null
  targetAmount: number
  targetCurrency: 'XOF' | 'EUR' | 'USD'
  currentAmount: number
  objectiveType: 'AMOUNT' | 'DURATION'
  expiresAt: string | null
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'SUSPENDED' | 'CANCELLED'
  isFeatured: boolean
  isVerified: boolean
  donorCount: number
  viewCount: number
  shareCount: number
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

export interface Donation {
  id: string
  campaignId: string
  donorId: string | null
  anonymousDonorName: string | null
  anonymousDonorEmail: string | null
  anonymousDonorPhone: string | null
  amount: number
  currency: 'XOF' | 'EUR' | 'USD'
  isAnonymous: boolean
  donorMessage: string | null
  paymentId: string | null
  paymentMethod: 'STRIPE' | 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'KEY' // etc
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
  publicName: string | null
  showDonor: boolean
  createdAt: string
  updatedAt: string
}

export interface KYCDocument {
  id: string
  userId: string
  idCardFrontUrl: string | null
  idCardBackUrl: string | null
  selfieUrl: string | null
  idCardType: 'PASSPORT' | 'NATIONAL_ID' | 'DRIVER_LICENSE' | null
  idCardNumber: string | null // Encrypted
  fullNameOnDocument: string | null
  dateOfBirth: string | null // Encrypted as DATE
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  submittedAt: string
  reviewedAt: string | null
  reviewedByAdminId: string | null
  rejectionReason: string | null
  createdAt: string
  updatedAt: string
}

// Payment Provider types
export interface PaymentProvider {
  id: string
  name: string // STRIPE, PAYPAL, PAYDUNYA, etc
  providerType: 'STRIPE' | 'MOBILE_MONEY' | 'LOCAL_GATEWAY'
  isActive: boolean
  isTestMode: boolean
  supportedCurrencies: ('XOF' | 'EUR' | 'USD')[]
  feesPercentage: number
  feesFixed: number
  configJson: Record<string, any> | null
  createdAt: string
  updatedAt: string
}

// API Key Log types
export interface ApiKeyLog {
  id: string
  agentName: 'PAYMENT_AGENT' | 'CLOUDFLARE_AGENT' | 'LLM_AGENT'
  serviceName: 'STRIPE' | 'CLOUDFLARE' | 'SENDGRID' | etc
  apiKeyPrefix: string | null
  apiKeyHash: string
  environment: 'TEST' | 'PRODUCTION'
  purpose: string | null
  isActive: boolean
  lastUsedAt: string | null
  createdAt: string
  expiresAt: string | null
}

// Notification types
export interface Notification {
  id: string
  userId: string
  type: 'DONATION_RECEIVED' | 'CAMPAIGN_COMPLETED' | 'KYC_APPROVED' | 'WITHDRAWAL_PROCESSED' | etc
  title: string
  message: string | null
  relatedCampaignId: string | null
  relatedDonationId: string | null
  isRead: boolean
  readAt: string | null
  createdAt: string
}

// Withdrawal types
export interface Withdrawal {
  id: string
  campaignId: string
  creatorId: string
  amount: number
  currency: 'XOF' | 'EUR' | 'USD'
  withdrawalMethod: 'BANK_TRANSFER' | 'MOBILE_MONEY' | 'WALLET'
  bankAccountNumber: string | null // Encrypted
  bankCode: string | null
  bankName: string | null
  mobileMoneyNumber: string | null // Encrypted
  status: 'PENDING' | 'APPROVED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  adminNotes: string | null
  processedByAdminId: string | null
  requestedAt: string
  processedAt: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
}