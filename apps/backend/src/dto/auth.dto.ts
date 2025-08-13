import { EmailOtpType } from '@supabase/supabase-js';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';

const emailOtpTypes = [
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
] as const;

export class SignUpBody {
  @IsEmail({}, { message: 'Invalid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @IsNotEmpty({ message: 'Password is required.' })
  password: string;
}

export class SignInBody {
  @IsEmail({}, { message: 'Invalid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @IsNotEmpty({ message: 'Password is required.' })
  password: string;
}

export class ResetPasswordBody {
  @IsEmail({}, { message: 'Invalid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  email: string;
}

export class ChangePasswordBody {
  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters long.' })
  @IsNotEmpty({ message: 'New password is required.' })
  newPassword: string;
}

export class ChangeEmailBody {
  @IsEmail({}, { message: 'Invalid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  newEmail: string;
}

export class SetSessionBody {
  @IsString()
  @IsNotEmpty({ message: 'Access token is required.' })
  accessToken: string;

  @IsString()
  @IsNotEmpty({ message: 'Refresh token is required.' })
  refreshToken: string;
}

export class AuthConfirm {
  @IsString()
  @IsNotEmpty({ message: 'token is required.' })
  token: string;

  @IsIn(emailOtpTypes, {
    message: `type must be one of: ${emailOtpTypes.join(', ')}`,
  })
  type: EmailOtpType;
}
