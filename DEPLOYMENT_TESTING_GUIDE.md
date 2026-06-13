# GIVVLY Platform - Deployment & Testing Checklist

## 🚀 Pre-Launch Setup

### Backend Setup
```bash
cd apps/backend

# 1. Install dependencies
npm install

# 2. Create/Update .env file with:
# - MySQL connection details
# - Firebase credentials
# - Mail service credentials
# - Payment provider keys

# 3. Run database migrations
node ace migration:run

# 4. Start backend server
npm run dev
# Should show: Listening on http://127.0.0.1:3333
```

### Frontend Setup
```bash
cd apps/frontend

# 1. Install dependencies
npm install

# 2. Create .env.local with Firebase credentials:
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_URL=http://localhost:3333/api/v1

# 3. Start frontend dev server
npm run dev
# Should show: http://localhost:5173/
```

### Admin Setup
```bash
cd apps/admin

# 1. Install dependencies
npm install

# 2. Start admin dev server
npm run dev
# Should show: http://localhost:3002/
```

---

## ✅ Testing Scenarios

### Scenario 1: User Registration & Login
1. Go to http://localhost:5173
2. Click "Sign Up"
3. Fill: Email, Password, First Name, Last Name, Phone, Country
4. Should redirect to dashboard
5. Verify user in database: `SELECT * FROM users WHERE email='...'`

### Scenario 2: Google Login (Firebase)
1. Go to http://localhost:5173/auth/login
2. Click "Sign in with Google"
3. Select Google account
4. Should create new user or login existing
5. Should redirect to dashboard

### Scenario 3: Create Campaign (Auth Required)
1. Login first
2. Go to http://localhost:5173/create-campaign
3. Fill: Title, Description, Target Amount, Category, Duration
4. Click "Create Campaign"
5. Should see success message
6. Verify in database: `SELECT * FROM campaigns`

### Scenario 4: Campaign Discovery & Details
1. Go to http://localhost:5173/campaigns
2. See list of campaigns
3. Click on a campaign
4. Should see full details, progress bar, donors list

### Scenario 5: Donation as Guest
1. From campaign page, click "Donate"
2. Go to http://localhost:5173/donate/[campaignId]
3. Fill form WITHOUT logging in:
   - First Name
   - Last Name  
   - Phone (auto-added to API)
   - Amount
   - Optional message
4. Click "Continue to Payment"
5. Should see success page
6. Verify donation in database: 
   ```sql
   SELECT * FROM donations 
   WHERE campaign_id='...' AND donor_phone='...'
   ```

### Scenario 6: Donation with Share Link
1. Go to campaign details
2. Click "Share"
3. Copy shared link or share to social media
4. Open shared link in new window: http://localhost:5173/share/[campaignId]
5. Should see "Shared with you" banner
6. Click "Contribute Now"
7. Make donation with phone
8. Donation created successfully

### Scenario 7: Withdrawal (Creator)
1. Login as campaign creator
2. Go to Dashboard → My Campaigns → [Campaign with donations]
3. Click "Withdraw Funds"
4. Upload ID card image
5. Enter withdrawal amount
6. Click "Continue"
7. Should see "Verification code sent to email"
8. (In production: check email for code)
9. For testing: Find code in database:
   ```sql
   SELECT verification_code FROM withdrawals 
   WHERE user_id='...' AND status='PENDING_VERIFICATION'
   ```
10. Enter code on page
11. Should see "Withdrawal Approved" message
12. Verify in database:
    ```sql
    SELECT * FROM withdrawals WHERE user_id='...'
    ```

### Scenario 8: KYC Verification (Admin)
1. Login to admin: http://localhost:3002
2. Use test admin credentials (see backend .env)
3. Go to "KYC Management"
4. Should see pending KYC documents
5. Click on document to review
6. See ID card images and user info
7. Click "Approve" or "Reject"
8. Should see confirmation

### Scenario 9: Campaign Moderation (Admin)
1. Login to admin dashboard
2. Go to "Campaigns"
3. Should see list of all campaigns
4. Click on campaign
5. Click "Approve" or "Reject" with reason
6. Should update campaign status

