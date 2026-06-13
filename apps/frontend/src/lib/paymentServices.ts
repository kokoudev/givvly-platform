/**
 * Payment Services Client
 * Handles GeniusPay and MoneyFusion API integration
 * IMPORTANT: Private keys are NEVER stored or used on client-side
 * All sensitive operations must go through backend proxy
 */

import axios, { AxiosInstance } from 'axios'

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333/api'

// ============================================================================
// PAYMENT SERVICE (GeniusPay) - For receiving payments
// ============================================================================

export interface PaymentInitRequest {
  amount: number
  description?: string
  paymentMethod?: 'wave' | 'orange_money' | 'mtn_money' | 'pawapay' | 'paystack' | 'card'
  customer?: {
    name?: string
    email?: string
    phone?: string
    country?: string
  }
  metadata?: Record<string, any>
}

export interface PaymentResponse {
  success: boolean
  data: {
    id: number
    reference: string
    amount: number
    currency: string
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'expired'
    payment_url?: string
    checkout_url?: string
    fees?: number
    net_amount?: number
    metadata?: Record<string, any>
  }
  error?: {
    code: string
    message: string
  }
}

export interface PaymentStatusResponse {
  success: boolean
  data: {
    id: number
    reference: string
    amount: number
    currency: string
    status: string
    payment_method?: string
    customer_name?: string
    customer_email?: string
    metadata?: Record<string, any>
    completed_at?: string
  }
}

// ============================================================================
// PAYOUT SERVICE (MoneyFusion) - For withdrawals
// ============================================================================

export interface WithdrawalRequest {
  countryCode: string
  phone: string
  amount: number
  withdrawMode: string
  isAnonymous?: boolean
  firstName?: string
  lastName?: string
  email?: string
}

export interface WithdrawalResponse {
  success: boolean
  data: {
    tokenPay: string
    reference?: string
    status: string
    amount: number
    message: string
    estimatedDelay?: string
  }
  error?: {
    message: string
  }
}

export interface WithdrawalStatusResponse {
  success: boolean
  data: {
    tokenPay: string
    status: 'pending' | 'completed' | 'failed' | 'cancelled'
    amount: number
    phone: string
    method: string
    createdAt: string
    completedAt?: string
  }
}

// ============================================================================
// SUBSCRIPTION SERVICE
// ============================================================================

export interface SubscriptionRequest {
  customer: {
    phone: string
    name?: string
  }
  planName: string
  amount: number
  billingCycle: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  trialDays?: number
  metadata?: Record<string, any>
}

export interface SubscriptionResponse {
  success: boolean
  data: {
    id: string
    customer: {
      phone: string
      name?: string
    }
    planName: string
    amount: number
    currency: string
    billingCycle: string
    status: string
    nextBillingDate?: string
    createdAt: string
  }
}

// ============================================================================
// PAYMENT SERVICE CLIENT
// ============================================================================

class PaymentServiceClient {
  private apiClient: AxiosInstance

  constructor() {
    this.apiClient = axios.create({
      baseURL: BACKEND_URL,
      timeout: 30000, // MODE TEST: 30s (Production: 10000)
    })

    // Add auth token if available
    this.apiClient.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })
  }

  /**
   * Initiate a payment (GeniusPay)
   * Redirects to payment provider URL
   */
  async initiatePayment(
    request: PaymentInitRequest,
  ): Promise<PaymentResponse> {
    try {
      const response = await this.apiClient.post<PaymentResponse>(
        '/payments/initiate',
        request,
      )

      if (response.data.success && response.data.data.checkout_url) {
        // Redirect to payment page
        window.location.href = response.data.data.checkout_url
      } else if (response.data.success && response.data.data.payment_url) {
        window.location.href = response.data.data.payment_url
      }

      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Check payment status
   */
  async getPaymentStatus(reference: string): Promise<PaymentStatusResponse> {
    try {
      const response = await this.apiClient.get<PaymentStatusResponse>(
        `/payments/${reference}/status`,
      )
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * List payments (for user dashboard)
   */
  async listPayments(filters?: {
    status?: string
    from?: string
    to?: string
  }) {
    try {
      const response = await this.apiClient.get('/payments', { params: filters })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Get account balance
   */
  async getAccountBalance() {
    try {
      const response = await this.apiClient.get('/account/balance')
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  private handleError(error: any) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        'Payment service error'
      return new Error(message)
    }
    return error
  }
}

// ============================================================================
// PAYOUT SERVICE CLIENT
// ============================================================================

class PayoutServiceClient {
  private apiClient: AxiosInstance

  constructor() {
    this.apiClient = axios.create({
      baseURL: BACKEND_URL,
      timeout: 30000, // MODE TEST: 30s (Production: 10000)
    })

    this.apiClient.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })
  }

  /**
   * Request a withdrawal
   */
  async requestWithdrawal(request: WithdrawalRequest): Promise<WithdrawalResponse> {
    try {
      const response = await this.apiClient.post<WithdrawalResponse>(
        '/withdrawals/initiate',
        request,
      )
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Get withdrawal status
   */
  async getWithdrawalStatus(tokenPay: string): Promise<WithdrawalStatusResponse> {
    try {
      const response = await this.apiClient.get<WithdrawalStatusResponse>(
        `/withdrawals/${tokenPay}/status`,
      )
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * List user withdrawals
   */
  async listWithdrawals(filters?: {
    status?: string
    from?: string
    to?: string
  }) {
    try {
      const response = await this.apiClient.get('/withdrawals', { params: filters })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Get estimated withdrawal delay
   */
  async getWithdrawalDelay(isPremium: boolean): Promise<{
    days: number
    label: string
  }> {
    return {
      days: isPremium ? 1 : Math.floor(Math.random() * 2) + 2, // 1 day (premium) or 2-3 days
      label: isPremium ? '1 jour' : '2 à 3 jours',
    }
  }

  private handleError(error: any) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        'Withdrawal service error'
      return new Error(message)
    }
    return error
  }
}

// ============================================================================
// SUBSCRIPTION SERVICE CLIENT
// ============================================================================

class SubscriptionServiceClient {
  private apiClient: AxiosInstance

  constructor() {
    this.apiClient = axios.create({
      baseURL: BACKEND_URL,
      timeout: 30000, // MODE TEST: 30s (Production: 10000)
    })

    this.apiClient.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })
  }

  /**
   * Create a subscription
   */
  async createSubscription(request: SubscriptionRequest): Promise<SubscriptionResponse> {
    try {
      const response = await this.apiClient.post<SubscriptionResponse>(
        '/subscriptions',
        request,
      )
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Get subscription status
   */
  async getSubscriptionStatus(subscriptionId: string) {
    try {
      const response = await this.apiClient.get(`/subscriptions/${subscriptionId}/status`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * List subscriptions
   */
  async listSubscriptions(filters?: { status?: string }) {
    try {
      const response = await this.apiClient.get('/subscriptions', { params: filters })
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(
    subscriptionId: string,
    cancelImmediately: boolean = false,
  ) {
    try {
      const response = await this.apiClient.post(
        `/subscriptions/${subscriptionId}/cancel`,
        {
          cancelImmediately,
        },
      )
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  }

  private handleError(error: any) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        'Subscription service error'
      return new Error(message)
    }
    return error
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const paymentService = new PaymentServiceClient()
export const payoutService = new PayoutServiceClient()
export const subscriptionService = new SubscriptionServiceClient()
