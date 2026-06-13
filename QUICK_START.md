# GIVVLY - Quick Start Guide for Testing

## 🎯 What's New

1. **Facebook login REMOVED** - Only Google OAuth + Email/Password
2. **Campaign creation PROTECTED** - Only logged-in users can create
3. **Profile pictures** - Users can upload, view, and delete profile pictures
4. **Profile page** - New `/profile` route for account management

## 🚀 Quick Start (5 minutes)

### Open 2 Terminal Windows

**Terminal 1 - Backend:**
```bash
cd "f:\PPE\Nouveau dossier\givvly-platform\apps\backend"
npm run dev
# Server starts at http://localhost:3333
```

**Terminal 2 - Frontend:**
```bash
cd "f:\PPE\Nouveau dossier\givvly-platform\apps\frontend"
npm run dev
# Opens at http://localhost:5173
```

## 📱 Test Flow (2 minutes)

### 1. Register
1. Go to http://localhost:5173/auth/register
2. Fill form:
   - First name: Jean
   - Last name: Dupont
   - Email: jean@example.com
   - Phone: +221 77 123 45 67
   - Country: Sénégal
   - Password: MyPassword123!@
   - Accept terms ✓
3. Click "Inscrire"
4. ✅ Should see dashboard or redirect to login

### 2. Login
1. Go to http://localhost:5173/auth/login
2. Email: jean@example.com
3. Password: MyPassword123!@
4. Click "Se connecter"
5. ✅ Should see dashboard
6. OR try Google (will use mock in dev)

### 3. Create Campaign
1. Click menu → "Créer une campagne"
2. OR go directly to http://localhost:5173/campaigns/create
3. Fill form:
   - Title: École Solidaire
   - Amount: 1000000
   - Category: Éducation
   - Description: Help build a school
4. Click "Publier la campagne"
5. ✅ Should see campaign page

### 4. Update Profile
1. Click profile icon (top right) → "Mon profil"
2. OR go directly to http://localhost:5173/profile
3. Upload a profile picture:
   - Click "Choisir une nouvelle photo"
   - Select any JPG/PNG image (< 2MB)
   - Click "Mettre à jour"
   - ✅ Picture uploads and displays
4. Update info:
   - Change first name, bio, phone
   - Click "Enregistrer les modifications"
   - ✅ Changes saved

## 🔑 Test Credentials

**Email+Password Login:**
- Email: jean@example.com
- Password: MyPassword123!@

**Google Login:**
- Click "Continuer avec Google"
- Uses mock login in development
- Returns test user: user@example.com

## 📊 Database Check

To verify data was saved:

**MySQL Command:**
```sql
-- Check users created
SELECT id, email, firstName, profilePictureUrl FROM users;

-- Check campaigns
SELECT id, title, creatorId FROM campaigns;

-- Check user has profile picture
SELECT email, profilePictureUrl FROM users WHERE profilePictureUrl IS NOT NULL;
```

## ❌ Test Auth Protection

These should fail when NOT logged in:

1. Try to access `/campaigns/create` while logged out
   - ✅ Should redirect to login

2. Try to access `/profile` while logged out
   - ✅ Should redirect to login

3. Try to POST to `/api/v1/campaigns` with no token
   - ✅ Should return 401 Unauthorized

## 📁 File Structure

```
givvly-platform/
├── apps/
│   ├── backend/
│   │   ├── app/
│   │   │   ├── Controllers/Http/
│   │   │   │   ├── AuthController.ts ✓ (Login, register, Google OAuth)
│   │   │   │   ├── CampaignsController.ts ✓ (Auth required)
│   │   │   │   └── ProfileController.ts ✅ NEW! (Profile, picture upload)
│   │   │   └── Models/
│   │   │       └── User.ts (has profilePictureUrl column)
│   │   ├── start/
│   │   │   └── routes.ts ✓ (Updated with /profile routes)
│   │   ├── public/
│   │   │   └── uploads/
│   │   │       └── profiles/ (Profile pictures stored here)
│   │   └── .env (Firebase config ready)
│   │
│   └── frontend/
│       ├── src/
│       │   ├── pages/
│       │   │   ├── AuthPages.tsx ✓ (Facebook removed!)
│       │   │   ├── CreateCampaignPage.tsx ✓ (Auth check)
│       │   │   └── ProfilePage.tsx ✅ NEW! (Profile + picture)
│       │   ├── hooks/
│       │   │   └── useAuth.ts (Auth context)
│       │   ├── lib/
│       │   │   └── firebase.ts (Google OAuth config)
│       │   └── routeTree.tsx ✓ (Profile route added)
│       │
│       └── node_modules/ (All dependencies ready)
│
└── IMPLEMENTATION_COMPLETE.md ✅ NEW! (This document)
```

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Cannot find ProfileController" | Check file exists in Controllers/Http/ |
| Profile picture won't upload | Check file < 2MB and is JPG/PNG/GIF/WebP |
| "Cannot POST /api/v1/profile/me/upload-picture" | Make sure token is in Authorization header |
| 401 Unauthorized on profile page | Re-login, token might be expired |
| Campaign creation redirects to login | Check token stored in localStorage |
| Google login shows mock user | Normal for development - use real Firebase key in prod |

## 💾 Database Setup

If `profilePictureUrl` column is missing:

```sql
-- Connect to your MySQL database
USE givvly_crowdfunding;

-- Add column if it doesn't exist
ALTER TABLE users ADD COLUMN profilePictureUrl VARCHAR(500) NULL AFTER phone;

-- Verify
DESCRIBE users;
-- Should see: profilePictureUrl | varchar(500) | YES | NULL
```

## 🎬 Next Steps

1. ✅ Test all features (5 min flow above)
2. ✅ Verify database has all data
3. ✅ Check profile pictures stored in `/public/uploads/profiles/`
4. ⏭️ Configure real Firebase keys for production
5. ⏭️ Setup email verification (currently logged but not sent)
6. ⏭️ Deploy to production server

## 📞 Support

All code is fully documented with comments. Check:
- Backend: `app/Controllers/Http/ProfileController.ts` (165 lines, well-commented)
- Frontend: `pages/ProfilePage.tsx` (381 lines, well-commented)

---

**Version**: 1.0
**Date**: May 19, 2026
**Status**: Ready for Testing ✅
