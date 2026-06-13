/**
 * Backend Payment API Integration Guide
 * 
 * This guide explains how to set up the backend to handle payment API calls
 * from the frontend via proxy endpoints.
 * 
 * CRITICAL: Private API keys must NEVER be exposed to frontend
 */

// ============================================================================
// ENVIRONMENT VARIABLES (.env)
// ============================================================================

/*
GENIUSPAY_PUBLIC_KEY=pk_live_YOUR_GENIUSPAY_PUBLIC_KEY
GENIUSPAY_PRIVATE_KEY=sk_live_YOUR_GENIUSPAY_SECRET_KEY

MONEYFUSION_API_KEY=moneyfusion_v1_YOUR_MONEYFUSION_API_KEY

WEBHOOK_SECRET_GENIUSPAY=whsec_live_xxx
WEBHOOK_SECRET_MONEYFUSION=whsec_xxx

NODE_ENV=production
API_URL=http://localhost:3333/api
FRONTEND_URL=http://localhost:5173
*/

// ============================================================================
// PAYMENT ROUTES (AdonisJS example)
// ============================================================================

import Route from '@adonisjs/core/services/router'

export const routes = () => {
  Route.group(() => {
    // Payment endpoints
    Route.post('payments/initiate', 'PaymentsController.initiate')
    Route.get('payments/:reference/status', 'PaymentsController.status')
    Route.get('payments', 'PaymentsController.list')
    Route.get('account/balance', 'PaymentsController.balance')

    // Withdrawal endpoints
    Route.post('withdrawals/initiate', 'WithdrawalsController.initiate')
    Route.get('withdrawals/:tokenPay/status', 'WithdrawalsController.status')
    Route.get('withdrawals', 'WithdrawalsController.list')

    // Subscription endpoints
    Route.post('subscriptions', 'SubscriptionsController.create')
    Route.get('subscriptions/:id/status', 'SubscriptionsController.status')
    Route.post('subscriptions/:id/cancel', 'SubscriptionsController.cancel')
    Route.get('subscriptions', 'SubscriptionsController.list')
  }).prefix('api').middleware(['auth'])

  // Webhooks (NO auth required - but verify signature!)
  Route.group(() => {
    Route.post('webhooks/geniuspay', 'WebhooksController.geniuspay')
    Route.post('webhooks/moneyfusion', 'WebhooksController.moneyfusion')
  }).prefix('api')
}

// ============================================================================
// PAYMENTS CONTROLLER
// ============================================================================

/*
// app/Controllers/Http/PaymentsController.ts

import { HttpContext } from '@adonisjs/core/http'
import axios from 'axios'
import Donation from '#models/Donation'

export default class PaymentsController {
  // Initiate payment via GeniusPay
  async initiate({ request, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const data = request.only(['amount', 'description', 'paymentMethod', 'customer', 'metadata'])

      // Validate
      if (data.amount < 100) {
        return response.status(400).json({
          success: false,
          error: { message: 'Minimum amount is 100 XOF' }
        })
      }

      // Call GeniusPay API
      const geniusPayResponse = await axios.post(
        'https://pay.genius.ci/api/v1/merchant/payments',
        {
          amount: data.amount,
          currency: 'XOF',
          payment_method: data.paymentMethod,
          description: data.description,
          customer: data.customer,
          metadata: {
            userId: user.id,
            ...data.metadata
          },
          success_url: `${process.env.FRONTEND_URL}/donate/success`,
          error_url: `${process.env.FRONTEND_URL}/donate/error`
        },
        {
          headers: {
            'X-API-Key': process.env.GENIUSPAY_PUBLIC_KEY,
            'X-API-Secret': process.env.GENIUSPAY_PRIVATE_KEY,
            'Content-Type': 'application/json'
          }
        }
      )

      if (geniusPayResponse.data.success) {
        // Save to database
        await Donation.create({
          userId: user.id,
          amount: data.amount,
          reference: geniusPayResponse.data.data.reference,
          status: 'pending',
          paymentMethod: data.paymentMethod,
          metadata: JSON.stringify(data.metadata)
        })

        return response.json({
          success: true,
          data: geniusPayResponse.data.data
        })
      }
    } catch (error) {
      console.error('Payment initiation error:', error)
      return response.status(500).json({
        success: false,
        error: { message: 'Payment initiation failed' }
      })
    }
  }

  // Get payment status
  async status({ params, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const reference = params.reference

      // Verify ownership
      const donation = await Donation.findByOrFail('reference', reference)
      if (donation.userId !== user.id) {
        return response.unauthorized()
      }

      // Call GeniusPay API
      const geniusPayResponse = await axios.get(
        `https://pay.genius.ci/api/v1/merchant/payments/${reference}`,
        {
          headers: {
            'X-API-Key': process.env.GENIUSPAY_PUBLIC_KEY,
            'X-API-Secret': process.env.GENIUSPAY_PRIVATE_KEY
          }
        }
      )

      if (geniusPayResponse.data.success) {
        // Update local status
        donation.status = geniusPayResponse.data.data.status
        await donation.save()

        return response.json({
          success: true,
          data: geniusPayResponse.data.data
        })
      }
    } catch (error) {
      console.error('Status check error:', error)
      return response.status(500).json({
        success: false,
        error: { message: 'Status check failed' }
      })
    }
  }

  // List user payments
  async list({ response, auth, request }: HttpContext) {
    const user = auth.user!
    const filters = request.only(['status', 'from', 'to'])

    const query = Donation.query().where('userId', user.id)

    if (filters.status) {
      query.where('status', filters.status)
    }

    if (filters.from) {
      query.where('createdAt', '>=', filters.from)
    }

    if (filters.to) {
      query.where('createdAt', '<=', filters.to)
    }

    const donations = await query.orderBy('createdAt', 'desc')
    return response.json({ success: true, data: donations })
  }

  // Get account balance (from GeniusPay)
  async balance({ response, auth }: HttpContext) {
    try {
      const geniusPayResponse = await axios.get(
        'https://pay.genius.ci/api/v1/merchant/account/balance',
        {
          headers: {
            'X-API-Key': process.env.GENIUSPAY_PUBLIC_KEY,
            'X-API-Secret': process.env.GENIUSPAY_PRIVATE_KEY
          }
        }
      )

      return response.json({
        success: true,
        data: geniusPayResponse.data.data
      })
    } catch (error) {
      console.error('Balance fetch error:', error)
      return response.status(500).json({
        success: false,
        error: { message: 'Balance fetch failed' }
      })
    }
  }
}
*/

