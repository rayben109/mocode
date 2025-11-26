// NavUser.tsx
'use client';
import {
  IconCreditCard,
  IconLogout,
  IconSettings,
  IconCoin,
  IconReceipt,
  IconBell,
  IconUser,
} from '@tabler/icons-react';
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { logout } from '~/lib/utils/auth';

const icon = '/codegenius.png';

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  const handleLogout = async () => {
    try {
      await logout();

      // Reload the page to update authentication state
      window.location.reload();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-1">
      <div className="group/menu-item relative">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="group/menu-button inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-full text-left text-sm outline-none transition-all focus-visible:ring-2 focus-visible:ring-blue-500 bg-gradient-to-r from-blue-500 to-pink-500 hover:from-blue-600 hover:to-pink-600 dark:from-blue-600 dark:to-pink-600 dark:hover:from-blue-700 dark:hover:to-pink-700">
              <Avatar className="h-8 w-8 rounded-full grayscale">
                <AvatarFallback className="rounded-full bg-transparent"></AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg bg-background/95 backdrop-blur-sm border border-border"
            side="bottom"
            align="end"
            sideOffset={8}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-full">
                  <AvatarImage src={icon} alt={user.name} />
                  <AvatarFallback className="rounded-full">CN</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight text-white">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="text-muted-foreground truncate text-xs text-white">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconUser className="mr-2 size-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconSettings className="mr-2 size-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconCoin className="mr-2 size-4" />
                <a href="/pricing" className="w-full">
                  Pricing
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconCoin className="mr-2 size-4" />
                Monthly credits
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconReceipt className="mr-2 size-4" />
                Purchased credits
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconCreditCard className="mr-2 size-4" />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer text-white">
                <IconBell className="mr-2 size-4" />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer text-red-600 hover:text-red-700 focus:text-red-700"
              onClick={handleLogout}
            >
              <IconLogout className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
