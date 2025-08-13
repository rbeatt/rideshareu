import { HttpException, HttpStatus } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { EmailOtpType, SupabaseClient } from '@supabase/supabase-js';
import { Request, Response } from 'express';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let mockSupabase: Partial<SupabaseClient>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(async () => {
    mockSupabase = {
      rpc: jest.fn(),
      auth: {
        getSession: jest.fn(),
        signUp: jest.fn(),
        signInWithPassword: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
        setSession: jest.fn(),
        resetPasswordForEmail: jest.fn(),
        updateUser: jest.fn(),
        refreshSession: jest.fn(),
        verifyOtp: jest.fn(),
      } as any,
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot()],
      providers: [
        AuthService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    mockRequest = {
      cookies: {},
    };
    mockResponse = {
      cookie: jest.fn(),
      clearCookie: jest.fn(),
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAuthStatus', () => {
    it('should return isAuthenticated = true when access_token is present and Supabase session is found', async () => {
      mockRequest.cookies['access_token'] = 'someToken';
      (mockSupabase.auth!.getSession as jest.Mock).mockResolvedValue({
        data: { session: { user: { id: 'user1' } } },
        error: null,
      });

      const result = await service.getAuthStatus(mockRequest as Request);
      expect(result).toEqual({
        isAuthenticated: true,
        user: { id: 'user1' },
      });
    });

    it('should return isAuthenticated = false if no access_token cookie is present', async () => {
      (mockSupabase.auth!.getSession as jest.Mock).mockResolvedValue({
        data: { session: { user: { id: 'user1' } } },
        error: null,
      });

      const result = await service.getAuthStatus(mockRequest as Request);
      expect(result).toEqual({
        isAuthenticated: false,
        user: { id: 'user1' },
      });
    });

    it('should throw if session retrieval fails', async () => {
      (mockSupabase.auth!.getSession as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Session error'),
      });

      await expect(
        service.getAuthStatus(mockRequest as Request),
      ).rejects.toThrow(
        new HttpException(
          'Could not retrieve the current session: Please try again shortly.',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('getSession', () => {
    it('should return tokens when tokens is present and Supabase session is found', async () => {
      (mockSupabase.auth!.getSession as jest.Mock).mockResolvedValue({
        data: {
          session: { access_token: 'testToken', refresh_token: 'testToken' },
        },
        error: null,
      });

      const result = await service.getSession();
      expect(result).toEqual({
        accessToken: 'testToken',
        refreshToken: 'testToken',
      });
    });

    it('should throw if session retrieval fails', async () => {
      (mockSupabase.auth!.getSession as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Session error'),
      });

      await expect(service.getSession()).rejects.toThrow(
        new HttpException(
          'Could not retrieve the current session: Please try again shortly.',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('signUp', () => {
    it('should succeed with a valid UK university email', async () => {
      (mockSupabase.auth!.signUp as jest.Mock).mockResolvedValue({
        data: { user: { id: 'user1' } },
        error: null,
      });

      const result = await service.signUp('test@university.ac.uk', 'password');
      expect(result).toEqual({ id: 'user1' });
    });

    it('should throw if email is not a UK university address', async () => {
      await expect(
        service.signUp('test@example.com', 'password'),
      ).rejects.toThrow(
        new HttpException(
          'Registration is only allowed with a valid UK university email address.',
          HttpStatus.FORBIDDEN,
        ),
      );
    });

    it('should throw if sign-up returns an error', async () => {
      (mockSupabase.auth!.signUp as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Sign-up error'),
      });

      await expect(
        service.signUp('test@university.ac.uk', 'password'),
      ).rejects.toThrow(
        new HttpException(
          'Sign-up could not be completed: Please verify your details and try again.',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('should throw if user.id is missing even if sign-up data is returned', async () => {
      (mockSupabase.auth!.signUp as jest.Mock).mockResolvedValue({
        data: { user: {} },
        error: null,
      });

      await expect(
        service.signUp('test@university.ac.uk', 'password'),
      ).rejects.toThrow(
        new HttpException(
          'Sign-up was successful, but the user ID could not be assigned. Please contact support.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('signIn', () => {
    it('should sign in with valid credentials, set cookies, and return 201', async () => {
      (mockSupabase.auth!.signInWithPassword as jest.Mock).mockResolvedValue({
        data: {
          user: { id: 'user1' },
          session: { access_token: 'token123', refresh_token: 'refresh123' },
        },
        error: null,
      });

      await service.signIn(
        'test@university.ac.uk',
        'password',
        mockResponse as Response,
      );

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refresh_token',
        'refresh123',
        expect.any(Object),
      );
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'access_token',
        'token123',
        expect.any(Object),
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User signed in successfully',
        user: { id: 'user1' },
      });
    });

    it('should throw if sign-in returns an error', async () => {
      (mockSupabase.auth!.signInWithPassword as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Sign-in error'),
      });

      await expect(
        service.signIn(
          'test@university.ac.uk',
          'password',
          mockResponse as Response,
        ),
      ).rejects.toThrow(
        new HttpException(
          'Login failed: Please check your email and password and try again. with error: undefined: Sign-in error',
          HttpStatus.UNAUTHORIZED,
        ),
      );
    });
  });

  describe('authConfirm', () => {
    it('should confirm authentication with a valid token, set cookies, and return 201', async () => {
      (mockSupabase.auth.verifyOtp as jest.Mock).mockResolvedValue({
        data: {
          user: { id: 'user1' },
          session: { access_token: 'token123', refresh_token: 'refresh123' },
        },
        error: null,
      });

      await service.authConfirm(
        'valid-token',
        'magiclink' as EmailOtpType,
        mockResponse as Response,
      );

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refresh_token',
        'refresh123',
        expect.any(Object),
      );
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'access_token',
        'token123',
        expect.any(Object),
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User signed in successfully',
        user: { id: 'user1' },
      });
    });

    it('should call handleError if Supabase returns an error', async () => {
      const mockError = new Error('Invalid or expired token');
      (mockSupabase.auth.verifyOtp as jest.Mock).mockResolvedValue({
        data: null,
        error: mockError,
      });

      await expect(
        service.authConfirm(
          'invalid-token',
          'magiclink' as EmailOtpType,
          mockResponse as Response,
        ),
      ).rejects.toThrow(
        new HttpException(
          'Login failed: Please check your email and password and try again. with error: undefined: Invalid or expired token',
          HttpStatus.UNAUTHORIZED,
        ),
      );
    });

    it('should return 404 if user or session is missing', async () => {
      (mockSupabase.auth.verifyOtp as jest.Mock).mockResolvedValue({
        data: { user: null, session: null },
        error: null,
      });

      await service.authConfirm(
        'valid-token',
        'magiclink' as EmailOtpType,
        mockResponse as Response,
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: "user sign in couldn't be completed",
        user: null,
      });
    });
  });

  describe('signOut', () => {
    it('should sign out and clear cookies', async () => {
      (mockSupabase.auth!.signOut as jest.Mock).mockResolvedValue({
        error: null,
      });

      await service.signOut(mockResponse as Response);

      expect(mockResponse.clearCookie).toHaveBeenCalledWith('refresh_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });
      expect(mockResponse.clearCookie).toHaveBeenCalledWith('access_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Signed out successfully.',
      });
    });

    it('should throw if sign-out fails', async () => {
      (mockSupabase.auth!.signOut as jest.Mock).mockResolvedValue({
        error: { message: 'Sign-out error', code: '401' },
      });

      await expect(service.signOut(mockResponse as Response)).rejects.toThrow(
        new HttpException(
          'Sign-out was unsuccessful: Please try again or contact support if this issue continues. with error: 401: Sign-out error',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('getUser', () => {
    it('should return user email and userId', async () => {
      (mockSupabase.auth!.getUser as jest.Mock).mockResolvedValue({
        data: { user: { email: 'test@qub.ac.uk', id: 'test123' } },
        error: null,
      });

      const result = await service.getUser(mockRequest as Request);
      expect(result).toEqual({
        email: 'test@qub.ac.uk',
        userId: 'test123',
      });
    });

    it('should throw if user is missing email or id', async () => {
      (mockSupabase.auth!.getUser as jest.Mock).mockResolvedValue({
        data: { user: { email: null } },
        error: new Error('User error'),
      });

      await expect(service.getUser(mockRequest as Request)).rejects.toThrow(
        new HttpException(
          'Retrieval of user unsuccessful.',
          HttpStatus.NOT_FOUND,
        ),
      );
    });
  });

  describe('setSession', () => {
    it('should set a session successfully', async () => {
      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: {
          session: { access_token: 'token123', refresh_token: 'refresh123' },
        },
        error: null,
      });

      await service.setSession(
        'validAccessToken',
        'validRefreshToken',
        mockResponse as Response,
      );

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refresh_token',
        'refresh123',
        expect.any(Object),
      );

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'access_token',
        'token123',
        expect.any(Object),
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Session set successfully',
      });
    });

    it('should throw if session data is missing or error is present', async () => {
      (mockSupabase.auth!.setSession as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Invalid tokens'),
      });

      await expect(
        service.setSession(
          'invalidAccessToken',
          'invalidRefreshToken',
          mockResponse as Response,
        ),
      ).rejects.toThrow(
        new HttpException(
          'Failed to set session. Please ensure your reset link is valid or request a new one.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('resetPassword', () => {
    it('should send a password reset email', async () => {
      (mockSupabase.auth!.resetPasswordForEmail as jest.Mock).mockResolvedValue(
        { error: null },
      );

      const result = await service.resetPassword('test@university.ac.uk');
      expect(result).toEqual({
        message: 'Password reset email sent successfully.',
      });
    });

    it('should throw if Supabase fails to send the reset email', async () => {
      (mockSupabase.auth!.resetPasswordForEmail as jest.Mock).mockResolvedValue(
        { error: new Error('Reset email failed') },
      );

      await expect(
        service.resetPassword('test@university.ac.uk'),
      ).rejects.toThrow(
        new HttpException(
          'Failed to send password reset email. Please try again.',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('changePassword', () => {
    it('should update the password if Supabase has no error', async () => {
      (mockSupabase.auth!.updateUser as jest.Mock).mockResolvedValue({
        error: null,
      });

      const result = await service.changePassword('newPassword');
      expect(result).toEqual({ message: 'Password updated successfully.' });
    });

    it('should throw if Supabase returns an error object', async () => {
      (mockSupabase.auth!.updateUser as jest.Mock).mockResolvedValue({
        error: new Error('Invalid token'),
      });

      await expect(service.changePassword('weakPassword')).rejects.toThrow(
        new HttpException(
          'Password update failed. Please ensure your token is valid or try requesting a new reset link.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('changeEmail', () => {
    it('should update the email if Supabase has no error', async () => {
      (mockSupabase.auth!.updateUser as jest.Mock).mockResolvedValue({
        error: null,
      });

      const result = await service.changeEmail('newEmail@qub.ac.uk');
      expect(result).toEqual({ message: 'Email updated successfully.' });
    });

    it('should throw error if email is not uni', async () => {
      (mockSupabase.auth!.updateUser as jest.Mock).mockResolvedValue({
        error: null,
      });

      await expect(service.changeEmail('badEmail')).rejects.toThrow(
        'Email must be a valid UK university email address.',
      );
    });

    it('should throw if Supabase returns an error object', async () => {
      (mockSupabase.auth!.updateUser as jest.Mock).mockResolvedValue({
        error: new Error('Invalid token'),
      });

      await expect(service.changeEmail('email@qub.ac.uk')).rejects.toThrow(
        new HttpException(
          'Email update failed. Please ensure your token is valid and email is correct.',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('emailExists', () => {
    it('should return true if the email exists', async () => {
      (mockSupabase.rpc as jest.Mock).mockResolvedValue({
        data: true,
        error: null,
      });

      const result = await service.emailExists('test@university.ac.uk');
      expect(result).toBe(true);
      expect(mockSupabase.rpc).toHaveBeenCalledWith('email_exists', {
        email_input: 'test@university.ac.uk',
      });
    });

    it('should return false if the email does not exist', async () => {
      (mockSupabase.rpc as jest.Mock).mockResolvedValue({
        data: false,
        error: null,
      });

      const result = await service.emailExists('nope@university.ac.uk');
      expect(result).toBe(false);
    });

    it('should throw if the RPC call itself rejects', async () => {
      (mockSupabase.rpc as jest.Mock).mockRejectedValue(new Error('RPC error'));

      await expect(
        service.emailExists('error@university.ac.uk'),
      ).rejects.toThrow(
        new HttpException('RPC error', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('refreshToken', () => {
    it('should refresh session if valid refresh cookie is present', async () => {
      mockRequest.cookies['refresh_token'] = 'refresh123';
      (mockSupabase.auth!.refreshSession as jest.Mock).mockResolvedValue({
        data: {
          session: {
            access_token: 'newAccess123',
            refresh_token: 'newRefresh123',
            user: { id: 'user1' },
          },
        },
        error: null,
      });

      const result = await service.refreshToken(
        mockResponse as Response,
        mockRequest as Request,
      );

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refresh_token',
        'newRefresh123',
        expect.any(Object),
      );
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'access_token',
        'newAccess123',
        expect.any(Object),
      );
      expect(result).toEqual({ message: 'Session refreshed successfully.' });
    });

    it('should throw if refresh token is missing', async () => {
      await expect(
        service.refreshToken(mockResponse as Response, mockRequest as Request),
      ).rejects.toThrow(
        new HttpException(
          'Refresh token not found. Please log in again.',
          HttpStatus.UNAUTHORIZED,
        ),
      );
    });

    it('should throw if refresh session fails', async () => {
      mockRequest.cookies['refresh_token'] = 'refresh123';
      (mockSupabase.auth!.refreshSession as jest.Mock).mockResolvedValue({
        data: null,
        error: new Error('Refresh failed'),
      });

      await expect(
        service.refreshToken(mockResponse as Response, mockRequest as Request),
      ).rejects.toThrow(
        new HttpException(
          'Failed to refresh session with error: undefined: Refresh failed',
          HttpStatus.UNAUTHORIZED,
        ),
      );
    });
  });
});
