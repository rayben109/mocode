//app/lib/persistence/useChatHistory.ts
import { useLoaderData, useSearchParams } from '@remix-run/react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { atom } from 'nanostores';
import { generateId, type JSONValue, type Message } from 'ai';
import { toast } from 'react-toastify';
import { workbenchStore } from '~/lib/stores/workbench';
import { logStore } from '~/lib/stores/logs';
import {
  getMessages,
  getNextId,
  getUrlId,
  openDatabase,
  setMessages,
  duplicateChat,
  createChatFromMessages,
  getSnapshot,
  setSnapshot,
  type IChatMetadata,
} from './db';
import type { FileMap } from '~/lib/stores/files';
import type { Snapshot } from './types';
import { webcontainer } from '~/lib/webcontainer';
import { detectProjectCommands, createCommandActionsString } from '~/utils/projectCommands';
import type { ContextAnnotation } from '~/types/context';
import { cloudflareStorage } from '~/lib/services/cloudflareStorage';
import { useAuth } from '~/lib/hooks/useAuth';

export interface ChatHistoryItem {
  id: string;
  urlId?: string;
  description?: string;
  messages: Message[];
  timestamp: string;
  metadata?: IChatMetadata;
}

const persistenceEnabled = !import.meta.env.VITE_DISABLE_PERSISTENCE;

export const db = persistenceEnabled ? await openDatabase() : undefined;

export const chatId = atom<string | undefined>(undefined);
export const description = atom<string | undefined>(undefined);
export const chatMetadata = atom<IChatMetadata | undefined>(undefined);

