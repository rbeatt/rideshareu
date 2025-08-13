'use client';

import { Button } from '@components/common/button';
import { Card } from '@components/common/card';
import { CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PaymentSuccess() {
  const router = useRouter();
  useEffect(() => {
    if (window.opener) {
      const timer = setTimeout(() => {
        window.close();
      }, 3000);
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
          <div className="rounded-full bg-green-50 p-3">
            <CheckCircle2 className="size-12 text-green-600" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Payment Details Saved
            </h1>
            <p className="text-muted-foreground">
              Your payment details have been successfully saved and will be used
              for future rides.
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
