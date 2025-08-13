import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EmailOtpType, SupabaseClient } from '@supabase/supabase-js';
import { Request, Response } from 'express';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { clearAuthCookies, handleError, setAuthCookies } from '../utils/utils';

const UNIVERSITY_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+)\.ac\.uk$/;

@Injectable()
export class AuthService {
  private supabase: SupabaseClient;
  private readonly nodeEnv: string;

  constructor(
    private supabaseProvider: SupabaseProvider,
    private configService: ConfigService,
  ) {
    this.nodeEnv = this.configService.get<string>('NODE_ENV');
    this.supabase = this.supabaseProvider.getClient();

    if (!this.nodeEnv) {
      throw new Error('NODE_ENV environment variable are not set');
    }
  }

  async resetPassword(email: string): Promise<{ message: string }> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email);

    if (error)
      handleError('Failed to send password reset email. Please try again.');

    return { message: 'Password reset email sent successfully.' };
  }

  async changePassword(newPassword: string): Promise<{ message: string }> {
    const { error } = await this.supabase.auth.updateUser({
      password: newPassword,
    });

    if (error)
      handleError(
        'Password update failed. Please ensure your token is valid or try requesting a new reset link.',
      );

    return { message: 'Password updated successfully.' };
  }

  async changeEmail(newEmail: string): Promise<{ message: string }> {
    if (!UNIVERSITY_EMAIL_REGEX.test(newEmail)) {
      handleError(
        'Email must be a valid UK university email address.',
        null,
        HttpStatus.FORBIDDEN,
      );
    }
    const { error } = await this.supabase.auth.updateUser({
      email: newEmail,
    });

    if (error)
      handleError(
        'Email update failed. Please ensure your token is valid and email is correct.',
      );

    return { message: 'Email updated successfully.' };
  }

  async setSession(
    accessToken: string,
    refreshToken: string,
    res: Response,
  ): Promise<any> {
    const { data, error } = await this.supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      handleError(
        'Failed to set session. Please ensure your reset link is valid or request a new one.',
      );
    }

    setAuthCookies(
      res,
      data.session?.access_token,
      data.session?.refresh_token,
      this.nodeEnv,
    );

    return res.status(201).json({
      message: 'Session set successfully',
    });
  }

  async getAuthStatus(
    req: Request,
  ): Promise<{ isAuthenticated: boolean; user: any }> {
    const { data, error } = await this.supabase.auth.getSession();
    if (error)
      handleError(
        'Could not retrieve the current session: Please try again shortly.',
      );

    const accessToken = req.cookies['access_token'];
    return {
      isAuthenticated: !!accessToken && !!data?.session,
      user: data?.session?.user || null,
    };
  }

  async getSession(): Promise<{ accessToken: string; refreshToken: string }> {
    const { data, error } = await this.supabase.auth.getSession();
    if (error)
      handleError(
        'Could not retrieve the current session: Please try again shortly.',
      );
    return {
      accessToken: data?.session?.access_token,
      refreshToken: data?.session?.refresh_token,
    };
  }

  async signUp(email: string, password: string): Promise<any> {
    if (!UNIVERSITY_EMAIL_REGEX.test(email)) {
      handleError(
        'Registration is only allowed with a valid UK university email address.',
        null,
        HttpStatus.FORBIDDEN,
      );
    }

    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
    });
    if (error) {
      handleError(
        'Sign-up could not be completed: Please verify your details and try again.',
      );
    }

    if (!data.user?.id) {
      handleError(
        'Sign-up was successful, but the user ID could not be assigned. Please contact support.',
      );
    }

    return data.user;
  }

  async signIn(email: string, password: string, res: Response): Promise<any> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error)
      handleError(
        'Login failed: Please check your email and password and try again.',
        error,
        HttpStatus.UNAUTHORIZED,
      );

    setAuthCookies(
      res,
      data.session?.access_token,
      data.session?.refresh_token,
      this.nodeEnv,
    );

    return res.status(201).json({
      message: 'User signed in successfully',
      user: data.user,
    });
  }

  async signOut(res: Response): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      handleError(
        'Sign-out was unsuccessful: Please try again or contact support if this issue continues.',
        error,
      );
    }

    clearAuthCookies(res, this.nodeEnv);

    res.status(200).json({ message: 'Signed out successfully.' });
  }

  async getUser(req: Request): Promise<{ email: string; userId: string }> {
    const accessToken = req.cookies?.access_token;
    const {
      data: { user },
    } = await this.supabase.auth.getUser(accessToken);
    if (!user.email || !user.id) {
      handleError(
        'Retrieval of user unsuccessful.',
        null,
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      email: user.email,
      userId: user.id,
    };
  }

  async emailExists(email: string): Promise<boolean> {
    const { data, error } = await this.supabase.rpc('email_exists', {
      email_input: email,
    });

    if (error) handleError('Error checking email existence', error);

    return data;
  }

  async refreshToken(
    res: Response,
    req: Request,
  ): Promise<{ message: string }> {
    const refreshToken = req.cookies['refresh_token'];

    if (!refreshToken) {
      handleError(
        'Refresh token not found. Please log in again.',
        null,
        HttpStatus.UNAUTHORIZED,
      );
    }

    const { data, error } = await this.supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      handleError('Failed to refresh session', error, HttpStatus.UNAUTHORIZED);
    }

    setAuthCookies(
      res,
      data.session?.access_token,
      data.session?.refresh_token,
      this.nodeEnv,
    );

    return { message: 'Session refreshed successfully.' };
  }

  async authConfirm(
    token: string,
    type: EmailOtpType,
    res: Response,
  ): Promise<any> {
    const { data, error } = await this.supabase.auth.verifyOtp({
      type: type,
      token_hash: token,
    });

    if (error)
      handleError(
        'Login failed: Please check your email and password and try again.',
        error,
        HttpStatus.UNAUTHORIZED,
      );

    if (!data || !data.user || !data.session) {
      return res.status(404).json({
        message: "user sign in couldn't be completed",
        user: data.user,
      });
    }

    setAuthCookies(
      res,
      data.session?.access_token,
      data.session?.refresh_token,
      this.nodeEnv,
    );

    return res.status(201).json({
      message: 'User signed in successfully',
      user: data.user,
    });
  }
}