### Scenario 10: User Management (Admin)
1. Login to admin dashboard
2. Go to "Users"
3. Should see all users with: email, name, role, KYC status
4. Can search/filter by status, role, country
5. Click user to see details
6. Can ban/suspend user
7. Should restrict their activities

---

## 🔍 Database Queries to Verify Data

### Check Users
```sql
SELECT id, email, firstName, lastName, role, kycStatus, isActive, createdAt 
FROM users 
ORDER BY createdAt DESC 
LIMIT 10;
```

### Check Campaigns
```sql
SELECT id, title, creatorId, currentAmount, targetAmount, status, createdAt 
FROM campaigns 
ORDER BY createdAt DESC 
LIMIT 10;
```

### Check Donations
```sql
SELECT id, campaignId, donorFirstName, donorLastName, donorPhone, amount, paymentStatus, createdAt 
FROM donations 
ORDER BY createdAt DESC 
LIMIT 10;
```

### Check Withdrawals
```sql
SELECT id, userId, amount, status, verificationCode, approvedAt, createdAt 
FROM withdrawals 
ORDER BY createdAt DESC 
LIMIT 10;
```

### Check KYC
```sql
SELECT id, userId, status, submittedAt, reviewedAt, rejectionReason 
FROM kyc_documents 
ORDER BY createdAt DESC 
LIMIT 10;
```

---

## ⚠️ Common Issues & Solutions

### Issue: "Unauthorized" on Admin Dashboard
- ✅ Fixed: AdminMiddleware now uses `auth.use('api')` instead of `auth.use('web')`
- Verify token is being sent in Authorization header

### Issue: Donations not saving phone number
- ✅ Fixed: Updated CampaignsController.donate() to accept firstName, lastName, phone
- Verify donation form is sending these fields

### Issue: Cannot withdraw without KYC
- ✅ Fixed: WithdrawalsController now requires approved KYC
- User must complete KYC first before withdrawal

### Issue: Email verification code not sent
- ✅ Ready: Code is generated, but MailService needs implementation
- For testing, check database for verificationCode

### Issue: Firebase login not working
- Ensure Firebase credentials in .env are correct
- Check browser console for error messages
- Verify Google Cloud project is set up for Web auth

---

## 📊 Performance Checklist

- [ ] Page load time < 3 seconds
- [ ] Database queries optimized with indexes
- [ ] API responses < 500ms
- [ ] Images optimized and compressed
- [ ] No console errors
- [ ] Mobile responsive (test on 375px, 768px, 1024px)
- [ ] Dark mode working (if enabled)

---

## 🔐 Security Checklist

- [ ] No hardcoded secrets in code
- [ ] .env file in .gitignore
- [ ] CORS properly configured
- [ ] JWT tokens not exposed in logs
- [ ] KYC documents encrypted (if storing)
- [ ] Password hashing working
- [ ] SQL injection prevented with parameterized queries
- [ ] XSS protection with React escaping

---

## 📈 Next Steps for Production

1. **Setup Real Email Service**: Configure mail provider for verification codes & confirmations
2. **Integrate Payment Gateway**: Connect GeniusPay, Paydunya, or chosen provider
3. **Setup Firebase Project**: Add Firebase config with real credentials
4. **Database Backups**: Setup automated MySQL backups
5. **Error Tracking**: Setup Sentry or similar for error monitoring
6. **CDN**: Setup Cloudflare R2 for image/document storage
7. **SSL Certificate**: Setup HTTPS for production
8. **Monitoring**: Setup health checks and uptime monitoring
9. **Analytics**: Setup Google Analytics or Mixpanel
10. **Load Testing**: Test with concurrent users

---

## 📞 Support

If you encounter issues:
1. Check error message in browser console
2. Check backend logs: `npm run dev` output
3. Verify database connection
4. Check .env file is properly configured
5. Review FIXES_AND_STATUS.md for recent changes