// ============================================================================
// WITHDRAWALS CONTROLLER
// ============================================================================

/*
// app/Controllers/Http/WithdrawalsController.ts

import { HttpContext } from '@adonisjs/core/http'
import axios from 'axios'
import Withdrawal from '#models/Withdrawal'

export default class WithdrawalsController {
  // Request withdrawal via MoneyFusion
  async initiate({ request, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const data = request.only([
        'amount',
        'phone',
        'countryCode',
        'withdrawMode',
        'isAnonymous',
        'firstName',
        'lastName',
        'email'
      ])

      // Check KYC if identified
      if (!data.isAnonymous && !user.kycVerified) {
        return response.status(400).json({
          success: false,
          error: { message: 'KYC verification required for identified withdrawal' }
        })
      }

      // Validate minimum amount
      if (data.amount < 500) {
        return response.status(400).json({
          success: false,
          error: { message: 'Minimum withdrawal is 500 XOF' }
        })
      }

      // Call MoneyFusion API
      const moneyFusionResponse = await axios.post(
        'https://pay.moneyfusion.net/api/v1/withdraw',
        {
          countryCode: data.countryCode,
          phone: data.phone,
          amount: data.amount,
          withdraw_mode: data.withdrawMode,
          webhook_url: `${process.env.API_URL}/webhooks/moneyfusion`
        },
        {
          headers: {
            'moneyfusion-private-key': process.env.MONEYFUSION_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      )

      if (moneyFusionResponse.data.statut) {
        // Save to database
        const withdrawal = await Withdrawal.create({
          userId: user.id,
          amount: data.amount,
          phone: data.phone,
          tokenPay: moneyFusionResponse.data.tokenPay,
          status: 'pending',
          countryCode: data.countryCode,
          withdrawMode: data.withdrawMode,
          isAnonymous: data.isAnonymous,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          isPremium: user.isPremium,
          metadata: JSON.stringify({ initiatedAt: new Date() })
        })

        return response.json({
          success: true,
          data: {
            tokenPay: moneyFusionResponse.data.tokenPay,
            reference: withdrawal.id,
            status: 'pending',
            amount: data.amount,
            message: moneyFusionResponse.data.message,
            estimatedDelay: user.isPremium ? '1 jour' : '2 Ã  3 jours'
          }
        })
      }
    } catch (error) {
      console.error('Withdrawal initiation error:', error)
      return response.status(500).json({
        success: false,
        error: { message: 'Withdrawal request failed' }
      })
    }
  }

  // Get withdrawal status
  async status({ params, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const tokenPay = params.tokenPay

      // Verify ownership
      const withdrawal = await Withdrawal.findByOrFail('tokenPay', tokenPay)
      if (withdrawal.userId !== user.id) {
        return response.unauthorized()
      }

      return response.json({
        success: true,
        data: {
          tokenPay: withdrawal.tokenPay,
          status: withdrawal.status,
          amount: withdrawal.amount,
          phone: withdrawal.phone,
          method: withdrawal.withdrawMode,
          createdAt: withdrawal.createdAt,
          completedAt: withdrawal.completedAt
        }
      })
    } catch (error) {
      console.error('Withdrawal status error:', error)
      return response.status(500).json({
        success: false,
        error: { message: 'Status check failed' }
      })
    }
  }

  // List user withdrawals
  async list({ response, auth, request }: HttpContext) {
    const user = auth.user!
    const filters = request.only(['status', 'from', 'to'])

    const query = Withdrawal.query().where('userId', user.id)

    if (filters.status) {
      query.where('status', filters.status)
    }

    if (filters.from) {
      query.where('createdAt', '>=', filters.from)
    }

    if (filters.to) {
      query.where('createdAt', '<=', filters.to)
    }

    const withdrawals = await query.orderBy('createdAt', 'desc')
    return response.json({ success: true, data: withdrawals })
  }
}
*/

