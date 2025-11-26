// app/lib/utils/auth.ts
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '~/lib/firebase';

export async function loginWithEmail(email: string, password: string) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user, error: null };
  } catch (error: any) {
    // Handle mock authentication case
    if (error.message.includes('Firebase not configured')) {
      return {
        user: null,
        error: 'Firebase authentication is not configured. Please set up Firebase environment variables.',
      };
    }

    return { user: null, error: error.message };
  }
}

export async function signupWithEmail(email: string, password: string, name: string = '') {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save user data to Firestore
    if (db) {
      try {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: name || user.email?.split('@')[0] || 'User',
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        });
      } catch (firestoreError) {
        console.error('Error saving user to Firestore:', firestoreError);

        // Continue even if Firestore fails - the user is still created in Auth
      }
    }

    return { user, error: null };
  } catch (error: any) {
    // Handle mock authentication case
    if (error.message.includes('Firebase not configured')) {
      return {
        user: null,
        error: 'Firebase authentication is not configured. Please set up Firebase environment variables.',
      };
    }

    return { user: null, error: error.message };
  }
}

export async function logout() {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error: any) {
    // Handle mock authentication case
    if (error.message.includes('Firebase not configured')) {
      return {
        error: 'Firebase authentication is not configured. Please set up Firebase environment variables.',
      };
    }

    return { error: error.message };
  }
}