export function useChatHistory() {
  const { id: mixedId } = useLoaderData<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const navigateRef = useRef<((to: string, options?: any) => void) | null>(null);
  const { user, initialized: authInitialized } = useAuth();

  const [archivedMessages, setArchivedMessages] = useState<Message[]>([]);
  const [initialMessages, setInitialMessages] = useState<Message[]>([]);
  const [ready, setReady] = useState<boolean>(false);
  const [urlId, setUrlId] = useState<string | undefined>();
  const [cloudflareAvailable, setCloudflareAvailable] = useState<boolean>(false);

  useEffect(() => {
    // Initialize navigate function inside useEffect using dynamic import
    if (typeof window !== 'undefined') {
      import('@remix-run/react').then(({ useNavigate }) => {
        navigateRef.current = useNavigate();
      });
    }
  }, []);

  // Check Cloudflare availability when auth is ready
  useEffect(() => {
    const checkCloudflareAvailability = async () => {
      if (!authInitialized) {
        return;
      }

      try {
        const isAvailable = await cloudflareStorage.isAvailable();
        setCloudflareAvailable(isAvailable);

        if (isAvailable) {
          console.log('Cloudflare storage is available for chat history');
        } else {
          console.log('Cloudflare storage is not available for chat history, using local storage only');
        }
      } catch (error) {
        console.error('Failed to check Cloudflare storage availability in useChatHistory:', error);
        setCloudflareAvailable(false);
      }
    };

    checkCloudflareAvailability();
  }, [authInitialized, user]);

  useEffect(() => {
    if (!db) {
      setReady(true);

      if (persistenceEnabled) {
        const error = new Error('Chat persistence is unavailable');
        logStore.logError('Chat persistence initialization failed', error);
        toast.error('Chat persistence is unavailable');
      }

      return;
    }

    const loadChatData = async () => {
      if (mixedId) {
        // Wait for auth to initialize before loading chat data
        if (!authInitialized) {
          console.log('Waiting for auth to initialize before loading chat data...');
          return;
        }

        try {
          let storedMessages: any = null;
          let fromCloudflare = false;

          // Try to load from Cloudflare first if available and user is authenticated
          if (cloudflareAvailable && user) {
            try {
              console.log('Attempting to load chat from Cloudflare:', mixedId);
              storedMessages = await cloudflareStorage.getChat(mixedId);

              if (storedMessages) {
                console.log('Successfully loaded chat from Cloudflare:', mixedId);
                fromCloudflare = true;
              }
            } catch (cloudflareError) {
              console.warn('Failed to load from Cloudflare, falling back to local storage:', cloudflareError);
            }
          }

          // If not found in Cloudflare or Cloudflare unavailable, load from local DB
          if (!storedMessages) {
            console.log('Loading chat from local database:', mixedId);
            storedMessages = await getMessages(db, mixedId);

            if (storedMessages) {
              console.log('Successfully loaded chat from local database:', mixedId);
            }
          }

          // Get snapshot - check both local DB and Cloudflare chat metadata
          let snapshot = await getSnapshot(db, mixedId);

          // If no local snapshot and we loaded from Cloudflare, check if snapshot is embedded in chat metadata
          if (!snapshot && fromCloudflare && storedMessages?.metadata?.snapshot) {
            console.log('Using snapshot from Cloudflare chat metadata');
            snapshot = storedMessages.metadata.snapshot;
          }

          if (storedMessages?.messages?.length > 0) {
            const validSnapshot = snapshot || { chatIndex: '', files: {} };
            const summary = validSnapshot.summary;

            const rewindId = searchParams.get('rewindTo');
            let startingIdx = -1;
            const endingIdx = rewindId
              ? storedMessages.messages.findIndex((m: Message) => m.id === rewindId) + 1
              : storedMessages.messages?.length || 0;
            const snapshotIndex =
              storedMessages.messages?.findIndex((m: Message) => m.id === validSnapshot.chatIndex) || -1;

            if (snapshotIndex >= 0 && snapshotIndex < endingIdx) {
              startingIdx = snapshotIndex;
            }

            if (snapshotIndex > 0 && storedMessages.messages[snapshotIndex].id == rewindId) {
              startingIdx = -1;
            }

            let filteredMessages = storedMessages.messages?.slice(startingIdx + 1, endingIdx) || [];
            let archivedMessages: Message[] = [];

            if (startingIdx >= 0) {
              archivedMessages = storedMessages.messages?.slice(0, startingIdx + 1) || [];
            }

            setArchivedMessages(archivedMessages);

            if (startingIdx > 0) {
              const files = Object.entries(validSnapshot?.files || {})
                .map(([key, value]) => {
                  if (value?.type !== 'file') {
                    return null;
                  }

                  return {
                    content: value.content,
                    path: key,
                  };
                })
                .filter((x): x is { content: string; path: string } => !!x);
              const projectCommands = await detectProjectCommands(files);
              const commandActionsString = createCommandActionsString(projectCommands);

              filteredMessages = [
                {
                  id: generateId(),
                  role: 'user',
                  content: `Restore project from snapshot`,
                  annotations: ['no-store', 'hidden'],
                },
                {
                  id: storedMessages.messages[snapshotIndex].id,
                  role: 'assistant',
                  content: `Bolt Restored your chat from a snapshot. You can revert this message to load the full chat history.
                  <boltArtifact id="restored-project-setup" title="Restored Project & Setup" type="bundled">
                  ${Object.entries(snapshot?.files || {})
                    .map(([key, value]) => {
                      if (value?.type === 'file') {
                        return `
                      <boltAction type="file" filePath="${key}">
${value.content}
                      </boltAction>
                      `;
                      } else {
                        return ``;
                      }
                    })
                    .join('\n')}
                  ${commandActionsString}
                  </boltArtifact>
                  `,
                  annotations: [
                    'no-store',
                    ...(summary
                      ? [
                          {
                            chatId: storedMessages.messages[snapshotIndex].id,
                            type: 'chatSummary',
                            summary,
                          } satisfies ContextAnnotation,
                        ]
                      : []),
                  ],
                },
                ...filteredMessages,
              ];

              // Restore snapshot to workbench
              console.log('Restoring snapshot with', Object.keys(validSnapshot.files || {}).length, 'files');
              restoreSnapshot(mixedId, validSnapshot);
            }

            // If we have files but no snapshot restoration, check if there are boltActions in recent messages
            if (startingIdx <= 0 && fromCloudflare) {
              console.log('Checking for boltActions in recent messages to restore files...');

              // Look for the most recent assistant message with boltActions
              const recentMessages = filteredMessages.slice(-10); // Check last 10 messages

              for (let i = recentMessages.length - 1; i >= 0; i--) {
                const message = recentMessages[i];

                if (message.role === 'assistant' && message.content.includes('<boltAction')) {
                  console.log('Found boltActions in message, extracting files...');

                  // Extract files from boltActions
                  const boltActionRegex = /<boltAction\s+type="file"\s+filePath="([^"]+)">([^<]*)<\/boltAction>/g;
                  const extractedFiles: Record<string, any> = {};

                  let match;

                  while ((match = boltActionRegex.exec(message.content)) !== null) {
                    const filePath = match[1];
                    const content = match[2];
                    extractedFiles[filePath] = {
                      type: 'file',
                      content: content.trim(),
                    };
                  }

                  if (Object.keys(extractedFiles).length > 0) {
                    console.log('Extracted', Object.keys(extractedFiles).length, 'files from boltActions');

                    const syntheticSnapshot = {
                      chatIndex: message.id,
                      files: extractedFiles,
                    };
                    restoreSnapshot(mixedId, syntheticSnapshot);
                    break;
                  }
                }
              }
            }

            setInitialMessages(filteredMessages);
            setUrlId(storedMessages.urlId);
            description.set(storedMessages.description);
            chatId.set(storedMessages.id);
            chatMetadata.set(storedMessages.metadata);
          } else {
            console.log('No chat found, redirecting to home');

            if (navigateRef.current) {
              navigateRef.current('/', { replace: true });
            } else {
              window.location.href = '/';
            }
          }

          setReady(true);
        } catch (error) {
          console.error('Error loading chat data:', error);
          logStore.logError('Failed to load chat messages or snapshot', error);
          toast.error('Failed to load chat: ' + (error instanceof Error ? error.message : 'Unknown error'));
        }
      } else {
        // Handle case where there is no mixedId (e.g., new chat)
        setReady(true);
      }
    };

    loadChatData();
  }, [mixedId, db, searchParams, cloudflareAvailable, user, authInitialized]);

  const takeSnapshot = useCallback(
    async (chatIdx: string, files: FileMap, _chatId?: string | undefined, chatSummary?: string) => {
      const id = chatId.get();

      if (!id || !db) {
        return;
      }

      const snapshot: Snapshot = {
        chatIndex: chatIdx,
        files,
        summary: chatSummary,
      };

      try {
        await setSnapshot(db, id, snapshot);
        console.log('Snapshot saved successfully for chat:', id);
      } catch (error) {
        console.error('Failed to save snapshot:', error);
        toast.error('Failed to save chat snapshot.');
      }
    },
    [db],
  );

  const restoreSnapshot = useCallback(async (id: string, snapshot?: Snapshot) => {
    const container = await webcontainer;

    const validSnapshot = snapshot || { chatIndex: '', files: {} };

    if (!validSnapshot?.files) {
      return;
    }

    Object.entries(validSnapshot.files).forEach(async ([key, value]) => {
      if (key.startsWith(container.workdir)) {
        key = key.replace(container.workdir, '');
      }

      if (value?.type === 'folder') {
        await container.fs.mkdir(key, { recursive: true });
      }
    });
    Object.entries(validSnapshot.files).forEach(async ([key, value]) => {
      if (value?.type === 'file') {
        if (key.startsWith(container.workdir)) {
          key = key.replace(container.workdir, '');
        }

        await container.fs.writeFile(key, value.content, { encoding: value.isBinary ? undefined : 'utf8' });
      }
    });
  }, []);

  return {
    ready: !mixedId || ready,
    initialMessages,
    updateChatMestaData: async (metadata: IChatMetadata) => {
      const id = chatId.get();

      if (!db || !id) {
        return;
      }

      try {
        await setMessages(db, id, initialMessages, urlId, description.get(), undefined, metadata);
        chatMetadata.set(metadata);

        // Also update in Cloudflare if available
        if (user && cloudflareAvailable) {
          try {
            const chatItem: ChatHistoryItem = {
              id,
              urlId,
              description: description.get(),
              messages: [...archivedMessages, ...initialMessages],
              timestamp: new Date().toISOString(),
              metadata,
            };
            await cloudflareStorage.saveChat(chatItem);
          } catch (cloudflareError) {
            console.warn('Failed to update chat metadata in Cloudflare:', cloudflareError);
          }
        }
      } catch (error) {
        toast.error('Failed to update chat metadata');
        console.error(error);
      }
    },
    storeMessageHistory: async (messages: Message[]) => {
      if (!db || messages.length === 0) {
        return;
      }

      const { firstArtifact } = workbenchStore;
      messages = messages.filter((m) => !m.annotations?.includes('no-store'));

      let _urlId = urlId;

      if (!urlId && firstArtifact?.id) {
        const urlId = await getUrlId(db, firstArtifact.id);
        _urlId = urlId;
        navigateChat(urlId);
        setUrlId(urlId);
      }

      let chatSummary: string | undefined = undefined;
      const lastMessage = messages[messages.length - 1];

      if (lastMessage.role === 'assistant') {
        const annotations = lastMessage.annotations as JSONValue[];
        const filteredAnnotations = (annotations?.filter(
          (annotation: JSONValue) =>
            annotation && typeof annotation === 'object' && Object.keys(annotation).includes('type'),
        ) || []) as { type: string; value: any } & { [key: string]: any }[];

        if (filteredAnnotations.find((annotation) => annotation.type === 'chatSummary')) {
          chatSummary = filteredAnnotations.find((annotation) => annotation.type === 'chatSummary')?.summary;
        }
      }

      // Create snapshot with current workbench state
      const currentSnapshot: Snapshot = {
        chatIndex: messages[messages.length - 1].id,
        files: workbenchStore.files.get(),
        summary: chatSummary,
      };

      // Save snapshot locally
      takeSnapshot(messages[messages.length - 1].id, workbenchStore.files.get(), _urlId, chatSummary);

      if (!description.get() && firstArtifact?.title) {
        description.set(firstArtifact?.title);
      }

      if (initialMessages.length === 0 && !chatId.get()) {
        const nextId = await getNextId(db);
        chatId.set(nextId);

        if (!urlId) {
          navigateChat(nextId);
        }
      }

      const finalChatId = chatId.get();

      if (!finalChatId) {
        console.error('Cannot save messages, chat ID is not set.');
        toast.error('Failed to save chat messages: Chat ID missing.');

        return;
      }

      // Enhanced metadata with snapshot for Cloudflare sync
      const currentMetadata = chatMetadata.get();
      const enhancedMetadata = {
        gitUrl: currentMetadata?.gitUrl || '', // Ensure gitUrl is always a string
        gitBranch: currentMetadata?.gitBranch,
        netlifySiteId: currentMetadata?.netlifySiteId,
        snapshot: currentSnapshot, // Include snapshot in metadata for Cloudflare sync
        lastUpdated: new Date().toISOString(),
      };

      // Save to local database
      await setMessages(
        db,
        finalChatId,
        [...archivedMessages, ...messages],
        urlId,
        description.get(),
        undefined,
        enhancedMetadata,
      );

      console.log('Messages saved to local database:', finalChatId);

      // Also save to Cloudflare if available and user is authenticated
      if (cloudflareAvailable && user) {
        try {
          const chatItem: ChatHistoryItem = {
            id: finalChatId,
            urlId,
            description: description.get(),
            messages: [...archivedMessages, ...messages],
            timestamp: new Date().toISOString(),
            metadata: enhancedMetadata, // Include snapshot in metadata
          };

          const success = await cloudflareStorage.saveChat(chatItem);

          if (success) {
            console.log('Messages and snapshot saved to Cloudflare:', finalChatId);
          } else {
            console.warn('Failed to save messages to Cloudflare:', finalChatId);
          }
        } catch (cloudflareError) {
          console.warn('Failed to save chat to Cloudflare:', cloudflareError);

          // Don't show error to user - local storage is the primary, Cloudflare is backup
        }
      }
    },
    duplicateCurrentChat: async (listItemId: string) => {
      if (!db || (!mixedId && !listItemId)) {
        return;
      }

      try {
        const newId = await duplicateChat(db, mixedId || listItemId);

        if (navigateRef.current) {
          navigateRef.current(`/chat/${newId}`);
        } else {
          window.location.href = `/chat/${newId}`;
        }

        toast.success('Chat duplicated successfully');
      } catch (error) {
        toast.error('Failed to duplicate chat');
        console.log(error);
      }
    },
    importChat: async (description: string, messages: Message[], metadata?: IChatMetadata) => {
      if (!db) {
        return;
      }

      try {
        const newId = await createChatFromMessages(db, description, messages, metadata);
        window.location.href = `/chat/${newId}`;
        toast.success('Chat imported successfully');
      } catch (error) {
        if (error instanceof Error) {
          toast.error('Failed to import chat: ' + error.message);
        } else {
          toast.error('Failed to import chat');
        }
      }
    },
    exportChat: async (id = urlId) => {
      if (!db || !id) {
        return;
      }

      const chat = await getMessages(db, id);
      const chatData = {
        messages: chat.messages,
        description: chat.description,
        exportDate: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-${new Date().toISOString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  };
}

function navigateChat(nextId: string) {
  /**
   * FIXME: Using the intended navigate function causes a rerender for <Chat /> that breaks the app.
   *
   * `navigate(`/chat/${nextId}`, { replace: true });`
   */
  const url = new URL(window.location.href);
  url.pathname = `/chat/${nextId}`;

  window.history.replaceState({}, '', url);
}
