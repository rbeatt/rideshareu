import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../auth/auth.guard';
import { ProfileFollowingController } from './profile.following.controller';
import { ProfileService } from './profile.service';

describe('ProfileFollowingController', () => {
  let controller: ProfileFollowingController;
  let mockProfileService: Partial<ProfileService>;

  beforeEach(async () => {
    mockProfileService = {
      getFollowing: jest.fn(),
      addFollowing: jest.fn(),
      removeFollowing: jest.fn(),
      clearFollowing: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfileFollowingController],
      providers: [{ provide: ProfileService, useValue: mockProfileService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ProfileFollowingController>(
      ProfileFollowingController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getFollowing', () => {
    it('should return the list of following users', async () => {
      const mockFollowing = [{ userId: '123' }, { userId: '456' }];
      (mockProfileService.getFollowing as jest.Mock).mockResolvedValue(
        mockFollowing,
      );

      const result = await controller.getFollowing({ userId: 'testId' });
      expect(result).toEqual(mockFollowing);
    });

    it('should throw HttpException if fetching fails', async () => {
      (mockProfileService.getFollowing as jest.Mock).mockRejectedValue(
        new Error('Failed to get following list'),
      );

      await expect(
        controller.getFollowing({ userId: 'testId' }),
      ).rejects.toThrow(
        new HttpException(
          'Failed to get following list',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('addFollowing', () => {
    it('should return success message on success', async () => {
      (mockProfileService.addFollowing as jest.Mock).mockResolvedValue(
        undefined,
      );

      const result = await controller.addFollowing({
        userId: 'testId',
        followId: 'followId',
      });
      expect(result).toEqual({ message: 'User added to following list' });
    });

    it('should throw HttpException if adding fails', async () => {
      (mockProfileService.addFollowing as jest.Mock).mockRejectedValue(
        new Error('Failed to add following'),
      );

      await expect(
        controller.addFollowing({ userId: 'testId', followId: 'followId' }),
      ).rejects.toThrow(
        new HttpException('Failed to add following', HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('removeFollowing', () => {
    it('should return success message on success', async () => {
      (mockProfileService.removeFollowing as jest.Mock).mockResolvedValue(
        undefined,
      );

      const result = await controller.removeFollowing({
        userId: 'testId',
        followId: 'followId',
      });
      expect(result).toEqual({ message: 'User removed from following list' });
    });

    it('should throw HttpException if removal fails', async () => {
      (mockProfileService.removeFollowing as jest.Mock).mockRejectedValue(
        new Error('Failed to remove following'),
      );

      await expect(
        controller.removeFollowing({ userId: 'testId', followId: 'followId' }),
      ).rejects.toThrow(
        new HttpException('Failed to remove following', HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('clearFollowing', () => {
    it('should return success message on success', async () => {
      (mockProfileService.clearFollowing as jest.Mock).mockResolvedValue(
        undefined,
      );

      const result = await controller.clearFollowing({ userId: 'testId' });
      expect(result).toEqual({ message: 'Following list cleared' });
    });

    it('should throw HttpException if clearing fails', async () => {
      (mockProfileService.clearFollowing as jest.Mock).mockRejectedValue(
        new Error('Failed to clear following list'),
      );

      await expect(
        controller.clearFollowing({ userId: 'testId' }),
      ).rejects.toThrow(
        new HttpException(
          'Failed to clear following list',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });
});
