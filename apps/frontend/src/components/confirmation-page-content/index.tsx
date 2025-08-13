'use client';

import { Button } from '@components/common/button';
import WithSpinner from '@components/common/with-spinner';
import { ConfirmOtp } from '@components/confirm-otp';
import { Suspense } from 'react';

function SpinnerFallback() {
  return (
    <WithSpinner isLoading={true}>
      <div />
    </WithSpinner>
  );
}

export function ConfirmationContent({
  title,
  description,
  buttonText,
  accountCreated,
}: {
  title: string;
  description: string;
  buttonText: string;
  accountCreated: boolean;
}) {
  const handleConfirmClick = ConfirmOtp(accountCreated);

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4">
      <div className="bg-card text-card-foreground shadow-xs w-full max-w-md space-y-6 rounded-lg border p-6">
        <div className="flex flex-col space-y-1 text-center text-2xl font-semibold leading-none tracking-tight">
          {title}
        </div>
        <div className="text-muted-foreground text-center text-sm">
          {description}
        </div>
        <div className="space-y-4">
          <Button
            type="button"
            className="w-full py-2 text-sm"
            onClick={handleConfirmClick}
          >
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmationPageContent({
  title,
  description,
  buttonText,
  accountCreated,
}: {
  title: string;
  description: string;
  buttonText: string;
  accountCreated: boolean;
}) {
  return (
    <Suspense fallback={<SpinnerFallback />}>
      <ConfirmationContent
        title={title}
        description={description}
        buttonText={buttonText}
        accountCreated={accountCreated}
      />
    </Suspense>
  );
}
