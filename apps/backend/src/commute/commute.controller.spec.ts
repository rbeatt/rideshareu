import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../auth/auth.guard';
import {
  CommuteCreate,
  CommuteData,
  CommuteStatus,
  RecurringDays,
  TransportMode,
} from '../dto/commute.dto';
import { CommuteDetails, Transmission } from '../dto/commutecombined.dto';
import { CommuteController } from './commute.controller';
import { CommuteService } from './commute.service';

describe('CommuteController', () => {
  let controller: CommuteController;
  let service: CommuteService;
  let mockCommuteService: any;

  const mockCommuteData: CommuteData = {
    commuteId: 1,
    userId: 'testId',
    startLocationId: 1,
    transportMode: TransportMode.CAR,
    availableSeats: 3,
    maxSeats: 3,
    departureDateTime: '2023-12-01T10:00:00Z',
    commuteStatus: CommuteStatus.IN_PROGRESS,
    vehicleId: 1,
    universityId: 1,
    createdAt: '2023-12-01T10:00:00Z',
    recurringDays: [RecurringDays.MON],
  };

  const mockCommuteDataCreate: CommuteCreate = {
    userId: 'testId',
    startLocationId: 1,
    transportMode: TransportMode.CAR,
    availableSeats: 3,
    maxSeats: 3,
    departureDateTime: '2023-12-01T10:00:00Z',
    commuteStatus: CommuteStatus.IN_PROGRESS,
    vehicleId: 1,
    universityId: 1,
    recurringDays: [RecurringDays.MON],
  };

  const mockCommuteDetails: CommuteDetails = {
    commuteId: 1,
    createdAt: '2023-12-01T10:00:00Z',
    userProfile: {
      userId: 'testId',
      firstName: 'John',
      lastName: 'Doe',
      avatar: 'test',
    },
    startLocation: { locationId: 1, locationName: 'Point A' },
    transportMode: TransportMode.CAR,
    availableSeats: 3,
    maxSeats: 3,
    departureDateTime: '2023-12-01T10:00:00Z',
    commuteStatus: CommuteStatus.IN_PROGRESS,
    vehicle: {
      vehicleId: 1,
      make: 'Toyota',
      model: 'Corolla',
      description: 'Compact car',
      fuelCost: {
        ratePerMile: 0,
      },
      transmission: Transmission.MANUAL,
      engineCapacity: 1600,
    },
    universities: { universityId: 1, universityName: 'Example University' },
    recurringDays: [RecurringDays.MON],
  };

  beforeEach(async () => {
    mockCommuteService = {
      createCommute: jest.fn().mockResolvedValue(mockCommuteData),
      getCommutesCombined: jest.fn().mockResolvedValue([mockCommuteDetails]),
      getCommuteById: jest.fn().mockResolvedValue(mockCommuteData),
      getCommuteCombinedById: jest.fn().mockResolvedValue(mockCommuteDetails),
      updateCommute: jest.fn().mockResolvedValue(mockCommuteData),
      cancelCommute: jest.fn().mockResolvedValue(undefined),
      getUserCommutes: jest.fn().mockResolvedValue([mockCommuteDetails]),
      getUserCommutesCombinedById: jest
        .fn()
        .mockResolvedValue([mockCommuteDetails]),
      getCommuteHistory: jest.fn().mockResolvedValue([mockCommuteDetails]),
      completeCommutes: jest.fn().mockResolvedValue(undefined),
      getJoinedCommutes: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommuteController],
      providers: [{ provide: CommuteService, useValue: mockCommuteService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<CommuteController>(CommuteController);
    service = module.get<CommuteService>(CommuteService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createCommute', () => {
    it('should create a new commute', async () => {
      const data = {
        commuteId: 1,
        startLocation: {
          locationId: 1,
          locationName: 'belfast',
          coordinates: 123,
        },
        universities: {
          universityId: 1,
          universityName: 'Queens',
          coordinates: 456,
        },
        vehicle: {
          vehicleId: 2,
          make: 'Toyota',
          model: 'Corolla',
          description: 'Compact car',
          transmission: 'manual',
          engineCapacity: 1600,
          fuelCost: {
            fuelCostId: 1,
            ratePerMile: 2,
          },
        },
      };

      const expectedResult = {
        success: true,
        commuteId: 1,
      };
      mockCommuteService.createCommute.mockResolvedValue(data);
      const result = await controller.createCommute(mockCommuteDataCreate);
      expect(result).toEqual(expectedResult);
      expect(service.createCommute).toHaveBeenCalledWith(mockCommuteDataCreate);
    });

    it('should create a new commute for non-car vehicle', async () => {
      const data = {
        ...mockCommuteData,
        vehicle: { vehicleId: 10177 },
      };

      const expectedResult = {
        success: true,
        commuteId: 1,
      };
      mockCommuteService.createCommute.mockResolvedValue(data);
      const result = await controller.createCommute(mockCommuteDataCreate);
      expect(result).toEqual(expectedResult);
      expect(service.createCommute).toHaveBeenCalledWith(mockCommuteDataCreate);
    });

    it('should handle errors when creating a commute', async () => {
      const errorMessage = 'Error creating commute';
      mockCommuteService.createCommute.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(
        controller.createCommute(mockCommuteDataCreate),
      ).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('getCommutesCombined', () => {
    it('should return all commutes with combined data', async () => {
      const result = await controller.getCommutesCombined();
      expect(result).toEqual([mockCommuteDetails]);
      expect(service.getCommutesCombined).toHaveBeenCalled();
    });

    it('should handle errors in getCommutesCombined', async () => {
      const errorMessage = 'Error getting commute';
      mockCommuteService.getCommutesCombined.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(controller.getCommutesCombined()).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('getCommute', () => {
    it('should return a commute by ID', async () => {
      const result = await controller.getCommute({ id: 1 });
      expect(result).toEqual(mockCommuteData);
      expect(service.getCommuteById).toHaveBeenCalledWith(1);
    });

    it('should return 404 if commute not found', async () => {
      mockCommuteService.getCommuteById.mockResolvedValue(null);
      await expect(controller.getCommute({ id: 1 })).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('updateCommute', () => {
    it('should update a commute', async () => {
      const updateData: Partial<CommuteData> = {
        commuteStatus: CommuteStatus.COMPLETED,
      };
      const result = await controller.updateCommute({ id: 1 }, updateData);
      expect(result).toEqual({ message: 'Commute updated successfully' });
      expect(service.updateCommute).toHaveBeenCalledWith(1, updateData);
    });

    it('should handle errors in updateCommute', async () => {
      const updateData: Partial<CommuteData> = {
        commuteStatus: CommuteStatus.COMPLETED,
      };
      const errorMessage = 'Error updating commute';
      mockCommuteService.updateCommute.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(
        controller.updateCommute({ id: 1 }, updateData),
      ).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('cancelCommute', () => {
    it('should cancel a commute', async () => {
      await controller.cancelCommute({ id: 1 });
      expect(service.cancelCommute).toHaveBeenCalledWith(1);
    });

    it('should handle errors in cancelCommute', async () => {
      const errorMessage = 'Error updating commute';
      mockCommuteService.cancelCommute.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(controller.cancelCommute({ id: 1 })).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('getUserCommutes', () => {
    it('should return commutes for a specific user', async () => {
      const result = await controller.getUserCommutes({ userId: '2' });
      expect(result).toEqual([mockCommuteDetails]);
      expect(service.getUserCommutes).toHaveBeenCalledWith('2');
    });

    it('should handle errors in getUserCommutes', async () => {
      const errorMessage = 'Error getting commute';
      mockCommuteService.getUserCommutes.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(controller.getUserCommutes({ userId: '1' })).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('getUserCommutesCombinedById', () => {
    it('should return combined commutes for a specific user', async () => {
      const result = await controller.getUserCommutesCombinedById({
        userId: '2',
      });
      expect(result).toEqual([mockCommuteDetails]);
      expect(service.getUserCommutesCombinedById).toHaveBeenCalledWith('2');
    });

    it('should handle errors in getUserCommutesCombinedById', async () => {
      const errorMessage = 'Error getting commute';
      mockCommuteService.getUserCommutesCombinedById.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(
        controller.getUserCommutesCombinedById({ userId: '1' }),
      ).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('getCommuteHistory', () => {
    it('should return commutes history for a specific user', async () => {
      const result = await controller.getCommuteHistory({ userId: '2' });
      expect(result).toEqual([mockCommuteDetails]);
      expect(service.getCommuteHistory).toHaveBeenCalledWith('2');
    });
  });

  it('should handle errors in getCommuteHistory', async () => {
    const errorMessage = 'Error getting commute';
    mockCommuteService.getCommuteHistory.mockRejectedValue(
      new Error(errorMessage),
    );

    await expect(controller.getCommuteHistory({ userId: '1' })).rejects.toThrow(
      new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
    );
  });
  describe('completeCommutes', () => {
    it('should update complete commutes successfully', async () => {
      const result = await controller.completeCommutes();
      expect(result).toEqual({ status: 200 });
      expect(service.completeCommutes).toHaveBeenCalled();
    });

    it('should handle errors when completing commutes', async () => {
      const errorMessage = 'Error updating commutes';
      mockCommuteService.completeCommutes.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(controller.completeCommutes()).rejects.toThrow(
        new HttpException(
          { statusCode: 500, error: 'Error', message: errorMessage },
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });
  describe('getJoinedCommutes', () => {
    it('should return joined commutes for a specific user', async () => {
      mockCommuteService.getJoinedCommutes = jest
        .fn()
        .mockResolvedValue([mockCommuteDetails]);

      const result = await controller.getJoinedCommutes({ userId: '2' });

      expect(result).toEqual([mockCommuteDetails]);
      expect(service.getJoinedCommutes).toHaveBeenCalledWith('2');
    });

    it('should return an empty array if the user has not joined any commutes', async () => {
      mockCommuteService.getJoinedCommutes = jest.fn().mockResolvedValue([]);

      const result = await controller.getJoinedCommutes({ userId: '3' });

      expect(result).toEqual([]);
      expect(service.getJoinedCommutes).toHaveBeenCalledWith('3');
    });

    it('should handle errors when fetching joined commutes', async () => {
      const errorMessage = 'Error fetching joined commutes';
      mockCommuteService.getJoinedCommutes.mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(
        controller.getJoinedCommutes({ userId: '1' }),
      ).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });
});
