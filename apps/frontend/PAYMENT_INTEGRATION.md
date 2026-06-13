# Frontend Payment Integration Configuration

## Environment Variables (.env.local)

```bash
# API Configuration
VITE_API_URL=http://localhost:3333/api

# Payment Providers (FRONTEND ONLY - Public keys)
# Private keys should NEVER be in frontend

# GeniusPay - Public key only (for reference)
# VITE_GENIUSPAY_PUBLIC_KEY=pk_live_YOUR_GENIUSPAY_PUBLIC_KEY

# Backend will handle:
# - GeniusPay Private Key: sk_live_YOUR_GENIUSPAY_SECRET_KEY
# - MoneyFusion API Key: moneyfusion_v1_YOUR_MONEYFUSION_API_KEY
# - All webhook secrets and sensitive credentials
```

## Installation

```bash
# Install dependencies
npm install

# Or with pnpm
pnpm install
```

## Components Usage

### 1. Payment Form Component

```tsx
import { PaymentForm } from './components/PaymentForm'

function DonationPage() {
  return (
    <PaymentForm
      campaignId="campaign-123"
      campaignTitle="Aide Ã  l'Ã©cole"
      onSuccess={(reference) => {
        console.log('Payment successful:', reference)
        // Redirect or show confirmation
      }}
      onError={(error) => {
        console.error('Payment error:', error)
      }}
    />
  )
}
```

### 2. Withdrawal Form Component

```tsx
import { WithdrawalForm } from './components/WithdrawalForm'

function ProfilePage() {
  return (
    <WithdrawalForm
      userId="user-123"
      isPremium={true}
      isKYCVerified={true}
      onSuccess={(tokenPay) => {
        console.log('Withdrawal requested:', tokenPay)
      }}
      onError={(error) => {
        console.error('Withdrawal error:', error)
      }}
    />
  )
}
```

### 3. Payment Status Component

```tsx
import { PaymentStatusComponent, PaymentStatus } from './components/PaymentStatus'

function OrderPage() {
  const payment: PaymentStatus = {
    reference: 'MTX-A1B2C3D4E5',
    amount: 15000,
    status: 'completed',
    paymentMethod: 'wave',
    customerName: 'Jean Kouassi',
    createdAt: new Date().toISOString(),
  }

  return (
    <PaymentStatusComponent
      type="payment"
      status={payment}
    />
  )
}
```

### 4. Payment History Component

```tsx
import { PaymentHistory } from './components/PaymentStatus'

function DashboardPage() {
  const payments = [
    {
      reference: 'MTX-001',
      amount: 5000,
      status: 'completed',
      paymentMethod: 'wave',
      customerName: 'Jean',
      createdAt: new Date().toISOString(),
    },
    // ... more payments
  ]

  return (
    <PaymentHistory
      type="payments"
      items={payments}
      loading={false}
    />
  )
}
```

### 5. Using Payment Hooks

```tsx
import { usePayment, useWithdrawal, useSubscription } from './hooks/usePayment'

function CustomPaymentComponent() {
  const payment = usePayment()
  const withdrawal = useWithdrawal()
  const subscription = useSubscription()

  // Payment
  const handlePayment = async () => {
    try {
      await payment.initiatePayment({
        amount: 15000,
        description: 'Donation',
        customer: { phone: '+225701234567' },
      })
    } catch (error) {
      console.error(error)
    }
  }

  // Withdrawal
  const handleWithdrawal = async () => {
    try {
      await withdrawal.requestWithdrawal({
        amount: 50000,
        phone: '+225701234567',
        countryCode: 'ci',
        withdrawMode: 'mtn-ci',
      })
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div>
      <button onClick={handlePayment} disabled={payment.loading}>
        Pay
      </button>
      <button onClick={handleWithdrawal} disabled={withdrawal.loading}>
        Withdraw
      </button>

      {payment.error && <p>{payment.error}</p>}
      {withdrawal.error && <p>{withdrawal.error}</p>}
    </div>
  )
}
```

## API Integration

The frontend communicates with the backend via these endpoints:

### Payment Endpoints (Backend â†’ GeniusPay)
- `POST /api/payments/initiate` - Create payment
- `GET /api/payments/{reference}/status` - Check payment status
- `GET /api/payments` - List payments
- `GET /api/account/balance` - Get account balance

### Withdrawal Endpoints (Backend â†’ MoneyFusion)
- `POST /api/withdrawals/initiate` - Request withdrawal
- `GET /api/withdrawals/{tokenPay}/status` - Check withdrawal status
- `GET /api/withdrawals` - List withdrawals

### Subscription Endpoints (Backend â†’ GeniusPay)
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions/{id}/status` - Check subscription status
- `POST /api/subscriptions/{id}/cancel` - Cancel subscription

## Security Best Practices

âœ… **DO:**
- Store API keys securely on backend only
- Use environment variables for all sensitive data
- Validate all user input
- Use HTTPS in production
- Implement CSRF protection
- Verify webhook signatures
- Implement rate limiting

âŒ **DON'T:**
- Never expose private API keys in frontend code
- Never commit .env files to version control
- Never log sensitive data
- Never use public keys for sensitive operations
- Never trust client-side validation alone

## Webhook Handling

Webhooks should be handled on the backend only. The frontend receives updates via polling or real-time connections (WebSocket).

```typescript
// Backend example (not in frontend)
app.post('/webhooks/geniuspay', (req, res) => {
  // Verify signature
  // Update database
  // Send notification to frontend
})
```

## Testing

### Local Development
```bash
# Start frontend
npm run dev

# Start backend on 3333
# Backend should proxy to GeniusPay sandbox

# Test payment:
# 1. Fill payment form
# 2. Should redirect to payment page
# 3. Confirm payment
# 4. Should redirect back with status
```

### Payment Methods
- Wave
- Orange Money
- MTN Mobile Money
- Moov Money
- Paystack (Card)

### Test Phone Numbers (Sandbox)
- Wave: +225701234567
- Orange: +225707654321
- MTN: +225708901234

## Error Handling

Common errors and handling:

```typescript
{
  "MISSING_API_KEY": "Backend misconfiguration",
  "INVALID_PHONE": "User provided invalid phone number",
  "INSUFFICIENT_BALANCE": "User doesn't have enough balance",
  "KYC_NOT_VERIFIED": "User needs to complete KYC",
  "PAYMENT_EXPIRED": "Payment link expired",
  "NETWORK_ERROR": "Connection error to payment provider"
}
```

## Documentation References

- GeniusPay Docs: https://docs.geniuspay.ci
- MoneyFusion Docs: (provided in main docs)
- Sandbox for testing: Use test credentials

## Support

For issues or questions:
1. Check logs: `browser console` (frontend), `server logs` (backend)
2. Verify environment variables
3. Check payment provider status
4. Contact support with transaction reference
