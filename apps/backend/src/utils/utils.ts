import { HttpException, HttpStatus } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { Response } from 'express';
import { CommuteDetails } from '../dto/commutecombined.dto';
import { DatabasePaymentStatus } from '../enum/payment.enum';

type MappingSchema = Record<string, string | NestedMappingSchema>;

interface NestedMappingSchema {
  [key: string]: string | NestedMappingSchema;
}

export function toSnakeCase(obj: Record<string, any>): Record<string, any> {
  const snakeCaseObj: Record<string, any> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const snakeKey = key.replace(
        /[A-Z]/g,
        (letter) => `_${letter.toLowerCase()}`,
      );

      if (Array.isArray(obj[key])) {
        snakeCaseObj[snakeKey] = obj[key].map((item: any) =>
          typeof item === 'object' && item !== null ? toSnakeCase(item) : item,
        );
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        snakeCaseObj[snakeKey] = toSnakeCase(obj[key]);
      } else {
        snakeCaseObj[snakeKey] = obj[key];
      }
    }
  }

  return snakeCaseObj;
}

export function toTitleCase(stringToFormat: string) {
  return stringToFormat
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function handleError(
  message: string,
  error?: any,
  status?: HttpStatus,
): never {
  let errorInfo = '';
  if (error) {
    console.error('Supabase Error: ', error);
    errorInfo = ' with error: ' + error.code + ': ' + error.message;
  } else console.error(message);

  throw new HttpException(
    message + errorInfo,
    status || HttpStatus.INTERNAL_SERVER_ERROR,
  );
}

export function mapResponse<T>(data: any[], schema: MappingSchema): T[] {
  if (
    !schema ||
    typeof schema !== 'object' ||
    Object.keys(schema).length === 0
  ) {
    throw new Error('Invalid schema: schema must be a non-null object');
  }

  return data.map((item) => mapItem(item, schema) as T);
}

function mapItem(item: any, schema: MappingSchema): any {
  return Object.keys(schema).reduce(
    (acc, key) => {
      const mapping = schema[key];

      if (typeof mapping === 'string') {
        acc[key] = resolvePathWithDefault(item, mapping);
      } else if (typeof mapping === 'object') {
        acc[key] = mapItem(item, mapping);
      }

      return acc;
    },
    {} as Record<string, any>,
  );
}

function resolvePathWithDefault(obj: any, path: string): any {
  const [actualPath, defaultValue] = path.split('|default:');
  const normalizedPath = actualPath.replace(/\[(\d+)\]/g, '.$1');
  const pathSegments = normalizedPath.split('.');
  const resolvedValue = pathSegments.reduce((acc, segment) => {
    return acc?.[segment];
  }, obj);

  if (resolvedValue === null || resolvedValue === undefined) {
    return defaultValue !== undefined ? defaultValue : resolvedValue;
  }

  return resolvedValue;
}

export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string,
  nodeEnv: string,
) => {
  res.cookie('access_token', accessToken, {
    httpOnly: true,
    secure: nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000, // 1 hour
  });

  res.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearAuthCookies = (res: Response, nodeEnv: string) => {
  res.clearCookie('refresh_token', {
    httpOnly: true,
    secure: nodeEnv === 'production',
  });
  res.clearCookie('access_token', {
    httpOnly: true,
    secure: nodeEnv === 'production',
  });
};

export async function getAvatar(
  supabase: SupabaseClient,
  userId: string,
): Promise<string | null> {
  const { data } = supabase.storage
    .from('avatars')
    .getPublicUrl(`${userId}/avatar.png`);

  return data?.publicUrl || null;
}

export async function mapAvatarsToCommutes(
  supabase: SupabaseClient,
  commutes: CommuteDetails[],
): Promise<CommuteDetails[]> {
  const avatarPromises = commutes.map(async (commute) => {
    const userId = commute.userProfile?.userId;
    if (userId) {
      const avatarUrl = await getAvatar(supabase, userId);
      if (commute.userProfile) {
        commute.userProfile.avatar = avatarUrl;
      }
    }
    return commute;
  });

  return Promise.all(avatarPromises);
}

export function mapStripeStatusToDatabaseStatus(
  stripeStatus: string,
): DatabasePaymentStatus {
  switch (stripeStatus) {
    case 'succeeded':
      return DatabasePaymentStatus.SUCCEEDED;
    case 'canceled':
      return DatabasePaymentStatus.CANCELLED;
    case 'requires_payment_method':
      return DatabasePaymentStatus.FAILED;
    case 'requires_confirmation':
    case 'requires_action':
    case 'processing':
    case 'requires_capture':
      return DatabasePaymentStatus.PENDING;
    default:
      console.warn(
        `Unexpected Stripe status "${stripeStatus}" encountered. Defaulting to PENDING.`,
      );
      return DatabasePaymentStatus.PENDING;
  }
}

export function convertToPennies(amount: number): number {
  return Math.round(amount * 100);
}
