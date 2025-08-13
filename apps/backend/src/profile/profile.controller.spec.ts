import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../auth/auth.guard';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

describe('ProfileController', () => {
  let controller: ProfileController;
  let mockProfileService: Partial<ProfileService>;

  const mockUser = {
    userId: 'testId',
    firstName: 'John',
    lastName: 'Doe',
    vehicleId: 1,
    universityId: 1,
    emergencyFirstName: 'Jane',
    emergencyLastName: 'Doe',
    emergencyEmail: 'janeDoe@test.co.uk',
  };

  beforeEach(async () => {
    mockProfileService = {
      viewUserProfile: jest.fn(),
      createUserProfile: jest.fn(),
      updateUserProfile: jest.fn(),
      hasUserProfile: jest.fn(),
      uploadAvatar: jest.fn(),
      getAllUsers: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfileController],
      providers: [{ provide: ProfileService, useValue: mockProfileService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ProfileController>(ProfileController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('viewProfile', () => {
    it('should return success message and user data on success', async () => {
      (mockProfileService.viewUserProfile as jest.Mock).mockResolvedValue(
        mockUser,
      );

      const result = await controller.viewProfile({ userId: '1' });
      expect(result).toEqual(mockUser);
    });

    it('should throw HttpException if view fails', async () => {
      (mockProfileService.viewUserProfile as jest.Mock).mockRejectedValue(
        new Error('Failed to retrieve user profile'),
      );

      await expect(controller.viewProfile({ userId: '1' })).rejects.toThrow(
        new HttpException(
          'Failed to retrieve user profile',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('updateProfile', () => {
    it('should return success message on success', async () => {
      const mockUpdatedProfile = { ...mockUser, id: 1 };
      (mockProfileService.updateUserProfile as jest.Mock).mockResolvedValue(
        mockUpdatedProfile,
      );

      const result = await controller.updateProfile(mockUser);
      expect(result).toEqual({
        message: 'Profile updated successfully',
      });
      expect(mockProfileService.updateUserProfile).toHaveBeenCalledWith(
        'testId',
        {
          firstName: 'John',
          lastName: 'Doe',
          vehicleId: 1,
          universityId: 1,
          emergencyFirstName: 'Jane',
          emergencyLastName: 'Doe',
          emergencyEmail: 'janeDoe@test.co.uk',
        },
      );
    });

    it('should throw HttpException if update fails', async () => {
      (mockProfileService.updateUserProfile as jest.Mock).mockRejectedValue(
        new Error('Failed to update user profile'),
      );

      await expect(controller.updateProfile(mockUser)).rejects.toThrow(
        new HttpException(
          'Failed to update user profile',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('createProfile', () => {
    it('should return success message on successful profile creation', async () => {
      (mockProfileService.createUserProfile as jest.Mock).mockResolvedValue(
        undefined,
      );

      const result = await controller.createProfile(mockUser);
      expect(result).toEqual({ message: 'Profile created successfully' });
      expect(mockProfileService.createUserProfile).toHaveBeenCalledWith(
        'testId',
        {
          firstName: 'John',
          lastName: 'Doe',
          vehicleId: 1,
          universityId: 1,
          emergencyFirstName: 'Jane',
          emergencyLastName: 'Doe',
          emergencyEmail: 'janeDoe@test.co.uk',
        },
      );
    });

    it('should throw HttpException if creation fails', async () => {
      (mockProfileService.createUserProfile as jest.Mock).mockRejectedValue(
        new Error('Failed to create user profile'),
      );

      await expect(controller.createProfile(mockUser)).rejects.toThrow(
        new HttpException(
          'Failed to create user profile',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('hasProfile', () => {
    it('should return true if profile exists', async () => {
      (mockProfileService.hasUserProfile as jest.Mock).mockResolvedValue(true);

      const result = await controller.hasProfile({ userId: '1' });
      expect(result).toEqual(true);
    });

    it('should return false if profile does not exist', async () => {
      (mockProfileService.hasUserProfile as jest.Mock).mockResolvedValue(false);

      const result = await controller.hasProfile({ userId: '1' });
      expect(result).toEqual(false);
    });

    it('should throw HttpException if check fails', async () => {
      (mockProfileService.hasUserProfile as jest.Mock).mockRejectedValue(
        new Error('Failed to retrieve user profile'),
      );

      await expect(controller.hasProfile({ userId: '1' })).rejects.toThrow(
        new HttpException(
          'Failed to retrieve user profile',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('uploadAvatar', () => {
    it('should return success message on successful avatar upload', async () => {
      const mockFile = { buffer: Buffer.from('test') } as Express.Multer.File;
      (mockProfileService.uploadAvatar as jest.Mock).mockResolvedValue(
        undefined,
      );

      const result = await controller.uploadAvatar(
        { userId: 'testId' },
        mockFile,
      );
      expect(result).toEqual({ message: 'Avatar uploaded successfully' });
      expect(mockProfileService.uploadAvatar).toHaveBeenCalledWith(
        'testId',
        mockFile,
      );
    });

    it('should throw HttpException if avatar upload fails', async () => {
      const mockFile = { buffer: Buffer.from('test') } as Express.Multer.File;
      (mockProfileService.uploadAvatar as jest.Mock).mockRejectedValue(
        new Error('Failed to upload avatar'),
      );

      await expect(
        controller.uploadAvatar({ userId: 'testId' }, mockFile),
      ).rejects.toThrow(
        new HttpException('Failed to upload avatar', HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('getAllUsers', () => {
    it('should return a list of users on success', async () => {
      (mockProfileService.getAllUsers as jest.Mock).mockResolvedValue([
        mockUser,
      ]);

      const result = await controller.getAllUsers({ userId: 'testId' });
      expect(result).toEqual([mockUser]);
      expect(mockProfileService.getAllUsers).toHaveBeenCalledWith('testId');
    });

    it('should throw HttpException if fetching users fails', async () => {
      (mockProfileService.getAllUsers as jest.Mock).mockRejectedValue(
        new Error('Failed to retrieve users'),
      );

      await expect(
        controller.getAllUsers({ userId: 'testId' }),
      ).rejects.toThrow(
        new HttpException('Failed to retrieve users', HttpStatus.BAD_REQUEST),
      );
    });
  });
});
