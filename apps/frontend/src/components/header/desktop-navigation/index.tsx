import { Button } from '@components/common/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/common/dropdown-menu';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { isAuthPage } from '@lib/utils';
import {
  ClipboardList,
  List,
  LogOut,
  MessageSquare,
  Plus,
  User,
  UserPlus,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface DesktopNavigationProps {
  hasNotifications: boolean;
  messageCount: number;
}

const DesktopNavigation = ({
  hasNotifications,
  messageCount,
}: DesktopNavigationProps) => {
  const pathname = usePathname();
  const { isAuthenticated, signOut } = useAuth();
  const { addToast } = useToast();

  if (isAuthPage(pathname)) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      addToast(Notifications.AUTH.SIGN_OUT_SUCCESS, ToastType.SUCCESS);
    } catch (error) {
      console.error('DesktopNavigation: Sign out error:', error);
      addToast(Notifications.AUTH.SIGN_OUT_ERROR, ToastType.ERROR);
    }
  };

  return (
    <div className="hidden items-center gap-3 md:flex">
      {!isAuthenticated && (
        <div className="flex gap-4">
          <Link href="/sign-in">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/sign-up">
            <Button>Sign Up</Button>
          </Link>
        </div>
      )}
      {isAuthenticated && (
        <>
          {pathname !== '/dashboard' && (
            <Link href="/dashboard">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <List className="mr-2 size-4" />
                View Listings
              </Button>
            </Link>
          )}
          {pathname !== '/create-listing' && (
            <Link href="/create-listing">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="mr-2 size-4" />
                Create Listing
              </Button>
            </Link>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="hover:text-primary relative transition-colors"
              >
                <div className="relative">
                  <User className="size-5" />
                  {hasNotifications && (
                    <span className="bg-primary absolute -right-[2px] -top-[2px] size-2 animate-pulse rounded-full" />
                  )}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="animate-slide-down w-56"
            >
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/account-information">
                  <User className="mr-2 size-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/manage-join-requests">
                  <ClipboardList className="mr-2 size-4" />
                  Join Requests
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/messages">
                  <MessageSquare className="mr-2 size-4" />
                  Messages
                  {messageCount > 0 && (
                    <span className="bg-primary text-primary-foreground ml-auto rounded-full px-1.5 py-0.5 text-xs">
                      {messageCount}
                    </span>
                  )}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/following">
                  <UserPlus className="mr-2 size-4" />
                  Following
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/payments">
                  <Wallet className="mr-2 size-4" />
                  Payments
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} variant="destructive">
                <LogOut className="mr-2 size-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  );
};

DesktopNavigation.displayName = 'DesktopNavigation';

export default DesktopNavigation;
