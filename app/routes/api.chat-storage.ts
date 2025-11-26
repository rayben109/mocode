//app/routes/api.chat-storage.ts
import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from '@remix-run/cloudflare';
import type { ChatHistoryItem } from '~/lib/persistence/useChatHistory';

// Helper function to extract user ID and validate auth
function getUserIdFromRequest(request: Request): string {
  const authHeader = request.headers.get('Authorization');
  const userId = request.headers.get('X-User-ID');

  if (!authHeader || !authHeader.startsWith('Bearer ') || !userId) {
    throw new Error('Authentication required');
  }

  return userId;
}

// Helper to get KV binding
function getKV(context: any) {
  const env = context.cloudflare?.env;
  console.log('Available environment keys:', Object.keys(env || {}));

  const KV = env?.KV || env?.CHAT_STORAGE;

  if (!KV) {
    console.error('KV not available. Available env keys:', Object.keys(env || {}));
    throw new Error('KV storage not configured');
  }

  console.log('Using KV binding:', KV ? 'Found' : 'Not found');

  return KV;
}

export const loader = async ({ request, context }: LoaderFunctionArgs) => {
  console.log('=== REMIX LOADER START ===');

  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action');
    console.log('Loader action:', action);

    const userId = getUserIdFromRequest(request);
    console.log('Loader user ID:', userId);

    if (action === 'ping') {
      console.log('Ping requested via loader');
      return json({ status: 'ok', timestamp: new Date().toISOString(), source: 'remix-loader' });
    }

    const KV = getKV(context);
    console.log('KV available in loader');

    // Get all user chats
    const userChatsKey = `user:${userId}:chats`;
    const chatIds = ((await KV.get(userChatsKey, 'json')) as string[]) || [];
    console.log(`Loader found ${chatIds.length} chat IDs`);

    const chats: ChatHistoryItem[] = [];

    for (const chatId of chatIds) {
      const chatKey = `chat:${chatId}`;
      const chatData = await KV.get(chatKey, 'json');

      if (chatData) {
        chats.push(chatData as ChatHistoryItem);
      }
    }

    chats.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    console.log(`Loader returning ${chats.length} chats`);

    return json(chats);
  } catch (error) {
    console.error('Loader error:', error);

    if (error instanceof Error && error.message === 'Authentication required') {
      return json({ error: 'Authentication required' }, { status: 401 });
    }

    return json(
      {
        error: 'Loader error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
};

export const action = async ({ request, context }: ActionFunctionArgs) => {
  console.log('=== REMIX ACTION START ===');
  console.log('Request method:', request.method);

  try {
    const url = new URL(request.url);
    const actionParam = url.searchParams.get('action');
    console.log('Action param:', actionParam);

    const userId = getUserIdFromRequest(request);
    console.log('Action user ID:', userId);

    const KV = getKV(context);
    console.log('KV available in action');

    if (actionParam === 'save-chat') {
      console.log('Processing save-chat action');

      let chatData: ChatHistoryItem;

      try {
        const requestText = await request.text();
        console.log('Raw request body length:', requestText.length);
        console.log('Raw request body preview:', requestText.substring(0, 200) + '...');

        chatData = JSON.parse(requestText);
        console.log('Parsed chat data:', {
          id: chatData.id,
          hasMessages: !!chatData.messages,
          messageCount: chatData.messages?.length || 0,
          description: chatData.description,
        });
      } catch (parseError) {
        console.error('JSON parse error:', parseError);

        const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parse error';

        return json({ error: 'Invalid JSON data', details: errorMessage }, { status: 400 });
      }

      if (!chatData.id) {
        console.error('Missing chat ID');
        return json({ error: 'Chat ID is required' }, { status: 400 });
      }

      try {
        // Store chat data with size check
        const chatDataString = JSON.stringify(chatData);
        const sizeInBytes = new TextEncoder().encode(chatDataString).length;
        console.log(`Chat data size: ${sizeInBytes} bytes`);

        if (sizeInBytes > 25 * 1024 * 1024) {
          // 25MB limit
          throw new Error(`Chat data too large: ${sizeInBytes} bytes`);
        }

        const chatKey = `chat:${chatData.id}`;
        await KV.put(chatKey, chatDataString);
        console.log(`Successfully saved chat to: ${chatKey}`);

        // Update user's chat list
        const userChatsKey = `user:${userId}:chats`;
        const existingChats = ((await KV.get(userChatsKey, 'json')) as string[]) || [];

        if (!existingChats.includes(chatData.id)) {
          existingChats.push(chatData.id);
          await KV.put(userChatsKey, JSON.stringify(existingChats));
          console.log(`Added chat ${chatData.id} to user chat list`);
        } else {
          console.log(`Chat ${chatData.id} already in user chat list`);
        }

        return json({ success: true, chatId: chatData.id });
      } catch (kvError) {
        console.error('KV operation error:', kvError);
        return json(
          {
            error: 'KV operation failed',
            details: kvError instanceof Error ? kvError.message : 'Unknown KV error',
          },
          { status: 500 },
        );
      }
    }

    if (actionParam === 'get-chat') {
      const body = (await request.json()) as { chatId?: string };
      const chatId = body?.chatId;

      if (!chatId) {
        return json({ error: 'Chat ID is required' }, { status: 400 });
      }

      const chatKey = `chat:${chatId}`;
      const chatData = await KV.get(chatKey, 'json');

      return chatData ? json(chatData) : json({ error: 'Chat not found' }, { status: 404 });
    }

    if (actionParam === 'delete-chat') {
      const body = (await request.json()) as { chatId?: string };
      const chatId = body?.chatId;

      if (!chatId) {
        return json({ error: 'Chat ID is required' }, { status: 400 });
      }

      // Delete chat
      await KV.delete(`chat:${chatId}`);

      // Remove from user's list
      const userChatsKey = `user:${userId}:chats`;
      const existingChats = ((await KV.get(userChatsKey, 'json')) as string[]) || [];
      const updatedChats = existingChats.filter((id) => id !== chatId);
      await KV.put(userChatsKey, JSON.stringify(updatedChats));

      return json({ success: true });
    }

    return json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Action error:', error);

    if (error instanceof Error && error.message === 'Authentication required') {
      return json({ error: 'Authentication required' }, { status: 401 });
    }

    return json(
      {
        error: 'Action error',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
};
