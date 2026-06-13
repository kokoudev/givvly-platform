# GIVVLY Platform - Complete Installation & Launch Guide

## ✅ What's Ready

- ✅ Backend API (AdonisJS)
- ✅ Frontend UI (React)  
- ✅ Admin Dashboard
- ✅ Database Schema
- ✅ Firebase Configuration
- ✅ Authentication System
- ✅ Donation & Withdrawal Flows

---

## 🚀 Step-by-Step Launch

### Step 1: Install Dependencies

**Backend**:
```bash
cd apps/backend
npm install
```

**Frontend**:
```bash
cd apps/frontend
npm install
npm install firebase  # Add Firebase SDK
```

**Admin**:
```bash
cd apps/admin
npm install
```

### Step 2: Setup Database

In `apps/backend`:
```bash
# Run migrations to create tables
node ace migration:run

# Or fresh start (reset all data)
node ace migration:fresh
```

### Step 3: Start All Servers (3 terminals)

**Terminal 1 - Backend (port 3333)**:
```bash
cd apps/backend
npm run dev
# Watch for: "Listening on http://127.0.0.1:3333"
```

**Terminal 2 - Frontend (port 5173)**:
```bash
cd apps/frontend
npm run dev
# Watch for: "http://localhost:5173/"
```

**Terminal 3 - Admin (port 3002)**:
```bash
cd apps/admin
npm run dev
# Watch for: "http://localhost:3002/"
```

### Step 4: Setup Firebase (One-time)

