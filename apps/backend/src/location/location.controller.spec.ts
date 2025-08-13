import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { LocationController } from './location.controller';
import { LocationService } from './location.service';

describe('LocationController', () => {
  let controller: LocationController;
  let mockLocationService: Partial<LocationService>;

  const mockStartLocations = [
    { locationId: 1, locationName: 'Location A' },
    { locationId: 2, locationName: 'Location B' },
  ];

  beforeEach(async () => {
    mockLocationService = {
      getStartLocations: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LocationController],
      providers: [{ provide: LocationService, useValue: mockLocationService }],
    }).compile();

    controller = module.get<LocationController>(LocationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getStartLocations', () => {
    it('should return all start locations on success', async () => {
      (mockLocationService.getStartLocations as jest.Mock).mockResolvedValue(
        mockStartLocations,
      );

      const result = await controller.getStartLocations();
      expect(result).toEqual(mockStartLocations);
    });

    it('should throw HttpException if getStartLocations fails', async () => {
      const errorMessage = 'Failed to retrieve start locations';
      (mockLocationService.getStartLocations as jest.Mock).mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(controller.getStartLocations()).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.BAD_REQUEST),
      );
    });
  });
});
