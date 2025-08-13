import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Response } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { FavouriteCommuteController } from './favourite-commute.controller';
import { FavouriteCommuteService } from './favourite-commute.service';

describe('FavouriteCommuteController', () => {
  let controller: FavouriteCommuteController;
  let service: FavouriteCommuteService;

  const mockFavouriteCommuteService = {
    addCommuteToFavourites: jest.fn(),
    getUserFavouriteCommutes: jest.fn(),
    deleteFavouriteCommute: jest.fn(),
  };

  const mockResponse = () => {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res as Response;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FavouriteCommuteController],
      providers: [
        {
          provide: FavouriteCommuteService,
          useValue: mockFavouriteCommuteService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<FavouriteCommuteController>(
      FavouriteCommuteController,
    );
    service = module.get<FavouriteCommuteService>(FavouriteCommuteService);
  });

  describe('addFavouriteCommute', () => {
    it('should return 201 and an empty JSON object when the service call is successful', async () => {
      const dto = { userId: 'user1', commuteId: 123 };
      const serviceResult = {
        success: true,
        message: 'Commute added to favourites',
      };
      mockFavouriteCommuteService.addCommuteToFavourites.mockResolvedValue(
        serviceResult,
      );

      const res = mockResponse();
      await controller.addFavouriteCommute(dto, res);

      expect(res.status).toHaveBeenCalledWith(HttpStatus.CREATED);
      expect(res.json).toHaveBeenCalledWith({});
    });

    it('should throw HttpException if the service throws an error', async () => {
      const dto = { userId: 'user1', commuteId: 123 };
      const error = new Error('Test error');
      (error as any).status = HttpStatus.INTERNAL_SERVER_ERROR;
      mockFavouriteCommuteService.addCommuteToFavourites.mockRejectedValue(
        error,
      );

      const res = mockResponse();
      await expect(controller.addFavouriteCommute(dto, res)).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('getUserFavouriteCommutes', () => {
    it('should return 200 and an array of favourite commute IDs when successful', async () => {
      const userId = 'user1';
      const serviceResult = [101, 102, 103];
      mockFavouriteCommuteService.getUserFavouriteCommutes.mockResolvedValue(
        serviceResult,
      );

      const res = mockResponse();
      await controller.getUserFavouriteCommutes(userId, res);

      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith(serviceResult);
    });

    it('should throw HttpException if the service call fails', async () => {
      const userId = 'user1';
      const error = new Error('Test error');
      (error as any).status = HttpStatus.INTERNAL_SERVER_ERROR;
      mockFavouriteCommuteService.getUserFavouriteCommutes.mockRejectedValue(
        error,
      );

      const res = mockResponse();
      await expect(
        controller.getUserFavouriteCommutes(userId, res),
      ).rejects.toThrow(HttpException);
    });
  });

  describe('deleteFavouriteCommute', () => {
    it('should return 200 and an empty JSON object when deletion is successful', async () => {
      const dto = { userId: 'user1', commuteId: 123 };
      const serviceResult = {
        success: true,
        message: 'Favourite commute deleted',
      };
      mockFavouriteCommuteService.deleteFavouriteCommute.mockResolvedValue(
        serviceResult,
      );

      const res = mockResponse();
      await controller.deleteFavouriteCommute(dto, res);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({});
    });

    it('should throw HttpException if the service throws an error during deletion', async () => {
      const dto = { userId: 'user1', commuteId: 123 };
      const error = new Error('Deletion error');
      (error as any).status = HttpStatus.INTERNAL_SERVER_ERROR;
      mockFavouriteCommuteService.deleteFavouriteCommute.mockRejectedValue(
        error,
      );
      const res = mockResponse();
      await expect(controller.deleteFavouriteCommute(dto, res)).rejects.toThrow(
        HttpException,
      );
    });
  });
});
