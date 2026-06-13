# ðŸ’³ IntÃ©gration Payment Providers - GIVVLY

## Providers Configures

### 1. GeniusPay (Principal)
- **Base URL**: `https://pay.genius.ci/api/v1/merchant`
- **Public Key**: `pk_live_YOUR_GENIUSPAY_PUBLIC_KEY`
- **Secret Key**: `sk_live_YOUR_GENIUSPAY_SECRET_KEY` (âš ï¸ JAMAIS exposer au client)

**Moyens de paiement supportÃ©s:**
- Wave (CÃ´te d'Ivoire)
- Orange Money (SN, CI, ML, BF, CD, CG, SL, GA)
- MTN Mobile Money (CI, BF, CM, CG, CD, RW, UG, ZM)
- Moov Money (CI, TG, BF)
- Carte Bancaire (Visa, Mastercard)
- PawaPay (agrÃ©gateur 12 pays)

### 2. MoneyFusion (Secondaire + Payouts)
- **API Key**: `moneyfusion_v1_YOUR_MONEYFUSION_API_KEY` (âš ï¸ JAMAIS exposer au client)
- **Pay URL**: `https://www.pay.moneyfusion.net/api`
- **Withdraw URL**: `https://pay.moneyfusion.net/api/v1/withdraw`

**Pays supportÃ©s:**
- CI, SN, BF, BJ, TG, ML, CG, CM, CD, GA, GH, GN, GW, KE, MR, NE, UG, CF, RW, SL, TZ, TD, GM, ET

---

## ðŸ”Œ API Endpoints

### Backend Server (`http://localhost:3333`)

#### 1. CrÃ©er un paiement (GeniusPay - Checkout mode)
```bash
POST /api/v1/payment/create
Content-Type: application/json

{
  "amount": 15000,
  "currency": "XOF",
  "description": "Don pour campagne #123",
  "customer": {
    "name": "Jean Kouassi",
    "email": "jean@example.com",
    "phone": "+221771234567"
  },
  "metadata": {
    "campaign_id": "camp-123",
    "donor_id": "user-456"
  }
}
```

**RÃ©ponse:**
```json
{
  "success": true,
  "data": {
    "id": 123,
    "reference": "MTX-A1B2C3D4E5",
    "amount": 15000,
    "checkout_url": "https://pay.genius.ci/checkout/MTX-A1B2C3D4E5"
  }
}
```

#### 2. CrÃ©er un paiement (MoneyFusion)
```bash
POST /api/v1/payment/moneyfusion/create
Content-Type: application/json

{
  "totalPrice": 10000,
  "numeroSend": "0701020304",
  "nomclient": "Marie Traore",
  "article": [{"description": "Don campagne"}],
  "webhook_url": "http://localhost:3333/api/webhooks/moneyfusion"
}
```

#### 3. VÃ©rifier statut paiement (GeniusPay)
```bash
GET /api/v1/payment/geniuspay/status/MTX-A1B2C3D4E5
```

#### 4. VÃ©rifier statut paiement (MoneyFusion)
```bash
GET /api/v1/payment/moneyfusion/status/{token}
```

#### 5. Obtenir solde (GeniusPay)
```bash
GET /api/v1/payment/geniuspay/balance
```

#### 6. Obtenir providers par pays
```bash
GET /api/v1/payment/providers?country=CI
```

**RÃ©ponse:**
```json
{
  "success": true,
  "data": {
    "country": "CI",
    "currency": "XOF",
    "providers": [
      { "code": "ORANGE_CIV", "name": "Orange Money" },
      { "code": "MTN_MOMO_CIV", "name": "MTN Mobile Money" },
      { "code": "WAVE_CIV", "name": "Wave" }
    ]
  }
}
```

#### 7. CrÃ©er un retrait (Payout - MoneyFusion)
```bash
POST /api/v1/payment/moneyfusion/withdraw
Content-Type: application/json

{
  "countryCode": "ci",
  "phone": "0701020304",
  "amount": 50000,
  "withdraw_mode": "orange-money-ci"
}
```

**RÃ©ponse:**
```json
{
  "success": true,
  "data": {
    "tokenPay": "D0h6fjyjkCfi",
    "message": "Retrait soumis avec succÃ¨s"
  }
}
```

---

## ðŸ”” Webhooks

### MoneyFusion Pay-In
```
POST /api/webhooks/moneyfusion
```
Ã‰vÃ©nements: `payin.session.pending`, `payin.session.completed`, `payin.session.cancelled`

### MoneyFusion Payout
```
POST /api/webhooks/moneyfusion-withdraw
```
Ã‰vÃ©nements: `payout.session.completed`, `payout.session.cancelled`

---

## ðŸ” SÃ©curitÃ©

### âš ï¸ RÃˆGLES CRITIQUES

1. **JAMAIS** exposer les clÃ©s secrÃ¨tes cÃ´tÃ© client
   - `GENIUSPAY_SECRET_KEY` â†’ Backend uniquement
   - `MONEYFUSION_API_KEY` â†’ Backend uniquement

2. **TOUJOURS** utiliser HTTPS en production

3. **VÃ‰RIFIER** les signatures de webhooks:
   ```javascript
   // GeniusPay webhook signature verification
   const signature = req.headers['x-webhook-signature'];
   const timestamp = req.headers['x-webhook-timestamp'];
   const data = `${timestamp}.${JSON.stringify(req.body)}`;
   const expected = crypto.createHmac('sha256', secret).update(data).digest('hex');
   if (signature !== expected) throw new Error('Invalid signature');
   ```

4. **STOCKER** les rÃ©fÃ©rences de transaction en base de donnÃ©es
   - `reference` GeniusPay (MTX-XXXXXXXXXX)
   - `tokenPay` MoneyFusion

---

## ðŸ“‹ Frontend Integration (React)

### Exemple: CrÃ©er un paiement
```jsx
async function handleDonate(amount, campaignId) {
  const response = await fetch('http://localhost:3333/api/v1/payment/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount,
      description: `Don pour campagne #${campaignId}`,
      customer: {
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
      },
      metadata: { campaign_id: campaignId },
    }),
  });

  const result = await response.json();

  if (result.success) {
    // Rediriger vers la page de checkout GeniusPay
    window.location.href = result.data.checkout_url;
  } else {
    alert('Erreur: ' + result.error);
  }
}
```

### Exemple: VÃ©rifier le statut
```jsx
async function checkPaymentStatus(reference) {
  const response = await fetch(
    `http://localhost:3333/api/v1/payment/geniuspay/status/${reference}`
  );
  const result = await response.json();

  if (result.success) {
    if (result.data.status === 'completed') {
      // Paiement rÃ©ussi - Mettre Ã  jour l'UI
      return { paid: true, amount: result.data.amount };
    }
  }
  return { paid: false };
}
```

---

## ðŸ§ª Tester en Local

1. **Backend:** `http://localhost:3333`
2. **Frontend:** `http://localhost:5173`
3. **Admin:** `http://localhost:3002`

