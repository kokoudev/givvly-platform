# Quick Start - Payment Integration Frontend

## ðŸ“¦ Files Created

```
âœ… apps/frontend/src/lib/paymentServices.ts          (11 KB)
âœ… apps/frontend/src/hooks/usePayment.ts             (9 KB)
âœ… apps/frontend/src/components/PaymentForm.tsx      (8 KB)
âœ… apps/frontend/src/components/WithdrawalForm.tsx   (13 KB)
âœ… apps/frontend/src/components/PaymentStatus.tsx    (10 KB)
âœ… apps/frontend/PAYMENT_INTEGRATION.md              (7 KB)
âœ… apps/backend/PAYMENT_API_BACKEND.ts               (17 KB)
âœ… FRONTEND_PAYMENT_IMPLEMENTATION.md                (10 KB)
```

**Total: 85 KB of production-ready code**

---

## ðŸš€ Quick Integration (5 minutes)

### Step 1: Add Environment Variable

**apps/frontend/.env.local**
```bash
VITE_API_URL=http://localhost:3333/api
```

### Step 2: Use Payment Form

**apps/frontend/src/pages/DonationPage.tsx**
```tsx
import { PaymentForm } from '../components/PaymentForm'

export default function DonationPage() {
  return (
    <div>
      <h1>Faire une donation</h1>
      <PaymentForm
        campaignId="campaign-123"
        campaignTitle="Aide Ã  l'Ã©cole"
        onSuccess={(reference) => {
          console.log('Payment success:', reference)
          // Redirect to success page
        }}
        onError={(error) => {
          console.error('Payment error:', error)
        }}
      />
    </div>
  )
}
```

### Step 3: Use Withdrawal Form

**apps/frontend/src/pages/ProfilePage.tsx**
```tsx
import { WithdrawalForm } from '../components/WithdrawalForm'
import { useAuth } from '../hooks/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <div>
      <h1>Mon profil</h1>
      <WithdrawalForm
        userId={user.id}
        isPremium={user.isPremium}
        isKYCVerified={user.kycVerified}
        onSuccess={(tokenPay) => {
          console.log('Withdrawal success:', tokenPay)
        }}
        onError={(error) => {
          console.error('Withdrawal error:', error)
        }}
      />
    </div>
  )
}
```

### Step 4: Display Payment History

**apps/frontend/src/pages/DashboardPage.tsx**
```tsx
import { useEffect, useState } from 'react'
import { usePayment } from '../hooks/usePayment'
import { PaymentHistory } from '../components/PaymentStatus'

export default function DashboardPage() {
  const [payments, setPayments] = useState([])
  const { loading } = usePayment()

  useEffect(() => {
    // Fetch from backend
    fetch(`${import.meta.env.VITE_API_URL}/payments`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`
      }
    })
    .then(res => res.json())
    .then(data => setPayments(data.data))
  }, [])

  return (
    <div>
      <h2>Historique des paiements</h2>
      <PaymentHistory
        type="payments"
        items={payments}
        loading={loading}
      />
    </div>
  )
}
```

---

## ðŸ”§ Backend Setup Needed

The frontend is ready, but you need to implement the backend. See `PAYMENT_API_BACKEND.ts` for complete implementation.

### Minimum Backend Requirements

1. **Create routes:**
   ```
   POST   /api/payments/initiate
   GET    /api/payments/:reference/status
   GET    /api/payments
   POST   /api/withdrawals/initiate
   GET    /api/withdrawals/:tokenPay/status
   GET    /api/withdrawals
   ```

2. **Create controllers** that proxy to:
   - GeniusPay: `https://pay.genius.ci/api/v1/merchant/`
   - MoneyFusion: `https://pay.moneyfusion.net/api/v1/`

3. **Create database models:**
   - `Donation` (for payments)
   - `Withdrawal` (for withdrawals)

4. **Set up webhook handlers:**
   - `POST /webhooks/geniuspay`
   - `POST /webhooks/moneyfusion`

---

## ðŸŽ¯ Component API Reference

### PaymentForm

```tsx
<PaymentForm
  campaignId="string"              // Required
  campaignTitle="string"           // Optional
  onSuccess={(reference) => {}}    // Called on success
  onError={(error) => {}}          // Called on error
/>
```

**Features:**
- Validates minimum amount (100 XOF)
- Supports multiple payment methods
- Anonymous donation option
- Auto-redirects to payment provider

### WithdrawalForm

```tsx
<WithdrawalForm
  userId="string"                  // Required
  isPremium={boolean}              // Premium user?
  isKYCVerified={boolean}          // KYC status
  onSuccess={(tokenPay) => {}}     // Called on success
  onError={(error) => {}}          // Called on error
/>
```

**Features:**
- Two withdrawal modes (anonymous & identified)
- KYC verification check
- Premium vs standard delays
- Multi-country support

### PaymentStatus

```tsx
<PaymentStatusComponent
  type="payment" | "withdrawal"
  status={paymentData}
  onCancel={() => {}}
/>
```

**Or use PaymentHistory:**

```tsx
<PaymentHistory
  type="payments" | "withdrawals"
  items={[]}
  loading={false}
  onRetry={(id) => {}}
/>
```

