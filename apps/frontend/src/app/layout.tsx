import Header from '@components/header';
import { AuthProvider } from '@lib/context/auth-context';
import { CommuteProvider } from '@lib/context/commute-context';
import { EmailProvider } from '@lib/context/email-context';
import { FavouriteCommuteProvider } from '@lib/context/favourite-commute-context';
import { FollowProvider } from '@lib/context/follow-context';
import { JoinRequestProvider } from '@lib/context/join-request-context';
import { StartLocationProvider } from '@lib/context/location-context';
import { MessagesProvider } from '@lib/context/messages-context';
import { NotificationProvider } from '@lib/context/notification-context';
import { PaymentProvider } from '@lib/context/payment-context';
import { ProfileProvider } from '@lib/context/profile-context';
import { RatingProvider } from '@lib/context/rating-context';
import { StripeProvider } from '@lib/context/stripe-context';
import { StripeCustomerProvider } from '@lib/context/stripe-customer-context';
import { ToastProvider } from '@lib/context/toast-context';
import { UniversityProvider } from '@lib/context/university-context';
import { VehicleProvider } from '@lib/context/vehicle-context';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'RideShareU',
  description:
    'Save money, reduce your carbon footprint and make new friends. The smart way to travel between campuses.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${inter.className} flex min-h-full flex-col antialiased`}
      >
        <AuthProvider>
          <ToastProvider>
            <NotificationProvider>
              <ProfileProvider>
                <CommuteProvider>
                  <UniversityProvider>
                    <VehicleProvider>
                      <StartLocationProvider>
                        <JoinRequestProvider>
                          <StripeProvider>
                            <StripeCustomerProvider>
                              <PaymentProvider>
                                <EmailProvider>
                                  <MessagesProvider>
                                    <FollowProvider>
                                      <RatingProvider>
                                        <FavouriteCommuteProvider>
                                          <Header />
                                          <main className="flex-1 pt-16">
                                            {children}
                                          </main>
                                        </FavouriteCommuteProvider>
                                      </RatingProvider>
                                    </FollowProvider>
                                  </MessagesProvider>
                                </EmailProvider>
                              </PaymentProvider>
                            </StripeCustomerProvider>
                          </StripeProvider>
                        </JoinRequestProvider>
                      </StartLocationProvider>
                    </VehicleProvider>
                  </UniversityProvider>
                </CommuteProvider>
              </ProfileProvider>
            </NotificationProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
