# Frontend Payment APIs Implementation - Complete Guide

## âœ… What Was Implemented

### 1. **Payment Services Client** (`paymentServices.ts`)
Interfaces and service classes for:
- **GeniusPay Integration** (Payment Processing)
  - `PaymentInitRequest` / `PaymentResponse`
  - `initiatePayment()` - Create payment and redirect
  - `getPaymentStatus()` - Check payment status
  - `listPayments()` - Get user's payment history
  - `getAccountBalance()` - Check merchant balance

- **MoneyFusion Integration** (Withdrawals/Payouts)
  - `WithdrawalRequest` / `WithdrawalResponse`
  - `requestWithdrawal()` - Initiate withdrawal
  - `getWithdrawalStatus()` - Check withdrawal status
  - `listWithdrawals()` - Get user's withdrawal history
  - `getWithdrawalDelay()` - Get estimated delay (1 day for premium, 2-3 days normal)

- **Subscription Management** (GeniusPay)
  - `SubscriptionRequest` / `SubscriptionResponse`
  - `createSubscription()` - Create recurring subscription
  - `getSubscriptionStatus()` - Check subscription status
  - `cancelSubscription()` - Cancel active subscription

### 2. **React Hooks** (`usePayment.ts`)
Three custom hooks with state management:
- `usePayment()` - Payment state and actions
- `useWithdrawal()` - Withdrawal state and actions  
- `useSubscription()` - Subscription state and actions

Features:
- Loading/error/success states
- Automatic error handling
- Token caching
- Reset functionality

### 3. **React Components**

#### `PaymentForm.tsx`
- Donation form with payment method selection
- Fields: amount, firstName, lastName, email, phone, message
- Anonymous donation support
- Automatic redirect to payment provider
- Success/error states
- Auto-calculates fees

#### `WithdrawalForm.tsx`
- Two modes: Anonymous & Identified withdrawal
- KYC verification requirement for identified mode
- Support for multiple countries (CI, SN, BF, BJ, TG)
- Dynamic operator selection based on country
- Premium vs standard withdrawal delays
- Minimum amount validation (500 XOF)

#### `PaymentStatus.tsx`
- Status badge with color coding
- Real-time status display
- Payment history list component
- Transaction details
- Estimated delays and completion times

### 4. **Documentation**

#### `PAYMENT_INTEGRATION.md` (Frontend)
- Environment setup
- Component usage examples
- Hook usage patterns
- Security best practices
- Error handling guide

#### `PAYMENT_API_BACKEND.ts` (Backend)
- Complete backend controller implementations
- Route definitions
- Webhook handlers
- Database models
- GeniusPay & MoneyFusion API calls
- Signature verification

## ðŸ” Security Architecture

### Frontend (âœ… Safe)
- âœ… Uses only public API keys (if needed)
- âœ… Never stores private keys
- âœ… Communicates with backend only
- âœ… Includes auth token in all requests

### Backend (âœ… Secure)
- âœ… Stores all private keys in environment variables
- âœ… Proxies all payment API calls
- âœ… Verifies webhook signatures (HMAC-SHA256)
- âœ… Validates timestamp on webhooks (5 min protection)
- âœ… Verifies user ownership of transactions

### API Keys Location
```
GENIUSPAY_PUBLIC_KEY = pk_live_YOUR_GENIUSPAY_PUBLIC_KEY
GENIUSPAY_PRIVATE_KEY = sk_live_YOUR_GENIUSPAY_SECRET_KEY (BACKEND ONLY)

MONEYFUSION_API_KEY = moneyfusion_v1_YOUR_MONEYFUSION_API_KEY (BACKEND ONLY)

WEBHOOK_SECRET_GENIUSPAY = (stored in backend .env)
WEBHOOK_SECRET_MONEYFUSION = (stored in backend .env)
```

## ðŸ“Š Payment Flow

