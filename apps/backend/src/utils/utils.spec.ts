import { HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import {
  CommuteStatus,
  RecurringDays,
  TransportMode,
} from '../dto/commute.dto';
import { Transmission } from '../dto/commutecombined.dto';
import {
  clearAuthCookies,
  getAvatar,
  handleError,
  mapAvatarsToCommutes,
  mapResponse,
  setAuthCookies,
  toSnakeCase,
  toTitleCase,
} from './utils';

describe('Utility Functions', () => {
  describe('toSnakeCase', () => {
    it('should convert camelCase to snake_case', () => {
      const input = { camelCaseKey: 'value', anotherKey: 42 };
      const expected = { camel_case_key: 'value', another_key: 42 };
      expect(toSnakeCase(input)).toEqual(expected);
    });

    it('should handle empty objects', () => {
      const input = {};
      const expected = {};
      expect(toSnakeCase(input)).toEqual(expected);
    });

    it('should handle nested objects', () => {
      const input = {
        outerCamelCase: {
          innerCamelCase: 'innerValue',
        },
      };
      const expected = {
        outer_camel_case: {
          inner_camel_case: 'innerValue',
        },
      };
      expect(toSnakeCase(input)).toEqual(expected);
    });
  });

  describe('toTitleCase', () => {
    it('should convert a lowercase string to title case', () => {
      const input = 'hello world';
      const expected = 'Hello World';
      expect(toTitleCase(input)).toEqual(expected);
    });

    it('should convert an uppercase string to title case', () => {
      const input = 'HELLO WORLD';
      const expected = 'Hello World';
      expect(toTitleCase(input)).toEqual(expected);
    });

    it('should handle mixed case strings', () => {
      const input = 'hElLo WoRLd';
      const expected = 'Hello World';
      expect(toTitleCase(input)).toEqual(expected);
    });

    it('should return an empty string when input is empty', () => {
      expect(toTitleCase('')).toEqual('');
    });
  });

  describe('handleError', () => {
    it('should throw an HttpException with the provided message', () => {
      const message = 'Something went wrong';
      try {
        handleError(message);
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect(e.message).toBe(message);
        expect(e.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      }
    });

    it('should log the error and include error information if provided', () => {
      const message = 'Something went wrong';
      const error = { code: '123', message: 'Detailed error' };
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        handleError(message, error, HttpStatus.BAD_REQUEST);
      } catch (e) {
        expect(consoleSpy).toHaveBeenCalledWith('Supabase Error: ', error);
        expect(e).toBeInstanceOf(HttpException);
        expect(e.message).toBe(`${message} with error: 123: Detailed error`);
        expect(e.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }

      consoleSpy.mockRestore();
    });

    it('should not include error information if no error is provided', () => {
      const message = 'Something went wrong';
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        handleError(message);
      } catch (e) {
        expect(consoleSpy).toHaveBeenCalledWith(message);
        expect(e).toBeInstanceOf(HttpException);
        expect(e.message).toBe(message);
        expect(e.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      }

      consoleSpy.mockRestore();
    });
  });

  describe('mapResponse', () => {
    const schema = {
      firstName: 'user.firstName',
      vehicleId: 'user.vehicleId',
    };

    it('should map data based on schema', () => {
      const data = [
        { user: { firstName: 'John', vehicleId: 1234 } },
        { user: { firstName: 'Jane', vehicleId: 5678 } },
      ];

      const expected = [
        { firstName: 'John', vehicleId: 1234 },
        { firstName: 'Jane', vehicleId: 5678 },
      ];

      expect(mapResponse(data, schema)).toEqual(expected);
    });

    it('should handle invalid schema and throw an error', () => {
      const invalidSchema = {};
      const data = [{ user: { firstName: 'Jane', vehicleId: 5678 } }];
      expect(() => mapResponse(data, invalidSchema)).toThrowError(
        'Invalid schema: schema must be a non-null object',
      );
    });

    it('should handle nested mappings in schema', () => {
      const nestedSchema = {
        userInfo: {
          firstName: 'user.firstName',
          vehicleId: 'user.vehicleId',
        },
      };
      const data = [
        { user: { firstName: 'John', vehicleId: 1234 } },
        { user: { firstName: 'Jane', vehicleId: 5678 } },
      ];

      const expected = [
        { userInfo: { firstName: 'John', vehicleId: 1234 } },
        { userInfo: { firstName: 'Jane', vehicleId: 5678 } },
      ];

      expect(mapResponse(data, nestedSchema)).toEqual(expected);
    });

    it('should resolve paths with array indexes', () => {
      const schemaWithArray = {
        city: 'user.addresses[0].city',
      };
      const data = [
        { user: { addresses: [{ city: 'Belfast' }, { city: 'Dublin' }] } },
      ];
      const expected = [{ city: 'Belfast' }];
      expect(mapResponse(data, schemaWithArray)).toEqual(expected);
    });

    it('should resolve default values when path is undefined', () => {
      const schemaWithDefault = {
        firstName: 'user.firstName|default:Anonymous',
        vehicleId: 'user.vehicleId|default:234',
      };
      const data = [{ user: {} }];
      const expected = [{ firstName: 'Anonymous', vehicleId: '234' }];

      expect(mapResponse(data, schemaWithDefault)).toEqual(expected);
    });
  });

  describe('setAuthCookies', () => {
    let res: Partial<Response>;
    let cookieMock: jest.Mock;

    beforeEach(() => {
      cookieMock = jest.fn();
      res = { cookie: cookieMock };
    });

    it('should set access_token and refresh_token cookies with correct options in non-production', () => {
      const accessToken = 'test_access_token';
      const refreshToken = 'test_refresh_token';

      setAuthCookies(res as Response, accessToken, refreshToken, 'development');

      expect(cookieMock).toHaveBeenCalledTimes(2);
      expect(cookieMock).toHaveBeenNthCalledWith(
        1,
        'access_token',
        accessToken,
        {
          httpOnly: true,
          secure: false,
          sameSite: 'strict',
          maxAge: 60 * 60 * 1000,
        },
      );
      expect(cookieMock).toHaveBeenNthCalledWith(
        2,
        'refresh_token',
        refreshToken,
        {
          httpOnly: true,
          secure: false,
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      );
    });

    it('should set access_token and refresh_token cookies with correct options in production', () => {
      const accessToken = 'prod_access_token';
      const refreshToken = 'prod_refresh_token';

      setAuthCookies(res as Response, accessToken, refreshToken, 'production');

      expect(cookieMock).toHaveBeenCalledTimes(2);
      expect(cookieMock).toHaveBeenNthCalledWith(
        1,
        'access_token',
        accessToken,
        {
          httpOnly: true,
          secure: true,
          sameSite: 'strict',
          maxAge: 60 * 60 * 1000,
        },
      );
      expect(cookieMock).toHaveBeenNthCalledWith(
        2,
        'refresh_token',
        refreshToken,
        {
          httpOnly: true,
          secure: true,
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000,
        },
      );
    });
  });

  describe('clearAuthCookies', () => {
    const OLD_ENV = process.env;
    let res: Partial<Response>;
    let clearCookieMock: jest.Mock;

    beforeEach(() => {
      process.env = { ...OLD_ENV };
      clearCookieMock = jest.fn();
      res = { clearCookie: clearCookieMock };
    });

    afterAll(() => {
      process.env = OLD_ENV;
    });

    it('should clear refresh_token and access_token cookies with correct options in non-production', () => {
      clearAuthCookies(res as Response, 'development');

      expect(clearCookieMock).toHaveBeenCalledTimes(2);
      expect(clearCookieMock).toHaveBeenNthCalledWith(1, 'refresh_token', {
        httpOnly: true,
        secure: false,
      });
      expect(clearCookieMock).toHaveBeenNthCalledWith(2, 'access_token', {
        httpOnly: true,
        secure: false,
      });
    });

    it('should clear refresh_token and access_token cookies with correct options in production', () => {
      clearAuthCookies(res as Response, 'production');

      expect(clearCookieMock).toHaveBeenCalledTimes(2);
      expect(clearCookieMock).toHaveBeenNthCalledWith(1, 'refresh_token', {
        httpOnly: true,
        secure: true,
      });
      expect(clearCookieMock).toHaveBeenNthCalledWith(2, 'access_token', {
        httpOnly: true,
        secure: true,
      });
    });
  });

  describe('getAvatar', () => {
    let supabase;

    beforeEach(() => {
      supabase = {
        storage: {
          from: jest.fn(() => ({
            getPublicUrl: jest.fn(() => ({
              data: { publicUrl: 'http://example.com/avatar.png' },
            })),
          })),
        },
      };
    });

    it('should return the public URL if found', async () => {
      await expect(getAvatar(supabase, '123')).resolves.toBe(
        'http://example.com/avatar.png',
      );
    });
  });

  describe('mapAvatarsToCommutes', () => {
    let supabase;

    beforeEach(() => {
      supabase = {
        storage: {
          from: jest.fn(() => ({
            getPublicUrl: jest.fn(() => ({
              data: { publicUrl: 'http://example.com/avatar.png' },
            })),
          })),
        },
      };
    });

    it('should map avatars to user profiles', async () => {
      const commutes = [
        {
          commuteId: 1,
          createdAt: '2023-12-01T10:00:00Z',
          cost: { costPerPerson: 2 },
          userProfile: {
            userId: '1',
            firstName: 'John',
            lastName: 'Doe',
            avatar: '',
          },
          startLocation: { locationId: 1, locationName: 'Point A' },
          transportMode: TransportMode.CAR,
          availableSeats: 3,
          maxSeats: 3,
          departureDateTime: '2023-12-01T10:00:00Z',
          commuteStatus: CommuteStatus.IN_PROGRESS,
          description: 'Test commute',
          vehicle: {
            vehicleId: 1,
            make: 'Toyota',
            model: 'Corolla',
            description: 'Compact car',
            transmission: Transmission.MANUAL,
            engineCapacity: 1600,
          },
          universities: { universityId: 1, universityName: 'Test University' },
          recurringDays: [RecurringDays.MON],
        },
      ];
      const expected = [
        {
          commuteId: 1,
          createdAt: '2023-12-01T10:00:00Z',
          cost: { costPerPerson: 2 },
          userProfile: {
            userId: '1',
            firstName: 'John',
            lastName: 'Doe',
            avatar: 'http://example.com/avatar.png',
          },
          startLocation: { locationId: 1, locationName: 'Point A' },
          transportMode: TransportMode.CAR,
          availableSeats: 3,
          maxSeats: 3,
          departureDateTime: '2023-12-01T10:00:00Z',
          commuteStatus: CommuteStatus.IN_PROGRESS,
          description: 'Test commute',
          vehicle: {
            vehicleId: 1,
            make: 'Toyota',
            model: 'Corolla',
            description: 'Compact car',
            transmission: Transmission.MANUAL,
            engineCapacity: 1600,
          },
          universities: { universityId: 1, universityName: 'Test University' },
          recurringDays: [RecurringDays.MON],
        },
      ];
      await expect(mapAvatarsToCommutes(supabase, commutes)).resolves.toEqual(
        expected,
      );
    });
  });
});
