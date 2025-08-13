'use client';

import { Button } from '@components/common/button';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import ConfirmationMessage from '@components/confirmation-message';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useRef, useState } from 'react';

export default function SignUp() {
  const UNIVERSITY_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+)\.ac\.uk$/;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const router = useRouter();
  const { signUp } = useAuth();
  const { addToast } = useToast();

  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const clearEmailField = () => {
    if (emailRef.current) emailRef.current.value = '';
  };

  const clearPasswordField = () => {
    if (passwordRef.current) passwordRef.current.value = '';
    if (confirmPasswordRef.current) confirmPasswordRef.current.value = '';
  };

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const email = form.email.value;
    const password = form.password.value;
    const confirmPassword = form['confirm-password'].value;

    if (!UNIVERSITY_EMAIL_REGEX.test(email)) {
      addToast(Notifications.AUTH.EMAIL_INVALID, ToastType.ERROR);
      clearEmailField();
      return;
    }

    if (password !== confirmPassword) {
      addToast(Notifications.AUTH.PASSWORDS_NO_MATCH, ToastType.ERROR);
      clearPasswordField();
      return;
    }

    if (password.length < 8) {
      addToast(Notifications.AUTH.PASSWORD_INVALID, ToastType.ERROR);
      clearPasswordField();
      return;
    }

    const result = await signUp(email, password);
    if (result.success) {
      addToast(Notifications.AUTH.SIGN_UP_SUCCESS, ToastType.SUCCESS);
      setIsSubmitted(true);
    } else if (result.message === 'Email already exists') {
      addToast(Notifications.AUTH.EMAIL_EXISTS, ToastType.ERROR);
      clearEmailField();
    } else {
      addToast(Notifications.AUTH.SIGN_UP_ERROR, ToastType.ERROR);
      clearEmailField();
      clearPasswordField();
    }
  };

  if (isSubmitted) {
    return (
      <div
        id="confirmation-message"
        className="flex min-h-[calc(100dvh-4rem)] items-center justify-center"
      >
        <ConfirmationMessage
          title="Account Created"
          message="Please check your email to verify your account."
          icon={<CheckCircle className="text-primary size-12" />}
          actionText="Proceed to Sign In"
          action={() => router.push('/sign-in')}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4">
      <form
        onSubmit={handleSignUp}
        className="bg-card text-card-foreground shadow-xs w-full max-w-md space-y-6 rounded-lg border p-6"
      >
        <div className="flex flex-col space-y-1 text-center">
          <div
            id="sign-up-title"
            className="text-2xl font-semibold leading-none tracking-tight"
          >
            Create an Account
          </div>
          <div className="text-muted-foreground text-sm">
            Enter your details to create your university account
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">University Email</Label>
            <Input
              id="email"
              placeholder="your.name@qub.ac.uk"
              type="email"
              ref={emailRef}
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" ref={passwordRef} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm Password</Label>
            <Input
              id="confirm-password"
              type="password"
              ref={confirmPasswordRef}
              required
            />
          </div>
        </div>

        <div className="flex flex-col space-y-4">
          <Button id="create-account-button" className="w-full" type="submit">
            Create Account
          </Button>
          <div className="text-center text-sm">
            Already have an account?{' '}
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
