//app/lib/hooks/useAuth.ts
import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { auth } from '~/lib/firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      setInitialized(true);

      // Store user info for CloudflareStorageService
      if (firebaseUser) {
        localStorage.setItem(
          'firebase_user',
          JSON.stringify({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          }),
        );
        localStorage.setItem('firebase_user_id', firebaseUser.uid);
      } else {
        localStorage.removeItem('firebase_user');
        localStorage.removeItem('firebase_user_id');
      }
    });

    return () => unsubscribe();
  }, []);

  return {
    user,
    loading,
    initialized,
    isAuthenticated: !!user,
    userId: user?.uid || null,
  };
}

export function useIsAuthenticated() {
  const { user, loading, initialized } = useAuth();
  return {
    isAuthenticated: !!user,
    loading,
    initialized,
  };
}
