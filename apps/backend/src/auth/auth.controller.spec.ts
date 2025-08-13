import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EmailOtpType } from '@supabase/supabase-js';
import { Request, Response } from 'express';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let mockAuthService: Partial<AuthService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(async () => {
    mockAuthService = {
      getAuthStatus: jest.fn(),
      signUp: jest.fn(),
      signIn: jest.fn(),
      signOut: jest.fn(),
      getUser: jest.fn(),
      resetPassword: jest.fn(),
      changePassword: jest.fn(),
      changeEmail: jest.fn(),
      setSession: jest.fn(),
      emailExists: jest.fn(),
      refreshToken: jest.fn(),
      authConfirm: jest.fn(),
      getSession: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);

    mockRequest = {
      cookies: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      cookie: jest.fn(),
      clearCookie: jest.fn(),
    };
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('checkAuthStatus', () => {
    it('should return auth status on success', async () => {
      const mockAuthStatus = { isAuthenticated: true, user: { id: 'user1' } };
      (mockAuthService.getAuthStatus as jest.Mock).mockResolvedValue(
        mockAuthStatus,
      );

      const result = await controller.checkAuthStatus(mockRequest as Request);

      expect(result).toEqual({
        status: HttpStatus.OK,
        authStatus: mockAuthStatus,
      });
      expect(mockAuthService.getAuthStatus).toHaveBeenCalledWith(mockRequest);
    });

    it('should throw HttpException if auth status retrieval fails', async () => {
      (mockAuthService.getAuthStatus as jest.Mock).mockRejectedValue(
        new Error('Error retrieving status'),
      );

      await expect(
        controller.checkAuthStatus(mockRequest as Request),
      ).rejects.toThrow(
        new HttpException('Error retrieving status', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('signUp', () => {
    it('should return success message and user data on successful sign-up', async () => {
      const mockUser = { id: 'user1', email: 'test@university.ac.uk' };
      (mockAuthService.emailExists as jest.Mock).mockResolvedValue(false);
      (mockAuthService.signUp as jest.Mock).mockResolvedValue(mockUser);

      const body = { email: 'test@university.ac.uk', password: 'password' };
      const result = await controller.signUp(body);
      expect(result).toEqual({
        message: 'User registered successfully',
        user: mockUser,
      });
      expect(mockAuthService.emailExists).toHaveBeenCalledWith(body.email);
      expect(mockAuthService.signUp).toHaveBeenCalledWith(
        body.email,
        body.password,
      );
    });

    it('should throw HttpException if the email already exists', async () => {
      (mockAuthService.emailExists as jest.Mock).mockResolvedValue(true);

      await expect(
        controller.signUp({
          email: 'already@university.ac.uk',
          password: 'pass',
        }),
      ).rejects.toThrow(
        new HttpException('Email already in use.', HttpStatus.CONFLICT),
      );
    });

    it('should throw HttpException if sign-up fails', async () => {
      (mockAuthService.emailExists as jest.Mock).mockResolvedValue(false);
      (mockAuthService.signUp as jest.Mock).mockRejectedValue(
        new Error('Sign-up error'),
      );

      await expect(
        controller.signUp({ email: 'test@university.ac.uk', password: 'pass' }),
      ).rejects.toThrow(
        new HttpException('Sign-up error', HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('signIn', () => {
    it('should return success message, user, and session data on success', async () => {
      const mockReturn = { user: { id: 'user1' }, session: {} };
      (mockAuthService.signIn as jest.Mock).mockResolvedValue(mockReturn);

      const body = { email: 'test@university.ac.uk', password: 'password' };
      const result = await controller.signIn(body, mockResponse as Response);

      expect(result).toEqual({
        message: 'User signed in successfully',
        ...mockReturn,
      });
      expect(mockAuthService.signIn).toHaveBeenCalledWith(
        body.email,
        body.password,
        mockResponse,
      );
    });

    it('should throw HttpException if sign-in fails', async () => {
      (mockAuthService.signIn as jest.Mock).mockRejectedValue(
        new Error('Sign-in error'),
      );

      await expect(
        controller.signIn(
          { email: 'test@university.ac.uk', password: 'password' },
          mockResponse as Response,
        ),
      ).rejects.toThrow(
        new HttpException('Sign-in error', HttpStatus.UNAUTHORIZED),
      );
    });
  });

  describe('confirm', () => {
    it('should return success message, user, and session data on success', async () => {
      const mockReturn = {
        message: 'User signed in successfully',
        user: { id: 'user1' },
      };
      (mockAuthService.authConfirm as jest.Mock).mockResolvedValue(mockReturn);

      const body = { token: 'valid-token', type: 'magiclink' as EmailOtpType };
      const result = await controller.confirm(body, mockResponse as Response);

      expect(result).toEqual({
        message: 'User confirmed successfully',
        ...mockReturn,
      });
      expect(mockAuthService.authConfirm).toHaveBeenCalledWith(
        body.token,
        body.type,
        mockResponse,
      );
    });

    it('should throw HttpException if confirmation fails', async () => {
      (mockAuthService.authConfirm as jest.Mock).mockRejectedValue(
        new Error('Invalid or expired token'),
      );

      await expect(
        controller.confirm(
          { token: 'invalid-token', type: 'magiclink' },
          mockResponse as Response,
        ),
      ).rejects.toThrow(
        new HttpException('Invalid or expired token', HttpStatus.UNAUTHORIZED),
      );
    });
  });

  describe('signOut', () => {
    it('should return success message on successful sign-out', async () => {
      (mockAuthService.signOut as jest.Mock).mockResolvedValue(undefined);

      const result = await controller.signOut(mockResponse as Response);

      expect(result).toEqual({ message: 'Signed out successfully' });
      expect(mockAuthService.signOut).toHaveBeenCalledWith(mockResponse);
    });

    it('should throw HttpException if sign-out fails', async () => {
      (mockAuthService.signOut as jest.Mock).mockRejectedValue(
        new Error('Sign-out error'),
      );

      await expect(
        controller.signOut(mockResponse as Response),
      ).rejects.toThrow(
        new HttpException('Sign-out error', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('getUser', () => {
    it('should return user details on success', async () => {
      const mockUser = {
        email: 'test@qub.ac.uk',
        userId: 'test123',
      };
      (mockAuthService.getUser as jest.Mock).mockResolvedValue(mockUser);

      const result = await controller.getUser(mockRequest as Request);
      expect(result).toEqual({
        status: HttpStatus.OK,
        user: mockUser,
      });
    });

    it('should throw HttpException if retrieval fails', async () => {
      (mockAuthService.getUser as jest.Mock).mockRejectedValue(
        new Error('User error'),
      );

      await expect(controller.getUser(mockRequest as Request)).rejects.toThrow(
        new HttpException('User error', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('resetPassword', () => {
    it('should reset the password on success', async () => {
      (mockAuthService.resetPassword as jest.Mock).mockResolvedValue({
        message: 'Password reset email sent successfully.',
      });

      const result = await controller.resetPassword({
        email: 'test@university.ac.uk',
      });
      expect(result).toEqual({
        status: HttpStatus.OK,
        message: 'Password reset email sent successfully.',
      });
      expect(mockAuthService.resetPassword).toHaveBeenCalledWith(
        'test@university.ac.uk',
      );
    });

    it('should throw HttpException if reset fails', async () => {
      (mockAuthService.resetPassword as jest.Mock).mockRejectedValue(
        new Error('Reset error'),
      );

      await expect(
        controller.resetPassword({ email: 'test@university.ac.uk' }),
      ).rejects.toThrow(
        new HttpException('Reset error', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('changePassword', () => {
    it('should change the password on success', async () => {
      (mockAuthService.changePassword as jest.Mock).mockResolvedValue({
        message: 'Password updated successfully.',
      });

      const result = await controller.changePassword({
        newPassword: 'newPassword',
      });
      expect(result).toEqual({
        status: HttpStatus.OK,
        message: 'Password updated successfully.',
      });
      expect(mockAuthService.changePassword).toHaveBeenCalledWith(
        'newPassword',
      );
    });

    it('should throw HttpException if change fails', async () => {
      (mockAuthService.changePassword as jest.Mock).mockRejectedValue(
        new Error('Password change error'),
      );

      await expect(
        controller.changePassword({ newPassword: 'badPassword' }),
      ).rejects.toThrow(
        new HttpException(
          'Password change error',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('changeEmail', () => {
    it('should change the email on success', async () => {
      (mockAuthService.changeEmail as jest.Mock).mockResolvedValue({
        message: 'Email updated successfully.',
      });

      const result = await controller.changeEmail({
        newEmail: 'email@qub.ac.uk',
      });
      expect(result).toEqual({
        status: HttpStatus.OK,
        message: 'Email updated successfully.',
      });
      expect(mockAuthService.changeEmail).toHaveBeenCalledWith(
        'email@qub.ac.uk',
      );
    });

    it('should throw HttpException if change fails', async () => {
      (mockAuthService.changeEmail as jest.Mock).mockRejectedValue(
        new Error('Email change error'),
      );

      await expect(
        controller.changeEmail({ newEmail: 'badEmail' }),
      ).rejects.toThrow(
        new HttpException(
          'Email change error',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('setSession', () => {
    it('should set the session on success', async () => {
      (mockAuthService.setSession as jest.Mock).mockResolvedValue({
        message: 'Session established successfully.',
      });

      const result = await controller.setSession(
        {
          accessToken: 'accessToken123',
          refreshToken: 'refreshToken123',
        },
        mockResponse as Response,
      );

      expect(result).toEqual({
        status: HttpStatus.OK,
        message: 'Session established successfully.',
      });
      expect(mockAuthService.setSession).toHaveBeenCalledWith(
        'accessToken123',
        'refreshToken123',
        mockResponse,
      );
    });

    it('should throw HttpException if set session fails', async () => {
      (mockAuthService.setSession as jest.Mock).mockRejectedValue(
        new Error('Session setup error'),
      );

      await expect(
        controller.setSession(
          {
            accessToken: 'badAccess',
            refreshToken: 'badRefresh',
          },
          mockResponse as Response,
        ),
      ).rejects.toThrow(
        new HttpException(
          'Session setup error',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('refresh', () => {
    it('should refresh tokens on success', async () => {
      (mockAuthService.refreshToken as jest.Mock).mockResolvedValue({
        message: 'Session refreshed successfully.',
      });

      await controller.refresh(
        mockRequest as Request,
        mockResponse as Response,
      );

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Session refreshed successfully.',
      });
      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(
        mockResponse,
        mockRequest,
      );
    });

    it('should throw 401 if refresh token is missing or invalid', async () => {
      (mockAuthService.refreshToken as jest.Mock).mockRejectedValue({
        status: HttpStatus.UNAUTHORIZED,
        message: 'No refresh token',
      });

      await expect(
        controller.refresh(mockRequest as Request, mockResponse as Response),
      ).rejects.toThrow(
        new HttpException(
          'Refresh token not found or invalid. Please log in again.',
          HttpStatus.UNAUTHORIZED,
        ),
      );
    });

    it('should throw 500 if any other error occurs', async () => {
      (mockAuthService.refreshToken as jest.Mock).mockRejectedValue({
        message: 'Refresh session error',
      });

      await expect(
        controller.refresh(mockRequest as Request, mockResponse as Response),
      ).rejects.toThrow(
        new HttpException(
          'Refresh session error',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('getSession', () => {
    it('should return session details on success', async () => {
      const sessionInfo = {
        accessToken: 'testToken',
        refreshToken: 'testToken',
      };
      (mockAuthService.getSession as jest.Mock).mockResolvedValue(sessionInfo);

      const result = await controller.getSession();
      expect(result).toEqual({
        status: HttpStatus.OK,
        accessToken: 'testToken',
        refreshToken: 'testToken',
      });
    });

    it('should throw HttpException if retrieval fails', async () => {
      (mockAuthService.getSession as jest.Mock).mockRejectedValue(
        new Error('Session error'),
      );

      await expect(controller.getSession()).rejects.toThrow(
        new HttpException('Session error', HttpStatus.NOT_FOUND),
      );
    });
  });
});