// ============================================================================
// WEBHOOKS CONTROLLER
// ============================================================================

/*
// app/Controllers/Http/WebhooksController.ts

import { HttpContext } from '@adonisjs/core/http'
import crypto from 'crypto'
import Donation from '#models/Donation'
import Withdrawal from '#models/Withdrawal'

export default class WebhooksController {
  // GeniusPay webhook
  async geniuspay({ request, response }: HttpContext) {
    try {
      // Verify signature
      const signature = request.header('X-Webhook-Signature')
      const timestamp = request.header('X-Webhook-Timestamp')
      const payload = request.all()

      const data = timestamp + '.' + JSON.stringify(payload)
      const expectedSignature = crypto
        .createHmac('sha256', process.env.WEBHOOK_SECRET_GENIUSPAY!)
        .update(data)
        .digest('hex')

      if (signature !== expectedSignature) {
        return response.status(401).json({ error: 'Invalid signature' })
      }

      // Check timestamp (5 min protection)
      if (Math.abs(Date.now() - parseInt(timestamp!) * 1000) > 300000) {
        return response.status(400).json({ error: 'Timestamp too old' })
      }

      // Handle events
      const event = request.header('X-Webhook-Event')
      const reference = payload.data.reference

      if (event === 'payment.success') {
        const donation = await Donation.findByOrFail('reference', reference)
        donation.status = 'completed'
        await donation.save()

        // Notify user, update campaign progress, etc.
      } else if (event === 'payment.failed') {
        const donation = await Donation.findByOrFail('reference', reference)
        donation.status = 'failed'
        await donation.save()
      }

      return response.json({ ok: true })
    } catch (error) {
      console.error('GeniusPay webhook error:', error)
      return response.status(500).json({ error: 'Webhook processing failed' })
    }
  }

  // MoneyFusion webhook
  async moneyfusion({ request, response }: HttpContext) {
    try {
      const payload = request.all()
      const event = payload.event
      const tokenPay = payload.tokenPay

      // Process withdrawal
      const withdrawal = await Withdrawal.findByOrFail('tokenPay', tokenPay)

      if (event === 'payout.session.completed') {
        withdrawal.status = 'completed'
        withdrawal.completedAt = new Date()
      } else if (event === 'payout.session.cancelled') {
        withdrawal.status = 'failed'
      }

      await withdrawal.save()

      // Notify user, update balance, etc.

      return response.json({ ok: true })
    } catch (error) {
      console.error('MoneyFusion webhook error:', error)
      return response.status(500).json({ error: 'Webhook processing failed' })
    }
  }
}
*/

// ============================================================================
// DATABASE MODELS
// ============================================================================

/*
// app/Models/Donation.ts
import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Donation extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string

  @column()
  public campaignId: string

  @column()
  public amount: number

  @column()
  public reference: string

  @column()
  public status: 'pending' | 'completed' | 'failed'

  @column()
  public paymentMethod: string

  @column()
  public metadata: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}

// app/Models/Withdrawal.ts
import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Withdrawal extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string

  @column()
  public amount: number

  @column()
  public phone: string

  @column()
  public tokenPay: string

  @column()
  public status: 'pending' | 'completed' | 'failed' | 'cancelled'

  @column()
  public countryCode: string

  @column()
  public withdrawMode: string

  @column()
  public isAnonymous: boolean

  @column()
  public firstName: string

  @column()
  public lastName: string

  @column()
  public email: string

  @column()
  public isPremium: boolean

  @column()
  public metadata: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @column.dateTime()
  public completedAt: DateTime
}
*/

export {}