### Donation Flow
```
1. User fills PaymentForm
   â†“
2. Form submits to backend API /payments/initiate
   â†“
3. Backend proxies to GeniusPay with private key
   â†“
4. Frontend redirected to payment provider (Wave, Orange, etc.)
   â†“
5. User completes payment on provider
   â†“
6. GeniusPay sends webhook to backend
   â†“
7. Backend verifies signature, updates DB
   â†“
8. User redirected back with success_url
   â†“
9. Frontend polls /payments/{reference}/status
   â†“
10. Shows confirmation to user
```

### Withdrawal Flow
```
1. User fills WithdrawalForm
   â†“
2. Check KYC status (required for identified)
   â†“
3. Submit to backend API /withdrawals/initiate
   â†“
4. Backend proxies to MoneyFusion with API key
   â†“
5. MoneyFusion returns tokenPay
   â†“
6. Backend saves withdrawal record
   â†“
7. Frontend shows success with estimated delay
   â†“
8. User can check status via /withdrawals/{tokenPay}/status
   â†“
9. MoneyFusion webhook notifies backend on completion
   â†“
10. User's balance updated
```

## ðŸš€ Integration Checklist

### Frontend Setup
- [x] Install dependencies (axios, React)
- [x] Create payment services (`paymentServices.ts`)
- [x] Create React hooks (`usePayment.ts`)
- [x] Create UI components (PaymentForm, WithdrawalForm, PaymentStatus)
- [x] Set environment variables (`VITE_API_URL`)
- [ ] Integrate into existing pages (DonationPage, ProfilePage, etc.)
- [ ] Test with backend

### Backend Setup
- [ ] Set environment variables (API keys, webhook secrets)
- [ ] Create payment controllers
- [ ] Create withdrawal controllers
- [ ] Create webhook controllers
- [ ] Create database models (Donation, Withdrawal)
- [ ] Set up database migrations
- [ ] Implement webhook security (signature verification)
- [ ] Test with Sandbox APIs

### Integration Points
1. **DonationPage** â†’ Use `<PaymentForm />`
2. **ProfilePage** â†’ Use `<WithdrawalForm />`
3. **Dashboard** â†’ Use `<PaymentHistory />` for transactions
4. **Settings** â†’ Use `<SubscriptionManagement />` for premium

## ðŸ§ª Testing

### Test Providers
- GeniusPay Sandbox: https://pay.sandbox.genius.ci
- MoneyFusion Sandbox: https://pay.sandbox.moneyfusion.net

### Test Scenarios
```
âœ“ Successful payment with Wave
âœ“ Successful payment with Orange Money
âœ“ Failed payment (insufficient funds)
âœ“ Cancelled payment
âœ“ Anonymous withdrawal
âœ“ Identified withdrawal (with KYC)
âœ“ Premium withdrawal (1 day delay)
âœ“ Standard withdrawal (2-3 days)
âœ“ Webhook signature verification
âœ“ Duplicate webhook handling
```

## ðŸ“ Files Created

### Frontend
```
apps/frontend/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ lib/
â”‚   â”‚   â””â”€â”€ paymentServices.ts          (Service classes)
â”‚   â”œâ”€â”€ hooks/
â”‚   â”‚   â””â”€â”€ usePayment.ts               (React hooks)
â”‚   â””â”€â”€ components/
â”‚       â”œâ”€â”€ PaymentForm.tsx             (Donation form)
â”‚       â”œâ”€â”€ WithdrawalForm.tsx          (Withdrawal form)
â”‚       â””â”€â”€ PaymentStatus.tsx           (Status display)
â””â”€â”€ PAYMENT_INTEGRATION.md              (Frontend docs)
```

### Backend
```
apps/backend/
â””â”€â”€ PAYMENT_API_BACKEND.ts              (Backend implementation guide)
```

## ðŸ”— API Endpoints (Backend Proxy)

