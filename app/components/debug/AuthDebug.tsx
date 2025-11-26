//app/components/debug/AuthDebug.tsx
import { useState, useEffect } from 'react';
import { useAuth } from '~/lib/hooks/useAuth';
import { cloudflareStorage } from '~/lib/services/cloudflareStorage';
import { auth } from '~/lib/firebase';

export function AuthDebug() {
  const { user, loading, initialized, isAuthenticated } = useAuth();
  const [cloudflareStatus, setCloudflareStatus] = useState<string>('checking...');
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const checkStatuses = async () => {
      const info: any = {
        authInitialized: initialized,
        authLoading: loading,
        isAuthenticated,
        userId: user?.uid || 'none',
        userEmail: user?.email || 'none',
        firebaseConfigured: !!auth && typeof auth.onAuthStateChanged === 'function',
        localStorage: {
          firebaseUser: !!localStorage.getItem('firebase_user'),
          firebaseUserId: localStorage.getItem('firebase_user_id'),
          codegeniusUserId: localStorage.getItem('codegenius_user_id'),
        },
      };

      setDebugInfo(info);

      if (initialized) {
        try {
          const isAvailable = await cloudflareStorage.isAvailable();
          setCloudflareStatus(isAvailable ? 'available' : 'not available');
        } catch (error) {
          setCloudflareStatus(`error: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    };

    checkStatuses();
  }, [user, loading, initialized, isAuthenticated]);

  const testCloudflareSync = async () => {
    try {
      console.log('Testing Cloudflare sync...');

      const chats = await cloudflareStorage.getUserChats();
      console.log('Cloudflare chats:', chats);
      alert(`Found ${chats.length} chats in Cloudflare`);
    } catch (error) {
      console.error('Cloudflare sync test failed:', error);
      alert(`Cloudflare sync failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  // Only show in development
  if (import.meta.env.PROD) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg shadow-lg text-xs max-w-sm">
      <h3 className="font-bold mb-2">Auth Debug Info</h3>
      <div className="space-y-1">
        <div>Auth Loading: {loading ? 'Yes' : 'No'}</div>
        <div>Auth Initialized: {initialized ? 'Yes' : 'No'}</div>
        <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
        <div>User ID: {debugInfo.userId}</div>
        <div>User Email: {debugInfo.userEmail}</div>
        <div>Firebase Configured: {debugInfo.firebaseConfigured ? 'Yes' : 'No'}</div>
        <div>Cloudflare Status: {cloudflareStatus}</div>
        <div className="mt-2">
          <strong>LocalStorage:</strong>
          <div>Firebase User: {debugInfo.localStorage?.firebaseUser ? 'Set' : 'Not set'}</div>
          <div>Firebase User ID: {debugInfo.localStorage?.firebaseUserId || 'Not set'}</div>
          <div>Anonymous ID: {debugInfo.localStorage?.codegeniusUserId || 'Not set'}</div>
        </div>
        <button
          onClick={testCloudflareSync}
          className="mt-2 bg-blue-600 px-2 py-1 rounded text-xs"
          disabled={!initialized}
        >
          Test Cloudflare Sync
        </button>
      </div>
    </div>
  );
}
