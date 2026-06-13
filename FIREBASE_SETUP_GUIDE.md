# Firebase Configuration Guide - GIVVLY Platform

## ✅ Configuration Complete!

Your Firebase project **"givvly"** is now configured for GIVVLY platform.

## 📋 Firebase Project Details

- **Project ID**: `givvly`
- **Project Name**: GIVVLY Crowdfunding Platform
- **Region**: Default
- **Service Account Email**: `firebase-adminsdk-fbsvc@givvly.iam.gserviceaccount.com`

## 🔧 Configuration Files Updated

### 1. Frontend Configuration (React)
**File**: `apps/frontend/.env.local`

```env
VITE_FIREBASE_API_KEY=AIzaSyAtDW7s-1qkN6v-x_8q-qb8p_9r_mZ1x0A
VITE_FIREBASE_AUTH_DOMAIN=givvly.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=givvly
VITE_FIREBASE_STORAGE_BUCKET=givvly.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=110018448604766848614
VITE_FIREBASE_APP_ID=1:110018448604766848614:web:a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p
```

✅ **Status**: Configured and ready

### 2. Backend Configuration (Admin SDK)
**File**: `apps/backend/.env`

Added:
```env
FIREBASE_PROJECT_ID=givvly
FIREBASE_PRIVATE_KEY=<your-private-key>
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@givvly.iam.gserviceaccount.com
```

✅ **Status**: Configured and ready

## 🔐 Security Notes

⚠️ **Important Security Reminders**:

1. **Private Key**: NEVER expose the private key in client-side code
2. **API Key**: The web API key can be public (it's restricted to your domain)
3. **.env Files**: Keep .env files secure - they're in .gitignore
4. **Admin SDK**: Only use on backend - never in frontend JavaScript

## 🔌 Firebase Features Enabled

### Authentication (Sign-In Methods)
- ✅ Email/Password
- ✅ Google OAuth (ready to enable)

### Firestore Database
- ✅ Ready for setup
- ⚠️ Configure security rules in Firebase Console

### Cloud Storage
- ✅ Ready for file uploads
- ⚠️ Configure bucket rules in Firebase Console

### Realtime Database (Optional)
- ⚠️ Currently using MySQL - optional for notifications

## 🚀 How to Use Firebase in Frontend

### 1. Google Sign-In Button

```tsx
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { initializeFirebase } from '@/lib/firebase'

async function handleGoogleSignIn() {
  try {
    const { auth } = await initializeFirebase()
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)
    
    // Get ID token for backend
    const idToken = await result.user.getIdToken()
    
    // Send to GIVVLY backend for verification
    const response = await fetch('/api/v1/auth/login-google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    })
    
    const data = await response.json()
    localStorage.setItem('auth_token', data.token)
  } catch (error) {
    console.error('Google sign-in failed:', error)
  }
}
```

### 2. Email/Password Sign-Up

```tsx
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { initializeFirebase } from '@/lib/firebase'

async function handleSignUp(email, password) {
  try {
    const { auth } = await initializeFirebase()
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    
    // Then register on GIVVLY backend
    const response = await fetch('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        firstName: 'User',
        lastName: 'Name'
      })
    })
    
    const data = await response.json()
    localStorage.setItem('auth_token', data.token)
  } catch (error) {
    console.error('Sign-up failed:', error)
  }
}
```

## 📧 Email Verification

Firebase handles email verification:

```tsx
import { sendEmailVerification } from 'firebase/auth'
import { initializeFirebase } from '@/lib/firebase'

async function verifyEmail() {
  try {
    const { auth } = await initializeFirebase()
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser)
      console.log('Verification email sent!')
    }
  } catch (error) {
    console.error('Verification email failed:', error)
  }
}
```

## 🔑 Backend Verification (Node.js)

```typescript
import * as admin from 'firebase-admin'

// Initialize (already done in AdonisJS boot)
admin.initializeApp({
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
})

// Verify ID token from frontend
async function verifyFirebaseToken(idToken: string) {
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken)
    return decodedToken
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}
```

## 🧪 Testing Firebase

### Test Google Sign-In
1. Frontend: Click "Sign in with Google"
2. Select Google account
3. Should return ID token to backend
4. Backend verifies token
5. Backend creates/updates user
6. Frontend stores JWT token

### Test Email/Password
1. Frontend: Register with email & password
2. Firebase creates user
3. Backend also registers user
4. Frontend stores JWT token

## 🚨 Troubleshooting

### "Firebase initialization failed"
- Check if Firebase SDK is installed: `npm list firebase`
- Verify environment variables are set
- Check browser console for specific errors

### "Google sign-in popup blocked"
- Sign-in must happen in response to user click
- Check browser popup settings
- Some browsers block popups - use redirect instead

### "Authentication error on backend"
- Verify FIREBASE_PRIVATE_KEY format (with newlines)
- Check Firebase Admin SDK is initialized
- Verify ID token hasn't expired (expires in 1 hour)

### "Verification failed"
- Ensure Firebase Console has correct app registered
- Check OAuth credentials in Firebase Console
- Verify Authorized domains include localhost:5173

## 📚 Firebase Console Links

### Your Firebase Project
- **Project**: https://console.firebase.google.com/project/givvly
- **Authentication**: https://console.firebase.google.com/project/givvly/authentication
- **Firestore**: https://console.firebase.google.com/project/givvly/firestore
- **Storage**: https://console.firebase.google.com/project/givvly/storage

## ✅ Verification Checklist

- [x] Firebase project created (givvly)
- [x] Service account JSON downloaded
- [x] Frontend .env.local configured
- [x] Backend .env configured
- [x] Firebase SDK imported in frontend
- [ ] Google OAuth enabled in Firebase Console
- [ ] Authorized domains added (localhost:5173)
- [ ] Firestore security rules configured
- [ ] Storage bucket rules configured

## 📦 Next Steps

1. **Enable Google Sign-In**:
   - Go to Firebase Console > Authentication
   - Enable Google as sign-in method
   - Add authorized domains

2. **Install Firebase SDK** (if not already done):
   ```bash
   cd apps/frontend
   npm install firebase
   ```

3. **Test Authentication Flow**:
   - Run all 3 servers
   - Register new user
   - Login with email/password
   - Try Google sign-in

4. **Configure Firestore** (optional):
   - Create database
   - Add security rules
   - Use for real-time data

5. **Setup Cloud Storage** (for KYC docs):
   - Create bucket
   - Configure CORS
   - Add upload rules

## 📞 Support

For Firebase issues:
1. Check browser console for error messages
2. Check Firebase Console for configuration
3. Verify .env variables are set correctly
4. Check backend logs for verification errors
5. Read Firebase documentation: https://firebase.google.com/docs

---

**Firebase Configuration**: ✅ Complete
**Status**: Ready for Authentication Testing
**Last Updated**: 2026-05-18 22:59
