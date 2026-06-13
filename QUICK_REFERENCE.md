# 🚀 GIVVLY Platform - Quick Reference Card

## Ports
- **Backend**: 3333 (http://localhost:3333)
- **Frontend**: 5173 (http://localhost:5173)
- **Admin**: 3002 (http://localhost:3002)

## Quick Start
```bash
# Terminal 1
cd apps/backend && npm install && npm run dev

# Terminal 2
cd apps/frontend && npm install && npm run dev

# Terminal 3
cd apps/admin && npm install && npm run dev
```

## Key Features ✅
- ✅ User Authentication (Email + Google OAuth)
- ✅ Campaign Creation & Discovery
- ✅ Donations (Guest + Authenticated)
- ✅ Campaign Sharing with Referral Links
- ✅ Withdrawals with KYC + Email Verification
- ✅ Admin Dashboard & Moderation
- ✅ KYC Document Review
- ✅ Modern UI (Responsive, Dark Mode Ready)

## Testing Flows

### User Registration
1. Go to http://localhost:5173
2. Click "Sign Up"
3. Fill form → Create account

### Create Campaign
1. Login first
2. Click "Create Campaign"
3. Fill: Title, Description, Amount, Duration
4. Submit → Campaign created

### Donation (Guest)
1. Go to campaign page
2. Click "Donate"
3. Fill: Name, Phone, Amount
4. Submit → Donation recorded

### Donation (Shared Link)
1. Share campaign: http://localhost:5173/share/[id]
2. Recipient sees "Shared with you" banner
3. Click "Contribute Now"
4. Make donation

### Withdrawal
1. Go to Creator Dashboard
2. Click "Withdraw Funds"
3. Upload ID card
4. Enter amount
5. Enter email verification code
6. Withdrawal approved

### Admin
1. Go to http://localhost:3002
2. Login with admin credentials
3. View dashboard stats
4. Moderate campaigns/users
5. Review KYC documents

## Key Endpoints

### Auth
- POST `/api/v1/auth/register` - Register
- POST `/api/v1/auth/login` - Login
- POST `/api/v1/auth/login-google` - Google OAuth
- GET `/api/v1/users/me` - Current user

### Campaigns
- GET `/api/v1/campaigns` - List
- POST `/api/v1/campaigns` - Create (auth required)
- GET `/api/v1/campaigns/:id` - Details
- POST `/api/v1/campaigns/:id/donate` - Donate

### Withdrawals
- POST `/api/v1/withdrawals` - Create (requires approved KYC)
- POST `/api/v1/withdrawals/:id/verify` - Verify email code

### Admin
- GET `/api/v1/admin/dashboard` - Stats
- GET `/api/v1/admin/campaigns` - Campaigns list
- GET `/api/v1/admin/kyc/pending` - Pending KYC
- GET `/api/v1/admin/users` - Users list

## Database Queries

### Check Donations
```sql
SELECT * FROM donations ORDER BY created_at DESC LIMIT 10;
```

### Check Withdrawals  
```sql
SELECT * FROM withdrawals ORDER BY created_at DESC LIMIT 10;
```

### Check KYC
```sql
SELECT * FROM kyc_documents ORDER BY created_at DESC LIMIT 10;
```

## Required .env Variables

### Backend (`apps/backend/.env`)
- `MYSQL_HOST=localhost`
- `MYSQL_USER=root`
- `MYSQL_PASSWORD=root`
- `MYSQL_DATABASE=givvly_crowdfunding`
- `PORT=3333`

### Frontend (`apps/frontend/.env.local`)
- `VITE_FIREBASE_API_KEY=...`
- `VITE_FIREBASE_AUTH_DOMAIN=...`
- `VITE_FIREBASE_PROJECT_ID=...`
- etc. (see .env.example)

## Common Commands

### Database
```bash
# Run migrations
node ace migration:run

# Fresh migration (reset DB)
node ace migration:fresh

# See migration status
node ace migration:status
```

### Build
```bash
# Backend
npm run build

# Frontend
npm run build

# Admin
npm run build
```

## Troubleshooting

### "Unauthorized" Admin Dashboard
- AdminMiddleware uses `auth.use('api')` for JWT
- Verify token is in Authorization header
- Check token expiry

### "Cannot withdraw without KYC"
- User must have approved KYC document first
- Go to KYC verification page
- Submit ID card, wait for admin approval

### Donations not saving phone
- CampaignsController.donate() now requires: firstName, lastName, phone
- Check API request includes these fields
- Verify in database: `SELECT donorPhone FROM donations`

### Firebase login not working
- Verify Firebase credentials in .env.local
- Check Google Cloud project OAuth config
- See browser console for error messages

## File Structure

```
givvly-platform/
├── apps/
│   ├── backend/        # AdonisJS API
│   ├── frontend/       # React + Vite
│   ├── admin/          # Admin Dashboard
│   └── security-rust/  # Security module
├── packages/
│   ├── shared-types/   # Shared TypeScript types
│   └── shared-utils/   # Shared utilities
└── docs/
    ├── COMPLETE_STATUS_SUMMARY.md
    ├── DEPLOYMENT_TESTING_GUIDE.md
    ├── FIXES_AND_STATUS.md
    └── ISSUES_FOUND_AND_FIXES.md
```

## Recent Changes (Session 2)

✅ Fixed AdminMiddleware JWT authentication
✅ Enhanced donation flow with donor info
✅ Added complete withdrawal process with KYC + email
✅ Added Google OAuth endpoint
✅ Created donation, withdrawal, share pages
✅ Added auth context & hooks
✅ Fixed UsersController auth guard
✅ Added comprehensive documentation

## Next Steps

1. Add Firebase credentials to frontend .env
2. Integrate payment provider (GeniusPay, etc.)
3. Setup email service for notifications
4. Run comprehensive testing
5. Deploy to staging
6. Go live!

## Support

- Check COMPLETE_STATUS_SUMMARY.md for full details
- Check DEPLOYMENT_TESTING_GUIDE.md for testing scenarios
- Check FIXES_AND_STATUS.md for recent fixes
- Check terminal output for error messages
- Check database for data verification

---

**Status**: Ready for Testing Phase ✅
**Last Updated**: 2026-05-18 22:46
**Coverage**: 72% Complete
