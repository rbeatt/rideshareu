import { Button } from '@components/common/button';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@components/common/sheet';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { cn, isAuthPage } from '@lib/utils';
import {
  ClipboardList,
  List,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  User,
  UserPlus,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface MobileNavigationProps {
  hasNotifications: boolean;
  messageCount: number;
}

const MobileNavigation = ({
  hasNotifications,
  messageCount,
}: MobileNavigationProps) => {
  const pathname = usePathname();
  const { isAuthenticated, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const { addToast } = useToast();

  if (isAuthPage(pathname)) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      addToast(Notifications.AUTH.SIGN_OUT_SUCCESS, ToastType.SUCCESS);
      setMenuOpen(false);
    } catch (error) {
      console.error('MobileNavigation: Sign out error:', error);
      addToast(Notifications.AUTH.SIGN_OUT_ERROR, ToastType.ERROR);
      setMenuOpen(false);
    }
  };

  return (
    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative md:hidden">
          <div className="relative">
            <Menu className="size-5" />
            {hasNotifications && (
              <span className="bg-primary absolute -right-[2px] -top-[2px] size-2 animate-pulse rounded-full" />
            )}
            <span className="sr-only">Toggle menu</span>
          </div>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className={cn(
          'w-[300px] p-0',
          menuOpen ? 'animate-menu-slide-in' : 'animate-menu-slide-out',
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b p-4">
            <SheetTitle className="text-base font-semibold">Menu</SheetTitle>
          </div>
          <div className="flex-1 space-y-6 p-4">
            {!isAuthenticated && (
              <div className="flex flex-col space-y-4">
                {pathname !== '/sign-in' && (
                  <Link href="/sign-in" onClick={() => setMenuOpen(false)}>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      size="lg"
                    >
                      Sign In
                    </Button>
                  </Link>
                )}
                {pathname !== '/sign-up' && (
                  <Link href="/sign-up" onClick={() => setMenuOpen(false)}>
                    <Button
                      className="w-full justify-start bg-[#00A651] hover:bg-[#00A651]/90"
                      size="lg"
                    >
                      Sign Up
                    </Button>
                  </Link>
                )}
              </div>
            )}
            {isAuthenticated && (
              <>
                <div className="flex flex-col space-y-2">
                  <div className="text-muted-foreground text-sm">Actions</div>
                  {pathname !== '/dashboard' && (
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                      <Button
                        className="bg-primary text-primary-foreground hover:bg-primary/90 w-full justify-start"
                        size="lg"
                      >
                        <List className="mr-2 size-5" />
                        View Listings
                      </Button>
                    </Link>
                  )}
                  {pathname !== '/create-listing' && (
                    <Link
                      href="/create-listing"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Button
                        className="bg-primary text-primary-foreground hover:bg-primary/90 w-full justify-start"
                        size="lg"
                      >
                        <Plus className="mr-2 size-5" />
                        Create Listing
                      </Button>
                    </Link>
                  )}
                </div>
                <div className="flex flex-col space-y-2">
                  <div className="text-muted-foreground text-sm">
                    My Account
                  </div>
                  {pathname !== '/account-information' && (
                    <Link
                      href="/account-information"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        size="lg"
                      >
                        <User className="mr-2 size-5" />
                        Profile
                      </Button>
                    </Link>
                  )}
                  {pathname !== '/manage-join-requests' && (
                    <Link
                      href="/manage-join-requests"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Button
                        variant="outline"
                        className="hover:bg-accent group relative w-full justify-start gap-2"
                        size="lg"
                      >
                        <ClipboardList className="mr-2 size-5" />
                        Join Requests
                      </Button>
                    </Link>
                  )}
                  {pathname !== '/messages' && (
                    <Link href="/messages" onClick={() => setMenuOpen(false)}>
                      <Button
                        variant="outline"
                        className="hover:bg-accent group relative w-full justify-start gap-2"
                        size="lg"
                      >
                        <MessageSquare className="mr-2 size-5" />
                        Messages
                        {messageCount > 0 && (
                          <span className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-600 text-xs font-medium text-white transition-transform group-hover:scale-110">
                            {messageCount}
                          </span>
                        )}
                      </Button>
                    </Link>
                  )}
                  {pathname !== '/following' && (
                    <Link href="/following" onClick={() => setMenuOpen(false)}>
                      <Button
                        variant="outline"
                        className="hover:bg-accent group relative w-full justify-start gap-2"
                        size="lg"
                      >
                        <UserPlus className="mr-2 size-5" />
                        Following
                      </Button>
                    </Link>
                  )}
                  {pathname !== '/payments' && (
                    <Link href="/payments" onClick={() => setMenuOpen(false)}>
                      <Button
                        variant="outline"
                        className="hover:bg-accent group relative w-full justify-start gap-2"
                        size="lg"
                      >
                        <Wallet className="mr-2 size-5" />
                        Payments
                      </Button>
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
          {isAuthenticated && (
            <div className="border-t p-4">
              <Button
                variant="destructive"
                className="w-full justify-start"
                size="lg"
                onClick={handleSignOut}
              >
                <LogOut className="mr-2 size-5" />
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

MobileNavigation.displayName = 'MobileNavigation';

export default MobileNavigation;