---

## ðŸª Hook Usage

### usePayment()

```tsx
const {
  loading,          // Boolean
  error,            // String | null
  success,          // Boolean
  reference,        // String | null
  paymentData,      // PaymentResponse['data'] | null
  initiatePayment,  // Function
  checkPaymentStatus, // Function
  reset             // Function
} = usePayment()

// Use it
await initiatePayment({
  amount: 15000,
  description: 'Donation',
  customer: { phone: '+225701234567' }
})
```

### useWithdrawal()

```tsx
const {
  loading,
  error,
  success,
  tokenPay,
  withdrawalData,
  statusData,
  estimatedDelay,
  requestWithdrawal,  // Function
  checkWithdrawalStatus, // Function
  reset
} = useWithdrawal()

// Use it
await requestWithdrawal({
  amount: 50000,
  phone: '+225701234567',
  countryCode: 'ci',
  withdrawMode: 'mtn-ci'
})
```

### useSubscription()

```tsx
const {
  loading,
  error,
  success,
  subscription,
  subscriptionStatus,
  createSubscription,   // Function
  getSubscriptionStatus, // Function
  cancelSubscription,    // Function
  reset
} = useSubscription()

// Use it
await createSubscription({
  customer: { phone: '+225701234567' },
  planName: 'Premium',
  amount: 5000,
  billingCycle: 'monthly'
})
```

---

## ðŸ”‘ Key Configuration

### API Base URLs

- **GeniusPay**: `https://pay.genius.ci/api/v1/merchant/`
- **MoneyFusion**: `https://pay.moneyfusion.net/api/v1/`
- **Your Backend**: `/api/v1` (proxies to above)

### API Keys (Backend Only)

```
GeniusPay Public:  pk_live_YOUR_GENIUSPAY_PUBLIC_KEY
GeniusPay Private: sk_live_YOUR_GENIUSPAY_SECRET_KEY
MoneyFusion:       moneyfusion_v1_YOUR_MONEYFUSION_API_KEY
```

---

## ðŸ§ª Testing Locally

### Prerequisites
```bash
# Frontend
npm install    # Install deps
npm run dev    # Start dev server (port 5173)

# Backend
npm install
npm run dev    # Start backend (port 3333)
```

### Test Payment
1. Navigate to `/donate/123`
2. Fill the PaymentForm
3. Click "Pay"
4. Should redirect to payment provider
5. Use test credentials

### Test Withdrawal
1. Navigate to `/profile`
2. Fill WithdrawalForm
3. Click "Withdraw"
4. Should show success with tokenPay

---

## ðŸ“Š Payment Methods Supported

### Donations (GeniusPay)
- Wave
- Orange Money
- MTN Mobile Money
- Moov Money
- Paystack (Cards)

### Withdrawals (MoneyFusion)
**CÃ´te d'Ivoire:**
- MTN
- Orange Money
- Moov
- Wave

**Other Countries:**
- SÃ©nÃ©gal, Burkina, BÃ©nin, Togo, etc.
- See MoneyFusion docs for full list

---

## âš ï¸ Important Notes

### Security
- âœ… Never log API keys
- âœ… Never commit .env files
- âœ… Always verify webhook signatures
- âœ… Use HTTPS in production
- âœ… Never expose private keys in frontend

### KYC Requirement
- Anonymous withdrawal: phone + amount only
- Identified withdrawal: requires KYC verification
- Admin must validate documents first

### Amounts
- Min donation: 100 XOF
- Min withdrawal: 500 XOF
- Supported currencies: XOF, EUR, USD

---

## ðŸ“š Full Documentation

- **Frontend Guide**: `apps/frontend/PAYMENT_INTEGRATION.md`
- **Backend Guide**: `apps/backend/PAYMENT_API_BACKEND.ts`
- **Complete Summary**: `FRONTEND_PAYMENT_IMPLEMENTATION.md`

---

## âœ… Checklist Before Going Live

- [ ] Backend controllers implemented
- [ ] Database models created
- [ ] Webhook handlers set up
- [ ] Environment variables configured
- [ ] Tested with sandbox APIs
- [ ] Components integrated into pages
- [ ] Error handling working
- [ ] Loading states working
- [ ] Success messages working
- [ ] Redirect flows working
- [ ] Premium vs standard delays working
- [ ] KYC verification working
- [ ] Webhook signature verification working
- [ ] Multiple payment methods tested
- [ ] Mobile responsive tested

---

## ðŸ†˜ Troubleshooting

### Payment fails immediately
- Check backend is running
- Check API URL in .env
- Check network tab for errors
- Check backend logs

### Withdrawal form shows KYC warning
- User needs to upload documents
- Admin needs to validate
- Check user.kycVerified in database

### Webhook not received
- Check webhook URL is correct
- Verify provider can reach your server
- Check firewall/network settings
- Verify signature verification code

### "Invalid phone" error
- Use format: +countrycode...
- Example: +225701234567 (CI)
- Verify country code matches withdraw_mode

---

**Last Updated**: May 20, 2026  
**Version**: 1.0  
**Status**: âœ… Ready to Implement Backend
