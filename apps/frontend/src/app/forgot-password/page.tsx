'use client';

import { Button } from '@components/common/button';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import ConfirmationMessage from '@components/confirmation-message';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function ForgotPassword() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const { resetPassword } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const handleForgotPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = await resetPassword(email);

    if (result.success) {
      setIsSubmitted(true);
      addToast(Notifications.AUTH.PASSWORD_RESET_SUCCESS, ToastType.SUCCESS);
    } else {
      addToast(Notifications.AUTH.PASSWORD_RESET_ERROR, ToastType.ERROR);
    }
  };

  if (isSubmitted) {
    return (
      <div
        id="forgot-password-confirmation"
        className="flex min-h-[calc(100dvh-4rem)] items-center justify-center"
      >
        <ConfirmationMessage
          title="Check Your Email"
          message="We've sent password reset instructions to your email."
          icon={<MailCheck className="text-primary size-12" />}
          actionText="Return to Sign In"
          action={() => router.push('/sign-in')}
        />
      </div>
    );
  }

  return (
    <div
      id="forgot-password-page"
      className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4"
    >
      <form
        id="forgot-password-form"
        onSubmit={handleForgotPassword}
        className="bg-card text-card-foreground shadow-xs w-full max-w-md space-y-6 rounded-lg border p-6"
      >
        <div className="flex flex-col space-y-1 text-center">
          <div className="text-2xl font-semibold leading-none tracking-tight">
            Forgot Password
          </div>
          <div className="text-muted-foreground text-sm">
            Enter your university email to reset your password
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">University Email</Label>
            <Input
              id="email"
              placeholder="your.name@qub.ac.uk"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <Button className="w-full" type="submit">
            Reset Password
          </Button>
          <div className="text-center text-sm">
            Remember your password?{' '}
            <Link href="/sign-in">
              <Button className="h-fit p-0" variant="link">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
