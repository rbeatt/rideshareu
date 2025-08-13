'use client';

import { Button } from '@components/common/button';
import { Card } from '@components/common/card';
import { XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PaymentFailed() {
  const router = useRouter();
  useEffect(() => {
    if (window.opener) {
      const timer = setTimeout(() => {
        window.close();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    if (window.opener) {
      window.close();
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md p-6">
        <div className="flex flex-col items-center space-y-4 text-center">
          <div className="rounded-full bg-red-50 p-3">
            <XCircle className="size-12 text-red-600" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Unable to Save Payment Details
            </h1>
            <p className="text-muted-foreground">
              We couldn&apos;t save your payment details. Please try again or
              use a different payment method.
            </p>
            <p className="text-muted-foreground text-sm">
              This tab will close automatically.
            </p>
          </div>

          <Button onClick={handleClose} className="w-full">
            Close Now
          </Button>
        </div>
      </Card>
    </div>
  );
}
