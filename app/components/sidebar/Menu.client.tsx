//app/components/sidebar/Menu.client.tsx
import { motion, type Variants } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { Dialog, DialogButton, DialogDescription, DialogRoot, DialogTitle } from '~/components/ui/Dialog';
import { ThemeSwitch } from '~/components/ui/ThemeSwitch';
import { ControlPanel } from '~/components/@settings/core/ControlPanel';
import { SettingsButton } from '~/components/ui/SettingsButton';
import { Button } from '~/components/ui/Button';
import { db, deleteById, getAll, setMessages, chatId, type ChatHistoryItem, useChatHistory } from '~/lib/persistence';
import { cloudflareStorage } from '~/lib/services/cloudflareStorage';
import { cubicEasingFn } from '~/utils/easings';
import { HistoryItem } from './HistoryItem';
import { binDates } from './date-binning';
import { useSearchFilter } from '~/lib/hooks/useSearchFilter';
import { classNames } from '~/utils/classNames';
import { useStore } from '@nanostores/react';
import { profileStore } from '~/lib/stores/profile';
import { Sparkles } from 'lucide-react';
import { useAuth } from '~/lib/hooks/useAuth';

const menuVariants = {
  closed: {
    opacity: 0,
    visibility: 'hidden',
    left: '-340px',
    transition: {
      duration: 0.2,
      ease: cubicEasingFn,
    },
  },
  open: {
    opacity: 1,
    visibility: 'initial',
    left: 0,
    transition: {
      duration: 0.2,
      ease: cubicEasingFn,
    },
  },
} satisfies Variants;

type DialogContent =
  | { type: 'delete'; item: ChatHistoryItem }
  | { type: 'bulkDelete'; items: ChatHistoryItem[] }
  | null;

function CurrentDateTime() {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 border-b border-gray-800/50">
      <div className="h-4 w-4 i-ph:clock opacity-80" />
      <div className="flex gap-2">
        <span>{dateTime.toLocaleDateString()}</span>
        <span>{dateTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  );
}

