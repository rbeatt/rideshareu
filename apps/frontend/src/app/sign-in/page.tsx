'use client';

import { Button } from '@components/common/button';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useProfile } from '@lib/context/profile-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { getUserId } from '@lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function SignIn() {
  const router = useRouter();
  const { signIn, getUser } = useAuth();
  const { hasUserProfile, viewUserProfile } = useProfile();
  const { addToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = await signIn(email, password);

    if (result.success) {
      const userId = await getUserId(getUser);
      if (userId) {
        const response = await hasUserProfile(userId);
        if (response.success && !response.profile) {
          addToast(
            Notifications.AUTH.SIGN_IN_SUCCESS_NO_PROFILE,
            ToastType.SUCCESS,
          );
          router.push('/create-profile');
        } else {
          const profileData = await viewUserProfile(userId);
          addToast(
            Notifications.AUTH.SIGN_IN_SUCCESS(
              profileData.profile?.firstName || '',
            ),
            ToastType.SUCCESS,
          );
          router.push('/dashboard');
        }
      } else {
        addToast(Notifications.PROFILE.FETCH_ERROR_NO_USER_ID, ToastType.ERROR);
      }
    } else {
      setPassword('');
      addToast(Notifications.AUTH.SIGN_IN_ERROR, ToastType.ERROR);
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4">
      <form
        id="sign-in-form"
        onSubmit={handleSignIn}
        className="bg-card text-card-foreground shadow-xs w-full max-w-md space-y-6 rounded-lg border p-6"
      >
        <div className="flex flex-col space-y-1 text-center">
          <div
            id="sign-in-title"
            className="text-2xl font-semibold leading-none tracking-tight"
          >
            Sign In
          </div>
          <div className="text-muted-foreground text-sm">
            Enter your university email and password
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">University Email</Label>
            <Input
              id="email"
              placeholder="your.name@qub.ac.uk"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
        <Button id="sign-in-button" className="w-full" type="submit">
          Sign In
        </Button>
        <div className="mt-4 text-center text-sm">
          <Link href="/sign-up">
            <Button
              id="create-account-link"
              className="h-fit p-0"
              variant="link"
            >
              Create an Account
            </Button>
          </Link>
          <span className="mx-2">•</span>
          <Link href="/forgot-password">
            <Button
              id="forgot-password-link"
              className="h-fit p-0"
              variant="link"
            >
              Forgot Password?
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
