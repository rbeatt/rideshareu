import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;
  let mockSupabase: any;

  const mockStartLocations = [
    { location_id: 1, location_name: 'Location A' },
    { location_id: 2, location_name: 'Location B' },
  ];

  beforeEach(async () => {
    mockSupabase = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<LocationService>(LocationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getStartLocations', () => {
    it('should retrieve all start locations successfully', async () => {
      mockSupabase.select.mockResolvedValue({
        data: mockStartLocations,
        error: null,
      });

      const result = await service.getStartLocations();
      expect(result).toEqual([
        { locationId: 1, locationName: 'Location A' },
        { locationId: 2, locationName: 'Location B' },
      ]);
      expect(mockSupabase.from).toHaveBeenCalledWith('start_locations');
      expect(mockSupabase.select).toHaveBeenCalledWith('*');
    });

    it('should throw an exception if start locations retrieval fails', async () => {
      mockSupabase.select.mockResolvedValue({
        data: null,
        error: { code: '400', message: 'Retrieval failed' },
      });

      await expect(service.getStartLocations()).rejects.toThrow(
        new HttpException(
          'Failed to retrieve start locations with error: 400: Retrieval failed',
          400,
        ),
      );
    });

    it('should throw an exception if no start locations are found', async () => {
      mockSupabase.select.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.getStartLocations()).rejects.toThrow(
        new HttpException('Start location not found', HttpStatus.NOT_FOUND),
      );
    });
  });
});
