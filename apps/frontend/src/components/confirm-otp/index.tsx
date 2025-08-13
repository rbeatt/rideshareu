'use client';

import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export function ConfirmOtp(accountCreated: boolean) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToast } = useToast();
  const { confirm } = useAuth();

  useEffect(() => {
    if (!searchParams) return;

    const token = searchParams.get('token_hash');
    const type = searchParams.get('type');

    if (!token || !type) {
      addToast(Notifications.AUTH.MISSING_CONFIRMATION_URL, ToastType.ERROR);
      console.warn(
        'ConfirmOtp: Missing "token or type" in query parameters. Unable to proceed.',
      );
    }
  }, [searchParams, addToast]);

  return async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();

    const token = searchParams.get('token_hash');
    const type = searchParams.get('type');
    const redirect = searchParams.get('next') ?? '/';

    if (token && type) {
      const response = await confirm(token, type);
      if (response.success) {
        if (accountCreated) {
          addToast(
            Notifications.AUTH.SIGN_IN_SUCCESS_NO_PROFILE,
            ToastType.SUCCESS,
          );
        } else
          addToast(
            Notifications.AUTH.SIGN_IN_SUCCESS_RESET_PASSWORD,
            ToastType.SUCCESS,
          );
        setTimeout(() => router.push(redirect), 2000);
      } else {
        addToast(Notifications.AUTH.INVALID_TOKEN, ToastType.ERROR);
      }
    } else {
      addToast(Notifications.AUTH.MISSING_CONFIRMATION_URL, ToastType.ERROR);
      console.error(
        'ConfirmOtp: Token or Type is not available. Action cannot be completed.',
      );
    }
  };
}
