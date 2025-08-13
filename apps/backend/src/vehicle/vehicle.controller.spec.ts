import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../auth/auth.guard';
import { VehicleController } from './vehicle.controller';
import { VehicleService } from './vehicle.service';

describe('VehicleController', () => {
  let controller: VehicleController;
  let mockVehicleService: Partial<VehicleService>;

  const vehicleMake = {
    make: 'MAZDA',
  };

  const allMakes = [
    { make: 'MAZDA', count: 10 },
    { make: 'TOYOTA', count: 15 },
    { make: 'HONDA', count: 8 },
  ];

  const makeInfo = [
    { vehicleId: 1, model: 'CX-5', description: 'SUV' },
    { vehicleId: 2, model: 'Mazda3', description: 'Sedan' },
  ];

  beforeEach(async () => {
    mockVehicleService = {
      viewVehicleMake: jest.fn(),
      viewAllMakes: jest.fn(),
      viewInfoOfMake: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [VehicleController],
      providers: [{ provide: VehicleService, useValue: mockVehicleService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<VehicleController>(VehicleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('vehicleMake', () => {
    it('should return vehicle make on success', async () => {
      (mockVehicleService.viewVehicleMake as jest.Mock).mockResolvedValue(
        vehicleMake,
      );

      const result = await controller.vehicleMake({ id: 3775 });
      expect(result).toEqual(vehicleMake);
    });

    it('should throw HttpException if view fails', async () => {
      (mockVehicleService.viewVehicleMake as jest.Mock).mockRejectedValue(
        new Error('Failed to retrieve vehicle make'),
      );

      await expect(controller.vehicleMake({ id: 0 })).rejects.toThrow(
        new HttpException(
          'Failed to retrieve vehicle make',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('allMakes', () => {
    it('should return all vehicle makes on success', async () => {
      (mockVehicleService.viewAllMakes as jest.Mock).mockResolvedValue(
        allMakes,
      );

      const result = await controller.allMakes();
      expect(result).toEqual(allMakes);
    });

    it('should throw HttpException if view fails', async () => {
      (mockVehicleService.viewAllMakes as jest.Mock).mockRejectedValue(
        new Error('Failed to retrieve vehicle makes'),
      );

      await expect(controller.allMakes()).rejects.toThrow(
        new HttpException(
          'Failed to retrieve vehicle makes',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });

  describe('infoFromMake', () => {
    it('should return info for a specific make on success', async () => {
      (mockVehicleService.viewInfoOfMake as jest.Mock).mockResolvedValue(
        makeInfo,
      );

      const result = await controller.infoFromMake({ vehicleMake: 'MAZDA' });
      expect(result).toEqual(makeInfo);
    });

    it('should throw HttpException if view fails', async () => {
      (mockVehicleService.viewInfoOfMake as jest.Mock).mockRejectedValue(
        new Error('Failed to retrieve make info'),
      );

      await expect(
        controller.infoFromMake({ vehicleMake: 'INVALID' }),
      ).rejects.toThrow(
        new HttpException(
          'Failed to retrieve make info',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });
  });
});
