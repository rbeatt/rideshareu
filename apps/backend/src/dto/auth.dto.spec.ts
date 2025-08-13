import { EmailOtpType } from '@supabase/supabase-js';
import { validate } from 'class-validator';
import { validateWithPipe } from '../../test/utils';
import {
  AuthConfirm,
  ChangePasswordBody,
  ResetPasswordBody,
  SetSessionBody,
  SignInBody,
  SignUpBody,
} from './auth.dto';

describe('Auth DTOs', () => {
  describe('SignUpBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const signUpBody = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = await validateWithPipe(signUpBody, SignUpBody);
      expect(result).toBeInstanceOf(SignUpBody);
      expect(result).toEqual(signUpBody);
    });

    it('should fail validation pipe with invalid email', async () => {
      const signUpBody = {
        email: 'invalid-email',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const errors = await validateWithPipe(signUpBody, SignUpBody);
      expect(errors).toContain('Invalid email address.');
    });

    it('should fail validation pipe with short password', async () => {
      const signUpBody = {
        email: 'test@example.com',
        password: 'short',
        firstName: 'John',
        lastName: 'Doe',
      };

      const errors = await validateWithPipe(signUpBody, SignUpBody);
      expect(errors).toContain('Password must be at least 8 characters long.');
    });

    it('should validate a correct SignUpBody', async () => {
      const signUpBody = new SignUpBody();
      signUpBody.email = 'test@example.com';
      signUpBody.password = 'password123';

      const errors = await validate(signUpBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid email', async () => {
      const signUpBody = new SignUpBody();
      signUpBody.email = 'invalid-email';
      signUpBody.password = 'password123';

      const errors = await validate(signUpBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });

    it('should fail validation for short password', async () => {
      const signUpBody = new SignUpBody();
      signUpBody.email = 'test@example.com';
      signUpBody.password = 'short';

      const errors = await validate(signUpBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('minLength');
    });
  });

  describe('SignInBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const signInBody = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = await validateWithPipe(signInBody, SignInBody);
      expect(result).toBeInstanceOf(SignInBody);
      expect(result).toEqual(signInBody);
    });

    it('should fail validation pipe with invalid email', async () => {
      const signInBody = {
        email: 'invalid-email',
        password: 'password123',
      };

      const errors = await validateWithPipe(signInBody, SignInBody);
      expect(errors).toContain('Invalid email address.');
    });

    it('should fail validation pipe with short password', async () => {
      const signInBody = {
        email: 'test@example.com',
        password: 'short',
      };

      const errors = await validateWithPipe(signInBody, SignInBody);
      expect(errors).toContain('Password must be at least 8 characters long.');
    });

    it('should validate a correct SignInBody', async () => {
      const signInBody = new SignInBody();
      signInBody.email = 'test@example.com';
      signInBody.password = 'password123';

      const errors = await validate(signInBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid email', async () => {
      const signInBody = new SignInBody();
      signInBody.email = 'invalid-email';
      signInBody.password = 'password123';

      const errors = await validate(signInBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });

    it('should fail validation for short password', async () => {
      const signInBody = new SignInBody();
      signInBody.email = 'test@example.com';
      signInBody.password = 'short';

      const errors = await validate(signInBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('minLength');
    });
  });

  describe('ResetPasswordBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const resetPasswordBody = {
        email: 'test@example.com',
      };

      const result = await validateWithPipe(
        resetPasswordBody,
        ResetPasswordBody,
      );
      expect(result).toBeInstanceOf(ResetPasswordBody);
      expect(result).toEqual(resetPasswordBody);
    });

    it('should fail validation pipe with invalid email', async () => {
      const resetPasswordBody = {
        email: 'invalid-email',
      };

      const errors = await validateWithPipe(
        resetPasswordBody,
        ResetPasswordBody,
      );
      expect(errors).toContain('Invalid email address.');
    });
    it('should validate a correct ResetPasswordBody', async () => {
      const resetPasswordBody = new ResetPasswordBody();
      resetPasswordBody.email = 'test@example.com';

      const errors = await validate(resetPasswordBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid email', async () => {
      const resetPasswordBody = new ResetPasswordBody();
      resetPasswordBody.email = 'invalid-email';

      const errors = await validate(resetPasswordBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEmail');
    });
  });

  describe('ChangePasswordBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const changePasswordBody = {
        newPassword: 'newpassword123',
      };

      const result = await validateWithPipe(
        changePasswordBody,
        ChangePasswordBody,
      );
      expect(result).toBeInstanceOf(ChangePasswordBody);
      expect(result).toEqual(changePasswordBody);
    });

    it('should fail validation pipe with short new password', async () => {
      const changePasswordBody = {
        newPassword: 'short',
      };

      const errors = await validateWithPipe(
        changePasswordBody,
        ChangePasswordBody,
      );
      expect(errors).toContain(
        'New password must be at least 8 characters long.',
      );
    });
    it('should validate a correct ChangePasswordBody', async () => {
      const changePasswordBody = new ChangePasswordBody();
      changePasswordBody.newPassword = 'newpassword123';

      const errors = await validate(changePasswordBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for short new password', async () => {
      const changePasswordBody = new ChangePasswordBody();
      changePasswordBody.newPassword = 'short';

      const errors = await validate(changePasswordBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('minLength');
    });
  });

  describe('SetSessionBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const setSessionBody = {
        accessToken: 'valid-access-token',
        refreshToken: 'valid-refresh-token',
      };

      const result = await validateWithPipe(setSessionBody, SetSessionBody);
      expect(result).toBeInstanceOf(SetSessionBody);
      expect(result).toEqual(setSessionBody);
    });

    it('should fail validation pipe for empty access token', async () => {
      const setSessionBody = {
        accessToken: '',
        refreshToken: 'valid-refresh-token',
      };

      const errors = await validateWithPipe(setSessionBody, SetSessionBody);
      expect(errors).toContain('Access token is required.');
    });

    it('should fail validation pipe for empty refresh token', async () => {
      const setSessionBody = {
        accessToken: 'valid-access-token',
        refreshToken: '',
      };

      const errors = await validateWithPipe(setSessionBody, SetSessionBody);
      expect(errors).toContain('Refresh token is required.');
    });
    it('should validate a correct SetSessionBody', async () => {
      const setSessionBody = new SetSessionBody();
      setSessionBody.accessToken = 'valid-access-token';
      setSessionBody.refreshToken = 'valid-refresh-token';

      const errors = await validate(setSessionBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for empty access token', async () => {
      const setSessionBody = new SetSessionBody();
      setSessionBody.accessToken = '';
      setSessionBody.refreshToken = 'valid-refresh-token';

      const errors = await validate(setSessionBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation for empty refresh token', async () => {
      const setSessionBody = new SetSessionBody();
      setSessionBody.accessToken = 'valid-access-token';
      setSessionBody.refreshToken = '';

      const errors = await validate(setSessionBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });

  describe('AuthConfirm', () => {
    const emailOtpTypes = [
      'signup',
      'invite',
      'magiclink',
      'recovery',
      'email_change',
      'email',
    ] as const;

    it('should pass validation with correct data', async () => {
      const authConfirmBody = {
        token: 'valid-token',
        type: 'magiclink',
      };

      const result = await validateWithPipe(authConfirmBody, AuthConfirm);
      expect(result).toBeInstanceOf(AuthConfirm);
      expect(result).toEqual(authConfirmBody);
    });

    it('should fail validation for missing token', async () => {
      const authConfirmBody = {
        token: '',
        type: 'magiclink',
      };

      const errors = await validateWithPipe(authConfirmBody, AuthConfirm);
      expect(errors).toContain('token is required.');
    });

    it('should fail validation for missing type', async () => {
      const authConfirmBody = {
        token: 'valid-token',
      };

      const errors = await validateWithPipe(authConfirmBody, AuthConfirm);
      expect(errors).toContain(
        `type must be one of: ${emailOtpTypes.join(', ')}`,
      );
    });

    it('should fail validation for invalid type', async () => {
      const authConfirmBody = {
        token: 'valid-token',
        type: 'invalid-type',
      };

      const errors = await validateWithPipe(authConfirmBody, AuthConfirm);
      expect(errors).toContain(
        `type must be one of: ${emailOtpTypes.join(', ')}`,
      );
    });

    it('should validate a correct AuthConfirm object', async () => {
      const authConfirmBody = new AuthConfirm();
      authConfirmBody.token = 'valid-token';
      authConfirmBody.type = 'magiclink';

      const errors = await validate(authConfirmBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for empty token', async () => {
      const authConfirmBody = new AuthConfirm();
      authConfirmBody.token = '';
      authConfirmBody.type = 'magiclink';

      const errors = await validate(authConfirmBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation for invalid type', async () => {
      const authConfirmBody = new AuthConfirm();
      authConfirmBody.token = 'valid-token';
      authConfirmBody.type = 'invalid-type' as EmailOtpType;

      const errors = await validate(authConfirmBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isIn');
    });
  });
});
