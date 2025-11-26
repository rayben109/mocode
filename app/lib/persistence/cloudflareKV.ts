//app/lib/persistence/cloudflareKV.ts
import type { Message } from 'ai';
import type { IChatMetadata } from './db';
import type { ChatHistoryItem } from './useChatHistory';

// Cloudflare KV types
interface KVNamespace {
  get(key: string, type?: 'text' | 'json' | 'arrayBuffer' | 'stream'): Promise<any>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: {
    prefix?: string;
    limit?: number;
    cursor?: string;
  }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>;
}

declare global {
  interface Env {
    KV: KVNamespace;
  }
}

const CHAT_PREFIX = 'chat:';
const USER_PREFIX = 'user:';

export class CloudflareKVPersistence {
  private _kv: KVNamespace;

  constructor(kvNamespace: KVNamespace) {
    this._kv = kvNamespace;
  }

  // Generate a unique key for a chat
  private _getChatKey(chatId: string): string {
    return `${CHAT_PREFIX}${chatId}`;
  }

  // Generate a key for user's chat list
  private _getUserChatsKey(userId: string): string {
    return `${USER_PREFIX}${userId}:chats`;
  }

  // Save chat to KV
  async saveChat(chat: ChatHistoryItem): Promise<void> {
    const key = this._getChatKey(chat.id);
    await this._kv.put(key, JSON.stringify(chat));
  }

  // Get chat by ID
  async getChat(chatId: string): Promise<ChatHistoryItem | null> {
    const key = this._getChatKey(chatId);
    const data = await this._kv.get(key, 'json');

    return data as ChatHistoryItem | null;
  }

  // Get all chats for a user
  async getUserChats(userId: string): Promise<ChatHistoryItem[]> {
    const userChatsKey = this._getUserChatsKey(userId);
    const chatIds = ((await this._kv.get(userChatsKey, 'json')) as string[]) || [];

    const chats: ChatHistoryItem[] = [];

    for (const chatId of chatIds) {
      const chat = await this.getChat(chatId);

      if (chat) {
        chats.push(chat);
      }
    }

    return chats.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // Add chat to user's list
  async addChatToUser(userId: string, chatId: string): Promise<void> {
    const userChatsKey = this._getUserChatsKey(userId);
    const chatIds = ((await this._kv.get(userChatsKey, 'json')) as string[]) || [];

    if (!chatIds.includes(chatId)) {
      chatIds.push(chatId);
      await this._kv.put(userChatsKey, JSON.stringify(chatIds));
    }
  }

  // Delete chat
  async deleteChat(chatId: string, userId: string): Promise<void> {
    const key = this._getChatKey(chatId);
    await this._kv.delete(key);

    // Remove from user's chat list
    const userChatsKey = this._getUserChatsKey(userId);
    const chatIds = ((await this._kv.get(userChatsKey, 'json')) as string[]) || [];
    const updatedChatIds = chatIds.filter((id) => id !== chatId);
    await this._kv.put(userChatsKey, JSON.stringify(updatedChatIds));
  }

  // Update chat messages
  async updateChatMessages(chatId: string, messages: Message[]): Promise<void> {
    const chat = await this.getChat(chatId);

    if (chat) {
      chat.messages = messages;
      chat.timestamp = new Date().toISOString();
      await this.saveChat(chat);
    }
  }

  // Update chat metadata
  async updateChatMetadata(chatId: string, metadata: IChatMetadata): Promise<void> {
    const chat = await this.getChat(chatId);

    if (chat) {
      chat.metadata = metadata;
      chat.timestamp = new Date().toISOString();
      await this.saveChat(chat);
    }
  }

  // Search chats by content
  async searchChats(userId: string, query: string): Promise<ChatHistoryItem[]> {
    const chats = await this.getUserChats(userId);

    return chats.filter(
      (chat) =>
        chat.description?.toLowerCase().includes(query.toLowerCase()) ||
        chat.messages.some((msg: Message) => msg.content.toLowerCase().includes(query.toLowerCase())),
    );
  }
}

// Firebase authentication integration
export function getAuthenticatedUserId(): string {
  // Check if Firebase auth is available
  if (typeof window !== 'undefined') {
    // Check for Firebase user in localStorage (this should be set by your Firebase auth implementation)
    const firebaseUser = localStorage.getItem('firebase_user');

    if (firebaseUser) {
      try {
        const user = JSON.parse(firebaseUser);

        if (user.uid) {
          return user.uid;
        }
      } catch (error) {
        console.error('Failed to parse Firebase user:', error);
      }
    }

    // Check for Firebase auth token
    const authToken = localStorage.getItem('firebase_auth_token');

    if (authToken) {
      /*
       * In a real implementation, you would decode the JWT to get the user ID
       * For now, we'll use a fallback approach
       */
      const userId = localStorage.getItem('firebase_user_id');

      if (userId) {
        return userId;
      }
    }
  }

  throw new Error('User must be authenticated with Firebase to access Cloudflare storage');
}

// Fallback for development/testing (optional)
export function getUserId(): string {
  try {
    return getAuthenticatedUserId();
  } catch {
    // Fallback to anonymous mode for development
    if (typeof window !== 'undefined') {
      let userId = localStorage.getItem('codegenius_anonymous_id');

      if (!userId) {
        userId = crypto.randomUUID();
        localStorage.setItem('codegenius_anonymous_id', userId);
      }

      return `anonymous:${userId}`;
    }

    return 'anonymous';
  }
}

// Singleton instance
let kvInstance: CloudflareKVPersistence | null = null;

export function getCloudflareKV(): CloudflareKVPersistence | null {
  /*
   * In Cloudflare Pages Functions, the KV binding is available through env
   * For client-side usage, we'll use the API endpoint instead
   */
  if (typeof process !== 'undefined' && process.env.KV) {
    if (!kvInstance) {
      kvInstance = new CloudflareKVPersistence(process.env.KV as any);
    }

    return kvInstance;
  }

  // For client-side usage, return null to indicate API should be used
  return null;
}
