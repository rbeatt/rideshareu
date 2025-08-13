'use client';

import { Button } from '@components/common/button';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

function ResetPassword() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { changePassword } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      addToast(Notifications.AUTH.PASSWORDS_NO_MATCH, ToastType.ERROR);
      return;
    }

    const result = await changePassword(newPassword);
    if (result.success) {
      addToast(
        Notifications.AUTH.FORGOT_PASSWORD_CHANGE_SUCCESS,
        ToastType.SUCCESS,
      );
      setTimeout(() => router.push('/dashboard'), 2000);
    } else {
      addToast(
        Notifications.AUTH.FORGOT_PASSWORD_CHANGE_ERROR,
        ToastType.ERROR,
      );
    }
  };

  return (
    <div
      id="reset-password-container"
      className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4"
    >
      <form
        id="reset-password-form"
        onSubmit={handleResetPassword}
        className="bg-card text-card-foreground shadow-xs w-full max-w-md space-y-6 rounded-lg border p-6"
      >
        <div
          id="reset-password-title"
          className="flex flex-col space-y-1 text-center text-2xl font-semibold leading-none tracking-tight"
        >
          Reset Your Password
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type="password"
              placeholder="Enter your new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>
        <Button id="reset-password-button" type="submit" className="w-full">
          Reset Password
        </Button>
      </form>
    </div>
  );
}

export default ResetPassword;
