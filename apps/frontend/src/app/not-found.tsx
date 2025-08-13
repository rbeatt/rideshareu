import { Button } from '@components/common/button';
import { Car } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="bg-background flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center px-4 text-center">
      <Car className="text-primary mb-8 size-24" />
      <h1 className="mb-4 text-4xl font-bold">404 - Page Not Found</h1>
      <p className="text-muted-foreground mb-8 text-xl">
        Oops! It looks like you&apos;ve taken a wrong turn.
      </p>
      <Button asChild>
        <Link href="/">Return to Home</Link>
      </Button>
    </div>
  );
}
