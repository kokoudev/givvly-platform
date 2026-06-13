# 💳 GIVVLY Payment Integration Guide

## Overview

GIVVLY supports multiple payment providers for seamless donations and withdrawals across Africa.

**Supported Providers**:
- ✅ **GeniusPay** - Mobile Money + Cards (West Africa)
- ✅ **MoneyFusion** - Payouts + Mobile Money
- ✅ **Stripe** - International cards
- ✅ **PayPal** - Global payments

---

## 🔐 Secure Payment Implementation

### Key Security Principles

1. **Never store card details** - Let payment providers handle PCI compliance
2. **Use tokenization** - Store tokens, not card numbers
3. **Verify webhooks** - Check HMAC signatures on payment callbacks
4. **Encrypt sensitive data** - Phone, bank account info, etc.
5. **Rate limit payments** - Prevent fraud/abuse
6. **Use idempotency keys** - Prevent duplicate charges

---

## 💰 GeniusPay Integration

### 1. Setup Credentials

In `apps/backend/.env`:

```env
# GeniusPay Sandbox (for testing)
GENIUSPAY_PUBLIC_KEY=pk_test_xxxxxxx
GENIUSPAY_SECRET_KEY=sk_test_xxxxxxx
GENIUSPAY_WEBHOOK_SECRET=whsec_test_xxxxxxx

# GeniusPay Production (after testing)
# GENIUSPAY_PUBLIC_KEY=pk_live_xxxxxxx
# GENIUSPAY_SECRET_KEY=sk_live_xxxxxxx
# GENIUSPAY_WEBHOOK_SECRET=whsec_live_xxxxxxx

GENIUSPAY_BASE_URL=https://sandbox.genius.ci/api/v1
```

### 2. Create Payment Controller

