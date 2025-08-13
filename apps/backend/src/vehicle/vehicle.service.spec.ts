import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { VehicleService } from './vehicle.service';

describe('VehicleService', () => {
  let service: VehicleService;
  let mockSupabase: any;

  const mockVehicleData = { make: 'MAZDA' };
  const mockAllMakesData = [
    { make: 'MAZDA', count: 10 },
    { make: 'TOYOTA', count: 15 },
    { make: 'HONDA', count: 8 },
  ];
  const mockMakeInfoData = [
    { vehicleId: 1, model: 'CX-5', description: 'SUV' },
    { vehicleId: 2, model: 'Mazda3', description: 'Sedan' },
  ];

  beforeEach(async () => {
    mockSupabase = {
      from: jest.fn(() => mockSupabase),
      select: jest.fn(() => mockSupabase),
      eq: jest.fn(() => mockSupabase),
      single: jest.fn(),
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehicleService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<VehicleService>(VehicleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('viewVehicleMake', () => {
    it('should retrieve vehicle make successfully', async () => {
      mockSupabase.single.mockResolvedValue({
        data: mockVehicleData,
        error: null,
      });

      const result = await service.viewVehicleMake(3775);
      expect(result).toEqual(mockVehicleData);
      expect(mockSupabase.from).toHaveBeenCalledWith('vehicles');
      expect(mockSupabase.select).toHaveBeenCalledWith('make');
      expect(mockSupabase.eq).toHaveBeenCalledWith('vehicle_id', 3775);
      expect(mockSupabase.single).toHaveBeenCalled();
    });

    it('should throw an exception if vehicle make retrieval fails', async () => {
      mockSupabase.single.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', code: '400' },
      });

      await expect(service.viewVehicleMake(3775)).rejects.toThrow(
        new HttpException(
          'Failed to retrieve vehicle make with error: 400: Retrieval failed',
          400,
        ),
      );
    });

    it('should throw an exception if vehicle make is not found', async () => {
      mockSupabase.single.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.viewVehicleMake(3775)).rejects.toThrow(
        new HttpException('vehicle make not found', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('viewAllMakes', () => {
    it('should retrieve all vehicle makes successfully', async () => {
      mockSupabase.select.mockResolvedValue({
        data: mockAllMakesData,
        error: null,
      });

      const result = await service.viewAllMakes();
      expect(result).toEqual(mockAllMakesData);
      expect(mockSupabase.from).toHaveBeenCalledWith(
        'vehicles_grouped_by_make',
      );
      expect(mockSupabase.select).toHaveBeenCalled();
    });

    it('should throw an exception if vehicle makes retrieval fails', async () => {
      mockSupabase.select.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', code: '400' },
      });

      await expect(service.viewAllMakes()).rejects.toThrow(
        new HttpException(
          'Failed to retrieve vehicle makes with error: 400: Retrieval failed',
          400,
        ),
      );
    });

    it('should throw an exception if no vehicle makes are found', async () => {
      mockSupabase.select.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.viewAllMakes()).rejects.toThrow(
        new HttpException('vehicle makes not found', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('viewInfoOfMake', () => {
    it('should retrieve info for a specific make successfully', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: mockMakeInfoData,
        error: null,
      });

      const result = await service.viewInfoOfMake('MAZDA');
      expect(result).toEqual(mockMakeInfoData);
      expect(mockSupabase.from).toHaveBeenCalledWith('vehicles');
      expect(mockSupabase.select).toHaveBeenCalledWith(
        'vehicle_id, model, description',
      );
      expect(mockSupabase.eq).toHaveBeenCalledWith('make', 'MAZDA');
    });

    it('should throw an exception if make info retrieval fails', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', code: '400' },
      });

      await expect(service.viewInfoOfMake('INVALID')).rejects.toThrow(
        new HttpException(
          'Failed to retrieve vehicle info with error: 400: Retrieval failed',
          400,
        ),
      );
    });

    it('should throw an exception if no info is found for the make', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.viewInfoOfMake('NONEXISTENT')).rejects.toThrow(
        new HttpException('vehicle info not found', HttpStatus.NOT_FOUND),
      );
    });
  });
});
