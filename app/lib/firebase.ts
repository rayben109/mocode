// app/lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration - use environment variables if available, otherwise fallback to hardcoded values
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyD5abOlWAiMTGU4KyLEYVsrkijOV0kg6B8',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'codegenius-84090.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'codegenius-84090',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'codegenius-84090.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '467350219963',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:467350219963:web:6dae48d65a5c65e55acd9e',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-S6FN20MY5J',
};

// Check if Firebase config is available
const hasFirebaseConfig = Object.values(firebaseConfig).every((value) => value !== undefined && value !== '');

// Initialize Firebase only if config is available
let firebaseApp: any = null;
let auth: Auth;
let db: any = null;

if (hasFirebaseConfig) {
  try {
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);

    // Add the missing method to the real auth instance as well
    if (auth && typeof (auth as any)._getRecaptchaConfig !== 'function') {
      (auth as any)._getRecaptchaConfig = () => null;
    }
  } catch (error) {
    console.error('Firebase initialization error:', error);

    // Fallback to mock auth if initialization fails
    auth = createMockAuth();
  }
} else {
  console.warn('Firebase configuration not found. Using mock authentication for development.');
  auth = createMockAuth();
}

// Mock auth for development when Firebase is not configured
function createMockAuth(): Auth {
  return {
    currentUser: null,
    onAuthStateChanged: (callback: any) => {
      // Call the callback immediately with null to indicate no user is authenticated
      callback(null);

      // Return unsubscribe function
      return () => {
        // No-op unsubscribe function for mock auth
      };
    },
    signInWithEmailAndPassword: async () => {
      throw new Error('Firebase not configured. Please set up Firebase environment variables.');
    },
    createUserWithEmailAndPassword: async () => {
      throw new Error('Firebase not configured. Please set up Firebase environment variables.');
    },
    signOut: async () => {
      throw new Error('Firebase not configured. Please set up Firebase environment variables.');
    },

    // Add missing method to prevent errors
    _getRecaptchaConfig: () => null,
  } as any;
}

export { auth, db };
export default firebaseApp;