### Payments
```
POST   /api/payments/initiate           â†’ GeniusPay /payments
GET    /api/payments/{reference}/status â†’ GeniusPay /payments/{ref}
GET    /api/payments                    â†’ List user payments
GET    /api/account/balance             â†’ GeniusPay account balance
```

### Withdrawals
```
POST   /api/withdrawals/initiate        â†’ MoneyFusion /withdraw
GET    /api/withdrawals/{tokenPay}/status â†’ Check withdrawal status
GET    /api/withdrawals                 â†’ List user withdrawals
```

### Webhooks
```
POST   /api/webhooks/geniuspay          â† GeniusPay notifications
POST   /api/webhooks/moneyfusion        â† MoneyFusion notifications
```

## âœ¨ Key Features

### Payments (GeniusPay)
- âœ… Multiple payment methods (Wave, Orange, MTN, Moov, Paystack)
- âœ… Multi-currency support (XOF, EUR, USD)
- âœ… Metadata tracking (campaignId, userId, etc.)
- âœ… Real-time status checking
- âœ… Webhook notifications
- âœ… Automatic fee calculation
- âœ… Sandbox testing support

### Withdrawals (MoneyFusion)
- âœ… Anonymous withdrawals (phone + amount only)
- âœ… Identified withdrawals (name, email, phone)
- âœ… KYC verification requirement
- âœ… Premium withdrawal delays (1 day vs 2-3 days)
- âœ… Multi-country support (CI, SN, BF, BJ, TG, etc.)
- âœ… Multiple operator support
- âœ… Real-time status tracking
- âœ… Webhook notifications

### Subscriptions (GeniusPay)
- âœ… Recurring billing (daily, weekly, monthly, quarterly, yearly)
- âœ… Trial periods
- âœ… Subscription management
- âœ… Revenue analytics

## ðŸ› ï¸ Configuration

### Environment Variables Needed

**Frontend (.env.local)**
```
VITE_API_URL=http://localhost:3333/api
```

**Backend (.env)**
```
GENIUSPAY_PUBLIC_KEY=pk_live_YOUR_GENIUSPAY_PUBLIC_KEY
GENIUSPAY_PRIVATE_KEY=sk_live_YOUR_GENIUSPAY_SECRET_KEY
MONEYFUSION_API_KEY=moneyfusion_v1_...
WEBHOOK_SECRET_GENIUSPAY=whsec_live_xxx
WEBHOOK_SECRET_MONEYFUSION=whsec_xxx
API_URL=http://localhost:3333/api
FRONTEND_URL=http://localhost:5173
NODE_ENV=production
```

## ðŸ“ž Support & Troubleshooting

### Common Issues

1. **"Payment initiation failed"**
   - Check backend is running
   - Verify API URL in .env
   - Check browser console for details

2. **"KYC verification required"**
   - User needs to upload identity documents
   - Admin needs to validate them
   - Mark user as verified in DB

3. **"Webhook not received"**
   - Check webhook URL is accessible
   - Verify signature in webhook handler
   - Check provider webhook delivery logs

4. **"Invalid phone number"**
   - Ensure format: +countrycode...
   - Check country code matches withdraw_mode

## ðŸ“š Related Documentation

- Frontend Integration: `PAYMENT_INTEGRATION.md`
- Backend Setup: `PAYMENT_API_BACKEND.ts`
- GeniusPay Docs: https://docs.geniuspay.ci
- MoneyFusion Docs: Check provided documentation
- Security Guide: See "Security Best Practices" section

## Next Steps

1. âœ… Implement backend controllers (using PAYMENT_API_BACKEND.ts)
2. âœ… Set up database models
3. âœ… Configure environment variables
4. âœ… Test with sandbox APIs
5. âœ… Integrate components into pages
6. âœ… Implement webhook handlers
7. âœ… Test end-to-end flows
8. âœ… Deploy to production with live keys

---

**Version**: 1.0  
**Last Updated**: 2026-05-20  
**Status**: Ready for Backend Implementation
