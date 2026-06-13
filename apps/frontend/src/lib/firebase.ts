// Firebase Configuration for Web
// This is the client-side config (not the admin SDK)
// Values come from: Firebase Console > Project Settings > Your Apps

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialize Firebase (when needed)
export async function initializeFirebase() {
  try {
    const { initializeApp } = await import('firebase/app')
    const { getAuth, GoogleAuthProvider, signInWithPopup } = await import('firebase/auth')
    
    const app = initializeApp(firebaseConfig)
    const auth = getAuth(app)
    const googleProvider = new GoogleAuthProvider()
    
    return { app, auth, googleProvider, signInWithPopup }
  } catch (error) {
    console.error('Firebase initialization failed:', error)
    throw error
  }
}

// Sign in with Google
export async function signInWithGoogle() {

  try {
    const { auth, googleProvider, signInWithPopup } = await initializeFirebase()
    const result = await signInWithPopup(auth, googleProvider)
    
    // Get the ID token
    const idToken = await result.user.getIdToken()
    
    return {
      user: result.user,
      idToken: idToken,
      email: result.user.email,
      displayName: result.user.displayName,
      photoURL: result.user.photoURL,
    }
  } catch (error: any) {
    console.error('Google sign-in failed:', error)
    throw error
  }
}