export const Menu = () => {
  const { duplicateCurrentChat, exportChat } = useChatHistory();
  const { user, loading: authLoading, initialized: authInitialized } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);
  const [list, setList] = useState<ChatHistoryItem[]>([]);
  const [open, setOpen] = useState(false);
  const [dialogContent, setDialogContent] = useState<DialogContent>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [cloudflareAvailable, setCloudflareAvailable] = useState(false);
  const [syncInProgress, setSyncInProgress] = useState(false);
  const profile = useStore(profileStore);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const { filteredItems: filteredList, handleSearchChange } = useSearchFilter({
    items: list,
    searchFields: ['description'],
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Check Cloudflare availability when auth is ready
  useEffect(() => {
    const checkCloudflareAvailability = async () => {
      if (!authInitialized) {
        return;
      }

      try {
        console.log('Checking Cloudflare availability...');

        const isAvailable = await cloudflareStorage.isAvailable();
        setCloudflareAvailable(isAvailable);

        if (isAvailable) {
          console.log('Cloudflare storage is available');
        } else {
          console.log('Cloudflare storage is not available, using local storage only');
        }
      } catch (error) {
        console.error('Failed to check Cloudflare storage availability:', error);
        setCloudflareAvailable(false);
      }
    };

    checkCloudflareAvailability();
  }, [authInitialized, user]);

  const loadEntries = useCallback(async () => {
    if (!db) {
      return;
    }

    // Wait for auth to initialize
    if (!authInitialized) {
      console.log('Waiting for auth to initialize...');
      return;
    }

    if (syncInProgress) {
      console.log('Sync already in progress, skipping...');
      return;
    }

    setSyncInProgress(true);

    try {
      console.log('Loading chat entries...');

      // First load from local IndexedDB
      let localChats = await getAll(db!);
      localChats = localChats.filter((item) => item.urlId && item.description);
      console.log(`Found ${localChats.length} local chats`);

      // If user is authenticated and Cloudflare is available, sync with cloud
      if (user && cloudflareAvailable) {
        try {
          console.log('User authenticated, syncing with Cloudflare...');

          // Get chats from Cloudflare
          const cloudflareChats = await cloudflareStorage.getUserChats();
          console.log(`Found ${cloudflareChats.length} chats in Cloudflare`);

          if (cloudflareChats.length > 0) {
            // Sync Cloudflare chats to local database if they don't exist locally
            let syncedCount = 0;

            for (const cloudflareChat of cloudflareChats) {
              const existsLocally = localChats.some((localChat) => localChat.id === cloudflareChat.id);

              if (!existsLocally && cloudflareChat.id && cloudflareChat.messages?.length > 0) {
                try {
                  // Save Cloudflare chat to local IndexedDB
                  await setMessages(
                    db!,
                    cloudflareChat.id,
                    cloudflareChat.messages,
                    cloudflareChat.urlId,
                    cloudflareChat.description,
                    cloudflareChat.timestamp,
                    cloudflareChat.metadata,
                  );

                  console.log('Synced chat from Cloudflare:', cloudflareChat.id);
                  syncedCount++;
                } catch (syncError) {
                  console.error('Failed to sync individual chat:', cloudflareChat.id, syncError);
                }
              }
            }

            if (syncedCount > 0) {
              console.log(`Successfully synced ${syncedCount} chats from Cloudflare`);

              // Reload local chats after sync
              localChats = await getAll(db!);
              localChats = localChats.filter((item) => item.urlId && item.description);
            }
          }
        } catch (cloudflareError) {
          console.warn('Failed to sync with Cloudflare, using local chats only:', cloudflareError);

          // Don't show error toast for sync failures, just log them
        }
      } else if (!user) {
        console.log('User not authenticated, skipping Cloudflare sync');
      } else if (!cloudflareAvailable) {
        console.log('Cloudflare not available, using local chats only');
      }

      setList(localChats);
      console.log(`Final chat count: ${localChats.length}`);
    } catch (error) {
      console.error('Error loading chat entries:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to load chats');
    } finally {
      setSyncInProgress(false);
    }
  }, [db, user, cloudflareAvailable, authInitialized, syncInProgress]);

  const deleteChat = useCallback(
    async (id: string): Promise<void> => {
      if (!db) {
        throw new Error('Database not available');
      }

      try {
        // Delete from local storage
        const snapshotKey = `snapshot:${id}`;
        localStorage.removeItem(snapshotKey);
        console.log('Removed snapshot for chat:', id);

        await deleteById(db, id);
        console.log('Successfully deleted chat from local DB:', id);

        // Also delete from Cloudflare if available and user is authenticated
        if (user && cloudflareAvailable) {
          try {
            await cloudflareStorage.deleteChat(id);
            console.log('Successfully deleted chat from Cloudflare:', id);
          } catch (cloudflareError) {
            console.warn('Failed to delete chat from Cloudflare:', cloudflareError);

            // Don't fail the entire operation if Cloudflare delete fails
          }
        }
      } catch (snapshotError) {
        console.error(`Error deleting snapshot for chat ${id}:`, snapshotError);
        throw snapshotError;
      }
    },
    [db, user, cloudflareAvailable],
  );

  // ... rest of the component methods remain the same ...
  const deleteItem = useCallback(
    (event: React.UIEvent, item: ChatHistoryItem) => {
      event.preventDefault();
      event.stopPropagation();

      console.log('Attempting to delete chat:', { id: item.id, description: item.description });

      deleteChat(item.id)
        .then(() => {
          toast.success('Chat deleted successfully', {
            position: 'bottom-right',
            autoClose: 3000,
          });

          loadEntries();

          if (chatId.get() === item.id) {
            window.location.pathname = '/';
          }
        })
        .catch((error) => {
          console.error('Failed to delete chat:', error);
          toast.error('Failed to delete conversation', {
            position: 'bottom-right',
            autoClose: 3000,
          });

          loadEntries();
        });
    },
    [loadEntries, deleteChat],
  );

  const deleteSelectedItems = useCallback(
    async (itemsToDeleteIds: string[]) => {
      if (!db || itemsToDeleteIds.length === 0) {
        console.log('Bulk delete skipped: No DB or no items to delete.');
        return;
      }

      console.log(`Starting bulk delete for ${itemsToDeleteIds.length} chats`, itemsToDeleteIds);

      let deletedCount = 0;
      const errors: string[] = [];
      const currentChatId = chatId.get();
      let shouldNavigate = false;

      for (const id of itemsToDeleteIds) {
        try {
          await deleteChat(id);
          deletedCount++;

          if (id === currentChatId) {
            shouldNavigate = true;
          }
        } catch (error) {
          console.error(`Error deleting chat ${id}:`, error);
          errors.push(id);
        }
      }

      if (errors.length === 0) {
        toast.success(`${deletedCount} chat${deletedCount === 1 ? '' : 's'} deleted successfully`);
      } else {
        toast.warning(`Deleted ${deletedCount} of ${itemsToDeleteIds.length} chats. ${errors.length} failed.`, {
          autoClose: 5000,
        });
      }

      await loadEntries();
      setSelectedItems([]);
      setSelectionMode(false);

      if (shouldNavigate) {
        window.location.pathname = '/';
      }
    },
    [deleteChat, loadEntries, db],
  );

  const closeDialog = () => {
    setDialogContent(null);
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);

    if (selectionMode) {
      setSelectedItems([]);
    }
  };

  const toggleItemSelection = useCallback((id: string) => {
    setSelectedItems((prev) => {
      const newSelectedItems = prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id];
      return newSelectedItems;
    });
  }, []);

  const handleBulkDeleteClick = useCallback(() => {
    if (selectedItems.length === 0) {
      toast.info('Select at least one chat to delete');
      return;
    }

    const selectedChats = list.filter((item) => selectedItems.includes(item.id));

    if (selectedChats.length === 0) {
      toast.error('Could not find selected chats');
      return;
    }

    setDialogContent({ type: 'bulkDelete', items: selectedChats });
  }, [selectedItems, list]);

  const selectAll = useCallback(() => {
    const allFilteredIds = filteredList.map((item) => item.id);
    setSelectedItems((prev) => {
      const allFilteredAreSelected = allFilteredIds.length > 0 && allFilteredIds.every((id) => prev.includes(id));

      if (allFilteredAreSelected) {
        return prev.filter((id) => !allFilteredIds.includes(id));
      } else {
        return [...new Set([...prev, ...allFilteredIds])];
      }
    });
  }, [filteredList]);

  // Load entries when menu opens and auth is ready
  useEffect(() => {
    if (open && authInitialized) {
      loadEntries();
    }
  }, [open, loadEntries, authInitialized]);

  useEffect(() => {
    if (!open && selectionMode) {
      console.log('Sidebar closed, preserving selection state');
    }
  }, [open, selectionMode]);

  useEffect(() => {
    const enterThreshold = 20;
    const exitThreshold = 20;

    function onMouseMove(event: MouseEvent) {
      if (isSettingsOpen) {
        return;
      }

      if (event.pageX < enterThreshold) {
        setOpen(true);
      }

      if (menuRef.current && event.clientX > menuRef.current.getBoundingClientRect().right + exitThreshold) {
        setOpen(false);
      }
    }

    window.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [isSettingsOpen]);

  const handleDuplicate = async (id: string) => {
    await duplicateCurrentChat(id);
    loadEntries();
  };

  const handleSettingsClick = () => {
    setIsSettingsOpen(true);
    setOpen(false);
  };

  const handleSettingsClose = () => {
    setIsSettingsOpen(false);
  };

  const setDialogContentWithLogging = useCallback((content: DialogContent) => {
    console.log('Setting dialog content:', content);
    setDialogContent(content);
  }, []);

  return (
    <>
      <motion.div
        ref={menuRef}
        initial="closed"
        animate={open ? 'open' : 'closed'}
        variants={menuVariants}
        style={{ width: '340px' }}
        className={classNames(
          'flex selection-accent flex-col side-menu fixed top-0 h-full rounded-r-2xl',
          'bg-gray-900 border-r border-gray-800',
          'shadow-lg text-sm',
          isSettingsOpen ? 'z-40' : 'z-sidebar',
        )}
      >
        {/* Mouse follow glow effect */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-300 ease-out"
          style={{
            background: `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59,130,246,0.08), transparent 40%)`,
          }}
        />

        <div className="h-12 flex items-center justify-between px-4 border-b border-gray-800/50 bg-gray-900/50 rounded-tr-2xl">
          <div className="text-white font-medium">
            {authLoading && <span className="text-xs text-gray-400">Loading...</span>}
            {syncInProgress && <span className="text-xs text-blue-400">Syncing...</span>}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-medium text-sm text-white truncate">
              {user?.displayName || user?.email || profile?.username || 'Guest User'}
            </span>
            <div className="flex items-center justify-center w-[32px] h-[32px] overflow-hidden bg-gray-800 text-gray-400 rounded-full shrink-0">
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt={user?.displayName || profile?.username || 'User'}
                  className="w-full h-full object-cover"
                  loading="eager"
                  decoding="sync"
                />
              ) : (
                <div className="i-ph:user-fill text-lg" />
              )}
            </div>
          </div>
        </div>
        <CurrentDateTime />
        <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
          <div className="p-4 space-y-3">
            <div className="flex gap-2">
              <a
                href="/"
                className="flex-1 flex gap-2 items-center bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 rounded-lg px-4 py-2 transition-colors glow-box"
              >
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium">Start new chat</span>
              </a>
              <button
                onClick={toggleSelectionMode}
                className={classNames(
                  'flex gap-1 items-center rounded-lg px-3 py-2 transition-colors',
                  selectionMode
                    ? 'bg-blue-600 text-white border border-blue-500'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700',
                )}
                aria-label={selectionMode ? 'Exit selection mode' : 'Enter selection mode'}
              >
                <span className={selectionMode ? 'i-ph:x h-4 w-4' : 'i-ph:check-square h-4 w-4'} />
              </button>
            </div>
            <div className="relative w-full">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <span className="i-ph:magnifying-glass h-4 w-4 text-gray-500" />
              </div>
              <input
                className="w-full bg-gray-800 relative pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500/50 text-sm text-white placeholder-gray-500 border border-gray-700"
                type="search"
                placeholder="Search chats..."
                onChange={handleSearchChange}
                aria-label="Search chats"
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm px-4 py-2">
            <div className="font-medium text-gray-400">
              Your Chats
              {cloudflareAvailable && user && <span className="ml-2 text-xs text-green-400">☁ Synced</span>}
            </div>
            {selectionMode && (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={selectAll}>
                  {selectedItems.length === filteredList.length ? 'Deselect all' : 'Select all'}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDeleteClick}
                  disabled={selectedItems.length === 0}
                >
                  Delete selected
                </Button>
              </div>
            )}
          </div>
          <div className="flex-1 overflow-auto px-3 pb-3">
            {filteredList.length === 0 && (
              <div className="px-4 text-gray-400 text-sm">
                {list.length === 0
                  ? authLoading
                    ? 'Loading chats...'
                    : 'No previous conversations'
                  : 'No matches found'}
              </div>
            )}
            <DialogRoot open={dialogContent !== null}>
              {binDates(filteredList).map(({ category, items }) => (
                <div key={category} className="mt-2 first:mt-0 space-y-1">
                  <div className="text-xs font-medium text-gray-500 sticky top-0 z-1 bg-gray-900 px-4 py-1">
                    {category}
                  </div>
                  <div className="space-y-0.5 pr-1">
                    {items.map((item) => (
                      <HistoryItem
                        key={item.id}
                        item={item}
                        exportChat={exportChat}
                        onDelete={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setDialogContentWithLogging({ type: 'delete', item });
                        }}
                        onDuplicate={() => handleDuplicate(item.id)}
                        selectionMode={selectionMode}
                        isSelected={selectedItems.includes(item.id)}
                        onToggleSelection={toggleItemSelection}
                      />
                    ))}
                  </div>
                </div>
              ))}
              <Dialog onBackdrop={closeDialog} onClose={closeDialog}>
                {dialogContent?.type === 'delete' && (
                  <>
                    <div className="p-6 bg-gray-900">
                      <DialogTitle className="text-white">Delete Chat?</DialogTitle>
                      <DialogDescription className="mt-2 text-gray-400">
                        <p>
                          You are about to delete{' '}
                          <span className="font-medium text-white">{dialogContent.item.description}</span>
                        </p>
                        <p className="mt-2">Are you sure you want to delete this chat?</p>
                      </DialogDescription>
                    </div>
                    <div className="flex justify-end gap-3 px-6 py-4 bg-gray-900 border-t border-gray-800">
                      <DialogButton type="secondary" onClick={closeDialog}>
                        Cancel
                      </DialogButton>
                      <DialogButton
                        type="danger"
                        onClick={(event) => {
                          deleteItem(event, dialogContent.item);
                          closeDialog();
                        }}
                      >
                        Delete
                      </DialogButton>
                    </div>
                  </>
                )}
                {dialogContent?.type === 'bulkDelete' && (
                  <>
                    <div className="p-6 bg-gray-900">
                      <DialogTitle className="text-white">Delete Selected Chats?</DialogTitle>
                      <DialogDescription className="mt-2 text-gray-400">
                        <p>
                          You are about to delete {dialogContent.items.length}{' '}
                          {dialogContent.items.length === 1 ? 'chat' : 'chats'}:
                        </p>
                        <div className="mt-2 max-h-32 overflow-auto border border-gray-800 rounded-md bg-gray-800 p-2">
                          <ul className="list-disc pl-5 space-y-1">
                            {dialogContent.items.map((item) => (
                              <li key={item.id} className="text-sm">
                                <span className="font-medium text-white">{item.description}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <p className="mt-3">Are you sure you want to delete these chats?</p>
                      </DialogDescription>
                    </div>
                    <div className="flex justify-end gap-3 px-6 py-4 bg-gray-900 border-t border-gray-800">
                      <DialogButton type="secondary" onClick={closeDialog}>
                        Cancel
                      </DialogButton>
                      <DialogButton
                        type="danger"
                        onClick={() => {
                          const itemsToDeleteNow = [...selectedItems];
                          deleteSelectedItems(itemsToDeleteNow);
                          closeDialog();
                        }}
                      >
                        Delete
                      </DialogButton>
                    </div>
                  </>
                )}
              </Dialog>
            </DialogRoot>
          </div>
          <div className="flex items-center justify-between border-t border-gray-800 px-4 py-3">
            <SettingsButton onClick={handleSettingsClick} />
            <ThemeSwitch />
          </div>
        </div>
      </motion.div>

      <ControlPanel open={isSettingsOpen} onClose={handleSettingsClose} />

      <style jsx global>{`
        @keyframes glow {
          0%,
          100% {
            box-shadow:
              0 0 15px rgba(59, 130, 246, 0.2),
              0 0 30px rgba(147, 51, 234, 0.4),
              0 0 45px rgba(59, 130, 246, 0.2);
          }
          50% {
            box-shadow:
              0 0 20px rgba(147, 51, 234, 0.6),
              0 0 35px rgba(59, 130, 246, 0.5),
              0 0 50px rgba(147, 51, 234, 0.3);
          }
        }

        .glow-box {
          animation: glow 4s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};
