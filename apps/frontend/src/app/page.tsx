'use client';

import { Button } from '@components/common/button';
import InfoCard from '@components/common/info-card';
import { useAuth } from '@lib/context/auth-context';
import { Clock, DiamondPlus, Shield } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col">
      <main className="grow overflow-y-auto">
        <section className="container mx-auto px-4 py-12 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                  Share rides with your fellow students
                </h1>
                <p className="mx-auto max-w-[600px] text-gray-500 md:text-xl">
                  Save money, reduce your carbon footprint and make new friends.
                  The smart way to travel between campuses.
                </p>
              </div>
              {!isAuthenticated && (
                <div className="flex justify-center">
                  <Link href="/sign-up">
                    <Button size="lg" className="sm:flex-initial">
                      Sign Up Now
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="container mx-auto px-4 py-12 md:py-24">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <InfoCard
              title="Save Money"
              description="Split travel costs with other students heading the same way."
              icon={Clock}
            />
            <InfoCard
              title="Travel Safely"
              description="Verified student profiles and rating system for peace of mind."
              icon={Shield}
            />
            <InfoCard
              title="Go Green"
              description="Reduce your carbon footprint by sharing rides with others."
              icon={DiamondPlus}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
