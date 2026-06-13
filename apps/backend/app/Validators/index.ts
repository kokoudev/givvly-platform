import { z } from 'zod'

/**
 * Validation schemas for GIVVLY API
 * All input must be validated against these schemas
 */

// ============================================
// AUTH SCHEMAS
// ============================================

export const RegisterSchema = z.object({
  email: z.string().email('Email invalide').toLowerCase().trim(),
  password: z.string().min(8, 'Minimum 8 caractères').max(128),
  firstName: z.string().min(2).max(50).trim(),
  lastName: z.string().min(2).max(50).trim(),
  phoneNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Numéro invalide'),
  acceptTerms: z.boolean().refine(val => val === true, 'Termes d\'utilisation requis'),
})

export const LoginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1, 'Mot de passe requis'),
  rememberMe: z.boolean().optional().default(false),
})

export const ResetPasswordSchema = z.object({
  token: z.string().min(20),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})

// ============================================
// CAMPAIGN SCHEMAS
// ============================================

export const CreateCampaignSchema = z.object({
  title: z.string()
    .min(5, 'Minimum 5 caractères')
    .max(200, 'Maximum 200 caractères')
    .trim(),
  
  description: z.string()
    .min(50, 'Description minimum 50 caractères')
    .max(5000, 'Description maximum 5000 caractères')
    .trim(),
  
  category: z.enum(['PERSONAL', 'ASSOCIATION', 'NGO', 'PROJECT'], {
    errorMap: () => ({ message: 'Catégorie invalide' }),
  }),
  
  targetAmount: z.number()
    .positive('Montant doit être positif')
    .max(1000000, 'Montant maximum 1,000,000'),
  
  currency: z.enum(['XOF', 'USD', 'EUR', 'GHS', 'UGX', 'KES'], {
    errorMap: () => ({ message: 'Devise invalide' }),
  }),
  
  endDate: z.string().datetime('Date invalide')
    .refine(date => new Date(date) > new Date(), 'La date doit être dans le futur'),
  
  imageUrl: z.string().url('URL invalide').optional(),
  
  tags: z.array(z.string().max(50)).max(10).optional(),
})

export const UpdateCampaignSchema = CreateCampaignSchema.partial()

// ============================================
// DONATION SCHEMAS
// ============================================

export const DonateSchema = z.object({
  campaignId: z.number().positive(),
  
  amount: z.number()
    .positive('Montant doit être positif')
    .max(100000, 'Montant maximum 100,000'),
  
  donorName: z.string().min(2).max(100).trim().optional(),
  
  donorEmail: z.string().email().optional(),
  
  message: z.string().max(500).trim().optional(),
  
  isAnonymous: z.boolean().optional().default(false),
  
  paymentMethod: z.enum(['WAVE', 'ORANGE_MONEY', 'MTN', 'STRIPE', 'PAYPAL'], {
    errorMap: () => ({ message: 'Méthode de paiement invalide' }),
  }),
})

// ============================================
// KYC SCHEMAS
// ============================================

export const KYCSchema = z.object({
  firstName: z.string().min(2).max(50).trim(),
  
  lastName: z.string().min(2).max(50).trim(),
  
  dateOfBirth: z.string().datetime(),
  
  documentType: z.enum(['PASSPORT', 'ID_CARD', 'DRIVER_LICENSE', 'VOTER_ID']),
  
  documentNumber: z.string().min(5).max(50).trim(),
  
  country: z.string().length(2, 'Code pays invalide (ISO 3166-1 alpha-2)'),
  
  address: z.string().min(10).max(200).trim(),
  
  city: z.string().min(2).max(100).trim(),
  
  documentImageUrl: z.string().url('URL invalide'),
  
  selfieImageUrl: z.string().url('URL invalide'),
})

// ============================================
// PAYMENT PROVIDER SCHEMAS
// ============================================

export const PaymentProviderSchema = z.object({
  provider: z.enum(['GENIUSPAY', 'MONEYFUSION', 'STRIPE', 'PAYPAL']),
  
  apiKey: z.string().min(10).max(500),
  
  apiSecret: z.string().min(10).max(500),
  
  webhookSecret: z.string().min(10).max(500),
  
  isActive: z.boolean().optional().default(false),
})

// ============================================
// QUERY SCHEMAS
// ============================================

export const PaginationSchema = z.object({
  page: z.coerce.number().positive().optional().default(1),
  limit: z.coerce.number()
    .positive()
    .max(100, 'Limite maximum 100')
    .optional()
    .default(20),
})

export const CampaignFilterSchema = PaginationSchema.extend({
  category: z.enum(['PERSONAL', 'ASSOCIATION', 'NGO', 'PROJECT']).optional(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'FAILED', 'CANCELLED']).optional(),
  sortBy: z.enum(['CREATED_AT', 'TARGET_AMOUNT', 'RAISED_AMOUNT']).optional(),
  search: z.string().max(100).optional(),
})

// ============================================
// HELPER FUNCTIONS
// ============================================

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data)
}

export function validateInputSafe<T>(schema: z.ZodSchema<T>, data: unknown) {
  return schema.safeParse(data)
}

export type RegisterType = z.infer<typeof RegisterSchema>
export type LoginType = z.infer<typeof LoginSchema>
export type CreateCampaignType = z.infer<typeof CreateCampaignSchema>
export type DonateType = z.infer<typeof DonateSchema>
export type KYCType = z.infer<typeof KYCSchema>
