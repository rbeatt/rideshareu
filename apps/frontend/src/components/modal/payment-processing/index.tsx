'use client';

import { Loader2 } from 'lucide-react';
import { useCallback, useEffect } from 'react';

interface PaymentProcessingModalProps {
  isProcessing: boolean;
}

export default function PaymentProcessingModal({
  isProcessing,
}: PaymentProcessingModalProps) {
  const preventClose = useCallback(
    (e: BeforeUnloadEvent) => {
      if (isProcessing) {
        e.preventDefault();
        e.returnValue = '';
      }
    },
    [isProcessing],
  );

  useEffect(() => {
    if (isProcessing) {
      window.addEventListener('beforeunload', preventClose);
      return () => window.removeEventListener('beforeunload', preventClose);
    }
  }, [isProcessing, preventClose]);

  if (!isProcessing) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/80"
        onClick={(e) => e.preventDefault()}
      />

      <div className="fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%]">
        <div className="w-[425px] rounded-lg bg-white p-6 shadow-lg">
          <div className="space-y-1.5 text-center">
            <h2 className="flex items-center justify-center gap-2 text-lg font-semibold">
              <Loader2 className="size-5 animate-spin text-green-600" />
              Processing Payment
            </h2>
            <p className="text-muted-foreground text-sm">
              Please wait while we process your payment
            </p>
          </div>

          <div className="mt-4">
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <p className="text-sm text-yellow-800">
                Please do not close this window or navigate away until the
                payment is complete
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
