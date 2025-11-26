//app/lib/services/cloudflareStorage.ts
import type { ChatHistoryItem } from '~/lib/persistence/useChatHistory';
import { auth } from '~/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';

export class CloudflareStorageService {
  private _baseUrl: string;

  constructor() {
    this._baseUrl = '/api/chat-storage';
  }

  private async _getCurrentUser(): Promise<FirebaseUser | null> {
    return new Promise((resolve) => {
      // Handle both real Firebase auth and mock auth
      if (auth && typeof auth.onAuthStateChanged === 'function') {
        const unsubscribe = auth.onAuthStateChanged((user) => {
          unsubscribe();
          resolve(user);
        });
      } else {
        // Fallback for mock auth
        resolve(auth?.currentUser || null);
      }
    });
  }

  private async _getUserId(): Promise<string> {
    try {
      const user = await this._getCurrentUser();

      if (user?.uid) {
        return user.uid;
      }
    } catch (error) {
      console.warn('Error getting Firebase user:', error);
    }

    // Fallback to localStorage for development or when Firebase is not configured
    if (typeof window !== 'undefined') {
      // First check if we have a stored Firebase user ID
      const firebaseUserId = localStorage.getItem('firebase_user_id');

      if (firebaseUserId) {
        return firebaseUserId;
      }

      // Otherwise use anonymous user ID
      let userId = localStorage.getItem('codegenius_user_id');

      if (!userId) {
        userId = crypto.randomUUID();
        localStorage.setItem('codegenius_user_id', userId);
      }

      return userId;
    }

    return 'anonymous';
  }

  private async _getAuthToken(): Promise<string | null> {
    try {
      const user = await this._getCurrentUser();

      if (user && typeof user.getIdToken === 'function') {
        return await user.getIdToken();
      }
    } catch (error) {
      console.warn('Error getting Firebase ID token:', error);
    }

    // Fallback for development
    return localStorage.getItem('auth_token') || 'demo-auth-token';
  }

  private async _fetchWithAuth(url: string, options: RequestInit = {}) {
    const userId = await this._getUserId();
    const authToken = await this._getAuthToken();

    const headers = new Headers(options.headers);
    headers.set('X-User-ID', userId);
    headers.set('Content-Type', 'application/json');

    if (authToken) {
      headers.set('Authorization', `Bearer ${authToken}`);
    }

    return fetch(url, {
      ...options,
      headers,
    });
  }

  async saveChat(chat: ChatHistoryItem): Promise<boolean> {
    try {
      const response = await this._fetchWithAuth(`${this._baseUrl}?action=save-chat`, {
        method: 'POST',
        body: JSON.stringify(chat),
      });

      if (!response.ok) {
        console.error('Failed to save chat:', response.status, response.statusText);
      }

      return response.ok;
    } catch (error) {
      console.error('Failed to save chat to Cloudflare:', error);
      return false;
    }
  }

  async getChat(chatId: string): Promise<ChatHistoryItem | null> {
    try {
      const response = await this._fetchWithAuth(`${this._baseUrl}?action=get-chat`, {
        method: 'POST',
        body: JSON.stringify({ chatId }),
      });

      if (response.ok) {
        const data = (await response.json()) as { error?: string } | ChatHistoryItem;
        return (data as any).error ? null : (data as ChatHistoryItem);
      }

      return null;
    } catch (error) {
      console.error('Failed to get chat from Cloudflare:', error);
      return null;
    }
  }

  async getUserChats(): Promise<ChatHistoryItem[]> {
    try {
      console.log('Fetching user chats from Cloudflare...');

      const response = await this._fetchWithAuth(this._baseUrl);

      if (response.ok) {
        const data = await response.json();
        console.log(`Retrieved ${Array.isArray(data) ? data.length : 0} chats from Cloudflare`);

        return Array.isArray(data) ? data : [];
      }

      console.error('Failed to get user chats:', response.status, response.statusText);

      return [];
    } catch (error) {
      console.error('Failed to get user chats from Cloudflare:', error);
      return [];
    }
  }

  async deleteChat(chatId: string): Promise<boolean> {
    try {
      const response = await this._fetchWithAuth(`${this._baseUrl}?action=delete-chat`, {
        method: 'POST',
        body: JSON.stringify({ chatId }),
      });

      return response.ok;
    } catch (error) {
      console.error('Failed to delete chat from Cloudflare:', error);
      return false;
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      // Wait for auth to be ready
      await this._getCurrentUser();

      const response = await this._fetchWithAuth(`${this._baseUrl}?action=ping`);
      const isAvailable = response.ok;

      console.log('Cloudflare storage availability check:', isAvailable ? 'available' : 'not available');

      return isAvailable;
    } catch (error) {
      console.warn('Cloudflare storage availability check failed:', error);
      return false;
    }
  }

  async syncLocalToCloud(localChats: ChatHistoryItem[]): Promise<number> {
    let successCount = 0;

    console.log(`Starting sync of ${localChats.length} local chats to Cloudflare...`);

    for (const chat of localChats) {
      const success = await this.saveChat(chat);

      if (success) {
        successCount++;
      }
    }

    console.log(`Successfully synced ${successCount}/${localChats.length} chats to Cloudflare`);

    return successCount;
  }

  async syncCloudToLocal(): Promise<ChatHistoryItem[]> {
    return this.getUserChats();
  }
}

export const cloudflareStorage = new CloudflareStorageService();