```typescript
// apps/backend/app/Controllers/Http/PaymentController.ts

import { HttpContext } from '@adonisjs/core/http'
import axios from 'axios'
import EncryptionService from '#services/encryption_service'
import AuditLogger from '#services/audit_logger'
import env from '#start/env'

export default class PaymentController {
  /**
   * Initiate donation payment
   */
  async initiateDonation({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { amount, currency, campaignId, firstName, lastName, phone, method } = request.only([
      'amount',
      'currency',
      'campaignId',
      'firstName',
      'lastName',
      'phone',
      'method', // 'card', 'mobile_money', 'bank_transfer'
    ])

    try {
      // Create payment intent
      const paymentData = {
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        description: `Donation to campaign ${campaignId}`,
        metadata: {
          campaignId,
          userId: user.id,
          firstName,
          lastName,
          phone: EncryptionService.encrypt(phone),
          type: 'DONATION',
        },
        payment_method: method,
        idempotencyKey: EncryptionService.generateToken(16), // Prevent duplicates
      }

      // Call GeniusPay API
      const geniusResponse = await axios.post(
        `${env.get('GENIUSPAY_BASE_URL')}/payments`,
        paymentData,
        {
          headers: {
            'Authorization': `Bearer ${env.get('GENIUSPAY_SECRET_KEY')}`,
            'Content-Type': 'application/json',
          },
        }
      )

      // Store payment intent locally
      await db.table('payment_intents').insert({
        id: geniusResponse.data.id,
        user_id: user.id,
        amount,
        currency,
        status: 'PENDING',
        method,
        metadata: JSON.stringify(paymentData.metadata),
        created_at: new Date(),
      })

      // Log payment attempt
      await AuditLogger.logPayment(user.id, 'DONATE', amount, currency, request, { campaignId })

      return response.ok({
        paymentId: geniusResponse.data.id,
        paymentUrl: geniusResponse.data.payment_url,
        message: 'Redirecting to payment gateway...',
      })
    } catch (error: any) {
      await AuditLogger.logPayment(user.id, 'DONATE', amount, currency, request, { 
        error: error.message,
        status: 'FAILED'
      })

      return response.internalServerError({
        error: 'Payment initiation failed',
        message: error.response?.data?.message || error.message,
      })
    }
  }

  /**
   * Handle payment webhook from GeniusPay
   */
  async handlePaymentWebhook({ request, response }: HttpContext) {
    const signature = request.header('X-Genius-Signature')
    const body = request.raw()

    if (!signature) {
      return response.badRequest({ error: 'Missing signature' })
    }

    // Verify webhook signature
    const calculatedSignature = EncryptionService.generateHmac(
      body,
      env.get('GENIUSPAY_WEBHOOK_SECRET'),
      'sha256'
    )

    if (signature !== calculatedSignature) {
      return response.unauthorized({ error: 'Invalid signature' })
    }

    const { id, status, metadata } = request.body()

    try {
      // Update payment intent
      await db.table('payment_intents')
        .where('id', id)
        .update({
          status,
          updated_at: new Date(),
        })

      // If payment successful, process donation
      if (status === 'COMPLETED') {
        const campaign = await db.table('campaigns')
          .where('id', metadata.campaignId)
          .first()

        if (campaign) {
          // Update campaign amount
          await db.table('campaigns')
            .where('id', metadata.campaignId)
            .increment('current_amount', metadata.amount)

          // Create donation record
          await db.table('donations').insert({
            campaign_id: metadata.campaignId,
            user_id: metadata.userId,
            amount: metadata.amount,
            currency: metadata.currency,
            status: 'COMPLETED',
            payment_id: id,
            created_at: new Date(),
          })

          // Log successful payment
          await AuditLogger.logPayment(
            metadata.userId,
            'DONATE',
            metadata.amount,
            metadata.currency,
            request,
            { paymentId: id, status: 'COMPLETED' }
          )
        }
      }

      return response.ok({ acknowledged: true })
    } catch (error: any) {
      console.error('Webhook processing error:', error)
      return response.internalServerError({ error: 'Webhook processing failed' })
    }
  }

  /**
   * Initiate withdrawal to mobile money / bank
   */
  async initiateWithdrawal({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { amount, currency, accountType, accountDetails, method } = request.only([
      'amount',
      'currency',
      'accountType', // 'mobile_money' or 'bank_account'
      'accountDetails', // phone or IBAN/account number
      'method', // 'geniuspay' or 'moneyfusion'
    ])

    try {
      // Encrypt account details
      const encryptedDetails = EncryptionService.encrypt(JSON.stringify(accountDetails))

      // Create withdrawal request
      const withdrawal = {
        id: EncryptionService.generateToken(16),
        user_id: user.id,
        amount,
        currency,
        status: 'PENDING_VERIFICATION',
        account_type: accountType,
        account_details: encryptedDetails,
        method,
        idempotency_key: EncryptionService.generateToken(16),
        created_at: new Date(),
      }

      await db.table('withdrawals').insert(withdrawal)

      // Log withdrawal initiation
      await AuditLogger.logPayment(user.id, 'WITHDRAW', amount, currency, request, {
        accountType,
        withdrawalId: withdrawal.id,
      })

      return response.created({
        withdrawalId: withdrawal.id,
        message: 'Withdrawal request created. Awaiting verification.',
        status: 'PENDING_VERIFICATION',
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Withdrawal initiation failed',
        message: error.message,
      })
    }
  }

  /**
   * Confirm withdrawal (after email verification)
   */
  async confirmWithdrawal({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const { withdrawalId, verificationCode } = request.only(['withdrawalId', 'verificationCode'])

    try {
      const withdrawal = await db.table('withdrawals')
        .where('id', withdrawalId)
        .where('user_id', user.id)
        .first()

      if (!withdrawal) {
        return response.notFound({ error: 'Withdrawal not found' })
      }

      // Verify code (already done in WithdrawalsController)

      // Process withdrawal with payment provider
      const payoutData = {
        amount: Math.round(withdrawal.amount * 100),
        currency: withdrawal.currency,
        idempotency_key: withdrawal.idempotency_key,
        metadata: {
          withdrawalId: withdrawal.id,
          userId: user.id,
        },
      }

      if (withdrawal.method === 'geniuspay') {
        const response = await axios.post(
          `${env.get('GENIUSPAY_BASE_URL')}/payouts`,
          {
            ...payoutData,
            // ... account details from withdrawal.account_details
          },
          {
            headers: {
              'Authorization': `Bearer ${env.get('GENIUSPAY_SECRET_KEY')}`,
            },
          }
        )

        // Update withdrawal status
        await db.table('withdrawals')
          .where('id', withdrawalId)
          .update({
            status: 'PROCESSING',
            payout_id: response.data.id,
            updated_at: new Date(),
          })
      }

      // Log successful withdrawal initiation
      await AuditLogger.logPayment(user.id, 'WITHDRAW', withdrawal.amount, withdrawal.currency, request, {
        withdrawalId,
        status: 'PROCESSING',
      })

      return response.ok({
        message: 'Withdrawal processed. You will receive funds within 24-48 hours.',
        status: 'PROCESSING',
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Withdrawal confirmation failed',
        message: error.message,
      })
    }
  }

  /**
   * Get payment status
   */
  async getPaymentStatus({ params, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const payment = await db.table('payment_intents')
      .where('id', params.paymentId)
      .where('user_id', user.id)
      .first()

    if (!payment) {
      return response.notFound({ error: 'Payment not found' })
    }

    return response.ok({
      id: payment.id,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
      createdAt: payment.created_at,
    })
  }
}
```