1. Go to [Firebase Console](https://console.firebase.google.com/project/givvly)
2. Click "Authentication" in left menu
3. Click "Get started"
4. Enable "Email/Password":
   - ✓ Enable Email/Password
   - Save
5. Enable "Google":
   - ✓ Enable Google
   - Select your Google project
   - Save
6. Go to "Settings" (gear icon) > "Authorized domains"
   - Add: `localhost:5173`
   - Add: `localhost` (for testing)
   - Add your production domain
7. Click "Save"

### Step 5: Access the Platform

**User Frontend**:
- URL: http://localhost:5173
- Features: Browse campaigns, donate, create campaigns, withdraw funds

**Admin Dashboard**:
- URL: http://localhost:3002
- Features: Moderate campaigns, review KYC, manage users

---

## 🧪 Testing Workflows

### Test 1: User Registration

1. Go to http://localhost:5173
2. Click "Sign Up"
3. Fill form:
   - Email: `test@example.com`
   - Password: `Test123!@#`
   - First Name: `John`
   - Last Name: `Doe`
   - Phone: `+225712345678`
4. Click "Create Account"
5. ✅ Should see dashboard

### Test 2: Google Sign-In

1. Go to http://localhost:5173/auth/login
2. Click "Sign in with Google"
3. Select Google account
4. ✅ Should create user and login

### Test 3: Create Campaign

1. Login first
2. Go to http://localhost:5173/create-campaign
3. Fill form:
   - Title: `Help Build a School`
   - Description: `We need to build a school for rural children`
   - Target Amount: `500000`
   - Category: `Education`
   - Duration: `60 days`
4. Click "Create Campaign"
5. ✅ Campaign created, redirected to campaign page

### Test 4: Make Donation (Guest)

1. Go to campaign page
2. Click "Donate"
3. Fill form:
   - First Name: `Jane`
   - Last Name: `Smith`
   - Phone: `+225798765432`
   - Amount: `10000`
4. Click "Continue to Payment"
5. ✅ Success page shown
6. Verify in database:
```sql
SELECT * FROM donations WHERE donor_phone='...' ORDER BY created_at DESC LIMIT 1;
```

### Test 5: Make Donation (Authenticated)

1. Login as user
2. Go to campaign page
3. Click "Donate"
4. Fill form (phone auto-filled from profile)
5. Click "Continue"
6. ✅ Donation recorded
7. Check user dashboard for donation history

### Test 6: Share Campaign

1. Go to campaign page
2. Click "Share"
3. Copy link: `http://localhost:5173/share/[campaignId]`
4. Open link in new tab
5. ✅ Should see "Shared with you" banner
6. Click "Contribute Now"
7. Make test donation

### Test 7: Withdrawal Process

1. Login as campaign creator (user who created campaign)
2. Go to Dashboard > My Campaigns
3. Click campaign with donations
4. Click "Withdraw Funds"
5. **Step 1 - Upload ID**:
   - Upload ID card image
   - Enter withdrawal amount: `50000`
   - Click "Continue"
   - ✅ Should show "Verification code sent"
6. **Step 2 - Email Verification**:
   - Find verification code in database:
   ```sql
   SELECT verification_code FROM withdrawals 
   WHERE user_id='...' 
   ORDER BY created_at DESC LIMIT 1;
   ```
   - Enter 6-digit code
   - Click "Verify"
   - ✅ Should show "Withdrawal Approved!"

### Test 8: Admin Dashboard

1. Go to http://localhost:3002
2. Click "Login"
3. Login with admin credentials (test admin user)
4. ✅ Should see dashboard with stats
5. Go to "Campaigns"
   - ✅ See list of all campaigns
   - Can approve/reject campaigns
6. Go to "Users"
   - ✅ See list of all users
   - Can ban/unban users
7. Go to "KYC"
   - ✅ See pending KYC documents
   - Can approve/reject

---

## 📊 Database Verification

### Check Users
```sql
SELECT id, email, firstName, lastName, role, kycStatus 
FROM users 
ORDER BY created_at DESC LIMIT 10;
```

### Check Campaigns
```sql
SELECT id, title, creator_id, current_amount, target_amount, status 
FROM campaigns 
ORDER BY created_at DESC LIMIT 10;
```

### Check Donations
```sql
SELECT id, campaign_id, donor_first_name, donor_last_name, donor_phone, amount 
FROM donations 
ORDER BY created_at DESC LIMIT 10;
```

### Check Withdrawals
```sql
SELECT id, user_id, amount, status, verification_code 
FROM withdrawals 
ORDER BY created_at DESC LIMIT 10;
```

---

## ⚙️ Configuration Files

### Frontend (.env.local)
Located at: `apps/frontend/.env.local`

```env
# Firebase configuration (already set up)
VITE_FIREBASE_API_KEY=AIzaSyAtDW7s-1qkN6v-x_8q-qb8p_9r_mZ1x0A
VITE_FIREBASE_AUTH_DOMAIN=givvly.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=givvly
VITE_FIREBASE_STORAGE_BUCKET=givvly.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=110018448604766848614
VITE_FIREBASE_APP_ID=1:110018448604766848614:web:a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p

# API Base URL
VITE_API_URL=http://localhost:3333/api/v1
```

### Backend (.env)
Located at: `apps/backend/.env`

Key variables:
```env
# Database
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=root
MYSQL_DATABASE=givvly_crowdfunding

# Firebase
FIREBASE_PROJECT_ID=givvly
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@givvly.iam.gserviceaccount.com

# Mail
RESEND_API_KEY=...

# Payment providers (fill in actual keys)
GENIUSPAY_PUBLIC_KEY=...
GENIUSPAY_SECRET_KEY=...
```

---

## 🔐 Creating Test Admin User

1. In MySQL, insert admin user:
```sql
INSERT INTO users (
  id, email, password_hash, first_name, last_name, role, 
  kyc_status, is_active, email_verified, created_at, updated_at
) VALUES (
  UUID(), 
  'admin@givvly.com', 
  '$2b$10$...hashedpassword...', 
  'Admin', 
  'User', 
  'ADMIN',
  'APPROVED',
  TRUE,
  TRUE,
  NOW(),
  NOW()
);
```

2. Or use backend endpoint:
```bash
curl -X POST http://localhost:3333/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@givvly.com",
    "password": "AdminPassword123!",
    "firstName": "Admin",
    "lastName": "User",
    "phone": "+225712345678",
    "countryCode": "CI"
  }'
```

3. Then manually update role in database:
```sql
UPDATE users SET role='ADMIN' WHERE email='admin@givvly.com';
```

---

## 📱 Mobile Testing

Test responsive design on mobile sizes:

**Chrome DevTools**:
1. Open Frontend URL
2. Press F12 (DevTools)
3. Press Ctrl+Shift+M (Toggle Device Toolbar)
4. Select device:
   - iPhone 12 (390x844)
   - Tablet (768x1024)
   - Desktop (1920x1080)

**Actual Mobile**:
1. Get your computer's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. On phone, visit: `http://YOUR_IP:5173`
3. Test all features on mobile

---

## 🚨 Troubleshooting

### Issue: "Cannot connect to database"
```
Solution:
1. Ensure MySQL is running
2. Check MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD
3. Verify database exists: givvly_crowdfunding
4. Try: mysql -u root -p -h localhost
```

### Issue: "Firebase initialization failed"
```
Solution:
1. Check if Firebase SDK is installed: npm list firebase
2. Verify .env.local has all Firebase variables
3. Check browser console for specific error
4. Verify VITE_FIREBASE_PROJECT_ID=givvly
```

### Issue: "Admin dashboard shows 401 Unauthorized"
```
Solution:
1. Verify user has ADMIN role
2. Check JWT token in localStorage
3. Verify admin.firebaseconfig is accepting the token
4. Check browser Network tab for authorization header
```

### Issue: "Donation form not submitting"
```
Solution:
1. Check browser console for validation errors
2. Verify phone format: +225XXXXXXXXXX
3. Check if campaign exists: GET /api/v1/campaigns/:id
4. Verify API response status (should be 200)
```

---

## 📞 Quick Support

### Common Commands
```bash
# Check database
mysql -u root -p givvly_crowdfunding

# Kill process on port
# Mac/Linux:
lsof -i :3333  # find PID
kill -9 <PID>

# Windows:
netstat -ano | findstr :3333
taskkill /PID <PID> /F

# View logs
tail -f logs/ace.log

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Launch Checklist

- [ ] MySQL is running
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed (including firebase)
- [ ] Admin dependencies installed
- [ ] Database migrations run
- [ ] Backend server started (port 3333)
- [ ] Frontend server started (port 5173)
- [ ] Admin server started (port 3002)
- [ ] Firebase Console configured
- [ ] Google OAuth enabled
- [ ] Authorized domains added
- [ ] Test user created
- [ ] Test admin user created
- [ ] Can access frontend at http://localhost:5173
- [ ] Can access admin at http://localhost:3002
- [ ] Can register/login
- [ ] Can create campaign
- [ ] Can make donation
- [ ] Can view admin dashboard

---

## 🎉 Ready to Launch!

All systems are ready. You can now:

1. **Test** - Run through all testing workflows
2. **Develop** - Add new features or customize
3. **Deploy** - Prepare for production (see deployment guide)

**Frontend**: http://localhost:5173  
**Admin**: http://localhost:3002  
**API**: http://localhost:3333/api/v1

Enjoy! 🚀

---

**Document Version**: 1.0
**Created**: 2026-05-18
**Status**: Ready for Launch ✅
