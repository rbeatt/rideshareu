'use client';

import { useNotifications } from '@lib/context/notification-context';
import { Car } from 'lucide-react';
import Link from 'next/link';
import DesktopNavigation from './desktop-navigation';
import MobileNavigation from './mobile-navigation';

const Header = () => {
  const { notifications } = useNotifications();
  const totalUnreadMessages = Object.values(notifications.conversations).reduce(
    (sum, count) => sum + count,
    0,
  );
  const hasNotifications = totalUnreadMessages > 0;

  return (
    <header className="bg-background/95 supports-backdrop-filter:bg-background/60 fixed top-0 z-50 h-16 w-full border-b backdrop-blur-sm">
      <div className="container mx-auto flex h-full items-center justify-between px-4">
        <Link
          href="/"
          className="hover:text-primary flex items-center gap-2 transition-colors"
        >
          <Car className="size-6" />
          <span className="text-xl font-bold">RideShareU</span>
        </Link>
        <div className="flex items-center gap-2">
          <DesktopNavigation
            hasNotifications={hasNotifications}
            messageCount={totalUnreadMessages}
          />
          <MobileNavigation
            hasNotifications={hasNotifications}
            messageCount={totalUnreadMessages}
          />
        </div>
      </div>
    </header>
  );
};

Header.displayName = 'Header';

export default Header;
