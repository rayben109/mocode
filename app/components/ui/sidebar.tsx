import * as React from 'react';
import { cn } from '~/utils/cn';

interface SidebarContextValue {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);

  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }

  return context;
}

interface SidebarProviderProps {
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const SidebarProvider = ({ children, defaultOpen = true, open: openProp, onOpenChange }: SidebarProviderProps) => {
  const [openMobile, setOpenMobile] = React.useState(false);
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;

  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const newOpen = typeof value === 'function' ? value(open) : value;

      if (onOpenChange) {
        onOpenChange(newOpen);
      } else {
        setOpenState(newOpen);
      }
    },
    [open, onOpenChange],
  );

  const isMobile = React.useMemo(() => {
    return typeof window !== 'undefined' && window.innerWidth < 768;
  }, []);

  const state = open ? 'expanded' : 'collapsed';

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
    }),
    [state, open, setOpen, isMobile, openMobile],
  );

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
};

interface SidebarProps extends React.ComponentProps<'div'> {}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      data-sidebar=""
      className={cn('group/sidebar flex h-full w-full flex-col bg-sidebar text-sidebar-foreground', className)}
      {...props}
    />
  );
});
Sidebar.displayName = 'Sidebar';

interface SidebarHeaderProps extends React.ComponentProps<'div'> {}

const SidebarHeader = React.forwardRef<HTMLDivElement, SidebarHeaderProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn('flex flex-col gap-2 p-4', className)} {...props} />;
});
SidebarHeader.displayName = 'SidebarHeader';

interface SidebarContentProps extends React.ComponentProps<'div'> {}

const SidebarContent = React.forwardRef<HTMLDivElement, SidebarContentProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-4 overflow-auto group-data-[collapsed]/sidebar:overflow-hidden',
        className,
      )}
      {...props}
    />
  );
});
SidebarContent.displayName = 'SidebarContent';

interface SidebarFooterProps extends React.ComponentProps<'div'> {}

const SidebarFooter = React.forwardRef<HTMLDivElement, SidebarFooterProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn('flex flex-col gap-2 p-4', className)} {...props} />;
});
SidebarFooter.displayName = 'SidebarFooter';

interface SidebarMenuProps extends React.ComponentProps<'div'> {}

const SidebarMenu = React.forwardRef<HTMLDivElement, SidebarMenuProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn('flex w-full min-w-0 flex-col gap-1', className)} {...props} />;
});
SidebarMenu.displayName = 'SidebarMenu';

interface SidebarMenuItemProps extends React.ComponentProps<'div'> {}

const SidebarMenuItem = React.forwardRef<HTMLDivElement, SidebarMenuItemProps>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn('group/menu-item relative', className)} {...props} />;
});
SidebarMenuItem.displayName = 'SidebarMenuItem';

interface SidebarMenuButtonProps extends React.ComponentProps<'button'> {
  isActive?: boolean;
  tooltip?: string;
  variant?: 'default' | 'outline';
  size?: 'default' | 'sm' | 'lg';
}

const SidebarMenuButton = React.forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(
  ({ className, isActive = false, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-sidebar="menu-button"
        data-active={isActive}
        data-size={size}
        data-variant={variant}
        className={cn(
          'group/menu-button inline-flex items-center gap-2 overflow-hidden rounded-md text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:pointer-events-none disabled:opacity-50',
          'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
          'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          'data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=lg]:h-12',
          'data-[variant=default]:px-2 data-[variant=outline]:border',
          className,
        )}
        {...props}
      />
    );
  },
);
SidebarMenuButton.displayName = 'SidebarMenuButton';

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
};
