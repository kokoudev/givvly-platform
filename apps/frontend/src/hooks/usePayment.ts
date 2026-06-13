/**
 * Payment Hooks - React hooks for payment functionality
 */

import { useState, useCallback } from 'react'
import {
  paymentService,
  payoutService,
  subscriptionService,
  PaymentInitRequest,
  PaymentResponse,
  PaymentStatusResponse,
  WithdrawalRequest,
  WithdrawalResponse,
  WithdrawalStatusResponse,
  SubscriptionRequest,
  SubscriptionResponse,
} from '../lib/paymentServices'

// ============================================================================
// PAYMENT HOOK
// ============================================================================

export interface UsePaymentState {
  loading: boolean
  error: string | null
  success: boolean
  reference: string | null
  paymentData: PaymentResponse['data'] | null
}

export const usePayment = () => {
  const [state, setState] = useState<UsePaymentState>({
    loading: false,
    error: null,
    success: false,
    reference: null,
    paymentData: null,
  })

  const initiatePayment = useCallback(async (request: PaymentInitRequest) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await paymentService.initiatePayment(request)
      if (response.success) {
        setState((prev) => ({
          ...prev,
          success: true,
          reference: response.data.reference,
          paymentData: response.data,
        }))
        return response.data
      } else {
        throw new Error(response.error?.message || 'Payment initiation failed')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Payment error'
      setState((prev) => ({ ...prev, error: errorMessage }))
      throw error
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  const checkPaymentStatus = useCallback(async (reference: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await paymentService.getPaymentStatus(reference)
      if (response.success) {
        setState((prev) => ({
          ...prev,
          paymentData: response.data,
          success: response.data.status === 'completed',
        }))
        return response.data
      } else {
        throw new Error('Failed to check payment status')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Status check error'
      setState((prev) => ({ ...prev, error: errorMessage }))
      throw error
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  const reset = useCallback(() => {
    setState({
      loading: false,
      error: null,
      success: false,
      reference: null,
      paymentData: null,
    })
  }, [])

  return { ...state, initiatePayment, checkPaymentStatus, reset }
}

// ============================================================================
// WITHDRAWAL HOOK
// ============================================================================

export interface UseWithdrawalState {
  loading: boolean
  error: string | null
  success: boolean
  tokenPay: string | null
  withdrawalData: WithdrawalResponse['data'] | null
  statusData: WithdrawalStatusResponse['data'] | null
  estimatedDelay: string | null
}

export const useWithdrawal = () => {
  const [state, setState] = useState<UseWithdrawalState>({
    loading: false,
    error: null,
    success: false,
    tokenPay: null,
    withdrawalData: null,
    statusData: null,
    estimatedDelay: null,
  })

  const requestWithdrawal = useCallback(async (request: WithdrawalRequest) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await payoutService.requestWithdrawal(request)
      if (response.success) {
        const delay = await payoutService.getWithdrawalDelay(request.email !== undefined)
        setState((prev) => ({
          ...prev,
          success: true,
          tokenPay: response.data.tokenPay,
          withdrawalData: response.data,
          estimatedDelay: delay.label,
        }))
        return response.data
      } else {
        throw new Error(response.error?.message || 'Withdrawal request failed')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Withdrawal error'
      setState((prev) => ({ ...prev, error: errorMessage }))
      throw error
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  const checkWithdrawalStatus = useCallback(async (tokenPay: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await payoutService.getWithdrawalStatus(tokenPay)
      if (response.success) {
        setState((prev) => ({
          ...prev,
          statusData: response.data,
          success: response.data.status === 'completed',
        }))
        return response.data
      } else {
        throw new Error('Failed to check withdrawal status')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Status check error'
      setState((prev) => ({ ...prev, error: errorMessage }))
      throw error
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  const reset = useCallback(() => {
    setState({
      loading: false,
      error: null,
      success: false,
      tokenPay: null,
      withdrawalData: null,
      statusData: null,
      estimatedDelay: null,
    })
  }, [])

  return {
    ...state,
    requestWithdrawal,
    checkWithdrawalStatus,
    reset,
  }
}

// ============================================================================
// SUBSCRIPTION HOOK
// ============================================================================

export interface UseSubscriptionState {
  loading: boolean
  error: string | null
  success: boolean
  subscription: SubscriptionResponse['data'] | null
  subscriptionStatus: any | null
}

export const useSubscription = () => {
  const [state, setState] = useState<UseSubscriptionState>({
    loading: false,
    error: null,
    success: false,
    subscription: null,
    subscriptionStatus: null,
  })

  const createSubscription = useCallback(async (request: SubscriptionRequest) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await subscriptionService.createSubscription(request)
      if (response.success) {
        setState((prev) => ({
          ...prev,
          success: true,
          subscription: response.data,
        }))
        return response.data
      } else {
        throw new Error('Subscription creation failed')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Subscription error'
      setState((prev) => ({ ...prev, error: errorMessage }))
      throw error
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  const getSubscriptionStatus = useCallback(async (subscriptionId: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await subscriptionService.getSubscriptionStatus(subscriptionId)
      if (response.success) {
        setState((prev) => ({
          ...prev,
          subscriptionStatus: response.data,
        }))
        return response.data
      } else {
        throw new Error('Failed to check subscription status')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Status check error'
      setState((prev) => ({ ...prev, error: errorMessage }))
      throw error
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  const cancelSubscription = useCallback(
    async (subscriptionId: string, cancelImmediately: boolean = false) => {
      setState((prev) => ({ ...prev, loading: true, error: null }))
      try {
        const response = await subscriptionService.cancelSubscription(
          subscriptionId,
          cancelImmediately,
        )
        if (response.success) {
          setState((prev) => ({
            ...prev,
            subscription: null,
            success: true,
          }))
          return response
        } else {
          throw new Error('Failed to cancel subscription')
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Cancellation error'
        setState((prev) => ({ ...prev, error: errorMessage }))
        throw error
      } finally {
        setState((prev) => ({ ...prev, loading: false }))
      }
    },
    [],
  )

  const reset = useCallback(() => {
    setState({
      loading: false,
      error: null,
      success: false,
      subscription: null,
      subscriptionStatus: null,
    })
  }, [])

  return {
    ...state,
    createSubscription,
    getSubscriptionStatus,
    cancelSubscription,
    reset,
  }
}
