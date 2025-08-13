import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UpdateUserProfileData } from '../dto/profile.dto';
import { SupabaseProvider } from '../supabase/supabase.provider';
import * as utils from '../utils/utils';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  const PROFILE_SELECT = `
    *,
    vehicles(make),
    emergency_contacts!user_profiles_emergency_contact_id_fkey(first_name, last_name, email),
    universities(university_name)
  `;
  let service: ProfileService;
  let mockSupabase: any;
  let userProfilesMock: any;
  let emergencyContactsMock: any;

  beforeEach(async () => {
    userProfilesMock = {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest
        .fn()
        .mockResolvedValue({ data: { user_id: 1 }, error: null }),
      single: jest
        .fn()
        .mockResolvedValue({ data: { user_id: 1 }, error: null }),
      neq: jest.fn().mockReturnThis(),
      count: jest.fn().mockResolvedValue({ count: 1, error: null }),
    };

    emergencyContactsMock = {
      insert: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      maybeSingle: jest
        .fn()
        .mockResolvedValue({ data: { emergency_contact_id: 1 }, error: null }),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
    };

    mockSupabase = {
      from: jest.fn((table: string) => {
        if (table === 'user_profiles') {
          return userProfilesMock;
        } else if (table === 'emergency_contacts') {
          return emergencyContactsMock;
        }
      }),
      storage: {
        from: jest.fn().mockReturnThis(),
        upload: jest.fn().mockResolvedValue({ error: null }),
        download: jest.fn(),
        getPublicUrl: jest.fn(),
      },
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('viewUserProfile', () => {
    it('should retrieve user profile successfully', async () => {
      const profileData = {
        userId: 1,
        firstName: 'John',
        lastName: 'Doe',
        vehicleId: 1,
        vehicles: {
          make: 'mazda',
        },
        universityId: 1,
        universities: {
          universityName: "Queens's University Belfast",
        },
        emergencyFirstName: 'Jane',
        emergencyLastName: 'Doe',
        emergencyEmail: 'janeDoe@test.co.uk',
        avatar: 'test',
      };

      const supabaseData = {
        user_id: 1,
        first_name: 'John',
        last_name: 'Doe',
        vehicle_id: 1,
        vehicles: {
          make: 'mazda',
        },
        universities: {
          university_name: "Queens's University Belfast",
        },
        university_id: 1,
        emergency_first_name: 'Jane',
        emergency_last_name: 'Doe',
        emergency_email: 'janeDoe@test.co.uk',
      };

      userProfilesMock.single.mockResolvedValue({
        data: supabaseData,
        error: null,
      });

      const getAvatarSpy = jest
        .spyOn(utils, 'getAvatar')
        .mockResolvedValue('test');

      const result = await service.viewUserProfile('1');
      expect(result).toEqual(profileData);
      expect(mockSupabase.from).toHaveBeenCalledWith('user_profiles');
      expect(userProfilesMock.select).toHaveBeenCalledWith(PROFILE_SELECT);
      expect(userProfilesMock.single).toHaveBeenCalled();

      getAvatarSpy.mockRestore();
    });

    it('should throw an exception if profile retrieval fails', async () => {
      userProfilesMock.single.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', code: '401' },
      });

      await expect(service.viewUserProfile('1')).rejects.toThrow(
        new HttpException(
          'Failed to retrieve user profile with error: 401: Retrieval failed',
          401,
        ),
      );
    });

    it('should throw an exception if user profile is not found', async () => {
      userProfilesMock.single.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.viewUserProfile('1')).rejects.toThrow(
        new HttpException('User profile not found', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('createUserProfile', () => {
    const userId = 'test-user-id';
    const profileData: UpdateUserProfileData = {
      firstName: 'John',
      lastName: 'Doe',
      vehicleId: 1,
      universityId: 1,
      emergencyFirstName: 'Jane',
      emergencyLastName: 'Doe',
      emergencyEmail: 'janeDoe@test.co.uk',
    };

    const supabaseData = {
      first_name: 'John',
      last_name: 'Doe',
      vehicle_id: 1,
      university_id: 1,
    };

    it('should create user profile successfully', async () => {
      userProfilesMock.select.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
        }),
      });

      userProfilesMock.insert.mockResolvedValue({
        data: [{ user_id: userId, ...supabaseData }],
        error: null,
      });

      await expect(
        service.createUserProfile(userId, profileData),
      ).resolves.not.toThrow();
      expect(mockSupabase.from).toHaveBeenCalledWith('user_profiles');
      expect(userProfilesMock.insert).toHaveBeenCalledWith([
        { user_id: userId, ...supabaseData },
      ]);
    });

    it('should throw an exception if profile creation fails', async () => {
      userProfilesMock.insert.mockResolvedValue({
        error: { message: 'Creation failed', code: '400' },
      });

      await expect(
        service.createUserProfile(userId, profileData),
      ).rejects.toThrow(
        new HttpException(
          'Profile creation failed with error: 400: Creation failed',
          400,
        ),
      );
    });

    it('should throw an exception with custom message for unique constraint violation', async () => {
      userProfilesMock.insert.mockResolvedValue({
        error: {
          message: 'duplicate key value violates unique constraint',
          code: '23505',
        },
      });

      await expect(
        service.createUserProfile(userId, profileData),
      ).rejects.toThrow(
        new HttpException(
          'Profile creation failed with error: 23505: duplicate key value violates unique constraint',
          23505,
        ),
      );
    });
  });

  describe('updateUserProfile', () => {
    const userId = 'test-user-id';
    const profileData: UpdateUserProfileData = {
      firstName: 'Jane',
      lastName: 'Doe',
      vehicleId: 2,
      universityId: 2,
      emergencyFirstName: 'Jane',
      emergencyLastName: 'Doe',
      emergencyEmail: 'janeDoe@test.co.uk',
    };

    const supabaseData = {
      first_name: 'Jane',
      last_name: 'Doe',
      vehicle_id: 2,
      university_id: 2,
      emergency_first_name: 'Jane',
      emergency_last_name: 'Doe',
      emergency_email: 'janeDoe@test.co.uk',
    };

    it('should update user profile successfully', async () => {
      const updatedData = { ...supabaseData, user_id: 1 };
      const contactData = { emergency_contact_id: 1 };

      userProfilesMock.select.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          maybeSingle: jest
            .fn()
            .mockResolvedValue({ data: contactData, error: null }),
        }),
      });

      userProfilesMock.eq.mockReturnValue({ data: updatedData, error: null });

      const result = await service.updateUserProfile(userId, profileData);
      expect(result).toEqual(undefined);
      expect(mockSupabase.from).toHaveBeenCalledWith('user_profiles');
      expect(mockSupabase.from).toHaveBeenCalledWith('emergency_contacts');
      expect(userProfilesMock.eq).toHaveBeenCalledWith('user_id', userId);
      expect(userProfilesMock.update).toHaveBeenCalled();
    });

    it('should throw an exception if profile update fails', async () => {
      userProfilesMock.eq.mockResolvedValue({
        error: { message: 'Update failed', code: '400' },
      });

      await expect(
        service.updateUserProfile(userId, profileData),
      ).rejects.toThrow(
        new HttpException(
          'Profile update failed with error: 400: Update failed',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('should throw an exception with custom message for unique constraint violation during update', async () => {
      userProfilesMock.eq.mockResolvedValue({
        data: null,
        error: {
          message: 'duplicate key value violates unique constraint',
          code: '23505',
        },
      });

      await expect(
        service.updateUserProfile(userId, profileData),
      ).rejects.toThrow(
        new HttpException(
          'Profile update failed with error: 23505: duplicate key value violates unique constraint',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('hasUserProfile', () => {
    it('should return true if user has a profile', async () => {
      userProfilesMock.eq.mockResolvedValue({
        count: 1,
        error: null,
      });

      const result = await service.hasUserProfile('1');
      expect(result).toBe(true);
    });

    it('should return false if user does not have a profile', async () => {
      userProfilesMock.eq.mockResolvedValue({
        count: 0,
        error: null,
      });

      const result = await service.hasUserProfile('1');
      expect(result).toBe(false);
    });

    it('should throw an exception if profile check fails', async () => {
      userProfilesMock.eq.mockResolvedValue({
        count: null,
        error: { message: 'Failed to check profile', code: '500' },
      });

      await expect(service.hasUserProfile('1')).rejects.toThrow(
        new HttpException(
          'Failed to check user profile with error: 500: Failed to check profile',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });

  describe('uploadAvatar', () => {
    const userId = 'test-user-id';
    const file: Express.Multer.File = {
      buffer: Buffer.from('test image data'),
      originalname: 'test.png',
      mimetype: 'image/png',
    } as Express.Multer.File;

    it('should upload avatar successfully', async () => {
      mockSupabase.storage.upload.mockResolvedValue({ error: null });

      await expect(service.uploadAvatar(userId, file)).resolves.not.toThrow();
      expect(mockSupabase.storage.from).toHaveBeenCalledWith('avatars');
      expect(mockSupabase.storage.upload).toHaveBeenCalledWith(
        `${userId}/avatar.png`,
        file.buffer,
        {
          contentType: 'image/png',
          cacheControl: '0',
          upsert: true,
        },
      );
    });

    it('should throw an exception if avatar upload fails', async () => {
      mockSupabase.storage.upload.mockResolvedValue({
        error: { message: 'Upload failed', code: '400' },
      });

      await expect(service.uploadAvatar(userId, file)).rejects.toThrow(
        new HttpException(
          'Avatar upload failed with error: 400: Upload failed',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('getFollowing', () => {
    it('should return the following list for a user', async () => {
      userProfilesMock.single.mockResolvedValue({
        data: { following: ['user2', 'user3'] },
        error: null,
      });
      const result = await service.getFollowing('user1');
      expect(result).toEqual(['user2', 'user3']);
    });

    it('should return an empty array if no following list exists', async () => {
      userProfilesMock.single.mockResolvedValue({ data: null, error: null });
      const result = await service.getFollowing('user1');
      expect(result).toEqual([]);
    });
  });

  describe('addFollowing', () => {
    it('should add a user to the following list', async () => {
      jest.spyOn(service, 'getFollowing').mockResolvedValue(['user2']);
      userProfilesMock.eq.mockReturnValue({ error: null });

      await expect(
        service.addFollowing('user1', 'user3'),
      ).resolves.not.toThrow();
    });

    it('should not add a user if already in the following list', async () => {
      jest.spyOn(service, 'getFollowing').mockResolvedValue(['user2', 'user3']);
      await expect(
        service.addFollowing('user1', 'user3'),
      ).resolves.not.toThrow();
      expect(userProfilesMock.update).not.toHaveBeenCalled();
    });
  });

  describe('removeFollowing', () => {
    it('should remove a user from the following list', async () => {
      jest.spyOn(service, 'getFollowing').mockResolvedValue(['user2', 'user3']);
      userProfilesMock.eq.mockReturnValue({ error: null });
      await expect(
        service.removeFollowing('user1', 'user3'),
      ).resolves.not.toThrow();
    });
  });

  describe('clearFollowing', () => {
    it('should clear the following list', async () => {
      userProfilesMock.eq.mockReturnValue({ error: null });
      await expect(service.clearFollowing('user1')).resolves.not.toThrow();
    });
  });

  describe('getAllUsers', () => {
    it('should retrieve all users except the specified one', async () => {
      const profileData = {
        userId: 1,
        firstName: 'John',
        lastName: 'Doe',
        vehicleId: 1,
        vehicles: {
          make: 'mazda',
        },
        universityId: 1,
        universities: {
          universityName: "Queens's University Belfast",
        },
        emergencyFirstName: 'Jane',
        emergencyLastName: 'Doe',
        emergencyEmail: 'janeDoe@test.co.uk',
        avatar: 'test',
      };

      const supabaseData = {
        user_id: 1,
        first_name: 'John',
        last_name: 'Doe',
        vehicle_id: 1,
        vehicles: {
          make: 'mazda',
        },
        universities: {
          university_name: "Queens's University Belfast",
        },
        university_id: 1,
        emergency_first_name: 'Jane',
        emergency_last_name: 'Doe',
        emergency_email: 'janeDoe@test.co.uk',
      };

      const getAvatarSpy = jest
        .spyOn(utils, 'getAvatar')
        .mockResolvedValue('test');

      userProfilesMock.neq.mockResolvedValue({
        data: [supabaseData],
        error: null,
      });

      const result = await service.getAllUsers('user1');
      expect(result).toHaveLength(1);
      expect(result).toEqual([profileData]);
      getAvatarSpy.mockRestore();
    });
  });
});
