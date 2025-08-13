import { CommuteType } from '@lib/types/commute-type';
import { JoinRequestStatus } from '@lib/types/join-request';
import { User } from '@lib/types/user-profile';
import { clsx, type ClassValue } from 'clsx';
import { RefObject } from 'react';
import { twMerge } from 'tailwind-merge';
import { CommuteStatus } from './types/commute-status';

const badgeClasses: Record<string, string> = {
  green: 'bg-green-100 text-green-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  red: 'bg-red-100 text-red-800',
  gray: 'bg-gray-100 text-gray-800',
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isAuthPage(pathname: string): boolean {
  return [
    '/sign-in',
    '/sign-up',
    '/forgot-password',
    '/reset-password',
    '/confirm-password-reset',
    '/confirm-account-creation',
    '/create-profile',
  ].includes(pathname);
}

export async function getUserId(
  getUser: () => Promise<{ success: boolean; user?: User | undefined }>,
) {
  const userResponse = await getUser();
  if (userResponse.success && userResponse.user) {
    const { userId } = userResponse.user;
    return userId;
  } else {
    console.error('Unable to retrieve user id');
    return '';
  }
}

export function formatTimestamp(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const differenceInMs =
    startOfToday.getTime() -
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const differenceInDays = Math.floor(differenceInMs / (1000 * 60 * 60 * 24));

  const formattedTime = date
    .toLocaleTimeString('en-GB', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    })
    .replace('am', 'AM')
    .replace('pm', 'PM');

  if (differenceInDays === 0) {
    return formattedTime;
  } else if (differenceInDays === 1) {
    return `Yesterday at ${formattedTime}`;
  } else {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year} ${formattedTime}`;
  }
}

export function toTitleCase(stringToFormat: string) {
  return stringToFormat
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function formatReadableDate(dateString: string): string {
  const date = new Date(dateString);

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  };

  return date.toLocaleString('en-US', options);
}

function getBadgeClasses<T extends string>(
  status: T | undefined,
  mapping: Record<T, 'green' | 'red' | 'yellow'>,
  defaultColor: 'gray' | 'yellow' = 'gray',
): string {
  if (!status) {
    return badgeClasses['gray'];
  }

  const color = mapping[status] || defaultColor;
  return badgeClasses[color];
}

export function getBadgeClassesForJoinRequestStatus(status?: string): string {
  const mapping: Record<string, 'green' | 'red' | 'yellow'> = {
    [JoinRequestStatus.APPROVED]: 'green',
    [JoinRequestStatus.REJECTED]: 'red',
    [JoinRequestStatus.CANCELLED]: 'red',
    [JoinRequestStatus.PENDING]: 'yellow',
  };

  return getBadgeClasses(status, mapping);
}

export function getBadgeClassesForCommuteStatus(status?: string): string {
  const mapping: Record<string, 'green' | 'red' | 'yellow'> = {
    [CommuteStatus.COMPLETED]: 'green',
    [CommuteStatus.CANCELLED]: 'red',
    [CommuteStatus.IN_PROGRESS]: 'yellow',
    [CommuteStatus.NOT_STARTED]: 'yellow',
  };

  return getBadgeClasses(status, mapping);
}

export function getBadgeClassesForPaymentStatus(status?: string): string {
  if (!status) {
    return badgeClasses['gray'];
  }

  let color: 'green' | 'yellow' | 'red' | 'gray';
  const normalized = status.toLowerCase();

  if (normalized === 'succeeded' || normalized === 'completed') {
    color = 'green';
  } else if (
    normalized === 'pending' ||
    normalized === 'processing' ||
    normalized === 'requires_confirmation' ||
    normalized === 'requires_action'
  ) {
    color = 'yellow';
  } else if (
    normalized === 'canceled' ||
    normalized === 'failed' ||
    normalized === 'requires_payment_method'
  ) {
    color = 'red';
  } else {
    color = 'gray';
  }

  return badgeClasses[color];
}

export function getJoinButtonProps(
  joined: boolean,
  status: JoinRequestStatus | null,
  isOwner: boolean,
) {
  if (isOwner) {
    return {
      label: 'Manage Join Requests',
      variant: 'secondary' as const,
      disabled: false,
    };
  }

  if (!joined) {
    return {
      label: 'Request to Join',
      variant: 'default' as const,
      disabled: false,
    };
  }

  switch (status) {
    case JoinRequestStatus.PENDING:
      return {
        label: 'Join Request Pending',
        variant: 'secondary' as const,
        disabled: true,
      };
    case JoinRequestStatus.APPROVED:
      return {
        label: 'Already Approved',
        variant: 'success' as const,
        disabled: true,
      };
    case JoinRequestStatus.REJECTED:
    case JoinRequestStatus.CANCELLED:
      return {
        label: status,
        variant: 'destructive' as const,
        disabled: true,
      };
    default:
      return {
        label: status || 'Unknown',
        variant: 'secondary' as const,
        disabled: true,
      };
  }
}

export const TransportOptions = [
  { value: CommuteType.CYCLING, label: CommuteType.CYCLING },
  { value: CommuteType.CAR, label: CommuteType.CAR },
  { value: CommuteType.WALKING, label: CommuteType.WALKING },
  { value: CommuteType.PUBLIC_TRANSPORT, label: CommuteType.PUBLIC_TRANSPORT },
];

export const clearField = (fieldRef: RefObject<HTMLInputElement | null>) => {
  if (fieldRef.current) {
    fieldRef.current.value = '';
  }
};

export function isOwner(
  currentUserId?: string,
  commuteOwnerId?: string,
): boolean {
  return Boolean(
    currentUserId && commuteOwnerId && currentUserId === commuteOwnerId,
  );
}

export const fetchImageAsBase64 = async (
  imageUrl: string,
  maxSize = 500,
  quality = 0.5,
): Promise<string> => {
  const response = await fetch(imageUrl);
  if (!response.ok) return '';
  const blob = await response.blob();
  const img = new Image();

  return new Promise((resolve, reject) => {
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('Canvas not supported');

      let { width, height } = img;
      const scale = maxSize / Math.max(width, height);
      width *= scale;
      height *= scale;

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      resolve(canvas.toDataURL('image/jpeg', quality));
    };

    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
};