### Commandes de test:
```bash
# Health check
curl http://localhost:3333/health

# Payment providers
curl "http://localhost:3333/api/v1/payment/providers?country=CI"

# Balance (GeniusPay)
curl http://localhost:3333/api/v1/payment/geniuspay/balance
```

---

## ðŸ“Š Codes de statut de paiement

| Statut | Description |
|--------|-------------|
| `pending` | En attente de paiement |
| `processing` | En cours de traitement |
| `completed` | Paiement rÃ©ussi |
| `failed` | Ã‰chec du paiement |
| `cancelled` | AnnulÃ© par l'utilisateur |
| `expired` | Lien expirÃ© (24h) |

---

## ðŸŒ Pays et Devises

| Pays | Code | Devise | Providers |
|------|------|--------|-----------|
| CÃ´te d'Ivoire | CI | XOF | Wave, Orange, MTN, Moov |
| SÃ©nÃ©gal | SN | XOF | Free, Orange, Wave |
| Mali | ML | XOF | Orange, Moov |
| Burkina Faso | BF | XOF | Orange, Moov |
| Cameroun | CM | XAF | Orange, MTN |
| RD Congo | CD | CDF/USD | Orange, Airtel, Vodacom |
| Gabon | GA | XAF | Airtel |
| Kenya | KE | KES | M-Pesa, Airtel |

---

## ðŸ“ž Support

- **GeniusPay**: https://pay.genius.ci/support
- **MoneyFusion**: https://moneyfusion.net/support