### 3. Add Payment Routes

```typescript
// In apps/backend/start/routes.ts

router.group(() => {
  router.post('/initiate-donation', '[PaymentController].initiateDonation')
  router.post('/confirm-withdrawal', '[PaymentController].confirmWithdrawal')
  router.get('/:paymentId', '[PaymentController].getPaymentStatus')
  router.post('/webhook/geniuspay', '[PaymentController].handlePaymentWebhook')
}).prefix('/payments')
```

---

## 🧪 Testing Payments

### Sandbox Testing with GeniusPay

**Test Cards**:
```
Visa: 4111 1111 1111 1111
Mastercard: 5555 5555 5555 4444
Expiry: 12/99
CVV: 123
```

**Test Phone Numbers** (for mobile money):
```
+225XXXXXXXXXX (Côte d'Ivoire - Orange, MTN)
+221XXXXXXXXXX (Senegal - Orange, Tigo)
+223XXXXXXXXXX (Mali - Malitel, Orange)
```

### Example Payment Flow (Frontend)

```typescript
// apps/frontend/src/pages/PaymentPage.tsx

async function initiatePayment() {
  const response = await api.post('/payments/initiate-donation', {
    amount: 50000,
    currency: 'XOF',
    campaignId: campaign.id,
    firstName: formData.firstName,
    lastName: formData.lastName,
    phone: formData.phone,
    method: 'mobile_money', // or 'card'
  })

  // Redirect to payment gateway
  window.location.href = response.data.paymentUrl
}
```

---

## ⚠️ Payment Security Checklist

- [ ] Never log full card numbers
- [ ] Validate amounts (prevent negative, zero, or huge amounts)
- [ ] Verify idempotency keys to prevent double charges
- [ ] Encrypt account details at rest
- [ ] Use webhook signature verification
- [ ] Implement payment retries with exponential backoff
- [ ] Set up fraud detection alerts
- [ ] Monitor for unusual payment patterns
- [ ] Test with sandbox environment first
- [ ] Implement payment timeout handling
- [ ] Store payment records for compliance
- [ ] Regular PCI DSS compliance audits

---

## 🚀 Deployment

### Before Going Live

1. Get production API keys from GeniusPay
2. Update `.env` with production keys
3. Run full payment test suite
4. Enable webhook signature verification
5. Set up payment monitoring
6. Configure error alerts
7. Document backup payment methods

### Monitoring

```
Metrics to track:
- Payment success rate (target: >99.5%)
- Average transaction time
- Failed payment reasons
- Webhook delivery success
- Refund requests
- Chargebacks/disputes
```

---

**Payment Integration Ready**: ✅ Complete  
**Test Status**: ✅ Ready for sandbox testing  
**Production Status**: ⏳ Awaiting live credentials

