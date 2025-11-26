//app/components/debug/CloudflareTest.tsx - Create this new component
import { useState } from 'react';
import { cloudflareStorage } from '~/lib/services/cloudflareStorage';
import { useAuth } from '~/lib/hooks/useAuth';

export function CloudflareTest() {
  const { user, isAuthenticated } = useAuth();
  const [result, setResult] = useState<string>('Not tested');
  const [loading, setLoading] = useState(false);

  const testCloudflareSync = async () => {
    setLoading(true);

    try {
      console.log('🔍 Testing Cloudflare sync...');

      // Test 1: Check availability
      const isAvailable = await cloudflareStorage.isAvailable();
      console.log('✅ Cloudflare available:', isAvailable);

      // Test 2: Get user chats
      const chats = await cloudflareStorage.getUserChats();
      console.log('✅ Retrieved chats:', chats);

      // Test 3: Save a test chat
      const testChat = {
        id: 'frontend-test-' + Date.now(),
        messages: [{ id: '1', role: 'user' as const, content: 'Frontend test' }],
        timestamp: new Date().toISOString(),
        description: 'Frontend Test Chat',
      };

      const saveResult = await cloudflareStorage.saveChat(testChat);
      console.log('✅ Save result:', saveResult);

      setResult(`Available: ${isAvailable}, Chats: ${chats.length}, Save: ${saveResult}`);
    } catch (error) {
      console.error('❌ Test failed:', error);
      setResult(`Error: ${error instanceof Error ? error.message : String(error)}`);
    }
    setLoading(false);
  };

  // Only show in development
  if (import.meta.env.PROD) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 bg-blue-800 text-white p-4 rounded-lg shadow-lg text-xs max-w-sm z-50">
      <h3 className="font-bold mb-2">Cloudflare Frontend Test</h3>
      <div className="mb-2 text-xs">
        <div>Auth: {isAuthenticated ? 'Yes' : 'No'}</div>
        <div>User ID: {user?.uid || 'None'}</div>
        <div>Email: {user?.email || 'None'}</div>
      </div>
      <div className="mb-2">Status: {result}</div>
      <button
        onClick={testCloudflareSync}
        disabled={loading}
        className="bg-blue-600 px-3 py-1 rounded text-xs disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Cloudflare'}
      </button>
    </div>
  );
}
